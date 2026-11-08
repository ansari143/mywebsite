// The only path to a paid model call.
//
// Before every call (including a retry) the gateway checks configuration, the admin
// switch, the shared circuit breaker, per-visitor limits and the budget, then atomically
// reserves the call's maximum possible cost. After the call it settles the reservation
// with the provider's reported usage, or keeps the full reservation when usage is unknown.

import { configFingerprint, configUnavailableReason, type Settings } from "@/lib/assistant/config";
import {
  DeadlineError,
  classifyError,
  estimateTokens,
  maxCallCost,
  usageCost,
  type ChatMessage,
  type FailureInfo,
  type ModelClient,
  type Usage,
} from "@/lib/assistant/llm";
import { StorageError, type BudgetLimits, type Reservation, type SqlStore } from "@/lib/assistant/store";

/** AI mode cannot be used for this request. `reason` is internal and never shown. */
export class AiUnavailable extends Error {
  constructor(
    readonly reason: string,
    readonly afterOutput = false,
  ) {
    super(reason);
    this.name = "AiUnavailable";
  }
}

/** The learner pressed Stop or closed the connection. */
export class StopRequested extends Error {
  constructor() {
    super("stopped");
    this.name = "StopRequested";
  }
}

/** Model calls made in one graph turn (each attempt counts). */
export type TurnCalls = { count: number };

