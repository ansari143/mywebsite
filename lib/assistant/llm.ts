// OpenAI access: streaming chat, structured practice questions, error classification and
// cost calculation. Only Chat Completions text generation is used. No tools, web search,
// file search, images, audio or embeddings are ever requested.

import OpenAI, { APIError } from "openai";
import type { Prices, Settings } from "@/lib/assistant/config";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type ErrorCategory =
  | "auth" // invalid, revoked or unauthorised key: persistent
  | "billing" // credits exhausted or spend/usage limit reached: persistent
  | "model" // model missing or parameters unsupported: persistent
  | "rate_limit" // too many requests: temporary
  | "server" // 5xx or overloaded: temporary, may retry once
  | "connection" // network failure: temporary, may retry once
  | "timeout" // no answer in time: temporary, never retried (may be billed)
  | "bad_request" // this request only
  | "unknown";

export const BILLING_CODES = new Set([
  "insufficient_quota",
  "credit_balance_exhausted",
  "organization_spend_limit_exceeded",
  "project_spend_limit_exceeded",
  "organization_usage_limit_exceeded",
  "billing_hard_limit_reached",
  "billing_not_active",
]);
const MODEL_CODES = new Set(["model_not_found", "unsupported_parameter", "unsupported_value", "model_not_available"]);

export type FailureInfo = {
  category: ErrorCategory;
  /** Account-wide until an admin reset or config change. */
  persistent: boolean;
  /** Opens the shared circuit breaker. */
  accountWide: boolean;
  /** A bounded retry is reasonable. */
  retryable: boolean;
  /** The provider may have processed (and billed) the request. */
  billedUnknown: boolean;
  retryAfter?: number | null;
};

/** Our own deadline for a whole call, treated like the SDK's timeout. */
export class DeadlineError extends Error {
  constructor() {
    super("deadline");
    this.name = "DeadlineError";
  }
}

function retryAfter(error: APIError): number | null {
  const value = error.headers?.get?.("retry-after");
  const seconds = value ? Number(value) : NaN;
  return Number.isFinite(seconds) ? seconds : null;
}

function codeAndType(error: APIError): [string, string] {
  const body = error.error as { code?: unknown; type?: unknown } | undefined;
  const code = String(error.code ?? body?.code ?? "").toLowerCase();
  const type = String(error.type ?? body?.type ?? "").toLowerCase();
  return [code, type];
}

const info = (category: ErrorCategory, persistent: boolean, accountWide: boolean, retryable: boolean, billedUnknown: boolean, after: number | null = null): FailureInfo => ({
  category,
  persistent,
  accountWide,
  retryable,
  billedUnknown,
  retryAfter: after,
});

export function classifyError(error: unknown): FailureInfo {
  if (error instanceof DeadlineError || error instanceof OpenAI.APIConnectionTimeoutError) return info("timeout", false, true, false, true);
  if (error instanceof OpenAI.APIConnectionError) return info("connection", false, true, true, true);
  if (!(error instanceof OpenAI.APIError)) return info("unknown", false, true, false, true);
  const [code, type] = codeAndType(error);
  if (error instanceof OpenAI.AuthenticationError || error instanceof OpenAI.PermissionDeniedError) return info("auth", true, true, false, false);
  if (error instanceof OpenAI.RateLimitError) {
    if (BILLING_CODES.has(code) || type === "insufficient_quota") return info("billing", true, true, false, false);
    return info("rate_limit", false, true, false, false, retryAfter(error));
  }
  if (error instanceof OpenAI.NotFoundError) return info("model", true, true, false, false);
  if (error instanceof OpenAI.BadRequestError) {
    if (MODEL_CODES.has(code) || error.param === "model") return info("model", true, true, false, false);
    return info("bad_request", false, false, false, false);
  }
  if (typeof error.status === "number" && error.status >= 500) return info("server", false, true, true, true, retryAfter(error));
  return info("unknown", false, true, false, true);
}

export type Usage = {
  inputTokens: number;
  cachedTokens: number;
  /** Includes reasoning tokens, which are billed as output. */
  outputTokens: number;
  reasoningTokens: number;
};

