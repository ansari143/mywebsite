// HTTP API for the Nisha Global Learning Assistant, served at /api/assistant/* on the
// website itself (see app/api/assistant/[...path]/route.ts).
//
// Learner endpoints (same-origin only):
//     POST /session      start a chat; returns an encrypted session token
//     POST /chat         one turn; answers as a server-sent event stream
//     POST /chat/stop    stop the answer being written
// Admin endpoints (Authorization: Bearer ASSISTANT_ADMIN_TOKEN; 404 when it is not set):
//     GET /admin/status, POST /admin/breaker/reset, POST /admin/ai, POST /admin/allowance

import { createHmac, timingSafeEqual } from "node:crypto";
import { configFingerprint, configUnavailableReason, type Settings } from "@/lib/assistant/config";
import type { ContentIndex } from "@/lib/assistant/content";
import type { Gateway } from "@/lib/assistant/gateway";
import { RECURSION_LIMIT, RESOURCE_NOTICE, buildGraph, type ChatRequest } from "@/lib/assistant/graph";
import type { QuestionBank } from "@/lib/assistant/questions";
import { SessionCodec, newSessionData, type SessionData } from "@/lib/assistant/session";
import type { Limits, SqlStore } from "@/lib/assistant/store";

const GENERIC_ERROR = "Sorry, something went wrong. Please try again.";
const GREETING = "Hi! What would you like to learn today?";
const STARTERS = [
  { label: "Explain a topic", action: "message:explain" },
  { label: "Find a lesson", action: "message:find" },
  { label: "Practise questions", action: "message:practice" },
];
const MAX_BODY_BYTES = 64 * 1024;

const ACTIONS = ["message", "practice_topic", "answer", "next", "reveal", "self_check", "stop_practice"] as const;
const INTENTS = ["explain", "find", "practice"] as const;
const LANGUAGES = ["en", "hi", "hinglish"] as const;
const LEVELS = ["beginner", "intermediate", "advanced"] as const;

export type AssistantDeps = {
  settings: Settings;
  index: ContentIndex;
  bank: QuestionBank;
  gateway: Gateway;
  /** Present only with DATABASE_URL. */
  store: SqlStore | null;
  /** Rate limits and Stop flags: the store when there is one, otherwise in memory. */
  limits: Limits;
};

class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(detail);
  }
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const noContent = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

