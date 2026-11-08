"""Local search over published website content (BM25, no embeddings, no external calls).

The index is built from the Next.js site by `npm run assistant:index`. Resource ids are
resolved to URLs here, on the backend, and every link shown to a learner must be a URL
from this index.
"""

from __future__ import annotations

import json
import math
import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlsplit

STOPWORDS = set(
    """a an the and or but if of to in on at by for with from as is are was were be been being it its this that these those
    i me my we our you your he she they them their what which who whom how why when where do does did can could should would
    will shall may might must about into over under than then so too very just also not no yes please tell explain show give
    find me want learn know understand teach help need some any all more most other such only own same lesson lessons topic
    kya hai hain ka ki ke ko se me mein aur ya kaise kyu kyun kab kahan mujhe muje hum tum aap batao bataiye samjhao samjhaiye
    sikhna sikhao chahiye karna karo karte hota hoti hote ek yeh ye woh wo bhi""".split()
)

SYNONYMS = {
    "rag": "retrieval augmented generation",
    "llm": "large language model",
    "llms": "large language model",
    "ml": "machine learning",
    "genai": "generative ai",
    "nlp": "natural language processing",
    "mcp": "model context protocol",
    "ielts": "ielts",
    "toefl": "toefl",
    "abroad": "study abroad",
    "visa": "visa student",
}

WORD = re.compile(r"[a-z0-9ऀ-ॿ]+")


def stem(word: str) -> str:
    if word.isdigit() or len(word) <= 3:
        return word
    for suffix, replacement in (("ies", "y"), ("ing", ""), ("ed", ""), ("es", ""), ("s", "")):
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            return word[: -len(suffix)] + replacement
    return word


def tokenize(text: str, expand: bool = False) -> list[str]:
    words = WORD.findall(text.lower())
    out: list[str] = []
    for word in words:
        if word in STOPWORDS or (len(word) < 2 and not word.isdigit()):
            continue
        out.append(stem(word))
        if expand and word in SYNONYMS:
            out.extend(stem(w) for w in SYNONYMS[word].split() if w not in STOPWORDS)
    return out


@dataclass(frozen=True)
class Resource:
    id: str
    kind: str
    title: str
    url: str
    description: str
    area: str
    level: str
    headings: tuple[str, ...]
    next: str | None
    related: tuple[str, ...]


@dataclass(frozen=True)
class Chunk:
    id: str
    resource_id: str
    heading: str
    anchor: str | None
    text: str


@dataclass(frozen=True)
class Hit:
    resource: Resource
    chunk: Chunk
    score: float
    coverage: float  # share of the query's terms found in the best chunk
    excerpt: str

    @property
    def url(self) -> str:
        return f"{self.resource.url}#{self.chunk.anchor}" if self.chunk.anchor else self.resource.url


@dataclass(frozen=True)
class GlossaryEntry:
    term: str
    definition: str
    resource_id: str


