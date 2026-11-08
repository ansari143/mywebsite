// AI mode, resource mode and automatic fallback.
import OpenAI from "openai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configFingerprint } from "@/lib/assistant/config";
import { RESOURCE_NOTICE } from "@/lib/assistant/graph";
import { apiError, connectionError, first, makeApp, names, request, start, timeoutError, turn, uniqueIp, type Event, type TestApp } from "./assistant/helpers";

const LEAK_WORDS = ["provider detail", "quota", "credit", "api key", "sk-test", "401", "429", "openai"];

function assertNoLeaks(raw: string) {
  const lowered = raw.toLowerCase();
  for (const word of LEAK_WORDS) expect(lowered, `learner stream contains ${word}`).not.toContain(word);
}

const modes = (events: Event[]) => events.filter(([n]) => n === "mode").map(([, d]) => d.mode);
const later = (seconds: number) => Date.now() / 1000 + seconds;

beforeEach(() => {
  vi.stubGlobal("fetch", () => Promise.reject(new Error("network access attempted during a test")));
});
afterEach(() => vi.unstubAllGlobals());

describe("resource mode", () => {
  it("works without a key and makes no model calls", async () => {
    const app = await makeApp({ openaiApiKey: null });
    const response = await app.handle(request("session", { body: {} }), "session");
    const session = (await response.json()) as { token: string; aiAvailable: boolean; notice: string; greeting: string; starters: { label: string }[] };
    expect(session.aiAvailable).toBe(false);
    expect(session.notice).toBe(RESOURCE_NOTICE);
    expect(session.greeting).toBe("Hi! What would you like to learn today?");
    expect(session.starters.map((s) => s.label)).toEqual(["Explain a topic", "Find a lesson", "Practise questions"]);

    const { events, raw } = await turn(app, session.token, { text: "What is RAG?" });
    expect(first(events, "mode")).toEqual({ mode: "resource", notice: RESOURCE_NOTICE });
    const message = first(events, "message");
    expect(message.label).toBe("From our lessons");
    expect(message.markdown).toContain("RAG");
    const cards = first(events, "resources").items as { url: string }[];
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.every((c) => c.url.startsWith("https://www.nishaglobaleducation.com/"))).toBe(true);
    expect(names(events)).not.toContain("text");
    expect(names(events)).not.toContain("final");
    expect(app.created.count).toBe(0);
    expect(await app.store.usageRows()).toEqual([]);
    assertNoLeaks(raw);
  });

  it("runs without any database, exactly as the site does with no DATABASE_URL", async () => {
    const app = await makeApp({ database: false });
    const token = await start(app);
    const { events } = await turn(app, token, { text: "Explain RAG" });
    expect(first(events, "mode").mode).toBe("resource");
    const practice = await turn(app, token, { action: "practice_topic", value: "ai-course" });
    expect(first(practice.events, "practice_question")).toBeTruthy();
    expect(app.fake.calls).toBe(0);
  });

  it("stays on when AI is disabled by configuration", async () => {
    const app = await makeApp({ aiEnabled: false });
    const { events } = await turn(app, await start(app), { text: "Explain embeddings" });
    expect(first(events, "mode").mode).toBe("resource");
    expect(app.fake.calls).toBe(0);
  });

  it("needs a real ASSISTANT_SECRET for AI mode", async () => {
    const app = await makeApp({ secretConfigured: false });
    const { events } = await turn(app, await start(app), { text: "Explain embeddings" });
    expect(first(events, "mode").mode).toBe("resource");
    expect(app.fake.calls).toBe(0);
  });

  it("finds lessons without the model", async () => {
    const app = await makeApp();
    const { events } = await turn(app, await start(app), { text: "find lessons on prompt engineering" });
    const items = first(events, "resources").items as { title: string }[];
    expect(items.some((item) => item.title.includes("Prompt"))).toBe(true);
    expect(app.fake.calls).toBe(0);
  });
});

