"""Budget accounting: atomic reservations, limits, persistence and conservative costs."""

from __future__ import annotations

import asyncio
import multiprocessing
import threading
import time
from pathlib import Path

import pytest

from conftest import FakeModelClient, make_settings
from nisha_assistant.gateway import AiGateway, AiUnavailable, TurnCalls
from nisha_assistant.storage import BudgetLimits, Storage

LIMITS = BudgetLimits(daily_usd=1.0, monthly_usd=4.0)


def _reserve_many(path: str, attempts: int, results):
    storage = Storage(path)
    for _ in range(attempts):
        outcome = storage.reserve(0.07, LIMITS, max_concurrent=1000, ttl=180, purpose="test", model="m")
        results.put(0.07 if not isinstance(outcome, str) else 0.0)


def test_reservations_are_atomic_across_processes(tmp_path):
    path = tmp_path / "assistant.db"
    storage = Storage(path)
    storage.seed_initial_allowance(10.0)
    results = multiprocessing.get_context("spawn").Queue()
    workers = [multiprocessing.get_context("spawn").Process(target=_reserve_many, args=(str(path), 6, results)) for _ in range(5)]
    for worker in workers:
        worker.start()
    for worker in workers:
        worker.join(60)
    granted = [results.get(timeout=5) for _ in range(30)]
    # $1.00 daily limit / $0.07 = 14 calls at most, however the requests interleave.
    assert sum(1 for g in granted if g) == 14
    assert storage.budget_status(LIMITS).spent_today_usd <= 1.0 + 1e-9


