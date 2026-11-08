"""The assistant's single LangGraph graph.

    validate -> classify -> retrieve -> (route by intent)
        find      -> find_resources                       -> validate_refs -> finalize
        explain   -> choose_mode -> ai_explain | resource_explain -> validate_refs -> finalize
        practice  -> practice                             -> validate_refs -> finalize
        guide     -> guide                                -> validate_refs -> finalize

Routing is deterministic (no model call decides the route). Paid calls happen only in
`ai_explain` and, when no stored question exists for a topic, in `practice`, always
through the AiGateway. Nodes stream events to the browser with LangGraph's custom stream
writer.
"""

from __future__ import annotations

import random
import re
import unicodedata
from dataclasses import dataclass
from typing import Any, Literal, TypedDict

from langgraph.config import get_stream_writer
from langgraph.graph import END, START, StateGraph

from .config import Settings
from .content import ContentIndex, Hit
from .gateway import AiGateway, AiUnavailable, StopRequested, TurnCalls
from .links import sanitize_model_text
from .llm import estimate_tokens
from .prompts import PRACTICE_QUESTION_SCHEMA, explanation_messages, question_messages
from .questions import BANK_LABELS, Question, QuestionBank, grade_choice, option_text, parse_choice
from .storage import Storage

MAX_INPUT_CHARS = 1000
RECURSION_LIMIT = 12
RESOURCE_NOTICE = "Resource mode: browse lessons and practise available questions. AI explanations are temporarily unavailable."
LIMIT_NOTICE = "You have reached the AI explanation limit for now. Resource mode: browse lessons and practise available questions."
AI_LABEL = "AI explanation"
LESSON_LABEL = "From our lessons"

Intent = Literal["find", "explain", "practice_start", "practice_next", "practice_answer", "reveal", "self_check", "stop_practice", "guide", "invalid"]


class TurnState(TypedDict, total=False):
    request: dict[str, Any]
    should_stop: Any  # callable: True once the learner presses Stop
    session: dict[str, Any]
    ip_hash: str
    text: str
    intent: Intent
    query: str
    hits: list[Hit]
    retrieved_ids: list[str]
    mode: Literal["ai", "resource"]
    mode_reason: str | None
    practice: dict[str, Any] | None
    calls: TurnCalls
    error_category: str | None
    answer_text: str
    interrupted: bool
    show_resource_ids: list[str]
    resources_title: str
    history_note: str


@dataclass
class Deps:
    settings: Settings
    storage: Storage | None
    index: ContentIndex
    bank: QuestionBank
    gateway: AiGateway


def new_session_data() -> dict[str, Any]:
    return {"history": [], "ai_calls": 0, "prefs": {"language": "en", "level": "beginner"}, "practice": None}


def clean_text(text: str) -> str:
    text = unicodedata.normalize("NFC", text or "")
    text = "".join(ch for ch in text if ch in "\n\t" or unicodedata.category(ch)[0] != "C")
    return text.strip()[:MAX_INPUT_CHARS]


PRACTICE_RE = re.compile(r"\b(practi[cs]e|quiz|test me|mcqs?|ask me|abhyas|question(s)? (on|about|for))\b", re.IGNORECASE)
FIND_RE = re.compile(r"\b(find|search|lessons?|courses?|videos?|links?|pages?|where can i|recommend|suggest|next lesson|kahan|kaha)\b", re.IGNORECASE)
GREETING_RE = re.compile(r"^(hi|hello|hey|namaste|namaskar|hii+|good (morning|afternoon|evening))[\s!.]*$", re.IGNORECASE)
STOP_RE = re.compile(r"^(stop|stop practi[cs]e|end|quit|exit|done|finish)[\s!.]*$", re.IGNORECASE)
TOPIC_STRIP = re.compile(r"\b(please|can you|could you|i want to|i'd like to|let'?s|give me|ask me|some|a few|me|practi[cs]e|quiz|test me|mcqs?|questions?|on|about|for|find|search|lessons?|courses?|videos?|links?|pages?|where can i|recommend|suggest|learn|study)\b", re.IGNORECASE)


def topic_words(text: str) -> str:
    return re.sub(r"\s+", " ", TOPIC_STRIP.sub(" ", text)).strip(" ?.!,")


