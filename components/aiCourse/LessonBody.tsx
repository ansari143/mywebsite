import type { ReactNode } from "react";
import Diagram from "@/components/aiCourse/Diagrams";
import { ROLES } from "@/data/aiCourse/curriculum";
import type { LessonBlock } from "@/data/aiCourse/types";

/** Renders **bold** and `code` inside lesson text. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|`(.+?)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      match[1] !== undefined ? (
        <strong key={match.index} className="font-semibold text-slate-900">{match[1]}</strong>
      ) : (
        <code key={match.index} className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.9em] text-slate-900">{match[2]}</code>
      ),
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

const calloutStyles = {
  idea: { box: "border-blue-200 bg-blue-50", icon: "💡" },
  analogy: { box: "border-violet-200 bg-violet-50", icon: "🔁" },
  warning: { box: "border-amber-300 bg-amber-50", icon: "⚠️" },
  tip: { box: "border-emerald-200 bg-emerald-50", icon: "✅" },
};

export default function LessonBody({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={index} id={block.id} className="scroll-mt-28">
                {block.text}
              </h2>
            );
          case "p":
            return (
              <p key={index}>
                <Inline text={block.text} />
              </p>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={index} className={`my-5 space-y-2 pl-5 ${block.ordered ? "list-decimal" : "list-disc"}`}>
                {block.items.map((item) => (
                  <li key={item}>
                    <Inline text={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "callout": {
            const style = calloutStyles[block.tone];
            return (
              <aside key={index} className={`my-6 rounded-2xl border p-5 text-base ${style.box}`}>
                <p className="font-semibold text-slate-900">
                  <span aria-hidden="true">{style.icon}</span> {block.title}
                </p>
                <p className="mt-1.5">
                  <Inline text={block.text} />
                </p>
              </aside>
            );
          }
          case "diagram":
            return (
              <figure key={index} className="my-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                {/* On phones the diagram keeps a readable size and scrolls sideways. */}
                <div className="-mx-1 overflow-x-auto px-1">
                  <div className="min-w-[560px] sm:min-w-0">
                    <Diagram id={block.id} label={block.caption} />
                  </div>
                </div>
                <p className="mt-2 text-center text-xs text-slate-500 sm:hidden" aria-hidden="true">
                  ← Swipe to see the whole diagram →
                </p>
                <figcaption className="mt-3 text-center text-sm leading-6 text-slate-600">{block.caption}</figcaption>
              </figure>
            );
          case "example":
            return (
              <div key={index} className="my-6 overflow-hidden rounded-2xl border border-slate-200 text-base">
                <p className="border-b border-slate-200 bg-slate-50 px-5 py-3 font-semibold text-slate-900">
                  <span aria-hidden="true">🧪</span> {block.title}
                </p>
                <div className="space-y-4 px-5 py-4">
                  {block.input && <pre className="whitespace-pre-wrap rounded-xl bg-slate-900 p-4 font-mono text-sm leading-6 text-slate-100">{block.input}</pre>}
                  {block.output && <p className="whitespace-pre-line">{block.output}</p>}
                  {block.note && <p className="text-sm text-slate-600">{block.note}</p>}
                </div>
              </div>
            );
          case "table":
            return (
              <div key={index} className="my-6 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-[15px] leading-6">
                  <thead className="bg-slate-50">
                    <tr>
                      {block.headers.map((header) => (
                        <th key={header} className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row) => (
                      <tr key={row.join("|")} className="border-b border-slate-100 last:border-0">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-4 py-3 align-top">
                            <Inline text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "roles":
            return (
              <div key={index} className="my-6 grid gap-3 sm:grid-cols-2">
                {ROLES.filter((role) => block.notes[role.key]).map((role) => (
                  <div key={role.key} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base">
                    <p className="text-sm font-bold uppercase tracking-wide text-violet-700">{role.label}</p>
                    <p className="mt-1.5">
                      <Inline text={block.notes[role.key] ?? ""} />
                    </p>
                  </div>
                ))}
              </div>
            );
          case "try":
            return (
              <div key={index} className="my-8 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/60 p-5 text-base">
                <p className="text-lg font-bold text-slate-900">
                  <span aria-hidden="true">🛠️</span> {block.title}
                </p>
                <ol className="mt-3 list-decimal space-y-2 pl-5">
                  {block.steps.map((step) => (
                    <li key={step}>
                      <Inline text={step} />
                    </li>
                  ))}
                </ol>
              </div>
            );
        }
      })}
    </>
  );
}
