"""Durable shared storage: budget ledger, usage reservations, circuit breaker, rate limits
and sessions, in one SQLite database.

All worker processes on a host share the file. Budget reservations use BEGIN IMMEDIATE,
which takes the database write lock, so the check and the insert are atomic across
processes and threads. The file must live on a persistent disk (see README): budget
usage is never reset by a restart or redeploy because it is stored here, not in memory.
"""

from __future__ import annotations

import hashlib
import json
import secrets
import sqlite3
import time
import uuid
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

SCHEMA = """
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS allowance_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at REAL NOT NULL,
  amount_usd REAL NOT NULL,
  source TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS usage (
  id TEXT PRIMARY KEY,
  created_at REAL NOT NULL,
  day TEXT NOT NULL,
  month TEXT NOT NULL,
  purpose TEXT NOT NULL,
  model TEXT NOT NULL,
  reserved_usd REAL NOT NULL,
  actual_usd REAL,
  status TEXT NOT NULL,
  input_tokens INTEGER,
  cached_tokens INTEGER,
  output_tokens INTEGER,
  reasoning_tokens INTEGER,
  settled_at REAL
);
CREATE INDEX IF NOT EXISTS usage_day ON usage(day);
CREATE INDEX IF NOT EXISTS usage_month ON usage(month);
CREATE INDEX IF NOT EXISTS usage_status ON usage(status, created_at);
CREATE TABLE IF NOT EXISTS breaker (
  name TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  persistent INTEGER NOT NULL,
  opened_at REAL NOT NULL,
  until REAL,
  fingerprint TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at REAL NOT NULL,
  kind TEXT NOT NULL,
  detail TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rate (
  key TEXT NOT NULL,
  window INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (key, window)
);
CREATE TABLE IF NOT EXISTS stops (
  token_hash TEXT PRIMARY KEY,
  requested_at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  created_at REAL NOT NULL,
  expires_at REAL NOT NULL,
  version INTEGER NOT NULL,
  data TEXT NOT NULL
);
"""

# A cost is counted against the budget while it is reserved, once settled (actual cost),
# or when unknown (the full reserved amount, because the provider may still bill it).
SPENT_SQL = """
SELECT COALESCE(SUM(CASE
  WHEN status = 'settled' THEN actual_usd
  WHEN status IN ('reserved', 'unknown') THEN MAX(reserved_usd, COALESCE(actual_usd, 0))
  ELSE 0 END), 0)
FROM usage
"""

BREAKER_NAME = "openai"


class StorageError(RuntimeError):
    """The database could not be read or written."""


@dataclass(frozen=True)
class BudgetLimits:
    daily_usd: float
    monthly_usd: float


@dataclass(frozen=True)
class Reservation:
    id: str
    amount_usd: float


@dataclass(frozen=True)
class BudgetStatus:
    total_allowance_usd: float
    spent_total_usd: float
    spent_today_usd: float
    spent_month_usd: float
    remaining_usd: float
    active_reservations: int
    unknown_cost_calls: int


@dataclass(frozen=True)
class BreakerState:
    category: str
    persistent: bool
    until: float | None


def utc_day(now: float) -> str:
    return datetime.fromtimestamp(now, timezone.utc).strftime("%Y-%m-%d")


