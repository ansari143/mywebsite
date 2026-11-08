import type { ReactNode } from "react";
import { isAllowedLink } from "@/lib/assistantStream";

// A small Markdown renderer for assistant answers. It never uses innerHTML: text is
// rendered as React text nodes, so HTML in an answer is shown as plain text. Links are
// rendered only for verified site pages; any other link shows its text without a link.

type Props = { text: string; allowedLinks: Set<string> };

const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w*])\*([^*\n]+)\*(?!\w)|(?<![\w_])_([^_\n]+)_(?!\w)/g;

function inline(text: string, allowed: Set<string>, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  INLINE.lastIndex = 0;
  while ((match = INLINE.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const key = `${keyPrefix}-${match.index}`;
    if (match[1] !== undefined) out.push(<strong key={key} className="font-semibold text-slate-900">{match[1]}</strong>);
    else if (match[2] !== undefined) out.push(<code key={key} className="rounded bg-slate-100 px-1 py-0.5 text-[0.9em] text-slate-900">{match[2]}</code>);
    else if (match[3] !== undefined) {
      out.push(
        isAllowedLink(match[4], allowed) ? (
          <a key={key} href={match[4]} className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900">
            {match[3]}
          </a>
        ) : (
          <span key={key}>{match[3]}</span>
        ),
      );
    } else out.push(<em key={key}>{match[5] ?? match[6]}</em>);
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function SafeMarkdown({ text, allowedLinks }: Props) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = `b${i}`;
    if (line.trim().startsWith("```")) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i += 1;
      blocks.push(
        <pre key={key} className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-5 text-slate-100">
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    if (/^\s*([-*•])\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*•])\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*•])\s+/, ""));
      blocks.push(
        <ul key={key} className="list-disc space-y-1 pl-5">
          {items.map((item, n) => <li key={n}>{inline(item, allowedLinks, `${key}-${n}`)}</li>)}
        </ul>,
      );
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ""));
      blocks.push(
        <ol key={key} className="list-decimal space-y-1 pl-5">
          {items.map((item, n) => <li key={n}>{inline(item, allowedLinks, `${key}-${n}`)}</li>)}
        </ol>,
      );
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push(
        <blockquote key={key} className="border-l-4 border-blue-200 bg-blue-50/60 py-1 pl-3 text-slate-700">
          {inline(quote.join(" "), allowedLinks, key)}
        </blockquote>,
      );
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      blocks.push(<p key={key} className="font-semibold text-slate-900">{inline(heading[1], allowedLinks, key)}</p>);
      i += 1;
      continue;
    }
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*([-*•]\s+|\d+[.)]\s+|>|#{1,6}\s|```)/.test(lines[i])) paragraph.push(lines[i++]);
    if (!paragraph.length) paragraph.push(lines[i++]); // always make progress
    blocks.push(<p key={key}>{inline(paragraph.join(" "), allowedLinks, key)}</p>);
  }
  return <div className="space-y-2 break-words">{blocks}</div>;
}
