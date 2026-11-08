"""Settings for the Nisha Global Learning Assistant, read from environment variables.

Every limit has a conservative default. See assistant/README.md for what each one does.
Secrets (OPENAI_API_KEY, ASSISTANT_ADMIN_TOKEN, ASSISTANT_PROXY_SECRET, ASSISTANT_SECRET)
are only ever read here and are never logged or returned by the API.
"""

from __future__ import annotations

import hashlib
import os
import secrets
from dataclasses import dataclass, field
from pathlib import Path

PACKAGE_DIR = Path(__file__).resolve().parent
SERVICE_DIR = PACKAGE_DIR.parent

# Standard-tier list prices in USD per 1M tokens: (input, cached input, output).
# Source: https://developers.openai.com/api/docs/pricing (checked November 2026).
# Prices change: override them with AI_PRICE_* variables. A model that is not listed here
# and has no AI_PRICE_* override never runs, because its cost could not be bounded.
MODEL_PRICES: dict[str, tuple[float, float, float]] = {
    "gpt-5.6-luna": (0.20, 0.02, 1.20),
    "gpt-5.4-nano": (0.20, 0.02, 1.25),
    "gpt-5-nano": (0.05, 0.005, 0.40),
    "gpt-5-mini": (0.25, 0.025, 2.00),
    "gpt-4o-mini": (0.15, 0.075, 0.60),
    "gpt-4.1-mini": (0.40, 0.10, 1.60),
}
DEFAULT_MODEL = "gpt-5.6-luna"


def _str(name: str, default: str | None = None) -> str | None:
    value = os.environ.get(name)
    if value is None or not value.strip():
        return default
    return value.strip()


def _float(name: str, default: float) -> float:
    value = _str(name)
    if value is None:
        return default
    try:
        number = float(value)
    except ValueError as error:
        raise ValueError(f"{name} must be a number") from error
    if number < 0:
        raise ValueError(f"{name} must not be negative")
    return number


def _int(name: str, default: int, minimum: int = 0) -> int:
    value = _str(name)
    if value is None:
        return default
    try:
        number = int(value)
    except ValueError as error:
        raise ValueError(f"{name} must be a whole number") from error
    if number < minimum:
        raise ValueError(f"{name} must be at least {minimum}")
    return number


def _bool(name: str, default: bool) -> bool:
    value = _str(name)
    if value is None:
        return default
    return value.lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Prices:
    input_per_mtok: float
    cached_input_per_mtok: float
    output_per_mtok: float


@dataclass(frozen=True)
class Settings:
    openai_api_key: str | None = field(default=None, repr=False)
    openai_model: str = DEFAULT_MODEL
    reasoning_effort: str | None = None
    ai_enabled: bool = True

    # Budget limits in USD. The lowest remaining one applies.
    monthly_budget_usd: float = 4.0
    daily_budget_usd: float = 0.25
    # Seeded into the allowance ledger once; later changes need the admin command.
    initial_total_allowance_usd: float = 0.0

    prices: Prices | None = None
    estimate_safety_factor: float = 1.25

    max_input_tokens: int = 3000
    max_output_tokens: int = 700
    max_model_calls_per_turn: int = 2
    max_retries: int = 1
    request_timeout_seconds: float = 30.0
    stream_deadline_seconds: float = 60.0
    max_concurrent_requests: int = 3
    reservation_ttl_seconds: int = 180

    session_message_limit: int = 20
    ip_ai_hourly_limit: int = 30
    ip_requests_per_minute: int = 40
    session_ttl_minutes: int = 60
    history_messages: int = 6

    transient_cooldown_seconds: int = 120
    rate_limit_cooldown_seconds: int = 60

    db_path: Path = SERVICE_DIR / "var" / "assistant.db"
    data_dir: Path = SERVICE_DIR / "data"
    production: bool = False
    proxy_secret: str | None = field(default=None, repr=False)
    admin_token: str | None = field(default=None, repr=False)
    hash_secret: str = field(default_factory=lambda: secrets.token_hex(32), repr=False)
    allowed_origins: tuple[str, ...] = ()

    @property
    def config_fingerprint(self) -> str:
        """Identifies the key and model without storing the key. A new key or model
        clears a persistent circuit breaker automatically."""
        material = f"{self.openai_api_key or ''}|{self.openai_model}"
        return hashlib.sha256(material.encode()).hexdigest()[:16]

    def unavailable_reason(self) -> str | None:
        """Why AI mode is off by configuration, or None if it may be used."""
        if not self.ai_enabled:
            return "disabled"
        if not self.openai_api_key:
            return "no_key"
        if self.prices is None:
            return "pricing_unknown"
        return None


