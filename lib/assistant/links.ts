// Removes any link from model output that is not a page in the content index.

import type { ContentIndex } from "@/lib/assistant/content";

const MARKDOWN_LINK = /\[([^\]\n]{1,200})\]\(\s*([^)\s]{1,500})\s*\)/g;
const BARE_URL = /(?<![(\w])(?:https?:\/\/|www\.)[^\s<>()\]]+/gi;
const HTML_TAG = /<\/?[a-zA-Z][^>\n]{0,200}>/g;

export function sanitizeModelText(text: string, index: ContentIndex): string {
  let out = text.replace(HTML_TAG, "");
  out = out.replace(MARKDOWN_LINK, (_, label: string, url: string) => (index.isTrustedUrl(url) ? `[${label}](${url})` : label));
  // Bare URLs that are not inside a kept markdown link.
  const kept: string[] = [];
  const protectedText = out.replace(MARKDOWN_LINK, (match: string) => {
    kept.push(match);
    return `\u0000${kept.length - 1}\u0000`;
  });
  const cleaned = protectedText.replace(BARE_URL, (match: string) => (index.isTrustedUrl(match.replace(/[.,;:!?]+$/, "")) ? match : "(link removed)"));
  return cleaned.replace(/\u0000(\d+)\u0000/g, (_, n: string) => kept[Number(n)]);
}