export function usageFromOpenAI(usage: OpenAI.CompletionUsage | null | undefined): Usage | null {
  if (!usage) return null;
  return {
    inputTokens: Number(usage.prompt_tokens ?? 0),
    cachedTokens: Number(usage.prompt_tokens_details?.cached_tokens ?? 0),
    outputTokens: Number(usage.completion_tokens ?? 0),
    reasoningTokens: Number(usage.completion_tokens_details?.reasoning_tokens ?? 0),
  };
}

export function usageCost(usage: Usage, prices: Prices): number {
  const cached = Math.min(usage.cachedTokens, usage.inputTokens);
  return ((usage.inputTokens - cached) * prices.inputPerMtok + cached * prices.cachedInputPerMtok + usage.outputTokens * prices.outputPerMtok) / 1_000_000;
}

/** A deliberately high estimate of input tokens: one token per two UTF-8 bytes (real
 *  English text is about four characters per token) plus per-message overhead. */
export function estimateTokens(messages: ChatMessage[]): number {
  return messages.reduce((total, m) => total + Math.ceil(Buffer.byteLength(m.content, "utf8") / 2) + 8, 0) + 16;
}

export function maxCallCost(inputTokens: number, maxOutputTokens: number, settings: Settings): number {
  if (!settings.prices) throw new Error("prices unknown");
  const raw = (inputTokens * settings.prices.inputPerMtok + maxOutputTokens * settings.prices.outputPerMtok) / 1_000_000;
  return raw * settings.estimateSafetyFactor;
}

export type StreamEvent = { type: "text"; text: string } | { type: "usage"; usage: Usage | null };

export interface ModelClient {
  streamChat(messages: ChatMessage[], options: { maxOutputTokens: number; signal: AbortSignal }): AsyncIterable<StreamEvent>;
  completeJson(messages: ChatMessage[], options: { schema: Record<string, unknown>; maxOutputTokens: number; signal: AbortSignal }): Promise<{ text: string; usage: Usage | null }>;
}

/** Thin wrapper over the official SDK. SDK retries are off: retries are decided by the
 *  gateway, bounded, and each one is reserved against the budget separately. */
export class OpenAIModelClient implements ModelClient {
  private client: OpenAI;

  constructor(private settings: Settings) {
    this.client = new OpenAI({ apiKey: settings.openaiApiKey ?? "", maxRetries: 0, timeout: settings.requestTimeoutSeconds * 1000 });
  }

  private extra(): { reasoning_effort?: OpenAI.ReasoningEffort } {
    return this.settings.reasoningEffort ? { reasoning_effort: this.settings.reasoningEffort as OpenAI.ReasoningEffort } : {};
  }

  async *streamChat(messages: ChatMessage[], { maxOutputTokens, signal }: { maxOutputTokens: number; signal: AbortSignal }): AsyncIterable<StreamEvent> {
    const stream = await this.client.chat.completions.create(
      {
        model: this.settings.openaiModel,
        messages,
        max_completion_tokens: maxOutputTokens,
        stream: true,
        stream_options: { include_usage: true },
        store: false,
        ...this.extra(),
      },
      { signal },
    );
    try {
      for await (const chunk of stream) {
        const delta = chunk.choices?.[0]?.delta?.content;
        if (delta) yield { type: "text", text: delta };
        if (chunk.usage) yield { type: "usage", usage: usageFromOpenAI(chunk.usage) };
      }
    } finally {
      stream.controller.abort(); // closes the provider connection if we stopped early
    }
  }

  async completeJson(messages: ChatMessage[], { schema, maxOutputTokens, signal }: { schema: Record<string, unknown>; maxOutputTokens: number; signal: AbortSignal }) {
    const response = await this.client.chat.completions.create(
      {
        model: this.settings.openaiModel,
        messages,
        max_completion_tokens: maxOutputTokens,
        response_format: { type: "json_schema", json_schema: { name: "practice_question", strict: true, schema } },
        store: false,
        ...this.extra(),
      },
      { signal },
    );
    return { text: response.choices?.[0]?.message?.content ?? "", usage: usageFromOpenAI(response.usage) };
  }
}
