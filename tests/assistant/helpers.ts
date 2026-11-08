// Test fixtures for the learning assistant. No test ever calls OpenAI: model calls go to
// FakeModelClient, the database is an in-memory Postgres (PGlite), and fetch is blocked.

import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import OpenAI, { type APIError } from "openai";
import { loadSettings, type Settings } from "@/lib/assistant/config";
import { ContentIndex, type RawContentIndex } from "@/lib/assistant/content";
import { AiGateway, OfflineGateway } from "@/lib/assistant/gateway";
import type { ChatMessage, ModelClient, StreamEvent, Usage } from "@/lib/assistant/llm";
import { QuestionBank, type RawQuestionBank } from "@/lib/assistant/questions";
import { createAssistant } from "@/lib/assistant/service";
import { MemoryLimits, SqlStore, type Db } from "@/lib/assistant/store";

const DATA = path.join(process.cwd(), "data", "assistant");
export const index = new ContentIndex(JSON.parse(readFileSync(path.join(DATA, "content-index.json"), "utf8")) as RawContentIndex);
export const bank = new QuestionBank(JSON.parse(readFileSync(path.join(DATA, "question-bank.json"), "utf8")) as RawQuestionBank);

export const TEST_SECRET = "test-secret-that-is-at-least-32-characters-long";

export function makeSettings(overrides: Partial<Settings> = {}): Settings {
  return {
    ...loadSettings({
      OPENAI_API_KEY: "sk-test-not-a-real-key",
      OPENAI_MODEL: "gpt-5.6-luna",
      DATABASE_URL: "postgres://test",
      ASSISTANT_SECRET: TEST_SECRET,
      AI_TOTAL_ALLOWANCE_USD: "1",
    }),
    ...overrides,
  };
}

let shared: Promise<PGlite> | null = null;

/** An empty Postgres database. Starting PGlite is slow, so one instance per test file is
 *  reused and wiped; `fresh` gives a private instance (for tests that close it). */