def build_graph(deps: Deps):
    settings, index, bank, gateway = deps.settings, deps.index, deps.bank, deps.gateway

    def emit(event: str, data: dict[str, Any]) -> None:
        get_stream_writer()({"event": event, "data": data})

    def chips(*items: tuple[str, str, str | None]) -> None:
        emit("choices", {"items": [{"label": label, "action": action, "value": value} for label, action, value in items]})

    def practice_topic_chips() -> None:
        chips(*[(label, "practice_topic", bank_id) for bank_id, label in BANK_LABELS.items()])

    def resource_cards(ids: list[str]) -> list[dict[str, Any]]:
        cards = []
        for rid in ids:
            resource_id, _, anchor = rid.partition("#")
            resource = index.resolve(resource_id)
            if not resource:
                continue  # never shown: not a published page
            url = f"{resource.url}#{anchor}" if anchor else resource.url
            if not index.is_trusted_url(url):
                continue
            description = resource.description if len(resource.description) <= 180 else resource.description[:180].rsplit(" ", 1)[0].rstrip(",;:") + "…"
            cards.append({"id": rid, "title": resource.title, "url": url, "kind": resource.kind, "level": resource.level, "description": description})
        return cards

    # ---------- 1. validate ----------
    def validate(state: TurnState) -> TurnState:
        request = state["request"]
        text = clean_text(request.get("text") or "")
        session = state["session"]
        prefs = session.setdefault("prefs", {"language": "en", "level": "beginner"})
        if request.get("language") in {"en", "hi", "hinglish"}:
            prefs["language"] = request["language"]
        if request.get("level") in {"beginner", "intermediate", "advanced"}:
            prefs["level"] = request["level"]
        action = request.get("action", "message")
        if action == "message" and not text and not request.get("intent"):
            emit("message", {"markdown": "Please type a question or pick one of the options.", "label": None})
            return {"text": "", "intent": "invalid", "calls": TurnCalls()}
        return {"text": text, "calls": TurnCalls(), "practice": session.get("practice"), "show_resource_ids": [], "interrupted": False, "error_category": None}

    # ---------- 2. classify intent (deterministic) ----------
    def classify(state: TurnState) -> TurnState:
        if state.get("intent") == "invalid":
            return {}
        request = state["request"]
        action = request.get("action", "message")
        text = state["text"]
        practice = state.get("practice") or {}
        pending = bool(practice.get("current")) and (practice.get("pending") or practice.get("awaiting_self_check"))
        if action == "practice_topic" or action == "next":
            return {"intent": "practice_next" if action == "next" else "practice_start", "query": request.get("value") or practice.get("topic") or ""}
        if action in {"answer", "reveal", "self_check"}:
            return {"intent": "practice_answer" if action == "answer" else action, "query": ""}
        if action == "stop_practice" or (pending and STOP_RE.match(text)):
            return {"intent": "stop_practice", "query": ""}
        hint = request.get("intent")
        if action == "message" and hint in {"explain", "find", "practice"} and not text:
            return {"intent": "guide", "query": hint}
        if pending and action == "message" and not PRACTICE_RE.search(text) and not FIND_RE.search(text):
            return {"intent": "practice_answer", "query": ""}
        if hint == "practice" or PRACTICE_RE.search(text):
            return {"intent": "practice_start", "query": topic_words(text) or text}
        if hint == "find" or FIND_RE.search(text):
            return {"intent": "find", "query": topic_words(text) or text}
        if GREETING_RE.match(text):
            return {"intent": "guide", "query": "greeting"}
        return {"intent": "explain", "query": text}

    # ---------- 3. retrieve (local index only) ----------
    def retrieve(state: TurnState) -> TurnState:
        query = state.get("query") or ""
        if state["intent"] not in {"find", "explain", "practice_start"} or not query:
            return {"hits": [], "retrieved_ids": []}
        level = state["session"]["prefs"].get("level")
        hits = index.search(query, limit=6, level=level)
        return {"hits": hits, "retrieved_ids": [h.resource.id for h in hits]}

    def route(state: TurnState) -> str:
        intent = state.get("intent")
        if intent == "invalid":
            return "finalize"
        if intent == "find":
            return "find_resources"
        if intent == "explain":
            return "choose_mode"
        if intent == "guide":
            return "guide"
        return "practice"

    # ---------- find a lesson ----------
    def find_resources(state: TurnState) -> TurnState:
        hits = [h for h in state["hits"] if h.coverage >= 0.34][:5]
        query = state["query"]
        if not hits:
            emit("message", {"markdown": f"I couldn't find a page about **{query[:80]}** on the website. Try a different word, or pick a topic:", "label": None})
            chips(*[(t["label"], "message", f"Find lessons on {t['label']}") for t in index.topics])
            return {"history_note": "No matching pages."}
        emit("message", {"markdown": f"Here are pages on the website that match **{query[:80]}**:", "label": None})
        ids = [f"{h.resource.id}#{h.chunk.anchor}" if h.chunk.anchor else h.resource.id for h in hits]
        next_resource = index.next_for(hits[0].resource.id)
        if next_resource:
            ids.append(next_resource.id)
        return {"show_resource_ids": ids, "resources_title": "Matching pages", "history_note": "Listed: " + "; ".join(h.resource.title for h in hits)}

    # ---------- explain: choose mode ----------
    def choose_mode(state: TurnState) -> TurnState:
        reason = gateway.unavailable_reason(session_ai_calls=state["session"].get("ai_calls", 0))
        if reason is None:
            return {"mode": "ai", "mode_reason": None}
        emit("mode", {"mode": "resource", "notice": LIMIT_NOTICE if reason == "session_limit" else RESOURCE_NOTICE})
        return {"mode": "resource", "mode_reason": reason}

    def explain_route(state: TurnState) -> str:
        return "ai_explain" if state.get("mode") == "ai" else "resource_explain"

    def resource_answer(state: TurnState) -> TurnState:
        """Stored content only: glossary definitions and excerpts from published pages."""
        query = state["query"]
        definitions = index.glossary_matches(query)
        hits = [h for h in state["hits"] if h.coverage >= 0.5][:3]
        if not definitions and not hits:
            weak = state["hits"][:3]
            emit("message", {"markdown": f"I don't have a stored explanation for **{query[:80]}**." + (" These pages may still help:" if weak else " Try one of these topics:"), "label": None})
            if not weak:
                chips(*[(t["label"], "message", f"Explain {t['label']}") for t in index.topics])
            return {"show_resource_ids": [h.resource.id for h in weak], "resources_title": "Related pages", "history_note": "No stored explanation."}
        parts = []
        for entry in definitions:
            source = index.resolve(entry.resource_id)
            parts.append(f"**{entry.term}**: {entry.definition}" + (f" _({source.title})_" if source else ""))
        for hit in hits:
            parts.append(f"From **{hit.resource.title}**, section “{hit.chunk.heading}”:\n\n> {hit.excerpt}")
        emit("message", {"markdown": "\n\n".join(parts), "label": LESSON_LABEL})
        ids = list(dict.fromkeys([*(e.resource_id for e in definitions), *(f"{h.resource.id}#{h.chunk.anchor}" if h.chunk.anchor else h.resource.id for h in hits)]))
        first = hits[0].resource.id if hits else definitions[0].resource_id
        next_resource = index.next_for(first)
        if next_resource:
            ids.append(next_resource.id)
        return {"show_resource_ids": ids[:5], "resources_title": "Read more", "history_note": "Showed stored excerpts."}

    def resource_explain(state: TurnState) -> TurnState:
        return resource_answer(state)

    async def ai_explain(state: TurnState) -> TurnState:
        prefs = state["session"]["prefs"]
        grounding = [h for h in state["hits"] if h.coverage >= 0.34][:4]
        history = [m for m in state["session"].get("history", []) if m.get("role") in {"user", "assistant"}][-settings.history_messages :]
        messages = explanation_messages(
            state["text"],
            grounding,
            history,
            language=prefs.get("language", "en"),
            level=prefs.get("level", "beginner"),
            budget_tokens=settings.max_input_tokens,
            estimate=estimate_tokens,
        )
        calls = state["calls"]
        parts: list[str] = []
        try:
            emit("mode", {"mode": "ai", "label": AI_LABEL})
            async for delta in gateway.stream_text(messages, ip_hash=state["ip_hash"], calls=calls, should_stop=state.get("should_stop")):
                parts.append(delta)
                emit("text", {"delta": delta})
        except StopRequested:
            return {"answer_text": "".join(parts), "interrupted": True, "history_note": "".join(parts)[:800]}
        except AiUnavailable as failure:
            if failure.after_output:
                emit("interrupted", {"message": "This answer was interrupted. Here are related pages from the website instead."})
                return {
                    "answer_text": "".join(parts),
                    "interrupted": True,
                    "error_category": failure.reason,
                    "show_resource_ids": [h.resource.id for h in grounding[:3]] or [h.resource.id for h in state["hits"][:3]],
                    "resources_title": "Related pages (from the website)",
                    "history_note": "".join(parts)[:800],
                }
            # Nothing was shown yet: answer the same question in resource mode.
            emit("mode", {"mode": "resource", "notice": LIMIT_NOTICE if failure.reason in {"session_limit", "ip_limit"} else RESOURCE_NOTICE})
            result = resource_answer(state)
            return {**result, "mode": "resource", "error_category": failure.reason}
        text = "".join(parts)
        return {
            "answer_text": text,
            "show_resource_ids": [f"{h.resource.id}#{h.chunk.anchor}" if h.chunk.anchor else h.resource.id for h in grounding[:3]],
            "resources_title": "Read more on the website",
            "history_note": text[:800],
        }

    # ---------- guided topic selection ----------
    def guide(state: TurnState) -> TurnState:
        query = state.get("query")
        if query == "practice":
            emit("message", {"markdown": "Which questions would you like to practise? Pick a question bank, or type a topic such as “practise RAG”.", "label": None})
            practice_topic_chips()
        elif query == "find":
            emit("message", {"markdown": "What would you like to find? Type a topic, or pick one:", "label": None})
            chips(*[(t["label"], "message", f"Find lessons on {t['label']}") for t in index.topics])
        elif query == "explain":
            emit("message", {"markdown": "Which topic should I explain? Type your question, or pick one:", "label": None})
            chips(*[(t["label"], "message", f"Explain {t['label']}") for t in index.topics])
        else:
            emit("message", {"markdown": "Hi! What would you like to learn today?", "label": None})
            chips(("Explain a topic", "message:explain", None), ("Find a lesson", "message:find", None), ("Practise questions", "message:practice", None))
        return {"history_note": "Showed options."}

    # ---------- practice ----------
    def score_of(practice: dict[str, Any]) -> dict[str, int]:
        return practice.setdefault("score", {"correct": 0, "answered": 0, "self_correct": 0, "self_checked": 0})

    def emit_question(question: Question, practice: dict[str, Any], ai_generated: bool) -> None:
        public = question.public()
        public["aiGenerated"] = ai_generated
        source = index.resolve(question.resource_id)
        public["source"] = {"title": source.title, "url": source.url} if source and not ai_generated else None
        emit("practice_question", {"question": public, "score": score_of(practice)})

    async def practice(state: TurnState) -> TurnState:
        intent = state["intent"]
        practice_state = dict(state.get("practice") or {})
        score_of(practice_state)
        if intent == "stop_practice":
            return stop_practice(practice_state)
        if intent in {"practice_answer", "reveal", "self_check"}:
            return grade(state, practice_state)

        # practice_start / practice_next
        requested = (state.get("query") or "").strip()
        bank_id = requested if requested in BANK_LABELS else None
        topic = None if bank_id else requested
        if intent == "practice_next":
            bank_id = practice_state.get("bank")
            topic = practice_state.get("topic")
        if intent == "practice_start" and not bank_id and not topic:
            emit("message", {"markdown": "Which questions would you like to practise?", "label": None})
            practice_topic_chips()
            return {"history_note": "Asked for a practice topic."}
        asked = set(practice_state.get("asked", []))
        level = state["session"]["prefs"].get("level")
        question = bank.pick(topic=topic, bank=bank_id, exclude=asked, level=level, rng=random.Random())
        ai_generated = False
        if question is None and topic:
            reason = gateway.unavailable_reason(session_ai_calls=state["session"].get("ai_calls", 0))
            if reason is None:
                question = await generate_question(state, topic)
                ai_generated = question is not None
            if question is None:
                if reason is not None:
                    emit("mode", {"mode": "resource", "notice": LIMIT_NOTICE if reason == "session_limit" else RESOURCE_NOTICE})
                hits = state.get("hits") or []
                emit("message", {"markdown": f"There is no stored question bank for **{topic[:80]}** yet." + (" These pages cover it:" if hits else "") + " You can also practise one of these:", "label": None})
                practice_topic_chips()
                return {"practice": practice_state or None, "show_resource_ids": [h.resource.id for h in hits[:3]], "resources_title": "Related pages", "history_note": "No question bank for topic."}
        if question is None:
            emit("message", {"markdown": "You have answered every question available for this choice. Pick another set:", "label": None})
            practice_topic_chips()
            return {"practice": practice_state}

        practice_state.update(
            {
                "source": "ai" if ai_generated else "bank",
                "topic": topic,
                "label": topic or BANK_LABELS.get(bank_id or "", ""),
                "bank": bank_id,
                "difficulty": question.difficulty,
                "current": question.to_state(),
                "ai_generated": ai_generated,
                "pending": True,
                "awaiting_self_check": False,
                "asked": [*practice_state.get("asked", [])[-80:], question.id],
            }
        )
        if question.type == "self_check":
            emit("message", {"markdown": "Answer in your own words, then compare with the sample answer. This question is self-checked, not graded automatically.", "label": None})
        emit_question(question, practice_state, ai_generated)
        if question.type == "self_check":
            chips(("Show the sample answer", "reveal", None))
        return {"practice": practice_state, "history_note": f"Asked practice question: {question.text[:200]}"}

    async def generate_question(state: TurnState, topic: str) -> Question | None:
        prefs = state["session"]["prefs"]
        hits = [h for h in state.get("hits") or [] if h.coverage >= 0.34]
        messages = question_messages(topic, hits, language=prefs.get("language", "en"), level=prefs.get("level", "beginner"))
        try:
            data = await gateway.complete_json(messages, PRACTICE_QUESTION_SCHEMA, ip_hash=state["ip_hash"], calls=state["calls"], max_output_tokens=min(settings.max_output_tokens, 600), purpose="practice_question")
            options = [clean_text(str(o))[:200] for o in data["options"]][:4]
            correct = int(data["correct_index"])
            if len(options) != 4 or not 0 <= correct <= 3 or not str(data["question"]).strip():
                return None
        except (AiUnavailable, KeyError, TypeError, ValueError):
            return None
        resource_id = hits[0].resource.id if hits else "course:ai-skills"
        return Question(
            id=f"ai:{random.getrandbits(48):x}",
            type="choice",
            bank="ai-generated",
            area="general",
            topic=topic[:80],
            difficulty={"beginner": "easy", "advanced": "hard"}.get(prefs.get("level", ""), "medium"),
            text=clean_text(str(data["question"]))[:500],
            options=tuple(zip("ABCD", options)),
            answer="ABCD"[correct],
            explanation=clean_text(str(data["explanation"]))[:600],
            resource_id=resource_id if index.resolve(resource_id) else "course:ai-skills",
        )

    def grade(state: TurnState, practice_state: dict[str, Any]) -> TurnState:
        current = practice_state.get("current")
        intent = state["intent"]
        request = state["request"]
        if not current:
            emit("message", {"markdown": "There is no question waiting for an answer. Pick a topic to start:", "label": None})
            practice_topic_chips()
            return {"practice": practice_state or None}
        question = Question.from_state(current)
        score = score_of(practice_state)
        source = index.resolve(question.resource_id)
        source_card = {"title": source.title, "url": source.url} if source else None

        if question.type == "self_check":
            if intent == "self_check" and practice_state.get("awaiting_self_check"):
                got_it = request.get("value") == "got_it"
                score["self_checked"] += 1
                score["self_correct"] += int(got_it)
                practice_state.update({"pending": False, "awaiting_self_check": False})
                emit("practice_feedback", {"selfChecked": True, "gotIt": got_it, "score": score})
                chips(("Next question", "next", None), ("Change topic", "message:practice", None), ("Stop practice", "stop_practice", None))
                return {"practice": practice_state, "history_note": "Self-checked answer."}
            if not practice_state.get("pending") and not practice_state.get("awaiting_self_check"):
                emit("message", {"markdown": "That question is finished. Ask for the next one:", "label": None})
                chips(("Next question", "next", None), ("Stop practice", "stop_practice", None))
                return {"practice": practice_state}
            practice_state.update({"pending": False, "awaiting_self_check": True})
            emit("practice_feedback", {"sampleAnswer": question.sample_answer, "tip": question.explanation or None, "source": source_card, "selfCheck": True, "score": score})
            chips(("I got it", "self_check", "got_it"), ("Not yet", "self_check", "not_yet"))
            return {"practice": practice_state, "history_note": "Showed the sample answer."}

        if not practice_state.get("pending"):
            emit("message", {"markdown": "That question is already answered. Ready for the next one?", "label": None})
            chips(("Next question", "next", None), ("Stop practice", "stop_practice", None))
            return {"practice": practice_state}
        given = request.get("value") if intent == "practice_answer" and request.get("value") else state["text"]
        chosen = parse_choice(question, given or "")
        if chosen is None:
            labels = ", ".join(oid for oid, _ in question.options)
            emit("message", {"markdown": f"Please answer with one of: {labels}.", "label": None})
            return {"practice": practice_state}
        correct = grade_choice(question, chosen)
        score["answered"] += 1
        score["correct"] += int(correct)
        practice_state["pending"] = False
        emit(
            "practice_feedback",
            {
                "correct": correct,
                "chosen": {"id": chosen, "text": option_text(question, chosen)},
                "answer": {"id": question.answer, "text": option_text(question, question.answer)},
                "explanation": question.explanation,
                "aiGenerated": bool(practice_state.get("ai_generated")),
                "source": None if practice_state.get("ai_generated") else source_card,
                "score": score,
            },
        )
        chips(("Next question", "next", None), ("Change topic", "message:practice", None), ("Stop practice", "stop_practice", None))
        return {"practice": practice_state, "history_note": f"Graded: {'correct' if correct else 'incorrect'}."}

    def stop_practice(practice_state: dict[str, Any]) -> TurnState:
        score = score_of(practice_state)
        lines = [f"Practice finished. You answered **{score['correct']} of {score['answered']}** graded questions correctly."]
        if score["self_checked"]:
            lines.append(f"Self-checked answers: you marked {score['self_correct']} of {score['self_checked']} as right.")
        lines.append("This score is for this chat only and is not saved.")
        emit("message", {"markdown": " ".join(lines), "label": None})
        chips(("Practise more", "message:practice", None), ("Find a lesson", "message:find", None))
        return {"practice": None, "history_note": "Stopped practice."}

    # ---------- validate references ----------
    def validate_refs(state: TurnState) -> TurnState:
        ids = list(dict.fromkeys(state.get("show_resource_ids") or []))
        cards = resource_cards(ids)[:5]
        answer = state.get("answer_text")
        if answer and not state.get("interrupted"):
            # The model cites references as [1], [2]... in the order they were given.
            for card in cards:
                card["ref"] = ids.index(card["id"]) + 1
        if answer is not None and answer != "":
            emit("final", {"text": sanitize_model_text(answer, index), "interrupted": bool(state.get("interrupted")), "label": AI_LABEL})
        if cards:
            emit("resources", {"title": state.get("resources_title") or "Pages", "items": cards})
        return {"show_resource_ids": [c["id"] for c in cards]}

    # ---------- finalize: session state and usage counters ----------
    def finalize(state: TurnState) -> TurnState:
        session = state["session"]
        if state.get("intent") != "invalid":
            history = session.setdefault("history", [])
            if state.get("text"):
                history.append({"role": "user", "content": state["text"][:MAX_INPUT_CHARS]})
            note = state.get("history_note")
            if note:
                history.append({"role": "assistant", "content": note[:1200]})
            session["history"] = history[-settings.history_messages * 2 :]
            if "practice" in state:
                session["practice"] = state.get("practice")
        session["ai_calls"] = session.get("ai_calls", 0) + state.get("calls", TurnCalls()).count
        return {"session": session}

    graph = StateGraph(TurnState)
    graph.add_node("validate", validate)
    graph.add_node("classify", classify)
    graph.add_node("retrieve", retrieve)
    graph.add_node("find_resources", find_resources)
    graph.add_node("choose_mode", choose_mode)
    graph.add_node("ai_explain", ai_explain)
    graph.add_node("resource_explain", resource_explain)
    graph.add_node("guide", guide)
    graph.add_node("practice", practice)
    graph.add_node("validate_refs", validate_refs)
    graph.add_node("finalize", finalize)
    graph.add_edge(START, "validate")
    graph.add_edge("validate", "classify")
    graph.add_edge("classify", "retrieve")
    graph.add_conditional_edges("retrieve", route, ["find_resources", "choose_mode", "guide", "practice", "finalize"])
    graph.add_conditional_edges("choose_mode", explain_route, ["ai_explain", "resource_explain"])
    for node in ("find_resources", "ai_explain", "resource_explain", "guide", "practice"):
        graph.add_edge(node, "validate_refs")
    graph.add_edge("validate_refs", "finalize")
    graph.add_edge("finalize", END)
    return graph.compile()
