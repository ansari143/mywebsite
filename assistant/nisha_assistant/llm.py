"""OpenAI access: streaming chat, structured practice questions, error classification and
cost calculation. Only Chat Completions text generation is used. No tools, web search,
file search, images, audio or embeddings are ever requested.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from enum import Enum
from typing import Any, AsyncIterator, Protocol

import openai

from .config import Prices, Settings


class ErrorCategory(str, Enum):
    AUTH = "auth"  # invalid, revoked or unauthorised key: persistent
    BILLING = "billing"  # credits exhausted or spend/usage limit reached: persistent
    MODEL = "model"  # model missing or parameters unsupported: persistent
    RATE_LIMIT = "rate_limit"  # too many requests: temporary
    SERVER = "server"  # 5xx or overloaded: temporary, may retry once
    CONNECTION = "connection"  # network failure: temporary, may retry once
    TIMEOUT = "timeout"  # no answer in time: temporary, never retried (may be billed)
    BAD_REQUEST = "bad_request"  # this request only
    UNKNOWN = "unknown"


BILLING_CODES = {
    "insufficient_quota",
    "credit_balance_exhausted",
    "organization_spend_limit_exceeded",
    "project_spend_limit_exceeded",
    "organization_usage_limit_exceeded",
    "billing_hard_limit_reached",
    "billing_not_active",
}
MODEL_CODES = {"model_not_found", "unsupported_parameter", "unsupported_value", "model_not_available"}


@dataclass(frozen=True)
class FailureInfo:
    category: ErrorCategory
    persistent: bool  # account-wide until an admin reset or config change
    account_wide: bool  # opens the shared circuit breaker
    retryable: bool  # a bounded retry is reasonable
    billed_unknown: bool  # the provider may have processed (and billed) the request
    retry_after: float | None = None


def _retry_after(error: Exception) -> float | None:
    response = getattr(error, "response", None)
    headers = getattr(response, "headers", None)
    if not headers:
        return None
    value = headers.get("retry-after")
    try:
        return float(value) if value else None
    except ValueError:
        return None


def _code_and_type(error: Exception) -> tuple[str, str]:
    body = getattr(error, "body", None)
    code = str(getattr(error, "code", "") or "")
    kind = str(getattr(error, "type", "") or "")
    if isinstance(body, dict):
        inner = body.get("error", body)
        if isinstance(inner, dict):
            code = code or str(inner.get("code") or "")
            kind = kind or str(inner.get("type") or "")
    return code.lower(), kind.lower()


def classify_error(error: BaseException) -> FailureInfo:
    code, kind = _code_and_type(error) if isinstance(error, Exception) else ("", "")
    if isinstance(error, openai.APITimeoutError):
        return FailureInfo(ErrorCategory.TIMEOUT, False, True, False, True)
    if isinstance(error, openai.APIConnectionError):
        return FailureInfo(ErrorCategory.CONNECTION, False, True, True, True)
    if isinstance(error, (openai.AuthenticationError, openai.PermissionDeniedError)):
        return FailureInfo(ErrorCategory.AUTH, True, True, False, False)
    if isinstance(error, openai.RateLimitError):
        if code in BILLING_CODES or kind == "insufficient_quota":
            return FailureInfo(ErrorCategory.BILLING, True, True, False, False)
        return FailureInfo(ErrorCategory.RATE_LIMIT, False, True, False, False, _retry_after(error))
    if isinstance(error, openai.NotFoundError):
        return FailureInfo(ErrorCategory.MODEL, True, True, False, False)
    if isinstance(error, openai.BadRequestError):
        if code in MODEL_CODES or getattr(error, "param", None) == "model":
            return FailureInfo(ErrorCategory.MODEL, True, True, False, False)
        return FailureInfo(ErrorCategory.BAD_REQUEST, False, False, False, False)
    if isinstance(error, openai.InternalServerError) or (isinstance(error, openai.APIStatusError) and error.status_code >= 500):
        return FailureInfo(ErrorCategory.SERVER, False, True, True, True, _retry_after(error))
    if isinstance(error, openai.APIStatusError):
        return FailureInfo(ErrorCategory.UNKNOWN, False, True, False, True)
    return FailureInfo(ErrorCategory.UNKNOWN, False, True, False, True)


@dataclass(frozen=True)
class Usage:
    input_tokens: int
    cached_tokens: int
    output_tokens: int  # includes reasoning tokens, which are billed as output
    reasoning_tokens: int

    @classmethod
    def from_openai(cls, usage: Any) -> "Usage | None":
        if usage is None:
            return None
        prompt_details = getattr(usage, "prompt_tokens_details", None)
        completion_details = getattr(usage, "completion_tokens_details", None)
        return cls(
            input_tokens=int(getattr(usage, "prompt_tokens", 0) or 0),
            cached_tokens=int(getattr(prompt_details, "cached_tokens", 0) or 0),
            output_tokens=int(getattr(usage, "completion_tokens", 0) or 0),
            reasoning_tokens=int(getattr(completion_details, "reasoning_tokens", 0) or 0),
        )


def usage_cost(usage: Usage, prices: Prices) -> float:
    cached = min(usage.cached_tokens, usage.input_tokens)
    return (
        (usage.input_tokens - cached) * prices.input_per_mtok
        + cached * prices.cached_input_per_mtok
        + usage.output_tokens * prices.output_per_mtok
    ) / 1_000_000


def estimate_tokens(messages: list[dict[str, str]]) -> int:
    """A deliberately high estimate of input tokens: one token per two UTF-8 bytes (real
    English text is about four characters per token) plus per-message overhead."""
    return sum(math.ceil(len(m["content"].encode("utf-8")) / 2) + 8 for m in messages) + 16


def max_call_cost(input_tokens: int, max_output_tokens: int, settings: Settings) -> float:
    assert settings.prices is not None
    raw = (input_tokens * settings.prices.input_per_mtok + max_output_tokens * settings.prices.output_per_mtok) / 1_000_000
    return raw * settings.estimate_safety_factor


@dataclass(frozen=True)
class TextDelta:
    text: str


@dataclass(frozen=True)
class StreamUsage:
    usage: Usage | None


class ModelClient(Protocol):
    def stream_chat(self, messages: list[dict[str, str]], *, max_output_tokens: int) -> AsyncIterator[TextDelta | StreamUsage]: ...

    async def complete_json(self, messages: list[dict[str, str]], *, schema: dict, max_output_tokens: int) -> tuple[str, Usage | None]: ...


class OpenAIModelClient:
    """Thin wrapper over the official SDK. SDK retries are off: retries are decided here,
    bounded, and each one is reserved against the budget separately."""

    def __init__(self, settings: Settings):
        self._settings = settings
        self._client = openai.AsyncOpenAI(api_key=settings.openai_api_key, max_retries=0, timeout=settings.request_timeout_seconds)

    def _extra(self) -> dict[str, Any]:
        return {"reasoning_effort": self._settings.reasoning_effort} if self._settings.reasoning_effort else {}

    async def stream_chat(self, messages, *, max_output_tokens):
        stream = await self._client.chat.completions.create(
            model=self._settings.openai_model,
            messages=messages,
            max_completion_tokens=max_output_tokens,
            stream=True,
            stream_options={"include_usage": True},
            store=False,
            **self._extra(),
        )
        try:
            async for chunk in stream:
                if chunk.choices:
                    delta = chunk.choices[0].delta.content
                    if delta:
                        yield TextDelta(delta)
                if getattr(chunk, "usage", None):
                    yield StreamUsage(Usage.from_openai(chunk.usage))
        finally:
            await stream.close()

    async def complete_json(self, messages, *, schema, max_output_tokens):
        response = await self._client.chat.completions.create(
            model=self._settings.openai_model,
            messages=messages,
            max_completion_tokens=max_output_tokens,
            response_format={"type": "json_schema", "json_schema": {"name": "practice_question", "strict": True, "schema": schema}},
            store=False,
            **self._extra(),
        )
        text = response.choices[0].message.content or "" if response.choices else ""
        return text, Usage.from_openai(response.usage)
