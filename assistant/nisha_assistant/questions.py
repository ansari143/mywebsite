"""Practice questions from the site's existing question banks, graded deterministically.

The bank file contains the answers, so it is only read by this service and never sent to
the browser. Free-text questions (AI interview questions) have a stored sample answer
and are self-checked by the learner; they are never graded automatically.
"""

from __future__ import annotations

import json
import math
import random
from collections import Counter
import re
from dataclasses import asdict, dataclass
from pathlib import Path

from .content import tokenize

BANK_LABELS = {
    "ai-course": "AI course lesson quizzes",
    "practice-ai-skills": "AI skills practice",
    "practice-ielts": "IELTS practice",
    "practice-toefl": "TOEFL practice",
    "practice-aviation": "Aviation careers practice",
    "ai-interview": "AI interview questions (self-check)",
}


@dataclass(frozen=True)
class Question:
    id: str
    type: str  # "choice" or "self_check"
    bank: str
    area: str
    topic: str
    difficulty: str
    text: str
    options: tuple[tuple[str, str], ...]
    answer: str
    explanation: str
    resource_id: str
    context: dict | None = None
    sample_answer: str | None = None

    def public(self) -> dict:
        """What the browser may see: never the answer, explanation or sample answer."""
        return {
            "id": self.id,
            "type": self.type,
            "topic": self.topic,
            "difficulty": self.difficulty,
            "text": self.text,
            "options": [{"id": oid, "text": text} for oid, text in self.options],
            "context": self.context,
        }

    def to_state(self) -> dict:
        data = asdict(self)
        data["options"] = [list(o) for o in self.options]
        return data

    @classmethod
    def from_state(cls, data: dict) -> "Question":
        return cls(**{**data, "options": tuple(tuple(o) for o in data["options"])})


class QuestionBank:
    def __init__(self, questions: list[Question]):
        self.questions = questions
        self.by_id = {q.id: q for q in questions}
        self._terms = [set(tokenize(f"{q.topic} {q.text}")) for q in questions]
        self._df = Counter(term for terms in self._terms for term in terms)

    @classmethod
    def load(cls, path: Path) -> "QuestionBank":
        raw = json.loads(Path(path).read_text(encoding="utf-8"))
        return cls(
            [
                Question(
                    id=q["id"],
                    type=q["type"],
                    bank=q["bank"],
                    area=q["area"],
                    topic=q["topic"],
                    difficulty=q.get("difficulty", "medium"),
                    text=q["text"],
                    options=tuple((o["id"], o["text"]) for o in q.get("options", [])),
                    answer=q.get("answer", ""),
                    explanation=q.get("explanation", ""),
                    resource_id=q["resourceId"],
                    context=q.get("context"),
                    sample_answer=q.get("sampleAnswer"),
                )
                for q in raw["questions"]
            ]
        )

    def banks(self) -> list[dict]:
        return [{"bank": bank, "label": label, "count": sum(1 for q in self.questions if q.bank == bank)} for bank, label in BANK_LABELS.items()]

    def pick(self, *, topic: str | None = None, bank: str | None = None, exclude: set[str] | None = None, level: str | None = None, rng: random.Random | None = None) -> Question | None:
        """A question matching the topic words and/or bank, avoiding ones already asked."""
        rng = rng or random.Random()
        exclude = exclude or set()
        base = set(tokenize(topic or ""))
        if base and any(self._df[term] == 0 for term in base):
            return None  # a word no stored question uses: there is no bank for this topic
        wanted = set(tokenize(topic or "", expand=True))
        needed = math.ceil(0.6 * len(base)) if base else 0
        scored: list[tuple[int, Question]] = []
        for question, terms in zip(self.questions, self._terms):
            if question.id in exclude or (bank and question.bank != bank):
                continue
            score = len(wanted & terms) if wanted else 1
            if wanted and (score == 0 or len(base & terms) < needed and score < needed):
                continue
            if level == "beginner" and question.difficulty == "easy" or level == "advanced" and question.difficulty == "hard":
                score += 1
            scored.append((score, question))
        if not scored:
            return None
        top = max(score for score, _ in scored)
        best = [q for score, q in scored if score >= max(1, top - 1)]
        return rng.choice(best)


LETTER = re.compile(r"^\s*(?:option|answer|ans|choice)?\s*(?:is\s*)?\(?([a-d])\)?\s*[.):]?\s*$", re.IGNORECASE)


def parse_choice(question: Question, given: str) -> str | None:
    """Maps a learner's reply ("b", "Option C", "(a)", "not given" or the option text) to
    an option id. Returns None when the reply is not clearly one option."""
    text = given.strip()
    if not text:
        return None
    ids = [oid for oid, _ in question.options]
    for oid in ids:
        if text.upper() == oid.upper():
            return oid
    match = LETTER.match(text)
    if match:
        letter = match.group(1).upper()
        if letter in ids:
            return letter
        position = "ABCD".index(letter)
        if position < len(ids):
            return ids[position]
    lowered = re.sub(r"\s+", " ", text.lower()).strip(" .")
    for oid, option_text in question.options:
        if lowered == re.sub(r"\s+", " ", option_text.lower()).strip(" ."):
            return oid
    return None


def grade_choice(question: Question, option_id: str) -> bool:
    return option_id == question.answer


def option_text(question: Question, option_id: str) -> str:
    for oid, text in question.options:
        if oid == option_id:
            return text
    return option_id