export async function pgliteDb({ fresh = false } = {}): Promise<Db & { close: () => Promise<void> }> {
  const pg = fresh ? await PGlite.create() : await (shared ??= PGlite.create());
  if (!fresh) await pg.exec("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  const wrap = (runner: { query: PGlite["query"] }): Db["query"] => async (sql, params = []) => (await runner.query(sql, params as unknown[])).rows as never;
  return {
    query: wrap(pg),
    transaction: (fn) => pg.transaction((tx) => fn({ query: wrap(tx), transaction: () => Promise.reject(new Error("nested")) })),
    close: () => (fresh ? pg.close() : Promise.resolve()),
  };
}

export function apiError(
  Kind: abstract new (...args: never[]) => APIError,
  status: number,
  { code, type, param, headers }: { code?: string; type?: string; param?: string; headers?: Record<string, string> } = {},
) {
  const body = { message: "provider detail that must never reach learners", type, code, param };
  return new (Kind as unknown as new (s: number, e: object, m: string, h: Headers) => APIError)(status, body, "provider detail that must never reach learners", new Headers(headers));
}

export const timeoutError = () => new OpenAI.APIConnectionTimeoutError();
export const connectionError = () => new OpenAI.APIConnectionError({ message: "connection reset" });

type Step = "ok" | "no_usage" | ["error", unknown] | ["partial", unknown] | ["json", unknown];

/** Scripted model. Each call takes the next script entry (default "ok"). */
export class FakeModelClient implements ModelClient {
  calls = 0;
  constructor(public script: Step[] = []) {}

  private next(): Step {
    this.calls += 1;
    return this.script.shift() ?? "ok";
  }

  async *streamChat(): AsyncIterable<StreamEvent> {
    const step = this.next();
    if (Array.isArray(step) && step[0] === "error") throw step[1];
    if (Array.isArray(step) && step[0] === "partial") {
      yield { type: "text", text: "RAG means retrieval" };
      throw step[1];
    }
    for (const piece of ["**RAG** lets a model ", "answer from your documents [1]. ", "See [evil](https://evil.example/x)."]) yield { type: "text", text: piece };
    if (step !== "no_usage") yield { type: "usage", usage: { inputTokens: 900, cachedTokens: 100, outputTokens: 120, reasoningTokens: 0 } };
  }

  async completeJson(): Promise<{ text: string; usage: Usage | null }> {
    const step = this.next();
    if (Array.isArray(step) && step[0] === "error") throw step[1];
    const data =
      Array.isArray(step) && step[0] === "json"
        ? step[1]
        : { question: "What does a vector database store?", options: ["Embeddings", "Invoices", "Passwords", "Videos"], correct_index: 0, explanation: "It stores embeddings for similarity search." };
    return { text: JSON.stringify(data), usage: { inputTokens: 300, cachedTokens: 0, outputTokens: 80, reasoningTokens: 0 } };
  }
}

export type TestApp = Awaited<ReturnType<typeof makeApp>>;

/** The assistant wired like production, with a fake model and an in-memory database.
 *  database: false builds it exactly as the site runs without DATABASE_URL. */
export async function makeApp({ script, database = true, freshDb = false, ...overrides }: Partial<Settings> & { script?: Step[]; database?: boolean; freshDb?: boolean } = {}) {
  const settings = makeSettings({ ...overrides, ...(database ? {} : { databaseUrl: null }) });
  const fake = new FakeModelClient(script);
  const created = { count: 0 };
  const db = database ? await pgliteDb({ fresh: freshDb }) : null;
  const store = db ? new SqlStore(db) : null;
  if (store) await store.seedInitialAllowance(settings.initialTotalAllowanceUsd);
  const gateway = store
    ? new AiGateway(settings, store, () => {
        created.count += 1;
        return fake;
      })
    : new OfflineGateway("no_database");
  const assistant = createAssistant({ settings, index, bank, gateway, store, limits: store ?? new MemoryLimits() });
  return { ...assistant, settings, fake, created, store: store!, db };
}

let ipCounter = 0;
export function request(path: string, { method = "POST", body, headers = {}, ip }: { method?: string; body?: unknown; headers?: Record<string, string>; ip?: string } = {}) {
  return new Request(`https://www.nishaglobaleducation.com/api/assistant/${path}`, {
    method,
    headers: {
      host: "www.nishaglobaleducation.com",
      "sec-fetch-site": "same-origin",
      "x-forwarded-for": ip ?? "203.0.113.7",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
      ...headers,
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}
export const uniqueIp = () => `198.51.100.${++ipCounter % 250}`;

export type Event = [string, Record<string, unknown>];

export function parseSse(raw: string): Event[] {
  const events: Event[] = [];
  for (const block of raw.trim().split("\n\n")) {
    let name = "";
    let data: Record<string, unknown> = {};
    for (const line of block.split("\n")) {
      if (line.startsWith("event: ")) name = line.slice(7);
      else if (line.startsWith("data: ")) data = JSON.parse(line.slice(6));
    }
    if (name) events.push([name, data]);
  }
  return events;
}

export async function start(app: TestApp, body?: Record<string, unknown>, ip?: string): Promise<string> {
  const response = await app.handle(request("session", { body: body ?? {}, ip }), "session");
  if (response.status !== 200) throw new Error(`session ${response.status} ${await response.text()}`);
  return ((await response.json()) as { token: string }).token;
}

/** One chat turn. Returns the events, the raw stream, and the next session token. */
export async function turn(app: TestApp, session: string, body: Record<string, unknown>, ip?: string) {
  const response = await app.handle(request("chat", { body: { ...body, session }, ip }), "chat");
  const raw = await response.text();
  if (response.status !== 200) throw new Error(`chat ${response.status} ${raw}`);
  const events = parseSse(raw);
  const done = events.find(([name]) => name === "done")?.[1] as { session?: string } | undefined;
  return { events, raw, session: done?.session ?? session };
}

export const names = (events: Event[]) => events.map(([name]) => name);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = Record<string, any>;

export function first(events: Event[], name: string): Loose {
  const found = events.find(([event]) => event === name);
  if (!found) throw new Error(`no ${name} event in ${names(events).join(", ")}`);
  return found[1];
}

export const messages = (...contents: string[]): ChatMessage[] => contents.map((content) => ({ role: "user", content }));
