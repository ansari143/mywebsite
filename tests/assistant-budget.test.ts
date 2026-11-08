// Budget accounting, Stop, settings and verified links.
import OpenAI from "openai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configUnavailableReason, loadSettings } from "@/lib/assistant/config";
import { AiGateway, AiUnavailable, StopRequested } from "@/lib/assistant/gateway";
import { sanitizeModelText } from "@/lib/assistant/links";
import type { ModelClient, StreamEvent } from "@/lib/assistant/llm";
import { MemoryLimits, SqlStore } from "@/lib/assistant/store";
import { FakeModelClient, apiError, index, makeApp, makeSettings, messages, pgliteDb, request, start } from "./assistant/helpers";

const LIMITS = { dailyUsd: 1, monthlyUsd: 4 };
const reserveArgs = { maxConcurrent: 1000, ttl: 180, purpose: "t", model: "m" };

async function newStore(allowance = 0) {
  const store = new SqlStore(await pgliteDb());
  if (allowance) await store.seedInitialAllowance(allowance);
  return store;
}

async function drain(stream: AsyncGenerator<string>) {
  const out: string[] = [];
  for await (const text of stream) out.push(text);
  return out;
}

beforeEach(() => {
  vi.stubGlobal("fetch", () => Promise.reject(new Error("network access attempted during a test")));
});
afterEach(() => vi.unstubAllGlobals());

describe("budget ledger", () => {
  it("grants reservations atomically under concurrency", async () => {
    const db = await pgliteDb();
    const instances = [new SqlStore(db), new SqlStore(db), new SqlStore(db)]; // three "server instances"
    await instances[0].seedInitialAllowance(10);
    const outcomes = await Promise.all(Array.from({ length: 30 }, (_, i) => instances[i % 3].reserve(0.07, LIMITS, reserveArgs)));
    // $1.00 daily limit / $0.07 = 14 calls at most, however the requests interleave.
    expect(outcomes.filter((o) => typeof o !== "string")).toHaveLength(14);
    expect((await instances[1].budgetStatus(LIMITS)).spentTodayUsd).toBeLessThanOrEqual(1 + 1e-9);
  });

  it("applies the lowest remaining limit", async () => {
    const store = await newStore(0.1);
    expect((await store.budgetStatus({ dailyUsd: 0.25, monthlyUsd: 4 })).remainingUsd).toBeCloseTo(0.1, 9);
    await store.addAllowance(5, "more", "test");
    expect((await store.budgetStatus({ dailyUsd: 0.25, monthlyUsd: 4 })).remainingUsd).toBeCloseTo(0.25, 9);
    expect((await store.budgetStatus({ dailyUsd: 0.25, monthlyUsd: 0.05 })).remainingUsd).toBeCloseTo(0.05, 9);
  });

  it("never resets or re-applies the allowance after a redeploy", async () => {
    const db = await pgliteDb();
    const first = new SqlStore(db);
    expect(await first.seedInitialAllowance(1)).toBe(true);
    const reservation = await first.reserve(0.4, LIMITS, { ...reserveArgs, maxConcurrent: 5 });
    if (typeof reservation === "string") throw new Error(reservation);
    await first.settle(reservation.id, 0.4, { inputTokens: 1, cachedTokens: 0, outputTokens: 1, reasoningTokens: 0 });

    const restarted = new SqlStore(db); // a redeploy with the same or a changed setting
    expect(await restarted.seedInitialAllowance(1)).toBe(false);
    expect(await restarted.seedInitialAllowance(5)).toBe(false);
    const status = await restarted.budgetStatus(LIMITS);
    expect(status.totalAllowanceUsd).toBe(1);
    expect(status.spentTotalUsd).toBeCloseTo(0.4, 9);
    // A new month does not renew the total allowance.
    const nextMonth = Date.now() / 1000 + 40 * 86400;
    expect(await restarted.reserve(0.7, LIMITS, { ...reserveArgs, now: nextMonth })).toBe("budget");
    await restarted.addAllowance(1, "explicit top-up", "test");
    expect(typeof (await restarted.reserve(0.7, LIMITS, { ...reserveArgs, now: nextMonth }))).not.toBe("string");
    const kinds = (await restarted.recentAudit()).map((e) => e.kind);
    expect(kinds).toContain("allowance_added");
    expect(kinds).toContain("allowance_seeded");
  });

  it("counts unknown and reserved costs in full", async () => {
    const store = await newStore(1);
    const args = { ...reserveArgs, maxConcurrent: 5 };
    const a = await store.reserve(0.2, LIMITS, args);
    const b = await store.reserve(0.2, LIMITS, args);
    await store.reserve(0.2, LIMITS, args);
    if (typeof a === "string" || typeof b === "string") throw new Error("not reserved");
    await store.markUnknown(a.id); // e.g. the browser disconnected mid-stream
    await store.release(b.id); // the provider rejected the request: not billed
    const status = await store.budgetStatus(LIMITS);
    expect(status.spentTotalUsd).toBeCloseTo(0.4, 9); // a (unknown) + c (still reserved)
    expect(status.unknownCostCalls).toBe(1);
  });

  it("limits concurrent calls", async () => {
    const store = await newStore(1);
    expect(typeof (await store.reserve(0.01, LIMITS, { ...reserveArgs, maxConcurrent: 1 }))).not.toBe("string");
    expect(await store.reserve(0.01, LIMITS, { ...reserveArgs, maxConcurrent: 1 })).toBe("busy");
  });

  it("reserves the worst case for bounded input and output", async () => {
    const settings = makeSettings({ maxOutputTokens: 700 });
    const store = await newStore(1);
    const gateway = new AiGateway(settings, store, () => new FakeModelClient());
    await drain(gateway.streamText([{ role: "system", content: "x".repeat(2000) }, ...messages("explain rag")], { ipHash: "ip", calls: { count: 0 } }));
    const [row] = await store.usageRows();
    expect(row.reservedUsd).toBeGreaterThanOrEqual((1024 * 0.2 + 700 * 1.2) / 1e6);
    expect(row.actualUsd!).toBeLessThan(row.reservedUsd);
  });

  it("counts a stream abandoned mid-way conservatively", async () => {
    const store = await newStore(1);
    const gateway = new AiGateway(makeSettings(), store, () => new FakeModelClient());
    const stream = gateway.streamText(messages("explain"), { ipHash: "ip", calls: { count: 0 } });
    await stream.next();
    await stream.return(undefined); // the request was cancelled
    expect((await store.usageRows())[0].status).toBe("unknown");
  });

  it("bounds retries by the per-turn call limit", async () => {
    const store = await newStore(1);
    const fake = new FakeModelClient([["error", apiError(OpenAI.InternalServerError, 500)]]);
    const gateway = new AiGateway(makeSettings({ maxModelCallsPerTurn: 1, maxRetries: 2 }), store, () => fake);
    await expect(drain(gateway.streamText(messages("x"), { ipHash: "ip", calls: { count: 0 } }))).rejects.toBeInstanceOf(AiUnavailable);
    expect(fake.calls).toBe(1);
  });
});

