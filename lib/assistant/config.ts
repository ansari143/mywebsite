// Settings for the Nisha Global Learning Assistant, read from server environment variables.
//
// Every limit has a conservative default (see docs/learning-assistant.md). Secrets
// (OPENAI_API_KEY, ASSISTANT_SECRET, ASSISTANT_ADMIN_TOKEN, DATABASE_URL) are only read
// here and are never logged or returned by the API. None of them uses NEXT_PUBLIC_.

import { createHash } from "node:crypto";

export type Prices = { inputPerMtok: number; cachedInputPerMtok: number; outputPerMtok: number };

// Standard-tier list prices in USD per 1M tokens: [input, cached input, output].
// Source: https://developers.openai.com/api/docs/pricing (checked November 2026).
// Prices change: override them with AI_PRICE_* variables. A model that is not listed here
// and has no AI_PRICE_* override never runs, because its cost could not be bounded.
export const MODEL_PRICES: Record<string, [number, number, number]> = {
  "gpt-5.6-luna": [0.2, 0.02, 1.2],
  "gpt-5.4-nano": [0.2, 0.02, 1.25],
  "gpt-5-nano": [0.05, 0.005, 0.4],
  "gpt-5-mini": [0.25, 0.025, 2.0],
  "gpt-4o-mini": [0.15, 0.075, 0.6],
  "gpt-4.1-mini": [0.4, 0.1, 1.6],
};
export const DEFAULT_MODEL = "gpt-5.6-luna";

// Used only when ASSISTANT_SECRET is not set. Chats still work, but AI mode stays off,
// because a published key would let anyone edit their own session counters.
export const FALLBACK_SECRET = "nisha-assistant-resource-mode-only";

export type Settings = {
  openaiApiKey: string | null;
  openaiModel: string;
  reasoningEffort: string | null;
  aiEnabled: boolean;
  databaseUrl: string | null;

  /** Budget limits in USD. The lowest remaining one applies. */
  monthlyBudgetUsd: number;
  dailyBudgetUsd: number;
  /** Added to the allowance ledger once; later changes need the admin command. */
  initialTotalAllowanceUsd: number;

  prices: Prices | null;
  estimateSafetyFactor: number;

  maxInputTokens: number;
  maxOutputTokens: number;
  maxModelCallsPerTurn: number;
  maxRetries: number;
  requestTimeoutSeconds: number;
  streamDeadlineSeconds: number;
  maxConcurrentRequests: number;
  reservationTtlSeconds: number;

  sessionMessageLimit: number;
  ipAiHourlyLimit: number;
  ipRequestsPerMinute: number;
  sessionTtlMinutes: number;
  historyMessages: number;

  transientCooldownSeconds: number;
  rateLimitCooldownSeconds: number;

  secret: string;
  secretConfigured: boolean;
  adminToken: string | null;
};

type Env = Record<string, string | undefined>;

function str(env: Env, name: string): string | null {
  const value = env[name];
  return value && value.trim() ? value.trim() : null;
}

function num(env: Env, name: string, fallback: number, minimum = 0): number {
  const value = str(env, name);
  if (value === null) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error(`${name} must be a number`);
  if (number < minimum) throw new Error(`${name} must be at least ${minimum}`);
  return number;
}

function int(env: Env, name: string, fallback: number, minimum = 0): number {
  const number = num(env, name, fallback, minimum);
  if (!Number.isInteger(number)) throw new Error(`${name} must be a whole number`);
  return number;
}

