"""AI mode, resource mode and automatic fallback."""

from __future__ import annotations

import time

import openai

from conftest import connection_error, first, names, start, status_error, timeout_error, turn
from nisha_assistant.graph import RESOURCE_NOTICE

LEAK_WORDS = ["provider detail", "quota", "credit", "api key", "sk-test", "401", "429", "openai"]


def usage_rows(client):
    import sqlite3

    with sqlite3.connect(client.settings.db_path) as db:
        return db.execute("SELECT status, reserved_usd, actual_usd FROM usage ORDER BY created_at").fetchall()


def assert_no_leaks(raw: str):
    lowered = raw.lower()
    for word in LEAK_WORDS:
        assert word not in lowered, f"learner stream contains {word!r}"


def test_resource_mode_without_key_makes_no_model_calls(make_client):
    client = make_client(openai_api_key=None)
    session = client.post("/v1/session").json()
    assert session["aiAvailable"] is False
    assert session["notice"] == RESOURCE_NOTICE
    assert session["greeting"] == "Hi! What would you like to learn today?"
    assert [s["label"] for s in session["starters"]] == ["Explain a topic", "Find a lesson", "Practise questions"]

    events, raw = turn(client, session["token"], text="What is RAG?")
    assert first(events, "mode") == {"mode": "resource", "notice": RESOURCE_NOTICE}
    message = first(events, "message")
    assert message["label"] == "From our lessons"
    assert "RAG" in message["markdown"]
    cards = first(events, "resources")["items"]
    assert cards and all(card["url"].startswith("https://www.nishaglobaleducation.com/") for card in cards)
    assert "text" not in names(events) and "final" not in names(events)
    assert client.created["count"] == 0 and client.fake.calls == 0
    assert usage_rows(client) == []
    assert_no_leaks(raw)


def test_ai_disabled_by_configuration(make_client):
    client = make_client(ai_enabled=False)
    events, _ = turn(client, start(client), text="Explain embeddings")
    assert first(events, "mode")["mode"] == "resource"
    assert client.fake.calls == 0


def test_ai_mode_streams_settles_usage_and_strips_unverified_links(make_client):
    client = make_client()
    events, raw = turn(client, start(client), text="Explain RAG simply")
    assert first(events, "mode") == {"mode": "ai", "label": "AI explanation"}
    streamed = "".join(data["delta"] for name, data in events if name == "text")
    assert "RAG" in streamed
    final = first(events, "final")
    assert final["interrupted"] is False
    assert "evil.example" not in final["text"] and "evil" in final["text"]
    assert all(card["url"].startswith("https://www.nishaglobaleducation.com/") for card in first(events, "resources")["items"])
    rows = usage_rows(client)
    assert len(rows) == 1 and rows[0][0] == "settled"
    # 800 uncached + 100 cached input, 120 output at gpt-5.6-luna prices
    assert abs(rows[0][2] - (800 * 0.20 + 100 * 0.02 + 120 * 1.20) / 1e6) < 1e-12
    assert rows[0][1] >= rows[0][2]  # the reservation covered the real cost
    assert client.fake.calls == 1


def test_invalid_or_revoked_key_falls_back_and_stops_paid_calls(make_client):
    client = make_client(script=[("error", status_error(openai.AuthenticationError, 401, code="invalid_api_key"))])
    token = start(client)
    events, raw = turn(client, token, text="What is RAG?")
    assert [d["mode"] for n, d in events if n == "mode"] == ["ai", "resource"]
    assert first(events, "message")["label"] == "From our lessons"  # same question answered from stored content
    assert_no_leaks(raw)
    assert usage_rows(client)[0][0] == "released"  # a rejected request is not billed

    # Every later visitor goes straight to resource mode: no paid call is attempted.
    other = start(client)
    events, _ = turn(client, other, text="What are embeddings?")
    assert first(events, "mode")["mode"] == "resource"
    assert client.fake.calls == 1
    assert client.post("/v1/session").json()["aiAvailable"] is False
    breaker = client.storage.breaker_state(client.settings.config_fingerprint, now=time.time() + 10**7)
    assert breaker and breaker.persistent and breaker.category == "auth"

    # Only an explicit reset re-enables AI.
    assert client.storage.reset_breaker("test")
    events, _ = turn(client, other, text="What are embeddings?")
    assert first(events, "mode")["mode"] == "ai"
    assert client.fake.calls == 2