def load_settings() -> Settings:
    model = _str("OPENAI_MODEL", DEFAULT_MODEL)
    listed = MODEL_PRICES.get(model)
    prices = None
    if listed or (_str("AI_PRICE_INPUT_PER_MTOK") and _str("AI_PRICE_OUTPUT_PER_MTOK")):
        price_in = _float("AI_PRICE_INPUT_PER_MTOK", listed[0] if listed else 0.0)
        price_out = _float("AI_PRICE_OUTPUT_PER_MTOK", listed[2] if listed else 0.0)
        # Unknown cached price: charge cached tokens at the full input price.
        price_cached = _float("AI_PRICE_CACHED_INPUT_PER_MTOK", listed[1] if listed else price_in)
        prices = Prices(price_in, price_cached, price_out)

    production = _str("ASSISTANT_ENV", "development") == "production"
    hash_secret = _str("ASSISTANT_SECRET")
    if production and not hash_secret:
        raise RuntimeError("ASSISTANT_SECRET is required when ASSISTANT_ENV=production")
    if production and not _str("ASSISTANT_PROXY_SECRET"):
        raise RuntimeError("ASSISTANT_PROXY_SECRET is required when ASSISTANT_ENV=production")

    db_path = Path(_str("ASSISTANT_DB_PATH", str(SERVICE_DIR / "var" / "assistant.db")))
    effort = _str("OPENAI_REASONING_EFFORT")
    return Settings(
        openai_api_key=_str("OPENAI_API_KEY"),
        openai_model=model,
        reasoning_effort=effort,
        ai_enabled=_bool("AI_ENABLED", True),
        monthly_budget_usd=_float("AI_MONTHLY_BUDGET_USD", 4.0),
        daily_budget_usd=_float("AI_DAILY_BUDGET_USD", 0.25),
        initial_total_allowance_usd=_float("AI_TOTAL_ALLOWANCE_USD", 0.0),
        prices=prices,
        estimate_safety_factor=max(1.0, _float("AI_ESTIMATE_SAFETY_FACTOR", 1.25)),
        max_input_tokens=_int("AI_MAX_INPUT_TOKENS", 3000, 500),
        max_output_tokens=_int("AI_MAX_OUTPUT_TOKENS", 700, 100),
        max_model_calls_per_turn=_int("AI_MAX_MODEL_CALLS_PER_TURN", 2, 1),
        max_retries=min(_int("AI_MAX_RETRIES", 1), 2),
        request_timeout_seconds=_float("AI_REQUEST_TIMEOUT_SECONDS", 30.0),
        stream_deadline_seconds=_float("AI_STREAM_DEADLINE_SECONDS", 60.0),
        max_concurrent_requests=_int("AI_MAX_CONCURRENT_REQUESTS", 3, 1),
        reservation_ttl_seconds=_int("AI_RESERVATION_TTL_SECONDS", 180, 30),
        session_message_limit=_int("AI_SESSION_MESSAGE_LIMIT", 20),
        ip_ai_hourly_limit=_int("AI_IP_HOURLY_LIMIT", 30),
        ip_requests_per_minute=_int("ASSISTANT_IP_REQUESTS_PER_MINUTE", 40, 1),
        session_ttl_minutes=_int("ASSISTANT_SESSION_TTL_MINUTES", 60, 5),
        history_messages=_int("AI_HISTORY_MESSAGES", 6),
        transient_cooldown_seconds=_int("AI_TRANSIENT_COOLDOWN_SECONDS", 120, 10),
        rate_limit_cooldown_seconds=_int("AI_RATE_LIMIT_COOLDOWN_SECONDS", 60, 5),
        db_path=db_path,
        data_dir=Path(_str("ASSISTANT_DATA_DIR", str(SERVICE_DIR / "data"))),
        production=production,
        proxy_secret=_str("ASSISTANT_PROXY_SECRET"),
        admin_token=_str("ASSISTANT_ADMIN_TOKEN"),
        hash_secret=hash_secret or secrets.token_hex(32),
        allowed_origins=tuple(o.strip() for o in (_str("ASSISTANT_ALLOWED_ORIGINS", "") or "").split(",") if o.strip()),
    )