describe("AI mode", () => {
  it("streams, settles usage and strips unverified links", async () => {
    const app = await makeApp();
    const { events } = await turn(app, await start(app), { text: "Explain RAG simply" });
    expect(first(events, "mode")).toEqual({ mode: "ai", label: "AI explanation" });
    const streamed = events.filter(([n]) => n === "text").map(([, d]) => d.delta).join("");
    expect(streamed).toContain("RAG");
    const final = first(events, "final");
    expect(final.interrupted).toBe(false);
    expect(final.text).not.toContain("evil.example");
    expect(final.text).toContain("evil");
    const rows = await app.store.usageRows();
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe("settled");
    // 800 uncached + 100 cached input, 120 output at gpt-5.6-luna prices
    expect(rows[0].actualUsd).toBeCloseTo((800 * 0.2 + 100 * 0.02 + 120 * 1.2) / 1e6, 12);
    expect(rows[0].reservedUsd).toBeGreaterThanOrEqual(rows[0].actualUsd!);
    expect(app.fake.calls).toBe(1);
  });

  it("falls back on an invalid key and stops all paid calls until a reset", async () => {
    const app = await makeApp({ script: [["error", apiError(OpenAI.AuthenticationError, 401, { code: "invalid_api_key" })]] });
    const { events, raw } = await turn(app, await start(app), { text: "What is RAG?" });
    expect(modes(events)).toEqual(["ai", "resource"]);
    expect(first(events, "message").label).toBe("From our lessons"); // same question, stored content
    assertNoLeaks(raw);
    expect((await app.store.usageRows())[0].status).toBe("released"); // rejected requests are not billed

    const other = await start(app, {}, uniqueIp());
    expect(first((await turn(app, other, { text: "What are embeddings?" })).events, "mode").mode).toBe("resource");
    expect(app.fake.calls).toBe(1);
    const session = await (await app.handle(request("session", { body: {} }), "session")).json();
    expect(session.aiAvailable).toBe(false);
    const breaker = await app.store.breakerState(configFingerprint(app.settings), later(1e7));
    expect(breaker).toMatchObject({ persistent: true, category: "auth" });

    expect(await app.store.resetBreaker("test")).toBe(true);
    expect(first((await turn(app, other, { text: "What are embeddings?" })).events, "mode").mode).toBe("ai");
    expect(app.fake.calls).toBe(2);
  });

  it.each([
    ["credit_balance_exhausted", undefined],
    ["insufficient_quota", "insufficient_quota"],
    [undefined, "insufficient_quota"],
    ["project_spend_limit_exceeded", undefined],
    ["organization_usage_limit_exceeded", undefined],
  ])("treats billing error %s / %s as persistent", async (code, type) => {
    const app = await makeApp({ script: [["error", apiError(OpenAI.RateLimitError, 429, { code, type })]] });
    const { events, raw } = await turn(app, await start(app), { text: "Explain tokens" });
    expect(modes(events)).toHaveLength(2);
    expect(first(events, "message")).toBeTruthy();
    assertNoLeaks(raw);
    expect(await app.store.breakerState(configFingerprint(app.settings), later(1e7))).toMatchObject({ persistent: true, category: "billing" });
    await turn(app, await start(app), { text: "Explain tokens again" });
    expect(app.fake.calls).toBe(1); // no retry loop, no further paid calls
  });

  it("uses a shared cooldown for a temporary rate limit, without retrying", async () => {
    const app = await makeApp({ script: [["error", apiError(OpenAI.RateLimitError, 429, { code: "rate_limit_exceeded", headers: { "retry-after": "7" } })]] });
    const { events } = await turn(app, await start(app), { text: "Explain tokens" });
    expect(first(events, "message")).toBeTruthy();
    expect(app.fake.calls).toBe(1);
    const breaker = await app.store.breakerState(configFingerprint(app.settings));
    expect(breaker).toMatchObject({ persistent: false, category: "rate_limit" });
    expect(breaker!.until! - Date.now() / 1000).toBeGreaterThanOrEqual(5);
    expect(breaker!.until! - Date.now() / 1000).toBeLessThanOrEqual(8);
    await turn(app, await start(app), { text: "Explain prompts" });
    expect(app.fake.calls).toBe(1);
    expect(await app.store.breakerState(configFingerprint(app.settings), later(8))).toBeNull();
  });

  it("retries a server error once, with separate reservations", async () => {
    const app = await makeApp({ script: [["error", apiError(OpenAI.InternalServerError, 503, { code: "server_is_overloaded" })], "ok"] });
    const { events } = await turn(app, await start(app), { text: "Explain RAG" });
    expect(first(events, "final").text).toBeTruthy();
    expect(app.fake.calls).toBe(2);
    expect((await app.store.usageRows()).map((r) => r.status)).toEqual(["unknown", "settled"]);
  }, 15_000);

  it("never retries a timeout and counts it conservatively", async () => {
    const app = await makeApp({ script: [["error", timeoutError()]] });
    const { events, raw } = await turn(app, await start(app), { text: "Explain RAG" });
    expect(first(events, "message").label).toBe("From our lessons");
    expect(app.fake.calls).toBe(1);
    const [row] = await app.store.usageRows();
    expect(row.status).toBe("unknown");
    expect(row.reservedUsd).toBeGreaterThan(0);
    assertNoLeaks(raw);
    expect(await app.store.breakerState(configFingerprint(app.settings))).toMatchObject({ persistent: false });
  });

  it("keeps partial text after an interruption and lists related pages separately", async () => {
    const app = await makeApp({ script: [["partial", connectionError()]] });
    const { events, raw } = await turn(app, await start(app), { text: "Explain RAG" });
    const order = names(events);
    expect(order).toContain("text");
    expect(order).toContain("interrupted");
    const final = first(events, "final");
    expect(final).toMatchObject({ interrupted: true, text: "RAG means retrieval" });
    expect(order.indexOf("interrupted")).toBeLessThan(order.indexOf("resources"));
    expect(first(events, "resources").title).toMatch(/^Related pages/);
    expect(order).not.toContain("message"); // the partial answer is not silently replaced
    expect(app.fake.calls).toBe(1);
    expect((await app.store.usageRows())[0].status).toBe("unknown");
    assertNoLeaks(raw);
  });

  it("treats a missing model as persistent", async () => {
    const app = await makeApp({ script: [["error", apiError(OpenAI.NotFoundError, 404, { code: "model_not_found" })]] });
    await turn(app, await start(app), { text: "Explain RAG" });
    expect(await app.store.breakerState(configFingerprint(app.settings))).toMatchObject({ persistent: true, category: "model" });
  });

  it("clears a persistent breaker when the key or model changes", async () => {
    const app = await makeApp({ script: [["error", apiError(OpenAI.AuthenticationError, 401)]] });
    await turn(app, await start(app), { text: "Explain RAG" });
    expect(await app.store.breakerState(configFingerprint(app.settings))).not.toBeNull();
    const rotated = { ...app.settings, openaiApiKey: "sk-new-key" };
    expect(configFingerprint(rotated)).not.toBe(configFingerprint(app.settings));
    expect(await app.store.breakerState(configFingerprint(rotated))).toBeNull();
  });

  it("limits AI per chat and per visitor IP", async () => {
    const app = await makeApp({ sessionMessageLimit: 1 });
    let token = await start(app);
    token = (await turn(app, token, { text: "Explain RAG" })).session;
    const limited = await turn(app, token, { text: "Explain embeddings" });
    expect(String(first(limited.events, "mode").notice).toLowerCase()).toContain("limit");
    expect(app.fake.calls).toBe(1);
    expect(first((await turn(app, await start(app), { text: "Explain embeddings" })).events, "mode").mode).toBe("ai");

    const ipApp = await makeApp({ ipAiHourlyLimit: 1 });
    await turn(ipApp, await start(ipApp), { text: "Explain RAG" });
    const { events } = await turn(ipApp, await start(ipApp), { text: "Explain embeddings" });
    expect(modes(events)).toEqual(["ai", "resource"]);
    expect(ipApp.fake.calls).toBe(1);
    expect(await ipApp.store.breakerState(configFingerprint(ipApp.settings))).toBeNull(); // a visitor limit, not account-wide
  });

  it("uses resource mode with a zero allowance", async () => {
    const app = await makeApp({ initialTotalAllowanceUsd: 0 });
    const session = await (await app.handle(request("session", { body: {} }), "session")).json();
    expect(session.aiAvailable).toBe(false);
    const { events } = await turn(app, session.token, { text: "Explain RAG" });
    expect(first(events, "mode").mode).toBe("resource");
    expect(app.fake.calls).toBe(0);
  });

  it("obeys the admin kill switch", async () => {
    const app = await makeApp();
    await app.store.setAiAdminEnabled(false, "test");
    expect(first((await turn(app, await start(app), { text: "Explain RAG" })).events, "mode").mode).toBe("resource");
    await app.store.setAiAdminEnabled(true, "test");
    expect(first((await turn(app, await start(app), { text: "Explain RAG" })).events, "mode").mode).toBe("ai");
  });

  it("falls back to resource mode when the database fails", async () => {
    const app = await makeApp({ freshDb: true });
    await app.db!.close();
    const session = await (await app.handle(request("session", { body: {} }), "session")).json();
    expect(session.aiAvailable).toBe(false);
    const { events } = await turn(app, session.token, { text: "What is RAG?" });
    expect(first(events, "mode").mode).toBe("resource");
    const practice = await turn(app, session.token, { action: "practice_topic", value: "ai-course" });
    expect(first(practice.events, "practice_question")).toBeTruthy();
    expect(app.fake.calls).toBe(0);
  });

  it("never shows provider errors to learners", async () => {
    const app: TestApp = await makeApp({ script: [["error", apiError(OpenAI.PermissionDeniedError, 403)]] });
    const { raw } = await turn(app, await start(app), { text: "Explain RAG" });
    expect(raw).not.toContain("provider detail");
  });
});