function bool(env: Env, name: string, fallback: boolean): boolean {
  const value = str(env, name);
  return value === null ? fallback : ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

export function loadSettings(env: Env = process.env): Settings {
  const model = str(env, "OPENAI_MODEL") ?? DEFAULT_MODEL;
  const listed = MODEL_PRICES[model];
  let prices: Prices | null = null;
  if (listed || (str(env, "AI_PRICE_INPUT_PER_MTOK") && str(env, "AI_PRICE_OUTPUT_PER_MTOK"))) {
    const input = num(env, "AI_PRICE_INPUT_PER_MTOK", listed?.[0] ?? 0);
    const output = num(env, "AI_PRICE_OUTPUT_PER_MTOK", listed?.[2] ?? 0);
    // Unknown cached price: charge cached tokens at the full input price.
    const cached = num(env, "AI_PRICE_CACHED_INPUT_PER_MTOK", listed?.[1] ?? input);
    prices = { inputPerMtok: input, cachedInputPerMtok: cached, outputPerMtok: output };
  }
  const secret = str(env, "ASSISTANT_SECRET");
  return {
    openaiApiKey: str(env, "OPENAI_API_KEY"),
    openaiModel: model,
    reasoningEffort: str(env, "OPENAI_REASONING_EFFORT"),
    aiEnabled: bool(env, "AI_ENABLED", true),
    databaseUrl: str(env, "DATABASE_URL"),
    monthlyBudgetUsd: num(env, "AI_MONTHLY_BUDGET_USD", 4),
    dailyBudgetUsd: num(env, "AI_DAILY_BUDGET_USD", 0.25),
    initialTotalAllowanceUsd: num(env, "AI_TOTAL_ALLOWANCE_USD", 0),
    prices,
    estimateSafetyFactor: Math.max(1, num(env, "AI_ESTIMATE_SAFETY_FACTOR", 1.25)),
    maxInputTokens: int(env, "AI_MAX_INPUT_TOKENS", 3000, 500),
    maxOutputTokens: int(env, "AI_MAX_OUTPUT_TOKENS", 700, 100),
    maxModelCallsPerTurn: int(env, "AI_MAX_MODEL_CALLS_PER_TURN", 2, 1),
    maxRetries: Math.min(int(env, "AI_MAX_RETRIES", 1), 2),
    requestTimeoutSeconds: num(env, "AI_REQUEST_TIMEOUT_SECONDS", 30, 1),
    streamDeadlineSeconds: num(env, "AI_STREAM_DEADLINE_SECONDS", 60, 5),
    maxConcurrentRequests: int(env, "AI_MAX_CONCURRENT_REQUESTS", 3, 1),
    reservationTtlSeconds: int(env, "AI_RESERVATION_TTL_SECONDS", 180, 30),
    sessionMessageLimit: int(env, "AI_SESSION_MESSAGE_LIMIT", 20),
    ipAiHourlyLimit: int(env, "AI_IP_HOURLY_LIMIT", 30),
    ipRequestsPerMinute: int(env, "ASSISTANT_IP_REQUESTS_PER_MINUTE", 40, 1),
    sessionTtlMinutes: int(env, "ASSISTANT_SESSION_TTL_MINUTES", 60, 5),
    historyMessages: int(env, "AI_HISTORY_MESSAGES", 6),
    transientCooldownSeconds: int(env, "AI_TRANSIENT_COOLDOWN_SECONDS", 120, 10),
    rateLimitCooldownSeconds: int(env, "AI_RATE_LIMIT_COOLDOWN_SECONDS", 60, 5),
    secret: secret ?? FALLBACK_SECRET,
    secretConfigured: Boolean(secret && secret.length >= 32),
    adminToken: str(env, "ASSISTANT_ADMIN_TOKEN"),
  };
}

/** Identifies the key and model without storing the key. A new key or model clears a
 *  persistent circuit breaker automatically. */
export function configFingerprint(settings: Settings): string {
  return createHash("sha256").update(`${settings.openaiApiKey ?? ""}|${settings.openaiModel}`).digest("hex").slice(0, 16);
}

/** Why AI mode is off by configuration, or null if it may be used. */
export function configUnavailableReason(settings: Settings): string | null {
  if (!settings.aiEnabled) return "disabled";
  if (!settings.openaiApiKey) return "no_key";
  if (!settings.prices) return "pricing_unknown";
  if (!settings.databaseUrl) return "no_database";
  if (!settings.secretConfigured) return "no_secret";
  return null;
}
