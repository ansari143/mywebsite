// Durable shared storage for AI mode: allowance ledger, usage reservations, circuit
// breaker, rate limits and Stop flags, in Postgres (DATABASE_URL).
//
// Every Vercel instance shares the database. Budget reservations run in a transaction
// that first takes a Postgres advisory lock, so the check and the insert are atomic
// across instances. Budget usage is never reset by a redeploy because it lives here, not
// in memory. Without a database, AI mode stays off and only the in-memory limits below
// are used (enough for the free resource mode).

import { randomUUID } from "node:crypto";

export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T>;
}

export class StorageError extends Error {
  constructor() {
    super("storage unavailable");
  }
}

export type BudgetLimits = { dailyUsd: number; monthlyUsd: number };
export type Reservation = { id: string; amountUsd: number };
export type BudgetStatus = {
  totalAllowanceUsd: number;
  spentTotalUsd: number;
  spentTodayUsd: number;
  spentMonthUsd: number;
  remainingUsd: number;
  activeReservations: number;
  unknownCostCalls: number;
};
export type BreakerState = { category: string; persistent: boolean; until: number | null };

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS assistant_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS assistant_allowance_events (
    id BIGSERIAL PRIMARY KEY, created_at DOUBLE PRECISION NOT NULL, amount_usd DOUBLE PRECISION NOT NULL,
    source TEXT NOT NULL, note TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS assistant_usage (
    id TEXT PRIMARY KEY, created_at DOUBLE PRECISION NOT NULL, day TEXT NOT NULL, month TEXT NOT NULL,
    purpose TEXT NOT NULL, model TEXT NOT NULL, reserved_usd DOUBLE PRECISION NOT NULL, actual_usd DOUBLE PRECISION,
    status TEXT NOT NULL, input_tokens INTEGER, cached_tokens INTEGER, output_tokens INTEGER, reasoning_tokens INTEGER,
    settled_at DOUBLE PRECISION)`,
  `CREATE INDEX IF NOT EXISTS assistant_usage_day ON assistant_usage(day)`,
  `CREATE INDEX IF NOT EXISTS assistant_usage_month ON assistant_usage(month)`,
  `CREATE INDEX IF NOT EXISTS assistant_usage_status ON assistant_usage(status, created_at)`,
  `CREATE TABLE IF NOT EXISTS assistant_breaker (
    name TEXT PRIMARY KEY, category TEXT NOT NULL, persistent BOOLEAN NOT NULL, opened_at DOUBLE PRECISION NOT NULL,
    until DOUBLE PRECISION, fingerprint TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS assistant_audit (
    id BIGSERIAL PRIMARY KEY, created_at DOUBLE PRECISION NOT NULL, kind TEXT NOT NULL, detail TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS assistant_rate (key TEXT NOT NULL, win BIGINT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (key, win))`,
  `CREATE TABLE IF NOT EXISTS assistant_stops (sid TEXT PRIMARY KEY, requested_at DOUBLE PRECISION NOT NULL)`,
];

// A cost is counted against the budget while it is reserved, once settled (actual cost),
// or when unknown (the full reserved amount, because the provider may still bill it).
const SPENT_SQL = `SELECT COALESCE(SUM(CASE
  WHEN status = 'settled' THEN actual_usd
  WHEN status IN ('reserved', 'unknown') THEN GREATEST(reserved_usd, COALESCE(actual_usd, 0))
  ELSE 0 END), 0) AS spent FROM assistant_usage`;

const BREAKER_NAME = "openai";
const LEDGER_LOCK = 72_614_001; // advisory lock id for budget reservations

const nowSeconds = () => Date.now() / 1000;
export const utcDay = (now: number) => new Date(now * 1000).toISOString().slice(0, 10);
export const utcMonth = (now: number) => new Date(now * 1000).toISOString().slice(0, 7);
const toNumber = (value: unknown) => Number(value ?? 0);

/** Rate limits and Stop flags that work with or without a database. */
export interface Limits {
  hitRateLimit(key: string, windowSeconds: number, limit: number): Promise<boolean>;
  requestStop(sid: string): Promise<void>;
  stopRequested(sid: string, since: number): Promise<boolean>;
}

/** Per-instance limits for when there is no database. Good enough for the free mode;
 *  AI mode never runs without the shared database. */
export class MemoryLimits implements Limits {
  private rates = new Map<string, number>();
  private stops = new Map<string, number>();

  async hitRateLimit(key: string, windowSeconds: number, limit: number, now = nowSeconds()): Promise<boolean> {
    const window = Math.floor(now / windowSeconds) * windowSeconds;
    const id = `${key}|${window}`;
    const count = (this.rates.get(id) ?? 0) + 1;
    this.rates.set(id, count);
    if (this.rates.size > 5000) {
      for (const stored of this.rates.keys()) if (Number(stored.split("|").pop()) < now - 86400) this.rates.delete(stored);
    }
    return count <= limit;
  }

  async requestStop(sid: string): Promise<void> {
    const now = nowSeconds();
    this.stops.set(sid, now);
    for (const [key, at] of this.stops) if (at < now - 3600) this.stops.delete(key);
  }

  async stopRequested(sid: string, since: number): Promise<boolean> {
    const at = this.stops.get(sid);
    return at !== undefined && at >= since;
  }
}

export class SqlStore implements Limits {
  private ready: Promise<void> | null = null;

  constructor(private db: Db) {}

  private async init(): Promise<void> {
    this.ready ??= (async () => {
      for (const statement of SCHEMA) await this.db.query(statement);
    })().catch((error) => {
      this.ready = null;
      throw error;
    });
    return this.ready;
  }

  private async run<T>(fn: (db: Db) => Promise<T>): Promise<T> {
    try {
      await this.init();
      return await fn(this.db);
    } catch (error) {
      // Check the tables again next time, in case the database was replaced.
      this.ready = null;
      if (error instanceof StorageError) throw error;
      throw new StorageError();
    }
  }

  private write<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
    return this.run((db) => db.transaction(fn));
  }

  private static async audit(tx: Db, kind: string, detail: Record<string, unknown>) {
    await tx.query("INSERT INTO assistant_audit (created_at, kind, detail) VALUES ($1, $2, $3)", [nowSeconds(), kind, JSON.stringify(detail)]);
  }

  // ----- admin switch -----
  async aiAdminDisabled(): Promise<boolean> {
    const rows = await this.run((db) => db.query<{ value: string }>("SELECT value FROM assistant_meta WHERE key = 'ai_admin_disabled'"));
    return rows[0]?.value === "1";
  }

  async setAiAdminEnabled(enabled: boolean, actor: string): Promise<void> {
    await this.write(async (tx) => {
      await tx.query(
        "INSERT INTO assistant_meta (key, value) VALUES ('ai_admin_disabled', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
        [enabled ? "0" : "1"],
      );
      await SqlStore.audit(tx, enabled ? "ai_enabled" : "ai_disabled", { by: actor });
    });
  }

  // ----- allowance ledger -----
  /** Adds the configured starting allowance exactly once. Redeploying with the same or a
   *  different AI_TOTAL_ALLOWANCE_USD never resets usage or adds the amount again. */
  async seedInitialAllowance(amountUsd: number): Promise<boolean> {
    if (amountUsd <= 0) return false;
    return this.write(async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock($1)", [LEDGER_LOCK]);
      const seeded = await tx.query("SELECT 1 FROM assistant_allowance_events WHERE source = 'initial-config'");
      if (seeded.length) return false;
      await tx.query(
        "INSERT INTO assistant_allowance_events (created_at, amount_usd, source, note) VALUES ($1, $2, 'initial-config', 'AI_TOTAL_ALLOWANCE_USD at first start')",
        [nowSeconds(), Math.round(amountUsd * 1e6) / 1e6],
      );
      await SqlStore.audit(tx, "allowance_seeded", { amount_usd: amountUsd });
      return true;
    });
  }

  async addAllowance(amountUsd: number, note: string, actor: string): Promise<number> {
    if (!(amountUsd > 0 && amountUsd <= 100)) throw new RangeError("amount must be between 0 and 100 USD");
    return this.write(async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock($1)", [LEDGER_LOCK]);
      await tx.query("INSERT INTO assistant_allowance_events (created_at, amount_usd, source, note) VALUES ($1, $2, $3, $4)", [
        nowSeconds(),
        Math.round(amountUsd * 1e6) / 1e6,
        `admin:${actor}`,
        note.slice(0, 200),
      ]);
      await SqlStore.audit(tx, "allowance_added", { amount_usd: amountUsd, note: note.slice(0, 200), by: actor });
      const rows = await tx.query<{ total: unknown }>("SELECT COALESCE(SUM(amount_usd), 0) AS total FROM assistant_allowance_events");
      return toNumber(rows[0]?.total);
    });
  }

  async allowanceEvents(): Promise<{ createdAt: number; amountUsd: number; source: string; note: string }[]> {
    const rows = await this.run((db) =>
      db.query<{ created_at: unknown; amount_usd: unknown; source: string; note: string }>("SELECT created_at, amount_usd, source, note FROM assistant_allowance_events ORDER BY id"),
    );
    return rows.map((r) => ({ createdAt: toNumber(r.created_at), amountUsd: toNumber(r.amount_usd), source: r.source, note: r.note }));
  }

  // ----- budget reservations -----
  private static async status(tx: Db, limits: BudgetLimits, now: number, ttl: number): Promise<BudgetStatus> {
    const one = async (sql: string, params: unknown[] = []) => toNumber(Object.values((await tx.query(sql, params))[0] ?? {})[0]);
    const totalAllowance = await one("SELECT COALESCE(SUM(amount_usd), 0) FROM assistant_allowance_events");
    const spentTotal = await one(SPENT_SQL);
    const spentDay = await one(`${SPENT_SQL} WHERE day = $1`, [utcDay(now)]);
    const spentMonth = await one(`${SPENT_SQL} WHERE month = $1`, [utcMonth(now)]);
    const active = await one("SELECT COUNT(*) FROM assistant_usage WHERE status = 'reserved' AND created_at > $1", [now - ttl]);
    const unknown = await one("SELECT COUNT(*) FROM assistant_usage WHERE status = 'unknown'");
    const remaining = Math.min(limits.dailyUsd - spentDay, limits.monthlyUsd - spentMonth, totalAllowance - spentTotal);
    return {
      totalAllowanceUsd: totalAllowance,
      spentTotalUsd: spentTotal,
      spentTodayUsd: spentDay,
      spentMonthUsd: spentMonth,
      remainingUsd: Math.max(0, remaining),
      activeReservations: active,
      unknownCostCalls: unknown,
    };
  }

  async budgetStatus(limits: BudgetLimits, ttl = 180): Promise<BudgetStatus> {
    return this.run((db) => SqlStore.status(db, limits, nowSeconds(), ttl));
  }

  /** Atomically reserves the maximum possible cost of one model call. Returns a
   *  Reservation, or a reason: "budget", "busy" or "disabled". */
  async reserve(
    amountUsd: number,
    limits: BudgetLimits,
    { maxConcurrent, ttl, purpose, model, now = nowSeconds() }: { maxConcurrent: number; ttl: number; purpose: string; model: string; now?: number },
  ): Promise<Reservation | "budget" | "busy" | "disabled"> {
    return this.write(async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock($1)", [LEDGER_LOCK]);
      const disabled = await tx.query<{ value: string }>("SELECT value FROM assistant_meta WHERE key = 'ai_admin_disabled'");
      if (disabled[0]?.value === "1") return "disabled";
      const status = await SqlStore.status(tx, limits, now, ttl);
      if (status.activeReservations >= maxConcurrent) return "busy";
      if (status.remainingUsd + 1e-12 < amountUsd) return "budget";
      const reservation = { id: randomUUID().replace(/-/g, ""), amountUsd: Math.round(amountUsd * 1e8) / 1e8 };
      await tx.query(
        "INSERT INTO assistant_usage (id, created_at, day, month, purpose, model, reserved_usd, status) VALUES ($1, $2, $3, $4, $5, $6, $7, 'reserved')",
        [reservation.id, now, utcDay(now), utcMonth(now), purpose, model, reservation.amountUsd],
      );
      return reservation;
    });
  }

  async settle(reservationId: string, actualUsd: number, tokens: { inputTokens: number; cachedTokens: number; outputTokens: number; reasoningTokens: number }): Promise<void> {
    await this.run((db) =>
      db.query(
        "UPDATE assistant_usage SET status = 'settled', actual_usd = $1, input_tokens = $2, cached_tokens = $3, output_tokens = $4, reasoning_tokens = $5, settled_at = $6 WHERE id = $7",
        [Math.round(actualUsd * 1e8) / 1e8, tokens.inputTokens, tokens.cachedTokens, tokens.outputTokens, tokens.reasoningTokens, nowSeconds(), reservationId],
      ),
    );
  }

  /** The call may have been billed but no usage was reported (timeout, disconnect,
   *  interrupted stream). The full reserved amount stays counted. */
  async markUnknown(reservationId: string): Promise<void> {
    await this.run((db) => db.query("UPDATE assistant_usage SET status = 'unknown', settled_at = $1 WHERE id = $2 AND status = 'reserved'", [nowSeconds(), reservationId]));
  }

  /** The provider rejected the request with an error response, which is not billed. */
  async release(reservationId: string): Promise<void> {
    await this.run((db) =>
      db.query("UPDATE assistant_usage SET status = 'released', actual_usd = 0, settled_at = $1 WHERE id = $2 AND status = 'reserved'", [nowSeconds(), reservationId]),
    );
  }

  async usageRows(): Promise<{ id: string; status: string; reservedUsd: number; actualUsd: number | null; purpose: string }[]> {
    const rows = await this.run((db) =>
      db.query<{ id: string; status: string; reserved_usd: unknown; actual_usd: unknown; purpose: string }>("SELECT id, status, reserved_usd, actual_usd, purpose FROM assistant_usage ORDER BY created_at"),
    );
    return rows.map((r) => ({ id: r.id, status: r.status, reservedUsd: toNumber(r.reserved_usd), actualUsd: r.actual_usd === null ? null : toNumber(r.actual_usd), purpose: r.purpose }));
  }

  // ----- circuit breaker (shared by every instance and visitor) -----
  async breakerState(fingerprint: string, now = nowSeconds()): Promise<BreakerState | null> {
    const rows = await this.run((db) =>
      db.query<{ category: string; persistent: boolean; until: unknown; fingerprint: string }>("SELECT category, persistent, until, fingerprint FROM assistant_breaker WHERE name = $1", [BREAKER_NAME]),
    );
    const row = rows[0];
    if (!row) return null;
    if (row.fingerprint !== fingerprint) {
      // A new API key or model was configured: give it a chance.
      await this.write(async (tx) => {
        await tx.query("DELETE FROM assistant_breaker WHERE name = $1 AND fingerprint = $2", [BREAKER_NAME, row.fingerprint]);
        await SqlStore.audit(tx, "breaker_cleared_config_change", { category: row.category });
      });
      return null;
    }
    const until = row.until === null ? null : toNumber(row.until);
    if (!row.persistent && until !== null && until <= now) return null;
    return { category: row.category, persistent: Boolean(row.persistent), until };
  }

  async openBreaker(category: string, { persistent, cooldownSeconds, fingerprint }: { persistent: boolean; cooldownSeconds: number; fingerprint: string }): Promise<void> {
    const now = nowSeconds();
    await this.write(async (tx) => {
      const existing = await tx.query<{ persistent: boolean }>("SELECT persistent FROM assistant_breaker WHERE name = $1 FOR UPDATE", [BREAKER_NAME]);
      if (existing[0]?.persistent && !persistent) return; // never downgrade a persistent failure
      await tx.query(
        `INSERT INTO assistant_breaker (name, category, persistent, opened_at, until, fingerprint) VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (name) DO UPDATE SET category = EXCLUDED.category, persistent = EXCLUDED.persistent, opened_at = EXCLUDED.opened_at,
         until = EXCLUDED.until, fingerprint = EXCLUDED.fingerprint`,
        [BREAKER_NAME, category, persistent, now, persistent ? null : now + cooldownSeconds, fingerprint],
      );
      await SqlStore.audit(tx, "breaker_opened", { category, persistent });
    });
  }

  async resetBreaker(actor: string): Promise<boolean> {
    return this.write(async (tx) => {
      const deleted = await tx.query("DELETE FROM assistant_breaker WHERE name = $1 RETURNING name", [BREAKER_NAME]);
      await SqlStore.audit(tx, "breaker_reset", { by: actor });
      return deleted.length > 0;
    });
  }

  // ----- rate limits -----
  /** Counts one event; returns false when the limit for this window is exceeded. */
  async hitRateLimit(key: string, windowSeconds: number, limit: number, now = nowSeconds()): Promise<boolean> {
    const window = Math.floor(now / windowSeconds) * windowSeconds;
    const rows = await this.run((db) =>
      db.query<{ count: unknown }>(
        "INSERT INTO assistant_rate (key, win, count) VALUES ($1, $2, 1) ON CONFLICT (key, win) DO UPDATE SET count = assistant_rate.count + 1 RETURNING count",
        [key, window],
      ),
    );
    if (Math.random() < 0.02) await this.run((db) => db.query("DELETE FROM assistant_rate WHERE win < $1", [Math.floor(now) - 86400])).catch(() => undefined);
    return toNumber(rows[0]?.count) <= limit;
  }

  // ----- Stop -----
  /** The learner pressed Stop. Shared through the database so it reaches the instance
   *  streaming the answer. */
  async requestStop(sid: string): Promise<void> {
    const now = nowSeconds();
    await this.run(async (db) => {
      await db.query("INSERT INTO assistant_stops (sid, requested_at) VALUES ($1, $2) ON CONFLICT (sid) DO UPDATE SET requested_at = EXCLUDED.requested_at", [sid, now]);
      await db.query("DELETE FROM assistant_stops WHERE requested_at < $1", [now - 3600]);
    });
  }

  async stopRequested(sid: string, since: number): Promise<boolean> {
    const rows = await this.run((db) => db.query<{ requested_at: unknown }>("SELECT requested_at FROM assistant_stops WHERE sid = $1", [sid]));
    return rows.length > 0 && toNumber(rows[0].requested_at) >= since;
  }

  async recentAudit(limit = 20): Promise<{ createdAt: number; kind: string; detail: unknown }[]> {
    const rows = await this.run((db) => db.query<{ created_at: unknown; kind: string; detail: string }>("SELECT created_at, kind, detail FROM assistant_audit ORDER BY id DESC LIMIT $1", [limit]));
    return rows.map((r) => ({ createdAt: toNumber(r.created_at), kind: r.kind, detail: JSON.parse(r.detail) }));
  }
}