def test_billing_exhaustion_variants_are_persistent(make_client):
    for error in (
        status_error(openai.RateLimitError, 429, code="credit_balance_exhausted"),
        status_error(openai.RateLimitError, 429, code="insufficient_quota", type_="insufficient_quota"),
        status_error(openai.RateLimitError, 429, type_="insufficient_quota"),
        status_error(openai.RateLimitError, 429, code="project_spend_limit_exceeded"),
        status_error(openai.RateLimitError, 429, code="organization_usage_limit_exceeded"),
    ):
        client = make_client(script=[("error", error)])
        events, raw = turn(client, start(client), text="Explain tokens")
        assert names(events).count("mode") == 2 and first(events, "message")
        assert_no_leaks(raw)
        breaker = client.storage.breaker_state(client.settings.config_fingerprint, now=time.time() + 10**7)
        assert breaker and breaker.persistent and breaker.category == "billing"
        turn(client, start(client), text="Explain tokens again")
        assert client.fake.calls == 1  # no retry loop, no further paid calls
        client.storage.reset_breaker("test")
        import shutil

        shutil.rmtree(client.settings.db_path.parent, ignore_errors=True)
        client.settings.db_path.parent.mkdir(parents=True, exist_ok=True)


def test_temporary_rate_limit_uses_shared_cooldown_without_retry(make_client):
    client = make_client(script=[("error", status_error(openai.RateLimitError, 429, code="rate_limit_exceeded", headers={"retry-after": "7"}))])
    events, _ = turn(client, start(client), text="Explain tokens")
    assert first(events, "message")
    assert client.fake.calls == 1  # 429 rate limits are not retried inside a turn
    breaker = client.storage.breaker_state(client.settings.config_fingerprint)
    assert breaker and not breaker.persistent and breaker.category == "rate_limit"
    assert 5 <= breaker.until - time.time() <= 8
    # Other visitors during the cooldown: no paid call.
    turn(client, start(client), text="Explain prompts")
    assert client.fake.calls == 1
    # After the cooldown AI is tried again.
    assert client.storage.breaker_state(client.settings.config_fingerprint, now=time.time() + 8) is None


def test_server_error_is_retried_once_with_separate_reservations(make_client):
    client = make_client(script=[("error", status_error(openai.InternalServerError, 503, code="server_is_overloaded")), "ok"])
    events, _ = turn(client, start(client), text="Explain RAG")
    assert first(events, "final")["text"]
    assert client.fake.calls == 2
    statuses = [row[0] for row in usage_rows(client)]
    assert statuses == ["unknown", "settled"]  # the failed attempt stays counted at its full reservation


def test_timeout_is_not_retried_and_is_counted_conservatively(make_client):
    client = make_client(script=[("error", timeout_error())])
    events, raw = turn(client, start(client), text="Explain RAG")
    assert first(events, "message")["label"] == "From our lessons"
    assert client.fake.calls == 1
    rows = usage_rows(client)
    assert rows[0][0] == "unknown" and rows[0][1] > 0
    assert_no_leaks(raw)
    breaker = client.storage.breaker_state(client.settings.config_fingerprint)
    assert breaker and not breaker.persistent


def test_interrupted_stream_keeps_partial_text_and_separates_resources(make_client):
    client = make_client(script=[("partial", connection_error())])
    events, raw = turn(client, start(client), text="Explain RAG")
    order = names(events)
    assert "text" in order and "interrupted" in order
    final = first(events, "final")
    assert final["interrupted"] is True and final["text"] == "RAG means retrieval"
    assert order.index("interrupted") < order.index("resources")
    assert first(events, "resources")["title"].startswith("Related pages")
    assert "message" not in order  # the partial answer is not silently replaced
    assert client.fake.calls == 1  # no automatic regeneration after text was shown
    assert usage_rows(client)[0][0] == "unknown"
    assert_no_leaks(raw)