function sse(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

/** Strict body parsing: unknown fields, wrong types and over-long text are rejected. */
function parseChat(body: Record<string, unknown>): { session: string; request: ChatRequest } {
  const allowed = new Set(["session", "action", "text", "intent", "value", "language", "level"]);
  for (const key of Object.keys(body)) if (!allowed.has(key)) throw new HttpError(422, "invalid request");
  const optional = (key: string, max: number) => {
    const value = body[key];
    if (value === undefined || value === null) return null;
    if (typeof value !== "string" || value.length > max) throw new HttpError(422, "invalid request");
    return value;
  };
  const enumOrNull = <T extends string>(key: string, values: readonly T[]): T | null => {
    const value = body[key];
    if (value === undefined || value === null) return null;
    if (!isOneOf(values, value)) throw new HttpError(422, "invalid request");
    return value;
  };
  if (typeof body.session !== "string") throw new HttpError(401, "session_expired");
  return {
    session: body.session,
    request: {
      action: enumOrNull("action", ACTIONS) ?? "message",
      text: optional("text", 1000),
      intent: enumOrNull("intent", INTENTS),
      value: optional("value", 100),
      language: enumOrNull("language", LANGUAGES),
      level: enumOrNull("level", LEVELS),
    },
  };
}

function sameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function createAssistant({ settings, index, bank, gateway, store, limits }: AssistantDeps) {
  const graph = buildGraph({ settings, index, bank, gateway });
  const codec = new SessionCodec(settings.secret, settings.sessionTtlMinutes * 60);

  function ipHash(request: Request): string {
    const ip = (request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown").split(",")[0].trim().slice(0, 64);
    return createHmac("sha256", settings.secret).update(ip).digest("hex").slice(0, 32);
  }

  async function guard(request: Request): Promise<string> {
    if (!sameOrigin(request)) throw new HttpError(403, "forbidden");
    const hash = ipHash(request);
    let allowed = true;
    try {
      allowed = await limits.hitRateLimit(`req:${hash}`, 60, settings.ipRequestsPerMinute);
    } catch {
      // A failed counter never blocks learning.
    }
    if (!allowed) throw new HttpError(429, "Too many requests. Please wait a minute and try again.");
    return hash;
  }

  async function readBody(request: Request): Promise<Record<string, unknown>> {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) throw new HttpError(413, "too large");
    if (!text.trim()) return {};
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      throw new HttpError(422, "invalid request");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(422, "invalid request");
    return body as Record<string, unknown>;
  }

  async function startSession(request: Request): Promise<Response> {
    await guard(request);
    const body = await readBody(request);
    for (const key of Object.keys(body)) if (key !== "language" && key !== "level") throw new HttpError(422, "invalid request");
    const data = newSessionData();
    if (body.language !== undefined) {
      if (!isOneOf(LANGUAGES, body.language)) throw new HttpError(422, "invalid request");
      data.prefs.language = body.language;
    }
    if (body.level !== undefined) {
      if (!isOneOf(LEVELS, body.level)) throw new HttpError(422, "invalid request");
      data.prefs.level = body.level;
    }
    const reason = await gateway.unavailableReason();
    return json({
      token: codec.seal(SessionCodec.newId(), data),
      ttlSeconds: settings.sessionTtlMinutes * 60,
      aiAvailable: reason === null,
      notice: reason === null ? null : RESOURCE_NOTICE,
      greeting: GREETING,
      starters: STARTERS,
    });
  }

  async function stop(request: Request): Promise<Response> {
    await guard(request);
    const opened = codec.open((await readBody(request)).session);
    if (opened) await limits.requestStop(opened.sid).catch(() => undefined);
    return noContent();
  }

  async function chat(request: Request): Promise<Response> {
    const hash = await guard(request);
    const { session, request: turn } = parseChat(await readBody(request));
    const opened = codec.open(session);
    if (!opened) return json({ detail: "session_expired" }, 401);
    const { sid } = opened;
    const original = structuredClone(opened.data);
    const started = Date.now() / 1000;
    const cancel = new AbortController();
    const onAbort = () => cancel.abort();
    request.signal?.addEventListener("abort", onAbort);
    const shouldStop = async () => limits.stopRequested(sid, started);
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const write = (event: string, data: unknown) => {
          if (!cancel.signal.aborted) controller.enqueue(encoder.encode(sse(event, data)));
        };
        let finalSession: SessionData | null = null;
        try {
          const input = { request: turn, session: opened.data, ipHash: hash, calls: { count: 0 }, shouldStop, signal: cancel.signal };
          const events = await graph.stream(input, { streamMode: ["custom", "values"], recursionLimit: RECURSION_LIMIT, signal: cancel.signal });
          for await (const [mode, chunk] of events as AsyncIterable<[string, unknown]>) {
            if (mode === "custom") {
              const { event, data } = chunk as { event: string; data: unknown };
              write(event, data);
            } else if (chunk && typeof chunk === "object" && "session" in chunk) {
              finalSession = (chunk as { session: SessionData }).session;
            }
          }
        } catch {
          if (!cancel.signal.aborted) write("error", { message: GENERIC_ERROR });
        }
        write("done", { session: codec.seal(sid, finalSession ?? original) });
        request.signal?.removeEventListener("abort", onAbort);
        try {
          controller.close();
        } catch {
          // already closed by the browser
        }
      },
      cancel() {
        cancel.abort();
      },
    });
    return new Response(stream, {
      headers: {
        "content-type": "text/event-stream; charset=utf-8",
        // no-transform stops compression from buffering the stream, so text appears as it
        // is written and Stop takes effect immediately.
        "cache-control": "no-store, no-transform",
        "x-accel-buffering": "no",
      },
    });
  }

  // ----- admin -----
  function admin(request: Request): SqlStore {
    if (!settings.adminToken) throw new HttpError(404, "not found");
    const supplied = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    if (!safeEqual(supplied, settings.adminToken)) throw new HttpError(401, "unauthorised");
    if (!store) throw new HttpError(503, "no database configured");
    return store;
  }

  async function adminRoute(request: Request, path: string): Promise<Response> {
    const db = admin(request);
    if (path === "admin/status" && request.method === "GET") return json(await adminStatusData(settings, db));
    if (path === "admin/breaker/reset" && request.method === "POST") return json({ reset: await db.resetBreaker("http-admin") });
    const body = await readBody(request);
    if (path === "admin/ai" && request.method === "POST") {
      if (typeof body.enabled !== "boolean") throw new HttpError(422, "invalid request");
      await db.setAiAdminEnabled(body.enabled, "http-admin");
      return json({ enabled: body.enabled });
    }
    if (path === "admin/allowance" && request.method === "POST") {
      const amount = Number(body.amount_usd);
      if (!(amount > 0 && amount <= 100)) throw new HttpError(422, "amount_usd must be between 0 and 100");
      const total = await db.addAllowance(amount, typeof body.note === "string" ? body.note : "", "http-admin");
      return json({ total_allowance_usd: Math.round(total * 1e6) / 1e6 });
    }
    throw new HttpError(404, "not found");
  }

  async function handle(request: Request, path: string): Promise<Response> {
    try {
      if (path === "health" && request.method === "GET") return json({ ok: true, resources: index.resources.size });
      if (path === "session" && request.method === "POST") return await startSession(request);
      if (path === "chat" && request.method === "POST") return await chat(request);
      if (path === "chat/stop" && request.method === "POST") return await stop(request);
      if (path.startsWith("admin/")) return await adminRoute(request, path);
      return json({ detail: "not found" }, 404);
    } catch (error) {
      if (error instanceof HttpError) return json({ detail: error.detail }, error.status);
      return json({ detail: GENERIC_ERROR }, 500); // never leak internals
    }
  }

  return { handle };
}

