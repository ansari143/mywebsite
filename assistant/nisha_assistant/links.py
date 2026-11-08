"""Removes any link from model output that is not a page in the content index."""

from __future__ import annotations

import re

from .content import ContentIndex

MARKDOWN_LINK = re.compile(r"\[([^\]\n]{1,200})\]\(\s*([^)\s]{1,500})\s*\)")
BARE_URL = re.compile(r"(?<![(\w])(?:https?://|www\.)[^\s<>()\]]+", re.IGNORECASE)
HTML_TAG = re.compile(r"</?[a-zA-Z][^>\n]{0,200}>")


def sanitize_model_text(text: str, index: ContentIndex) -> str:
    def replace_link(match: re.Match) -> str:
        label, url = match.group(1), match.group(2)
        return f"[{label}]({url})" if index.is_trusted_url(url) else label

    text = HTML_TAG.sub("", text)
    text = MARKDOWN_LINK.sub(replace_link, text)
    # Bare URLs that are not inside a kept markdown link.
    kept: list[str] = []

    def protect(match: re.Match) -> str:
        kept.append(match.group(0))
        return f"\x00{len(kept) - 1}\x00"

    protected = MARKDOWN_LINK.sub(protect, text)
    protected = BARE_URL.sub(lambda m: m.group(0) if index.is_trusted_url(m.group(0).rstrip(".,;:!?")) else "(link removed)", protected)
    return re.sub(r"\x00(\d+)\x00", lambda m: kept[int(m.group(1))], protected)