def test_reservations_are_atomic_across_threads(tmp_path):
    storage = Storage(tmp_path / "assistant.db")
    storage.seed_initial_allowance(0.5)
    granted = []

    def worker():
        for _ in range(10):
            if not isinstance(storage.reserve(0.05, LIMITS, max_concurrent=1000, ttl=180, purpose="t", model="m"), str):
                granted.append(1)

    threads = [threading.Thread(target=worker) for _ in range(8)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    assert len(granted) == 10  # the $0.50 total allowance is the lowest limit


def test_lowest_remaining_limit_applies(tmp_path):
    storage = Storage(tmp_path / "a.db")
    storage.seed_initial_allowance(0.10)
    assert abs(storage.budget_status(BudgetLimits(0.25, 4.0)).remaining_usd - 0.10) < 1e-9
    storage.add_allowance(5.0, "more", "test")
    assert abs(storage.budget_status(BudgetLimits(0.25, 4.0)).remaining_usd - 0.25) < 1e-9
    assert abs(storage.budget_status(BudgetLimits(0.25, 0.05)).remaining_usd - 0.05) < 1e-9


def test_allowance_is_not_reset_or_reapplied_after_restart(tmp_path):
    path = tmp_path / "a.db"
    first = Storage(path)
    assert first.seed_initial_allowance(1.0)
    reservation = first.reserve(0.4, LIMITS, max_concurrent=5, ttl=180, purpose="t", model="m")
    first.settle(reservation.id, 0.4, input_tokens=1, cached_tokens=0, output_tokens=1, reasoning_tokens=0)

    restarted = Storage(path)  # a redeploy with the same or a changed setting
    assert not restarted.seed_initial_allowance(1.0)
    assert not restarted.seed_initial_allowance(5.0)
    status = restarted.budget_status(LIMITS)
    assert status.total_allowance_usd == 1.0 and abs(status.spent_total_usd - 0.4) < 1e-9
    # A new month does not renew the total allowance.
    next_month = time.time() + 40 * 86400
    assert restarted.reserve(0.7, LIMITS, max_concurrent=5, ttl=180, purpose="t", model="m", now=next_month) == "budget"
    restarted.add_allowance(1.0, "explicit top-up", "test")
    assert not isinstance(restarted.reserve(0.7, LIMITS, max_concurrent=5, ttl=180, purpose="t", model="m", now=next_month), str)
    kinds = [event["kind"] for event in restarted.recent_audit()]
    assert "allowance_added" in kinds and "allowance_seeded" in kinds


def test_unknown_and_reserved_costs_count_in_full(tmp_path):
    storage = Storage(tmp_path / "a.db")
    storage.seed_initial_allowance(1.0)
    a = storage.reserve(0.2, LIMITS, max_concurrent=5, ttl=180, purpose="t", model="m")
    b = storage.reserve(0.2, LIMITS, max_concurrent=5, ttl=180, purpose="t", model="m")
    storage.reserve(0.2, LIMITS, max_concurrent=5, ttl=180, purpose="t", model="m")
    storage.mark_unknown(a.id)  # e.g. browser disconnected mid-stream
    storage.release(b.id)  # provider rejected the request: not billed
    status = storage.budget_status(LIMITS)
    assert abs(status.spent_total_usd - 0.4) < 1e-9  # a (unknown) + c (still reserved)
    assert status.unknown_cost_calls == 1


def test_concurrency_limit(tmp_path):
    storage = Storage(tmp_path / "a.db")
    storage.seed_initial_allowance(1.0)
    assert not isinstance(storage.reserve(0.01, LIMITS, max_concurrent=1, ttl=180, purpose="t", model="m"), str)
    assert storage.reserve(0.01, LIMITS, max_concurrent=1, ttl=180, purpose="t", model="m") == "busy"


def test_reservation_covers_bounded_input_and_output(tmp_path):
    settings = make_settings(tmp_path, max_output_tokens=700)
    storage = Storage(settings.db_path)
    storage.seed_initial_allowance(1.0)
    gateway = AiGateway(settings, storage, lambda: FakeModelClient())
    messages = [{"role": "system", "content": "x" * 2000}, {"role": "user", "content": "explain rag"}]

    async def run():
        return "".join([t async for t in gateway.stream_text(messages, ip_hash="ip", calls=TurnCalls())])

    asyncio.run(run())
    import sqlite3

    with sqlite3.connect(settings.db_path) as db:
        reserved, actual = db.execute("SELECT reserved_usd, actual_usd FROM usage").fetchone()
    worst_case = (1024 * 0.20 + 700 * 1.20) / 1e6
    assert reserved >= worst_case and actual < reserved


def test_disconnect_mid_stream_is_counted_conservatively(tmp_path):
    settings = make_settings(tmp_path)
    storage = Storage(settings.db_path)
    storage.seed_initial_allowance(1.0)
    fake = FakeModelClient()
    gateway = AiGateway(settings, storage, lambda: fake)

    async def run():
        stream = gateway.stream_text([{"role": "user", "content": "explain"}], ip_hash="ip", calls=TurnCalls())
        await stream.__anext__()
        await stream.aclose()  # the learner pressed Stop or closed the tab

    asyncio.run(run())
    import sqlite3

    with sqlite3.connect(settings.db_path) as db:
        assert db.execute("SELECT status FROM usage").fetchone()[0] == "unknown"


def test_turn_call_limit_bounds_retries(tmp_path):
    import openai

    from conftest import status_error

    settings = make_settings(tmp_path, max_model_calls_per_turn=1, max_retries=2)
    storage = Storage(settings.db_path)
    storage.seed_initial_allowance(1.0)
    fake = FakeModelClient([("error", status_error(openai.InternalServerError, 500))])
    gateway = AiGateway(settings, storage, lambda: fake)

    async def run():
        return [t async for t in gateway.stream_text([{"role": "user", "content": "x"}], ip_hash="ip", calls=TurnCalls())]

    with pytest.raises(AiUnavailable):
        asyncio.run(run())
    assert fake.calls == 1


def test_unknown_model_price_disables_ai(tmp_path, monkeypatch):
    from nisha_assistant.config import load_settings

    monkeypatch.setenv("OPENAI_API_KEY", "sk-x")
    monkeypatch.setenv("OPENAI_MODEL", "some-new-model")
    monkeypatch.delenv("AI_PRICE_INPUT_PER_MTOK", raising=False)
    monkeypatch.delenv("AI_PRICE_OUTPUT_PER_MTOK", raising=False)
    assert load_settings().unavailable_reason() == "pricing_unknown"
    monkeypatch.setenv("AI_PRICE_INPUT_PER_MTOK", "0.3")
    monkeypatch.setenv("AI_PRICE_OUTPUT_PER_MTOK", "2")
    settings = load_settings()
    assert settings.unavailable_reason() is None and settings.prices.cached_input_per_mtok == 0.3


def test_production_requires_secrets(monkeypatch):
    from nisha_assistant.config import load_settings

    monkeypatch.setenv("ASSISTANT_ENV", "production")
    monkeypatch.delenv("ASSISTANT_SECRET", raising=False)
    with pytest.raises(RuntimeError):
        load_settings()


def test_index_links_are_verified(tmp_path):
    from nisha_assistant.content import ContentIndex
    from nisha_assistant.links import sanitize_model_text

    index = ContentIndex.load(Path(__file__).resolve().parents[1] / "data" / "content-index.json")
    assert len(index.resources) > 150
    for resource in index.resources.values():
        assert resource.url.startswith("https://www.nishaglobaleducation.com")
        assert index.is_trusted_url(resource.url)
        assert resource.next is None or resource.next in index.resources
        assert all(r in index.resources for r in resource.related)
    lesson = index.resources["lesson:rag-explained"].url
    text = f"Read [our lesson]({lesson}) or [this](https://evil.example/rag) or https://evil.example and {lesson}#why <script>x</script>"
    clean = sanitize_model_text(text, index)
    assert f"[our lesson]({lesson})" in clean and "evil.example" not in clean and "<script>" not in clean
    assert not index.is_trusted_url("https://www.nishaglobaleducation.com/not-a-page")
    assert not index.is_trusted_url("http://www.nishaglobaleducation.com/ai-skills-course")
    assert not index.is_trusted_url("javascript:alert(1)")
