"""The only path to a paid model call.

Before every call (including a retry) the gateway checks configuration, the admin switch,
the shared circuit breaker, per-visitor limits and the budget, then atomically reserves
the call's maximum possible cost. After the call it settles the reservation with the
provider's reported usage, or keeps the full reservation when usage is unknown.
"""

from __future__ import annotations

import asyncio
import json
import random
from dataclasses import dataclass
import time
from typing import AsyncIterator, Callable

from .config import Settings
from .llm import (
    ErrorCategory,
    FailureInfo,
    ModelClient,
    StreamUsage,
    TextDelta,
    Usage,
    classify_error,
    estimate_tokens,
    max_call_cost,
    usage_cost,
)
from .storage import BudgetLimits, Reservation, Storage, StorageError


class AiUnavailable(Exception):
    """AI mode cannot be used for this request. `reason` is internal and never shown."""

    def __init__(self, reason: str, *, after_output: bool = False):
        super().__init__(reason)
        self.reason = reason
        self.after_output = after_output


@dataclass
class TurnCalls:
    """Model calls made in one graph turn (each attempt counts)."""

    count: int = 0


class AiGateway:
    def __init__(self, settings: Settings, storage: Storage, client_factory: Callable[[], ModelClient]):
        self.settings = settings
        self.storage = storage
        self._client_factory = client_factory
        self._client: ModelClient | None = None

    @property
    def limits(self) -> BudgetLimits:
        return BudgetLimits(daily_usd=self.settings.daily_budget_usd, monthly_usd=self.settings.monthly_budget_usd)

    def _client_instance(self) -> ModelClient:
        if self._client is None:
            self._client = self._client_factory()
        return self._client

    def unavailable_reason(self, *, session_ai_calls: int = 0) -> str | None:
        """Cheap checks with no paid call. None means AI mode may be tried."""
        reason = self.settings.unavailable_reason()
        if reason:
            return reason
        try:
            if self.storage.ai_admin_disabled():
                return "admin_disabled"
            if self.storage.breaker_state(self.settings.config_fingerprint):
                return "breaker"
            if session_ai_calls >= self.settings.session_message_limit:
                return "session_limit"
            smallest_call = max_call_cost(200, self.settings.max_output_tokens, self.settings)
            if self.storage.budget_status(self.limits, self.settings.reservation_ttl_seconds).remaining_usd < smallest_call:
                return "budget"
        except StorageError:
            return "storage"
        return None

    def _reserve(self, messages: list[dict[str, str]], purpose: str, ip_hash: str, calls: TurnCalls, max_output_tokens: int) -> Reservation:
        if calls.count >= self.settings.max_model_calls_per_turn:
            raise AiUnavailable("turn_limit")
        reason = self.unavailable_reason()
        if reason:
            raise AiUnavailable(reason)
        input_tokens = estimate_tokens(messages)
        if input_tokens > self.settings.max_input_tokens:
            raise AiUnavailable("input_too_large")
        amount = max_call_cost(input_tokens, max_output_tokens, self.settings)
        try:
            if not self.storage.hit_rate_limit(f"ai:{ip_hash}", 3600, self.settings.ip_ai_hourly_limit):
                raise AiUnavailable("ip_limit")
            result = self.storage.reserve(
                amount,
                self.limits,
                max_concurrent=self.settings.max_concurrent_requests,
                ttl=self.settings.reservation_ttl_seconds,
                purpose=purpose,
                model=self.settings.openai_model,
            )
        except StorageError as error:
            raise AiUnavailable("storage") from error
        if isinstance(result, str):
            raise AiUnavailable(result)
        calls.count += 1
        return result

    def _settle(self, reservation: Reservation, usage: Usage | None) -> None:
        try:
            if usage is None:
                self.storage.mark_unknown(reservation.id)
            else:
                assert self.settings.prices is not None
                self.storage.settle(
                    reservation.id,
                    usage_cost(usage, self.settings.prices),
                    input_tokens=usage.input_tokens,
                    cached_tokens=usage.cached_tokens,
                    output_tokens=usage.output_tokens,
                    reasoning_tokens=usage.reasoning_tokens,
                )
        except StorageError:
            pass  # the reservation stays counted at its full amount

    def _record_failure(self, reservation: Reservation, info: FailureInfo, usage: Usage | None, *, final: bool) -> None:
        try:
            if usage is not None:
                self._settle(reservation, usage)
            elif info.billed_unknown:
                self.storage.mark_unknown(reservation.id)
            else:
                self.storage.release(reservation.id)
            if info.account_wide and (info.persistent or final):
                if info.category == ErrorCategory.RATE_LIMIT:
                    cooldown = min(600.0, max(5.0, info.retry_after or self.settings.rate_limit_cooldown_seconds))
                else:
                    cooldown = float(self.settings.transient_cooldown_seconds)
                self.storage.open_breaker(info.category.value, persistent=info.persistent, cooldown_seconds=cooldown, fingerprint=self.settings.config_fingerprint)
        except StorageError:
            pass

    async def _backoff(self, attempt: int, info: FailureInfo) -> None:
        delay = info.retry_after if info.retry_after is not None else 0.5 * (2**attempt)
        await asyncio.sleep(min(4.0, delay) + random.uniform(0, 0.25))

    async def stream_text(
        self,
        messages: list[dict[str, str]],
        *,
        ip_hash: str,
        calls: TurnCalls,
        purpose: str = "explain",
        should_stop: Callable[[], bool] | None = None,
    ) -> AsyncIterator[str]:
        """Yields answer text. Raises AiUnavailable before any text (caller falls back) or
        with after_output=True if the stream broke after text was shown. Raises
        StopRequested when `should_stop` reports that the learner pressed Stop."""
        attempt = 0
        while True:
            reservation = self._reserve(messages, purpose, ip_hash, calls, self.settings.max_output_tokens)
            produced = False
            usage: Usage | None = None
            done = False
            next_stop_check = time.monotonic() + 0.5
            try:
                async with asyncio.timeout(self.settings.stream_deadline_seconds):
                    stream = self._client_instance().stream_chat(messages, max_output_tokens=self.settings.max_output_tokens)
                    try:
                        async for event in stream:
                            if isinstance(event, TextDelta):
                                produced = True
                                yield event.text
                            elif isinstance(event, StreamUsage):
                                usage = event.usage
                            if should_stop and time.monotonic() >= next_stop_check:
                                next_stop_check = time.monotonic() + 0.5
                                if should_stop():
                                    raise StopRequested()
                    finally:
                        await stream.aclose()  # closes the provider connection
                self._settle(reservation, usage)
                done = True
                return
            except StopRequested:
                # Generation stops here; the provider may still bill what it produced.
                self._settle(reservation, usage)
                done = True
                raise
            except (asyncio.CancelledError, GeneratorExit):
                # The learner stopped or disconnected. The provider may still bill the call.
                self._settle(reservation, usage)
                done = True
                raise
            except Exception as error:  # noqa: BLE001 - every provider failure is classified
                info = classify_error(TimeoutErrorWrapper.wrap(error))
                can_retry = info.retryable and not produced and attempt < self.settings.max_retries and calls.count < self.settings.max_model_calls_per_turn
                self._record_failure(reservation, info, usage, final=not can_retry)
                done = True
                if can_retry:
                    attempt += 1
                    await self._backoff(attempt, info)
                    continue
                raise AiUnavailable(info.category.value, after_output=produced) from None
            finally:
                if not done:
                    self._settle(reservation, usage)

    async def complete_json(self, messages: list[dict[str, str]], schema: dict, *, ip_hash: str, calls: TurnCalls, max_output_tokens: int, purpose: str) -> dict:
        attempt = 0
        while True:
            reservation = self._reserve(messages, purpose, ip_hash, calls, max_output_tokens)
            try:
                async with asyncio.timeout(self.settings.stream_deadline_seconds):
                    text, usage = await self._client_instance().complete_json(messages, schema=schema, max_output_tokens=max_output_tokens)
            except asyncio.CancelledError:
                self._settle(reservation, None)
                raise
            except Exception as error:  # noqa: BLE001
                info = classify_error(TimeoutErrorWrapper.wrap(error))
                can_retry = info.retryable and attempt < self.settings.max_retries and calls.count < self.settings.max_model_calls_per_turn
                self._record_failure(reservation, info, None, final=not can_retry)
                if can_retry:
                    attempt += 1
                    await self._backoff(attempt, info)
                    continue
                raise AiUnavailable(info.category.value) from None
            self._settle(reservation, usage)
            try:
                return json.loads(text)
            except json.JSONDecodeError:
                raise AiUnavailable("invalid_output") from None


class StopRequested(Exception):
    """The learner pressed Stop."""


class TimeoutErrorWrapper:
    """asyncio's own deadline raises TimeoutError; treat it like the SDK's timeout."""

    @staticmethod
    def wrap(error: Exception) -> BaseException:
        if isinstance(error, TimeoutError):
            import httpx
            import openai

            return openai.APITimeoutError(request=httpx.Request("POST", "https://api.openai.com/v1/chat/completions"))
        return error