export type CallOptions = {
  ipHash: string;
  calls: TurnCalls;
  purpose?: string;
  /** Checked every half second; true once the learner pressed Stop. */
  shouldStop?: () => Promise<boolean>;
  /** Aborted when the browser disconnects. */
  signal?: AbortSignal;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface Gateway {
  unavailableReason(sessionAiCalls?: number): Promise<string | null>;
  streamText(messages: ChatMessage[], options: CallOptions): AsyncGenerator<string>;
  completeJson(messages: ChatMessage[], schema: Record<string, unknown>, options: CallOptions & { maxOutputTokens: number }): Promise<unknown>;
}

/** Used when there is no database: accounting is impossible, so AI mode is always off. */
export class OfflineGateway implements Gateway {
  constructor(private reason: string) {}

  async unavailableReason() {
    return this.reason;
  }

  // eslint-disable-next-line require-yield
  async *streamText(): AsyncGenerator<string> {
    throw new AiUnavailable(this.reason);
  }

  async completeJson(): Promise<unknown> {
    throw new AiUnavailable(this.reason);
  }
}

export class AiGateway implements Gateway {
  private client: ModelClient | null = null;

  constructor(
    private settings: Settings,
    private store: SqlStore,
    private clientFactory: () => ModelClient,
  ) {}

  private get limits(): BudgetLimits {
    return { dailyUsd: this.settings.dailyBudgetUsd, monthlyUsd: this.settings.monthlyBudgetUsd };
  }

  private model(): ModelClient {
    this.client ??= this.clientFactory();
    return this.client;
  }

  /** Cheap checks with no paid call. null means AI mode may be tried. */
  async unavailableReason(sessionAiCalls = 0): Promise<string | null> {
    const reason = configUnavailableReason(this.settings);
    if (reason) return reason;
    try {
      if (await this.store.aiAdminDisabled()) return "admin_disabled";
      if (await this.store.breakerState(configFingerprint(this.settings))) return "breaker";
      if (sessionAiCalls >= this.settings.sessionMessageLimit) return "session_limit";
      const smallestCall = maxCallCost(200, this.settings.maxOutputTokens, this.settings);
      if ((await this.store.budgetStatus(this.limits, this.settings.reservationTtlSeconds)).remainingUsd < smallestCall) return "budget";
    } catch {
      return "storage";
    }
    return null;
  }

  private async reserve(messages: ChatMessage[], purpose: string, ipHash: string, calls: TurnCalls, maxOutputTokens: number): Promise<Reservation> {
    if (calls.count >= this.settings.maxModelCallsPerTurn) throw new AiUnavailable("turn_limit");
    const reason = await this.unavailableReason();
    if (reason) throw new AiUnavailable(reason);
    const inputTokens = estimateTokens(messages);
    if (inputTokens > this.settings.maxInputTokens) throw new AiUnavailable("input_too_large");
    const amount = maxCallCost(inputTokens, maxOutputTokens, this.settings);
    let result: Reservation | string;
    try {
      if (!(await this.store.hitRateLimit(`ai:${ipHash}`, 3600, this.settings.ipAiHourlyLimit))) throw new AiUnavailable("ip_limit");
      result = await this.store.reserve(amount, this.limits, {
        maxConcurrent: this.settings.maxConcurrentRequests,
        ttl: this.settings.reservationTtlSeconds,
        purpose,
        model: this.settings.openaiModel,
      });
    } catch (error) {
      if (error instanceof AiUnavailable) throw error;
      throw new AiUnavailable("storage");
    }
    if (typeof result === "string") throw new AiUnavailable(result);
    calls.count += 1;
    return result;
  }

  private async settle(reservation: Reservation, usage: Usage | null): Promise<void> {
    try {
      if (!usage) await this.store.markUnknown(reservation.id);
      else await this.store.settle(reservation.id, usageCost(usage, this.settings.prices!), usage);
    } catch {
      // The reservation stays counted at its full amount.
    }
  }

  private async recordFailure(reservation: Reservation, failure: FailureInfo, usage: Usage | null, final: boolean): Promise<void> {
    try {
      if (usage) await this.settle(reservation, usage);
      else if (failure.billedUnknown) await this.store.markUnknown(reservation.id);
      else await this.store.release(reservation.id);
      if (failure.accountWide && (failure.persistent || final)) {
        const cooldown =
          failure.category === "rate_limit"
            ? Math.min(600, Math.max(5, failure.retryAfter ?? this.settings.rateLimitCooldownSeconds))
            : this.settings.transientCooldownSeconds;
        await this.store.openBreaker(failure.category, { persistent: failure.persistent, cooldownSeconds: cooldown, fingerprint: configFingerprint(this.settings) });
      }
    } catch (error) {
      if (!(error instanceof StorageError)) throw error;
    }
  }

  private async backoff(attempt: number, failure: FailureInfo) {
    const delay = failure.retryAfter ?? 0.5 * 2 ** attempt;
    await sleep((Math.min(4, delay) + Math.random() * 0.25) * 1000);
  }

  /** Watches Stop, disconnects and the deadline for one call; aborts `controller`. */
  private watch(controller: AbortController, { shouldStop, signal }: CallOptions) {
    const state = { stopped: false, timedOut: false };
    const stop = () => {
      state.stopped = true;
      controller.abort();
    };
    if (signal?.aborted) stop();
    signal?.addEventListener("abort", stop);
    const deadline = setTimeout(() => {
      state.timedOut = true;
      controller.abort();
    }, this.settings.streamDeadlineSeconds * 1000);
    let checking = false;
    const poll = shouldStop
      ? setInterval(async () => {
          if (checking || controller.signal.aborted) return;
          checking = true;
          try {
            if (await shouldStop()) stop();
          } catch {
            // A failed check never stops an answer.
          } finally {
            checking = false;
          }
        }, 500)
      : null;
    const dispose = () => {
      clearTimeout(deadline);
      if (poll) clearInterval(poll);
      signal?.removeEventListener("abort", stop);
      controller.abort(); // always close the provider connection
    };
    return { state, dispose };
  }

  /** Yields answer text. Throws AiUnavailable before any text (the caller falls back) or
   *  with afterOutput=true if the stream broke after text was shown. Throws StopRequested
   *  when the learner pressed Stop or disconnected. */
  async *streamText(messages: ChatMessage[], options: CallOptions): AsyncGenerator<string> {
    const { ipHash, calls, purpose = "explain" } = options;
    for (let attempt = 0; ; ) {
      const reservation = await this.reserve(messages, purpose, ipHash, calls, this.settings.maxOutputTokens);
      const controller = new AbortController();
      const { state, dispose } = this.watch(controller, options);
      let produced = false;
      let usage: Usage | null = null;
      let settled = false;
      let failure: FailureInfo;
      try {
        for await (const event of this.model().streamChat(messages, { maxOutputTokens: this.settings.maxOutputTokens, signal: controller.signal })) {
          if (state.stopped) throw new StopRequested();
          if (event.type === "text") {
            produced = true;
            yield event.text;
          } else {
            usage = event.usage;
          }
        }
        if (state.stopped) throw new StopRequested();
        await this.settle(reservation, usage);
        settled = true;
        return;
      } catch (error) {
        if (state.stopped || error instanceof StopRequested) {
          // Generation stops here; the provider may still bill what it produced.
          await this.settle(reservation, usage);
          settled = true;
          throw new StopRequested();
        }
        failure = classifyError(state.timedOut ? new DeadlineError() : error);
        const canRetry = failure.retryable && !produced && attempt < this.settings.maxRetries && calls.count < this.settings.maxModelCallsPerTurn;
        await this.recordFailure(reservation, failure, usage, !canRetry);
        settled = true;
        if (!canRetry) throw new AiUnavailable(failure.category, produced);
      } finally {
        dispose();
        // The consumer stopped reading (for example the request was cancelled).
        if (!settled) await this.settle(reservation, usage);
      }
      attempt += 1;
      await this.backoff(attempt, failure);
    }
  }

  async completeJson(messages: ChatMessage[], schema: Record<string, unknown>, options: CallOptions & { maxOutputTokens: number }): Promise<unknown> {
    const { ipHash, calls, purpose = "practice_question", maxOutputTokens } = options;
    for (let attempt = 0; ; ) {
      const reservation = await this.reserve(messages, purpose, ipHash, calls, maxOutputTokens);
      const controller = new AbortController();
      const { state, dispose } = this.watch(controller, options);
      let result: { text: string; usage: Usage | null };
      try {
        result = await this.model().completeJson(messages, { schema, maxOutputTokens, signal: controller.signal });
      } catch (error) {
        if (state.stopped) {
          await this.settle(reservation, null);
          throw new StopRequested();
        }
        const failure = classifyError(state.timedOut ? new DeadlineError() : error);
        const canRetry = failure.retryable && attempt < this.settings.maxRetries && calls.count < this.settings.maxModelCallsPerTurn;
        await this.recordFailure(reservation, failure, null, !canRetry);
        if (!canRetry) throw new AiUnavailable(failure.category);
        attempt += 1;
        await this.backoff(attempt, failure);
        continue;
      } finally {
        dispose();
      }
      await this.settle(reservation, result.usage);
      try {
        return JSON.parse(result.text);
      } catch {
        throw new AiUnavailable("invalid_output");
      }
    }
  }
}
