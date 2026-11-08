"""Stop: the model call ends early and is counted conservatively."""

from __future__ import annotations

import asyncio
import sqlite3
import time

import pytest

from conftest import make_settings
from nisha_assistant.gateway import AiGateway, StopRequested, TurnCalls
from nisha_assistant.llm import StreamUsage, TextDelta, Usage
from nisha_assistant.storage import Storage


class LongStream:
    def __init__(self):
        self.yielded = 0
        self.closed = False

    async def stream_chat(self, messages, *, max_output_tokens):
        try:
            for _ in range(200):
                await asyncio.sleep(0.01)
                self.yielded += 1
                yield TextDelta("word ")
            yield StreamUsage(Usage(100, 0, 200, 0))
        finally:
            self.closed = True


def test_stop_ends_the_model_stream_and_keeps_the_reservation(tmp_path):
    settings = make_settings(tmp_path)
    storage = Storage(settings.db_path)
    storage.seed_initial_allowance(1.0)
    model = LongStream()
    gateway = AiGateway(settings, storage, lambda: model)
    stop_at = time.time() + 0.6

    async def run():
        out = []
        with pytest.raises(StopRequested):
            async for text in gateway.stream_text([{"role": "user", "content": "x"}], ip_hash="ip", calls=TurnCalls(), should_stop=lambda: time.time() >= stop_at):
                out.append(text)
        return out

    shown = asyncio.run(run())
    assert 0 < len(shown) < 200 and model.closed  # provider stream closed early
    with sqlite3.connect(settings.db_path) as db:
        assert db.execute("SELECT status FROM usage").fetchone()[0] == "unknown"


def test_stop_flag_is_shared_and_scoped_to_the_session(tmp_path):
    storage = Storage(tmp_path / "a.db")
    a = storage.create_session({}, 600)
    b = storage.create_session({}, 600)
    started = time.time() - 1
    assert not storage.stop_requested(a, started)
    storage.request_stop(a)
    assert storage.stop_requested(a, started)
    assert not storage.stop_requested(b, started)
    assert not storage.stop_requested(a, time.time() + 1)  # an older Stop does not stop a new turn
    storage.delete_session(b)
    assert storage.stop_requested(b, started)  # a deleted chat stops its stream


def test_stop_endpoint(make_client):
    from conftest import start

    client = make_client()
    token = start(client)
    assert client.post("/v1/chat/stop", headers={"x-assistant-session": token}).status_code == 204
    assert client.storage.stop_requested(token, time.time() - 5)