class LongStream implements ModelClient {
  yielded = 0;
  closed = false;
  async *streamChat(_: unknown, { signal }: { signal: AbortSignal }): AsyncIterable<StreamEvent> {
    try {
      for (let i = 0; i < 200; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
        if (signal.aborted) throw new OpenAI.APIUserAbortError();
        this.yielded += 1;
        yield { type: "text", text: "word " };
      }
      yield { type: "usage", usage: { inputTokens: 100, cachedTokens: 0, outputTokens: 200, reasoningTokens: 0 } };
    } finally {
      this.closed = true;
    }
  }
  async completeJson(): Promise<never> {
    throw new Error("unused");
  }
}

describe("Stop", () => {
  it("ends the model stream early and keeps the reservation", async () => {
    const store = await newStore(1);
    const model = new LongStream();
    const gateway = new AiGateway(makeSettings(), store, () => model);
    const stopAt = Date.now() + 600;
    const shown: string[] = [];
    await expect(
      (async () => {
        for await (const text of gateway.streamText(messages("x"), { ipHash: "ip", calls: { count: 0 }, shouldStop: async () => Date.now() >= stopAt })) shown.push(text);
      })(),
    ).rejects.toBeInstanceOf(StopRequested);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(200);
    expect(model.closed).toBe(true); // the provider stream was closed early
    expect((await store.usageRows())[0].status).toBe("unknown");
  });

  it("stops when the browser disconnects", async () => {
    const store = await newStore(1);
    const model = new LongStream();
    const gateway = new AiGateway(makeSettings(), store, () => model);
    const disconnect = new AbortController();
    setTimeout(() => disconnect.abort(), 300);
    await expect(drain(gateway.streamText(messages("x"), { ipHash: "ip", calls: { count: 0 }, signal: disconnect.signal }))).rejects.toBeInstanceOf(StopRequested);
    expect(model.yielded).toBeLessThan(200);
    expect(model.closed).toBe(true);
  });

  it("scopes the Stop flag to one chat and one turn", async () => {
    for (const limits of [await newStore(), new MemoryLimits()]) {
      const started = Date.now() / 1000 - 1;
      expect(await limits.stopRequested("a", started)).toBe(false);
      await limits.requestStop("a");
      expect(await limits.stopRequested("a", started)).toBe(true);
      expect(await limits.stopRequested("b", started)).toBe(false);
      expect(await limits.stopRequested("a", Date.now() / 1000 + 1)).toBe(false); // an older Stop does not stop a new turn
    }
  });

  it("accepts Stop through the API", async () => {
    const app = await makeApp();
    const session = await start(app);
    const response = await app.handle(request("chat/stop", { body: { session } }), "chat/stop");
    expect(response.status).toBe(204);
  });
});

