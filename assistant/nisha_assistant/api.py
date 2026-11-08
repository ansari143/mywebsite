"""HTTP API for the Nisha Global Learning Assistant.

Learner endpoints (called through the Next.js proxy at /api/assistant):
    POST   /v1/session   start a chat; returns an opaque session token
    DELETE /v1/session   delete the chat (new chat / close)
    POST   /v1/chat      one turn; answers as a server-sent event stream
Admin endpoints (bearer ASSISTANT_ADMIN_TOKEN; disabled when it is not set):
    GET  /v1/admin/status, POST /v1/admin/breaker/reset, POST /v1/admin/ai, POST /v1/admin/allowance
"""

from __future__ import annotations

import hmac
import json
import logging
import time
from collections import OrderedDict
from typing import Any, Literal

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response, StreamingResponse
from pydantic import BaseModel, ConfigDict, Field

from .config import Settings, load_settings
from .content import ContentIndex
from .gateway import AiGateway
from .graph import RECURSION_LIMIT, RESOURCE_NOTICE, Deps, build_graph, new_session_data
from .llm import OpenAIModelClient
from .questions import QuestionBank
from .storage import Storage, StorageError

log = logging.getLogger("nisha_assistant")
GENERIC_ERROR = "Sorry, something went wrong. Please try again."
GREETING = "Hi! What would you like to learn today?"
STARTERS = [
    {"label": "Explain a topic", "action": "message:explain"},
    {"label": "Find a lesson", "action": "message:find"},
    {"label": "Practise questions", "action": "message:practice"},
]


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    action: Literal["message", "practice_topic", "answer", "next", "reveal", "self_check", "stop_practice"] = "message"
    text: str | None = Field(default=None, max_length=1000)
    intent: Literal["explain", "find", "practice"] | None = None
    value: str | None = Field(default=None, max_length=100)
    language: Literal["en", "hi", "hinglish"] | None = None
    level: Literal["beginner", "intermediate", "advanced"] | None = None


class SessionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    language: Literal["en", "hi", "hinglish"] | None = None
    level: Literal["beginner", "intermediate", "advanced"] | None = None


class AllowanceRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    amount_usd: float = Field(gt=0, le=100)
    note: str = Field(default="", max_length=200)


class AiSwitchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    enabled: bool


class SessionStore:
    """Sessions live in the shared database. If it fails, a small in-process store keeps
    lesson search and practice working on this worker (AI stays off: accounting needs the
    database)."""

    def __init__(self, storage: Storage | None, ttl_seconds: int, max_memory: int = 500):
        self.storage = storage
        self.ttl = ttl_seconds
        self.memory: OrderedDict[str, tuple[dict, int, float]] = OrderedDict()
        self.max_memory = max_memory

    def create(self, data: dict) -> str:
        if self.storage:
            try:
                return self.storage.create_session(data, self.ttl)
            except StorageError:
                log.warning("session storage unavailable; using memory")
        import secrets

        token = "m." + secrets.token_urlsafe(32)
        self.memory[token] = (data, 0, time.time() + self.ttl)
        while len(self.memory) > self.max_memory:
            self.memory.popitem(last=False)
        return token

    def load(self, token: str) -> tuple[dict, int] | None:
        if token.startswith("m."):
            entry = self.memory.get(token)
            if not entry or entry[2] < time.time():
                return None
            return json.loads(json.dumps(entry[0])), entry[1]
        if not self.storage:
            return None
        try:
            return self.storage.load_session(token)
        except StorageError:
            return None

    def save(self, token: str, data: dict, version: int) -> bool:
        if token.startswith("m."):
            if token in self.memory and self.memory[token][1] == version:
                self.memory[token] = (data, version + 1, time.time() + self.ttl)
                return True
            return False
        try:
            return bool(self.storage and self.storage.save_session(token, data, version, self.ttl))
        except StorageError:
            return False

    def delete(self, token: str) -> None:
        self.memory.pop(token, None)
        if self.storage and not token.startswith("m."):
            try:
                self.storage.delete_session(token)
            except StorageError:
                pass