export async function adminStatusData(settings: Settings, store: SqlStore) {
  const limits = { dailyUsd: settings.dailyBudgetUsd, monthlyUsd: settings.monthlyBudgetUsd };
  const budget = await store.budgetStatus(limits, settings.reservationTtlSeconds);
  const breaker = await store.breakerState(configFingerprint(settings));
  const seeded = (await store.allowanceEvents()).filter((e) => e.source === "initial-config");
  const r = (n: number) => Math.round(n * 1e6) / 1e6;
  return {
    model: settings.openaiModel,
    key_configured: Boolean(settings.openaiApiKey),
    ai_enabled_env: settings.aiEnabled,
    ai_disabled_by_admin: await store.aiAdminDisabled(),
    config_unavailable_reason: configUnavailableReason(settings),
    breaker,
    budget: {
      daily_limit_usd: settings.dailyBudgetUsd,
      monthly_limit_usd: settings.monthlyBudgetUsd,
      total_allowance_usd: r(budget.totalAllowanceUsd),
      spent_today_usd: r(budget.spentTodayUsd),
      spent_month_usd: r(budget.spentMonthUsd),
      spent_total_usd: r(budget.spentTotalUsd),
      remaining_usd: r(budget.remainingUsd),
      active_reservations: budget.activeReservations,
      calls_with_unknown_cost: budget.unknownCostCalls,
    },
    initial_allowance_note:
      seeded.length && Math.abs(seeded[0].amountUsd - settings.initialTotalAllowanceUsd) > 1e-9
        ? "AI_TOTAL_ALLOWANCE_USD differs from the amount seeded at first start; it is only applied once. Use add-allowance to add credit."
        : null,
    recent_events: await store.recentAudit(10),
    note: "This is the application's own accounting, not the provider's credit balance. Other use of the same OpenAI account is not included.",
  };
}