@dataclass
class ContentIndex:
    site: str
    resources: dict[str, Resource]
    chunks: list[Chunk]
    glossary: list[GlossaryEntry]
    topics: list[dict[str, str]]
    _doc_terms: list[Counter] = field(default_factory=list, repr=False)
    _doc_len: list[int] = field(default_factory=list, repr=False)
    _df: Counter = field(default_factory=Counter, repr=False)
    _avg_len: float = 1.0
    _urls: set[str] = field(default_factory=set, repr=False)

    @classmethod
    def load(cls, path: Path) -> "ContentIndex":
        raw = json.loads(Path(path).read_text(encoding="utf-8"))
        resources = {
            r["id"]: Resource(
                id=r["id"],
                kind=r["kind"],
                title=r["title"],
                url=r["url"],
                description=r.get("description", ""),
                area=r.get("area", "general"),
                level=r.get("level", "any"),
                headings=tuple(r.get("headings", [])),
                next=r.get("next"),
                related=tuple(r.get("related", [])),
            )
            for r in raw["resources"]
        }
        chunks = [Chunk(c["id"], c["resourceId"], c["heading"], c.get("anchor"), c["text"]) for c in raw["chunks"] if c["resourceId"] in resources]
        glossary = [GlossaryEntry(g["term"], g["definition"], g["resourceId"]) for g in raw.get("glossary", []) if g["resourceId"] in resources]
        index = cls(site=raw["site"], resources=resources, chunks=chunks, glossary=glossary, topics=raw.get("topics", []))
        index._build()
        return index

    def _build(self) -> None:
        for chunk in self.chunks:
            resource = self.resources[chunk.resource_id]
            terms = tokenize(chunk.text) + tokenize(chunk.heading) * 2 + tokenize(resource.title) * 3
            counts = Counter(terms)
            self._doc_terms.append(counts)
            self._doc_len.append(sum(counts.values()))
            self._df.update(counts.keys())
        self._avg_len = (sum(self._doc_len) / len(self._doc_len)) if self._doc_len else 1.0
        self._urls = {self._normalise(r.url) for r in self.resources.values()}

    # ----- search -----
    def search(self, query: str, *, limit: int = 5, areas: set[str] | None = None, kinds: set[str] | None = None, level: str | None = None) -> list[Hit]:
        terms = list(dict.fromkeys(tokenize(query, expand=True)))
        if not terms:
            return []
        n = len(self.chunks)
        k1, b = 1.4, 0.75
        best: dict[str, tuple[float, int, float]] = {}
        for i, counts in enumerate(self._doc_terms):
            chunk = self.chunks[i]
            resource = self.resources[chunk.resource_id]
            if areas and resource.area not in areas:
                continue
            if kinds and resource.kind not in kinds:
                continue
            score = 0.0
            matched = 0
            for term in terms:
                tf = counts.get(term, 0)
                if not tf:
                    continue
                matched += 1
                idf = math.log(1 + (n - self._df[term] + 0.5) / (self._df[term] + 0.5))
                score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * self._doc_len[i] / self._avg_len))
            if not matched:
                continue
            if level and resource.level == level:
                score *= 1.15
            coverage = matched / len(terms)
            score *= 0.5 + coverage  # chunks matching more of the question rank higher
            current = best.get(resource.id)
            if current is None or score > current[0]:
                best[resource.id] = (score, i, coverage)
        ranked = sorted(best.values(), key=lambda item: item[0], reverse=True)[:limit]
        return [
            Hit(self.resources[self.chunks[i].resource_id], self.chunks[i], round(score, 3), round(coverage, 2), self.excerpt(self.chunks[i].text, terms))
            for score, i, coverage in ranked
        ]

    @staticmethod
    def excerpt(text: str, terms: list[str], words: int = 48) -> str:
        tokens = text.split()
        start = 0
        for position, token in enumerate(tokens):
            if stem(re.sub(r"[^a-z0-9ऀ-ॿ]", "", token.lower())) in terms:
                start = max(0, position - 12)
                break
        piece = " ".join(tokens[start : start + words])
        return ("… " if start else "") + piece + (" …" if start + words < len(tokens) else "")

    def glossary_matches(self, query: str, limit: int = 2) -> list[GlossaryEntry]:
        query_terms = set(tokenize(query, expand=True))
        matches = []
        for entry in self.glossary:
            term_tokens = set(tokenize(entry.term))
            if term_tokens and term_tokens <= query_terms:
                matches.append((len(term_tokens), entry))
        matches.sort(key=lambda m: m[0], reverse=True)
        seen: set[str] = set()
        out = []
        for _, entry in matches:
            if entry.term.lower() in seen:
                continue
            seen.add(entry.term.lower())
            out.append(entry)
            if len(out) >= limit:
                break
        return out

    # ----- trusted links -----
    @staticmethod
    def _normalise(url: str) -> str:
        parts = urlsplit(url.strip())
        host = parts.netloc.lower()
        path = parts.path.rstrip("/") or ""
        return f"{parts.scheme.lower()}://{host}{path}"

    def is_trusted_url(self, url: str) -> bool:
        """True only for an exact page in the index (an in-page #anchor is allowed)."""
        parts = urlsplit(url.strip())
        if parts.scheme != "https" or parts.query or parts.username or parts.password:
            return False
        return self._normalise(url) in self._urls

    def resolve(self, resource_id: str) -> Resource | None:
        return self.resources.get(resource_id)

    def next_for(self, resource_id: str) -> Resource | None:
        resource = self.resources.get(resource_id)
        return self.resources.get(resource.next) if resource and resource.next else None

    def related_for(self, resource_id: str, limit: int = 3) -> list[Resource]:
        resource = self.resources.get(resource_id)
        if not resource:
            return []
        return [self.resources[r] for r in resource.related[:limit] if r in self.resources]

    def topic_counts(self) -> dict[str, int]:
        counts: dict[str, int] = defaultdict(int)
        for resource in self.resources.values():
            counts[resource.area] += 1
        return dict(counts)