def sse(event: str, data: dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


def create_app(settings: Settings | None = None, *, client_factory=None) -> FastAPI:
    settings = settings or load_settings()
    index = ContentIndex.load(settings.data_dir / "content-index.json")
    bank = QuestionBank.load(settings.data_dir / "question-bank.json")
    try:
        storage: Storage | None = Storage(settings.db_path)
        storage.seed_initial_allowance(settings.initial_total_allowance_usd)
    except StorageError:
        log.error("usage storage unavailable at start: AI mode is off")
        storage = None

    factory = client_factory or (lambda: OpenAIModelClient(settings))
    if storage is None:
        # Accounting is impossible without the database: AI stays off for this process.
        gateway = _OfflineGateway(settings)
    else:
        gateway = AiGateway(settings, storage, factory)
    graph = build_graph(Deps(settings=settings, storage=storage, index=index, bank=bank, gateway=gateway))  # type: ignore[arg-type]
    sessions = SessionStore(storage, settings.session_ttl_minutes * 60)

    app = FastAPI(title="Nisha Global Learning Assistant", docs_url=None if settings.production else "/docs", redoc_url=None, openapi_url=None if settings.production else "/openapi.json")
    app.state.settings = settings
    app.state.storage = storage
    app.state.gateway = gateway
    app.state.index = index
    if settings.allowed_origins:
        # CORS only controls which browser pages may read responses. It is not
        # authentication; the proxy secret and rate limits protect the service.
        app.add_middleware(CORSMiddleware, allow_origins=list(settings.allowed_origins), allow_methods=["GET", "POST", "DELETE"], allow_headers=["content-type", "x-assistant-session"])

    def client_ip_hash(request: Request) -> str:
        ip = request.client.host if request.client else "unknown"
        if settings.proxy_secret and request.headers.get("x-assistant-client-ip"):
            ip = request.headers["x-assistant-client-ip"].split(",")[0].strip()[:64]
        return hmac.new(settings.hash_secret.encode(), ip.encode(), "sha256").hexdigest()[:32]

    def guard(request: Request) -> str:
        if settings.proxy_secret:
            supplied = request.headers.get("x-assistant-proxy-secret", "")
            if not hmac.compare_digest(supplied, settings.proxy_secret):
                raise HTTPException(status_code=403, detail="forbidden")
        ip_hash = client_ip_hash(request)
        if storage:
            try:
                if not storage.hit_rate_limit(f"req:{ip_hash}", 60, settings.ip_requests_per_minute):
                    raise HTTPException(status_code=429, detail="Too many requests. Please wait a minute and try again.")
            except StorageError:
                pass
        return ip_hash

    def admin(authorization: str = Header(default="")) -> None:
        if not settings.admin_token:
            raise HTTPException(status_code=404)
        supplied = authorization.removeprefix("Bearer ").strip()
        if not hmac.compare_digest(supplied, settings.admin_token):
            raise HTTPException(status_code=401, detail="unauthorised")
        if storage is None:
            raise HTTPException(status_code=503, detail="storage unavailable")

    def availability_notice() -> tuple[bool, str | None]:
        reason = gateway.unavailable_reason()
        return (reason is None, None if reason is None else RESOURCE_NOTICE)

    @app.exception_handler(Exception)
    async def unexpected(_: Request, error: Exception):  # never leak internals
        log.error("unhandled error: %s", type(error).__name__)
        return JSONResponse({"detail": GENERIC_ERROR}, status_code=500)

    @app.get("/v1/health")
    async def health():
        return {"ok": True, "resources": len(index.resources)}

    @app.post("/v1/session")
    async def start_session(body: SessionRequest | None = None, ip_hash: str = Depends(guard)):
        data = new_session_data()
        if body:
            if body.language:
                data["prefs"]["language"] = body.language
            if body.level:
                data["prefs"]["level"] = body.level
        token = sessions.create(data)
        ai_available, notice = availability_notice()
        if token.startswith("m."):
            ai_available, notice = False, RESOURCE_NOTICE
        return {"token": token, "ttlSeconds": settings.session_ttl_minutes * 60, "aiAvailable": ai_available, "notice": notice, "greeting": GREETING, "starters": STARTERS}

    @app.delete("/v1/session", status_code=204)
    async def end_session(x_assistant_session: str = Header(default=""), _: str = Depends(guard)):
        if x_assistant_session:
            sessions.delete(x_assistant_session)
        return Response(status_code=204)

    @app.post("/v1/chat/stop", status_code=204)
    async def stop(x_assistant_session: str = Header(default=""), _: str = Depends(guard)):
        if storage and x_assistant_session and not x_assistant_session.startswith("m."):
            try:
                storage.request_stop(x_assistant_session)
            except StorageError:
                pass
        return Response(status_code=204)

    @app.post("/v1/chat")
    async def chat(body: ChatRequest, x_assistant_session: str = Header(default=""), ip_hash: str = Depends(guard)):
        loaded = sessions.load(x_assistant_session) if x_assistant_session else None
        if loaded is None:
            return JSONResponse({"detail": "session_expired"}, status_code=401)
        data, version = loaded
        started = time.time()

        def should_stop() -> bool:
            if not storage or x_assistant_session.startswith("m."):
                return False
            try:
                return storage.stop_requested(x_assistant_session, started)
            except StorageError:
                return False

        async def events():
            final_session = None
            try:
                state = {"request": body.model_dump(), "session": data, "ip_hash": ip_hash, "should_stop": should_stop}
                async for mode, chunk in graph.astream(state, config={"recursion_limit": RECURSION_LIMIT}, stream_mode=["custom", "values"]):
                    if mode == "custom":
                        yield sse(chunk["event"], chunk["data"])
                    elif isinstance(chunk, dict) and "session" in chunk:
                        final_session = chunk["session"]
            except Exception as error:  # noqa: BLE001
                log.error("turn failed: %s", type(error).__name__)
                yield sse("error", {"message": GENERIC_ERROR})
            if final_session is not None:
                sessions.save(x_assistant_session, final_session, version)
            yield sse("done", {})

        return StreamingResponse(events(), media_type="text/event-stream", headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"})

    # ----- admin -----
    @app.get("/v1/admin/status", dependencies=[Depends(admin)])
    async def admin_status():
        return admin_status_data(settings, storage)  # type: ignore[arg-type]

    @app.post("/v1/admin/breaker/reset", dependencies=[Depends(admin)])
    async def admin_reset():
        return {"reset": storage.reset_breaker("http-admin")}  # type: ignore[union-attr]

    @app.post("/v1/admin/ai", dependencies=[Depends(admin)])
    async def admin_ai(body: AiSwitchRequest):
        storage.set_ai_admin_enabled(body.enabled, "http-admin")  # type: ignore[union-attr]
        return {"enabled": body.enabled}

    @app.post("/v1/admin/allowance", dependencies=[Depends(admin)])
    async def admin_allowance(body: AllowanceRequest):
        total = storage.add_allowance(body.amount_usd, body.note, "http-admin")  # type: ignore[union-attr]
        return {"total_allowance_usd": round(total, 6)}

    return app


def admin_status_data(settings: Settings, storage: Storage) -> dict[str, Any]:
    from .storage import BudgetLimits

    budget = storage.budget_status(BudgetLimits(settings.daily_budget_usd, settings.monthly_budget_usd), settings.reservation_ttl_seconds)
    breaker = storage.breaker_state(settings.config_fingerprint)
    seeded = [e for e in storage.allowance_events() if e["source"] == "initial-config"]
    return {
        "model": settings.openai_model,
        "key_configured": bool(settings.openai_api_key),
        "ai_enabled_env": settings.ai_enabled,
        "ai_disabled_by_admin": storage.ai_admin_disabled(),
        "config_unavailable_reason": settings.unavailable_reason(),
        "breaker": None if not breaker else {"category": breaker.category, "persistent": breaker.persistent, "until": breaker.until},
        "budget": {
            "daily_limit_usd": settings.daily_budget_usd,
            "monthly_limit_usd": settings.monthly_budget_usd,
            "total_allowance_usd": round(budget.total_allowance_usd, 6),
            "spent_today_usd": round(budget.spent_today_usd, 6),
            "spent_month_usd": round(budget.spent_month_usd, 6),
            "spent_total_usd": round(budget.spent_total_usd, 6),
            "remaining_usd": round(budget.remaining_usd, 6),
            "active_reservations": budget.active_reservations,
            "calls_with_unknown_cost": budget.unknown_cost_calls,
        },
        "initial_allowance_note": (
            "AI_TOTAL_ALLOWANCE_USD differs from the amount seeded at first start; it is only applied once. Use add-allowance to add credit."
            if seeded and abs(seeded[0]["amount_usd"] - settings.initial_total_allowance_usd) > 1e-9
            else None
        ),
        "recent_events": storage.recent_audit(10),
        "note": "This is the application's own accounting, not the provider's credit balance. Other use of the same OpenAI account is not included.",
    }


class _OfflineGateway:
    """Used when the usage database is unavailable: AI mode is always off."""

    def __init__(self, settings: Settings):
        self.settings = settings

    def unavailable_reason(self, *, session_ai_calls: int = 0) -> str:
        return "storage"

    async def stream_text(self, *args, **kwargs):  # pragma: no cover - never reached
        from .gateway import AiUnavailable

        raise AiUnavailable("storage")
        yield ""

    async def complete_json(self, *args, **kwargs):  # pragma: no cover
        from .gateway import AiUnavailable

        raise AiUnavailable("storage")