def test_missing_model_is_persistent(make_client):
    client = make_client(script=[("error", status_error(openai.NotFoundError, 404, code="model_not_found"))])
    turn(client, start(client), text="Explain RAG")
    breaker = client.storage.breaker_state(client.settings.config_fingerprint)
    assert breaker and breaker.persistent and breaker.category == "model"


def test_new_key_or_model_clears_persistent_breaker(make_client, tmp_path):
    from dataclasses import replace

    client = make_client(script=[("error", status_error(openai.AuthenticationError, 401))])
    turn(client, start(client), text="Explain RAG")
    assert client.storage.breaker_state(client.settings.config_fingerprint)
    rotated = replace(client.settings, openai_api_key="sk-new-key")
    assert rotated.config_fingerprint != client.settings.config_fingerprint
    assert client.storage.breaker_state(rotated.config_fingerprint) is None


def test_visitor_limits_are_per_session_and_per_ip(make_client, tmp_path):
    client = make_client(session_message_limit=1)
    token = start(client)
    turn(client, token, text="Explain RAG")
    events, _ = turn(client, token, text="Explain embeddings")
    assert "limit" in first(events, "mode")["notice"].lower()
    assert client.fake.calls == 1
    # A different session still gets AI.
    events, _ = turn(client, start(client), text="Explain embeddings")
    assert first(events, "mode")["mode"] == "ai"

    ip_client = make_client(ip_ai_hourly_limit=1, db_path=tmp_path / "ip.db")
    turn(ip_client, start(ip_client), text="Explain RAG")
    events, _ = turn(ip_client, start(ip_client), text="Explain embeddings")
    assert [d["mode"] for n, d in events if n == "mode"] == ["ai", "resource"]
    assert ip_client.fake.calls == 1
    assert ip_client.storage.breaker_state(ip_client.settings.config_fingerprint) is None  # visitor limit, not account-wide


def test_zero_allowance_means_resource_mode(make_client):
    client = make_client(initial_total_allowance_usd=0.0)
    session = client.post("/v1/session").json()
    assert session["aiAvailable"] is False
    events, _ = turn(client, session["token"], text="Explain RAG")
    assert first(events, "mode")["mode"] == "resource"
    assert client.fake.calls == 0


def test_admin_kill_switch(make_client):
    client = make_client()
    client.storage.set_ai_admin_enabled(False, "test")
    events, _ = turn(client, start(client), text="Explain RAG")
    assert first(events, "mode")["mode"] == "resource"
    client.storage.set_ai_admin_enabled(True, "test")
    events, _ = turn(client, start(client), text="Explain RAG")
    assert first(events, "mode")["mode"] == "ai"


def test_storage_unavailable_falls_back_to_resource_mode(tmp_path, no_network):
    from fastapi.testclient import TestClient

    from conftest import FakeModelClient, make_settings
    from nisha_assistant.api import create_app

    blocker = tmp_path / "not-a-directory"
    blocker.write_text("x")
    fake = FakeModelClient()
    app = create_app(make_settings(tmp_path, db_path=blocker / "assistant.db"), client_factory=lambda: fake)
    client = TestClient(app)
    session = client.post("/v1/session").json()
    assert session["aiAvailable"] is False
    events, _ = turn(client, session["token"], text="What is RAG?")
    assert first(events, "mode")["mode"] == "resource"
    events, _ = turn(client, session["token"], action="practice_topic", value="ai-course")
    assert first(events, "practice_question")
    assert fake.calls == 0


def test_find_a_lesson_uses_no_model(make_client):
    client = make_client()
    events, _ = turn(client, start(client), text="find lessons on prompt engineering")
    items = first(events, "resources")["items"]
    assert any("Prompt" in item["title"] for item in items)
    assert client.fake.calls == 0