def utc_month(now: float) -> str:
    return datetime.fromtimestamp(now, timezone.utc).strftime("%Y-%m")


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class Storage:
    def __init__(self, path: Path | str):
        self.path = Path(path)
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self._connect() as db:
                db.execute("PRAGMA journal_mode=WAL")
                db.executescript(SCHEMA)
        except (OSError, sqlite3.Error) as error:
            raise StorageError("storage unavailable") from error

    @contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        db = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        try:
            db.execute("PRAGMA busy_timeout=10000")
            yield db
        finally:
            db.close()

    @contextmanager
    def _write(self) -> Iterator[sqlite3.Connection]:
        """A transaction holding the write lock from the start (atomic check-and-set)."""
        try:
            with self._connect() as db:
                db.execute("BEGIN IMMEDIATE")
                try:
                    yield db
                    db.execute("COMMIT")
                except BaseException:
                    db.execute("ROLLBACK")
                    raise
        except sqlite3.Error as error:
            raise StorageError("storage unavailable") from error

    def _read(self, sql: str, params: tuple = ()) -> list[tuple]:
        try:
            with self._connect() as db:
                return db.execute(sql, params).fetchall()
        except sqlite3.Error as error:
            raise StorageError("storage unavailable") from error

    def _audit(self, db: sqlite3.Connection, kind: str, detail: dict[str, Any]) -> None:
        db.execute("INSERT INTO audit (created_at, kind, detail) VALUES (?, ?, ?)", (time.time(), kind, json.dumps(detail)))

    # ----- settings flags -----
    def get_flag(self, key: str) -> str | None:
        rows = self._read("SELECT value FROM meta WHERE key = ?", (key,))
        return rows[0][0] if rows else None

    def set_ai_admin_enabled(self, enabled: bool, actor: str) -> None:
        with self._write() as db:
            db.execute("INSERT INTO meta (key, value) VALUES ('ai_admin_disabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", ("0" if enabled else "1",))
            self._audit(db, "ai_enabled" if enabled else "ai_disabled", {"by": actor})

    def ai_admin_disabled(self) -> bool:
        return self.get_flag("ai_admin_disabled") == "1"

    # ----- allowance ledger -----
    def seed_initial_allowance(self, amount_usd: float) -> bool:
        """Adds the configured starting allowance exactly once. Redeploying with the same or
        a different AI_TOTAL_ALLOWANCE_USD never resets usage or adds the amount again."""
        if amount_usd <= 0:
            return False
        with self._write() as db:
            seeded = db.execute("SELECT 1 FROM allowance_events WHERE source = 'initial-config'").fetchone()
            if seeded:
                return False
            db.execute(
                "INSERT INTO allowance_events (created_at, amount_usd, source, note) VALUES (?, ?, 'initial-config', 'AI_TOTAL_ALLOWANCE_USD at first start')",
                (time.time(), round(amount_usd, 6)),
            )
            self._audit(db, "allowance_seeded", {"amount_usd": amount_usd})
            return True

    def add_allowance(self, amount_usd: float, note: str, actor: str) -> float:
        if not (0 < amount_usd <= 100):
            raise ValueError("amount must be between 0 and 100 USD")
        with self._write() as db:
            db.execute(
                "INSERT INTO allowance_events (created_at, amount_usd, source, note) VALUES (?, ?, ?, ?)",
                (time.time(), round(amount_usd, 6), f"admin:{actor}", note[:200]),
            )
            self._audit(db, "allowance_added", {"amount_usd": amount_usd, "note": note[:200], "by": actor})
            return db.execute("SELECT COALESCE(SUM(amount_usd), 0) FROM allowance_events").fetchone()[0]

    def allowance_events(self) -> list[dict[str, Any]]:
        rows = self._read("SELECT created_at, amount_usd, source, note FROM allowance_events ORDER BY id")
        return [{"created_at": r[0], "amount_usd": r[1], "source": r[2], "note": r[3]} for r in rows]

    # ----- budget reservations -----
    def _status(self, db: sqlite3.Connection, limits: BudgetLimits, now: float, ttl: float) -> BudgetStatus:
        total_allowance = db.execute("SELECT COALESCE(SUM(amount_usd), 0) FROM allowance_events").fetchone()[0]
        spent_total = db.execute(SPENT_SQL).fetchone()[0]
        spent_day = db.execute(SPENT_SQL + " WHERE day = ?", (utc_day(now),)).fetchone()[0]
        spent_month = db.execute(SPENT_SQL + " WHERE month = ?", (utc_month(now),)).fetchone()[0]
        active = db.execute("SELECT COUNT(*) FROM usage WHERE status = 'reserved' AND created_at > ?", (now - ttl,)).fetchone()[0]
        unknown = db.execute("SELECT COUNT(*) FROM usage WHERE status = 'unknown'").fetchone()[0]
        remaining = min(limits.daily_usd - spent_day, limits.monthly_usd - spent_month, total_allowance - spent_total)
        return BudgetStatus(total_allowance, spent_total, spent_day, spent_month, max(0.0, remaining), active, unknown)

    def budget_status(self, limits: BudgetLimits, ttl: float = 180) -> BudgetStatus:
        try:
            with self._connect() as db:
                return self._status(db, limits, time.time(), ttl)
        except sqlite3.Error as error:
            raise StorageError("storage unavailable") from error

    def reserve(self, amount_usd: float, limits: BudgetLimits, *, max_concurrent: int, ttl: float, purpose: str, model: str, now: float | None = None) -> Reservation | str:
        """Atomically reserves the maximum possible cost of one model call.
        Returns a Reservation, or a reason string: 'budget', 'busy' or 'disabled'."""
        now = time.time() if now is None else now
        with self._write() as db:
            disabled = db.execute("SELECT value FROM meta WHERE key = 'ai_admin_disabled'").fetchone()
            if disabled and disabled[0] == "1":
                return "disabled"
            status = self._status(db, limits, now, ttl)
            if status.active_reservations >= max_concurrent:
                return "busy"
            if status.remaining_usd + 1e-12 < amount_usd:
                return "budget"
            reservation = Reservation(uuid.uuid4().hex, round(amount_usd, 8))
            db.execute(
                "INSERT INTO usage (id, created_at, day, month, purpose, model, reserved_usd, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'reserved')",
                (reservation.id, now, utc_day(now), utc_month(now), purpose, model, reservation.amount_usd),
            )
            return reservation

    def settle(self, reservation_id: str, actual_usd: float, *, input_tokens: int, cached_tokens: int, output_tokens: int, reasoning_tokens: int) -> None:
        with self._write() as db:
            db.execute(
                "UPDATE usage SET status = 'settled', actual_usd = ?, input_tokens = ?, cached_tokens = ?, output_tokens = ?, reasoning_tokens = ?, settled_at = ? WHERE id = ?",
                (round(actual_usd, 8), input_tokens, cached_tokens, output_tokens, reasoning_tokens, time.time(), reservation_id),
            )

    def mark_unknown(self, reservation_id: str) -> None:
        """The call may have been billed but no usage was reported (timeout, disconnect,
        interrupted stream). The full reserved amount stays counted."""
        with self._write() as db:
            db.execute("UPDATE usage SET status = 'unknown', settled_at = ? WHERE id = ? AND status = 'reserved'", (time.time(), reservation_id))

    def release(self, reservation_id: str) -> None:
        """The provider rejected the request with an error response, which is not billed."""
        with self._write() as db:
            db.execute("UPDATE usage SET status = 'released', actual_usd = 0, settled_at = ? WHERE id = ? AND status = 'reserved'", (time.time(), reservation_id))

    # ----- circuit breaker (shared by every worker and visitor) -----
    def breaker_state(self, fingerprint: str, now: float | None = None) -> BreakerState | None:
        now = time.time() if now is None else now
        rows = self._read("SELECT category, persistent, until, fingerprint FROM breaker WHERE name = ?", (BREAKER_NAME,))
        if not rows:
            return None
        category, persistent, until, stored_fingerprint = rows[0]
        if stored_fingerprint != fingerprint:
            # A new API key or model was configured: give it a chance.
            with self._write() as db:
                db.execute("DELETE FROM breaker WHERE name = ? AND fingerprint = ?", (BREAKER_NAME, stored_fingerprint))
                self._audit(db, "breaker_cleared_config_change", {"category": category})
            return None
        if not persistent and until is not None and until <= now:
            return None
        return BreakerState(category, bool(persistent), until)

    def open_breaker(self, category: str, *, persistent: bool, cooldown_seconds: float, fingerprint: str) -> None:
        now = time.time()
        until = None if persistent else now + cooldown_seconds
        with self._write() as db:
            existing = db.execute("SELECT persistent FROM breaker WHERE name = ?", (BREAKER_NAME,)).fetchone()
            if existing and existing[0] and not persistent:
                return  # never downgrade a persistent failure to a temporary one
            db.execute(
                "INSERT INTO breaker (name, category, persistent, opened_at, until, fingerprint) VALUES (?, ?, ?, ?, ?, ?) "
                "ON CONFLICT(name) DO UPDATE SET category = excluded.category, persistent = excluded.persistent, opened_at = excluded.opened_at, until = excluded.until, fingerprint = excluded.fingerprint",
                (BREAKER_NAME, category, int(persistent), now, until, fingerprint),
            )
            self._audit(db, "breaker_opened", {"category": category, "persistent": persistent})

    def reset_breaker(self, actor: str) -> bool:
        with self._write() as db:
            changed = db.execute("DELETE FROM breaker WHERE name = ?", (BREAKER_NAME,)).rowcount
            self._audit(db, "breaker_reset", {"by": actor})
            return changed > 0

    # ----- rate limits -----
    def hit_rate_limit(self, key: str, window_seconds: int, limit: int, now: float | None = None) -> bool:
        """Counts one event; returns False when the limit for this window is exceeded."""
        now = time.time() if now is None else now
        window_start = int(now // window_seconds) * window_seconds
        with self._write() as db:
            db.execute(
                "INSERT INTO rate (key, window, count) VALUES (?, ?, 1) ON CONFLICT(key, window) DO UPDATE SET count = count + 1",
                (key, window_start),
            )
            count = db.execute("SELECT count FROM rate WHERE key = ? AND window = ?", (key, window_start)).fetchone()[0]
            if secrets.randbelow(50) == 0:
                db.execute("DELETE FROM rate WHERE window < ?", (int(now) - 86400,))
            return count <= limit

    # ----- sessions -----
    def create_session(self, data: dict[str, Any], ttl_seconds: int) -> str:
        token = secrets.token_urlsafe(32)
        now = time.time()
        with self._write() as db:
            db.execute("DELETE FROM sessions WHERE expires_at < ?", (now,))
            db.execute(
                "INSERT INTO sessions (token_hash, created_at, expires_at, version, data) VALUES (?, ?, ?, 0, ?)",
                (hash_token(token), now, now + ttl_seconds, json.dumps(data)),
            )
        return token

    def load_session(self, token: str) -> tuple[dict[str, Any], int] | None:
        if not token or len(token) > 100:
            return None
        rows = self._read("SELECT data, version, expires_at FROM sessions WHERE token_hash = ?", (hash_token(token),))
        if not rows or rows[0][2] < time.time():
            return None
        return json.loads(rows[0][0]), rows[0][1]

    def save_session(self, token: str, data: dict[str, Any], version: int, ttl_seconds: int) -> bool:
        """Optimistic write: fails (False) if another request changed the session first."""
        with self._write() as db:
            changed = db.execute(
                "UPDATE sessions SET data = ?, version = version + 1, expires_at = ? WHERE token_hash = ? AND version = ?",
                (json.dumps(data), time.time() + ttl_seconds, hash_token(token), version),
            ).rowcount
            return changed == 1

    def delete_session(self, token: str) -> None:
        with self._write() as db:
            db.execute("DELETE FROM sessions WHERE token_hash = ?", (hash_token(token),))
            db.execute("DELETE FROM stops WHERE token_hash = ?", (hash_token(token),))

    def request_stop(self, token: str) -> None:
        """The learner pressed Stop. Shared through the database so it reaches the worker
        streaming the answer, even when a closed connection is not noticed."""
        now = time.time()
        with self._write() as db:
            db.execute(
                "INSERT INTO stops (token_hash, requested_at) VALUES (?, ?) ON CONFLICT(token_hash) DO UPDATE SET requested_at = excluded.requested_at",
                (hash_token(token), now),
            )
            db.execute("DELETE FROM stops WHERE requested_at < ?", (now - 3600,))

    def stop_requested(self, token: str, since: float) -> bool:
        """True if Stop was pressed after `since`, or the chat was deleted."""
        token_hash = hash_token(token)
        rows = self._read(
            "SELECT (SELECT requested_at FROM stops WHERE token_hash = ?), (SELECT 1 FROM sessions WHERE token_hash = ?)",
            (token_hash, token_hash),
        )
        requested_at, exists = rows[0]
        return exists is None or (requested_at is not None and requested_at >= since)

    def purge_expired_sessions(self) -> int:
        with self._write() as db:
            return db.execute("DELETE FROM sessions WHERE expires_at < ?", (time.time(),)).rowcount

    def recent_audit(self, limit: int = 20) -> list[dict[str, Any]]:
        rows = self._read("SELECT created_at, kind, detail FROM audit ORDER BY id DESC LIMIT ?", (limit,))
        return [{"created_at": r[0], "kind": r[1], "detail": json.loads(r[2])} for r in rows]