describe("settings", () => {
  it("disables AI for a model without a known price", () => {
    const base = { OPENAI_API_KEY: "sk-x", DATABASE_URL: "postgres://x", ASSISTANT_SECRET: "s".repeat(40), OPENAI_MODEL: "some-new-model" };
    expect(configUnavailableReason(loadSettings(base))).toBe("pricing_unknown");
    const priced = loadSettings({ ...base, AI_PRICE_INPUT_PER_MTOK: "0.3", AI_PRICE_OUTPUT_PER_MTOK: "2" });
    expect(configUnavailableReason(priced)).toBeNull();
    expect(priced.prices?.cachedInputPerMtok).toBe(0.3);
  });

  it("needs a key, a database and a strong secret for AI mode", () => {
    const full = { OPENAI_API_KEY: "sk-x", DATABASE_URL: "postgres://x", ASSISTANT_SECRET: "s".repeat(40) };
    expect(configUnavailableReason(loadSettings(full))).toBeNull();
    expect(configUnavailableReason(loadSettings({ ...full, OPENAI_API_KEY: "" }))).toBe("no_key");
    expect(configUnavailableReason(loadSettings({ ...full, DATABASE_URL: "" }))).toBe("no_database");
    expect(configUnavailableReason(loadSettings({ ...full, ASSISTANT_SECRET: "" }))).toBe("no_secret");
    expect(configUnavailableReason(loadSettings({ ...full, ASSISTANT_SECRET: "short" }))).toBe("no_secret");
    expect(configUnavailableReason(loadSettings({ ...full, AI_ENABLED: "false" }))).toBe("disabled");
  });

  it("rejects invalid limits", () => {
    expect(() => loadSettings({ AI_DAILY_BUDGET_USD: "-1" })).toThrow();
    expect(() => loadSettings({ AI_MAX_OUTPUT_TOKENS: "abc" })).toThrow();
  });
});

describe("verified links", () => {
  it("only trusts pages in the content index", () => {
    expect(index.resources.size).toBeGreaterThan(150);
    for (const resource of index.resources.values()) {
      expect(resource.url.startsWith("https://www.nishaglobaleducation.com")).toBe(true);
      expect(index.isTrustedUrl(resource.url)).toBe(true);
      expect(resource.next === null || index.resources.has(resource.next)).toBe(true);
      expect(resource.related.every((r) => index.resources.has(r))).toBe(true);
    }
    const lesson = index.resources.get("lesson:rag-explained")!.url;
    const text = `Read [our lesson](${lesson}) or [this](https://evil.example/rag) or https://evil.example and ${lesson}#why <script>x</script>`;
    const clean = sanitizeModelText(text, index);
    expect(clean).toContain(`[our lesson](${lesson})`);
    expect(clean).not.toContain("evil.example");
    expect(clean).not.toContain("<script>");
    expect(index.isTrustedUrl("https://www.nishaglobaleducation.com/not-a-page")).toBe(false);
    expect(index.isTrustedUrl("http://www.nishaglobaleducation.com/ai-skills-course")).toBe(false);
    expect(index.isTrustedUrl(`${lesson}?utm=x`)).toBe(false);
    expect(index.isTrustedUrl("javascript:alert(1)")).toBe(false);
  });
});
