"""Test fixtures. No test ever calls OpenAI: model calls go to FakeModelClient, and the
`no_network` fixture makes any real socket connection fail."""

from __future__ import annotations

import json
import socket
from dataclasses import replace
from pathlib import Path
from typing import Any

import httpx
import openai
import pytest
from fastapi.testclient import TestClient

from nisha_assistant.api import create_app
from nisha_assistant.config import MODEL_PRICES, Prices, Settings
from nisha_assistant.llm import StreamUsage, TextDelta, Usage

SERVICE_DIR = Path(__file__).resolve().parents[1]


def make_settings(tmp_path: Path, **overrides: Any) -> Settings:
    base = Settings(
        openai_api_key="sk-test-not-a-real-key",
        openai_model="gpt-5.6-luna",
        prices=Prices(*MODEL_PRICES["gpt-5.6-luna"]),
        initial_total_allowance_usd=1.0,
        db_path=tmp_path / "assistant.db",
        data_dir=SERVICE_DIR / "data",
        hash_secret="test-secret",
        transient_cooldown_seconds=120,
    )
    return replace(base, **overrides)


def status_error(cls, status: int, *, code: str | None = None, type_: str | None = None, headers: dict | None = None, param: str | None = None):
    request = httpx.Request("POST", "https://api.openai.com/v1/chat/completions")
    body = {"error": {"message": "provider detail that must never reach learners", "type": type_, "code": code, "param": param}}
    response = httpx.Response(status, request=request, json=body, headers=headers or {})
    return cls("provider detail that must never reach learners", response=response, body=body["error"])


def timeout_error():
    return openai.APITimeoutError(request=httpx.Request("POST", "https://api.openai.com/v1/chat/completions"))


def connection_error():
    return openai.APIConnectionError(request=httpx.Request("POST", "https://api.openai.com/v1/chat/completions"))


class FakeModelClient:
    """Scripted model. Each call takes the next script entry:
    "ok" | ("error", exc) | ("partial", exc) | "no_usage" | ("json", dict)."""

    def __init__(self, script: list[Any] | None = None):
        self.script = list(script or [])
        self.calls = 0

    def _next(self):
        self.calls += 1
        return self.script.pop(0) if self.script else "ok"

    async def stream_chat(self, messages, *, max_output_tokens):
        step = self._next()
        if isinstance(step, tuple) and step[0] == "error":
            raise step[1]
        if isinstance(step, tuple) and step[0] == "partial":
            yield TextDelta("RAG means retrieval")
            raise step[1]
        for piece in ["**RAG** lets a model ", "answer from your documents [1]. ", "See [evil](https://evil.example/x)."]:
            yield TextDelta(piece)
        if step != "no_usage":
            yield StreamUsage(Usage(input_tokens=900, cached_tokens=100, output_tokens=120, reasoning_tokens=0))

    async def complete_json(self, messages, *, schema, max_output_tokens):
        step = self._next()
        if isinstance(step, tuple) and step[0] == "error":
            raise step[1]
        data = step[1] if isinstance(step, tuple) and step[0] == "json" else {
            "question": "What does a vector database store?",
            "options": ["Embeddings", "Invoices", "Passwords", "Videos"],
            "correct_index": 0,
            "explanation": "It stores embeddings for similarity search.",
        }
        return json.dumps(data), Usage(input_tokens=300, cached_tokens=0, output_tokens=80, reasoning_tokens=0)


@pytest.fixture
def no_network(monkeypatch):
    real_connect = socket.socket.connect

    def guarded_connect(self, address, *args, **kwargs):
        host = address[0] if isinstance(address, tuple) else str(address)
        # The event loop connects a local socket pair on Windows; everything else is refused.
        if host not in {"127.0.0.1", "::1", "localhost"}:
            raise AssertionError(f"network access attempted during a test: {host}")
        return real_connect(self, address, *args, **kwargs)

    def refuse(*args, **kwargs):
        raise AssertionError("network access attempted during a test")

    monkeypatch.setattr(socket.socket, "connect", guarded_connect)
    monkeypatch.setattr(socket, "create_connection", refuse)
    monkeypatch.setattr(socket, "getaddrinfo", refuse)


@pytest.fixture
def make_client(tmp_path, no_network):
    def factory(script=None, **overrides):
        settings = make_settings(tmp_path, **overrides)
        fake = FakeModelClient(script)
        created = {"count": 0}

        def client_factory():
            created["count"] += 1
            return fake

        app = create_app(settings, client_factory=client_factory)
        client = TestClient(app)
        client.fake = fake  # type: ignore[attr-defined]
        client.created = created  # type: ignore[attr-defined]
        client.settings = settings  # type: ignore[attr-defined]
        client.storage = app.state.storage  # type: ignore[attr-defined]
        return client

    return factory


def parse_sse(raw: str) -> list[tuple[str, dict]]:
    events = []
    for block in raw.strip().split("\n\n"):
        name, data = None, None
        for line in block.splitlines():
            if line.startswith("event: "):
                name = line[7:]
            elif line.startswith("data: "):
                data = json.loads(line[6:])
        if name:
            events.append((name, data))
    return events


def start(client: TestClient, **body) -> str:
    response = client.post("/v1/session", json=body or None)
    assert response.status_code == 200, response.text
    return response.json()["token"]


def turn(client: TestClient, token: str, **body) -> tuple[list[tuple[str, dict]], str]:
    response = client.post("/v1/chat", json=body, headers={"x-assistant-session": token})
    assert response.status_code == 200, response.text
    return parse_sse(response.text), response.text


def names(events) -> list[str]:
    return [name for name, _ in events]


def first(events, name) -> dict:
    for event_name, data in events:
        if event_name == name:
            return data
    raise AssertionError(f"no {name} event in {names(events)}")
