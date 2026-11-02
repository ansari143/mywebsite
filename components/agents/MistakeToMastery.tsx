"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MASTERY_STREAK,
  MISTAKES_EVENT,
  answerAgain,
  clearMistakes,
  loadMistakes,
  practiceQueue,
  recordResults,
  weakTopics,
  type MistakeEntry,
  type Mistakes,
} from "@/lib/mistakes";

const CATEGORY_LABELS: Record<string, string> = { ielts: "IELTS", toefl: "TOEFL", "ai-skills": "AI skills", aviation: "Aviation" };
const label = (category: string) => CATEGORY_LABELS[category] ?? category;

type Session = { queue: MistakeEntry[]; index: number; chosen?: string; right: number; masteredNow: number };

export default function MistakeToMastery() {
  const [mistakes, setMistakes] = useState<Mistakes | null>(null);
  const [category, setCategory] = useState<string>("");
  const [session, setSession] = useState<Session | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const refresh = useCallback(() => setMistakes(loadMistakes()), []);
  useEffect(() => {
    refresh();
    const fromUrl = new URLSearchParams(window.location.search).get("category");
    if (fromUrl && CATEGORY_LABELS[fromUrl]) setCategory(fromUrl);
    window.addEventListener(MISTAKES_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(MISTAKES_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  const all = useMemo(() => Object.values(mistakes ?? {}), [mistakes]);
  const scoped = useMemo(() => all.filter((m) => !category || m.category === category), [all, category]);
  const open = scoped.filter((m) => !m.mastered);
  const mastered = scoped.filter((m) => m.mastered);
  const topics = useMemo(() => weakTopics(Object.fromEntries(scoped.map((m) => [m.id, m]))), [scoped]);
  const queue = useMemo(() => practiceQueue(mistakes ?? {}, 10, category || undefined), [mistakes, category]);
  const reviewOnly = open.filter((m) => m.needsContext || !m.options?.length);
  const retestTests = [...new Map(reviewOnly.map((m) => [m.href, m.testTitle])).entries()];
  const categories = [...new Set(all.map((m) => m.category))];

  if (!mistakes) return <p className="text-slate-600">Loading your mistakes…</p>;

  if (session) return <PracticeSession session={session} setSession={setSession} onDone={refresh} />;

  if (!all.length) {
    return (
      <section className="site-section text-center">
        <p className="text-4xl" aria-hidden="true">
          🌱
        </p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">No mistakes saved yet</h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-700">
          Take a practice test or today&apos;s daily questions. Every question you get wrong is saved here on this device, ready to practise.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/practice-tests" className="site-btn-primary px-5 py-3">
            Take a practice test
          </Link>
          <Link href="/practice-tests/daily/ai-skills" className="site-btn-secondary px-5 py-3">
            Try daily questions
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
          {["", ...categories].map((c) => (
            <button
              key={c || "all"}
              type="button"
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${category === c ? "border-violet-500 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-violet-300"}`}
            >
              {c ? label(c) : "All subjects"}
            </button>
          ))}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["To master", open.length, "text-rose-700"],
          ["Mastered", mastered.length, "text-emerald-700"],
          ["Ready to practise now", queue.length, "text-violet-700"],
        ].map(([title, value, color]) => (
          <div key={title as string} className="site-card text-center">
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="mt-1 text-sm font-medium text-slate-700">{title}</p>
          </div>
        ))}
      </section>

      {queue.length > 0 ? (
        <section className="rounded-3xl border border-violet-200 bg-violet-50 p-6">
          <h2 className="text-xl font-bold text-slate-900">Practise your mistakes</h2>
          <p className="mt-1 text-sm text-slate-700">
            {queue.length} question{queue.length === 1 ? "" : "s"}, most-missed first. Get each one right {MASTERY_STREAK} times in a row to master it.
          </p>
          <button type="button" onClick={() => setSession({ queue, index: 0, right: 0, masteredNow: 0 })} className="site-btn-primary mt-4 px-6 py-3 text-base">
            Start practice →
          </button>
        </section>
      ) : (
        open.length === 0 && (
          <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
            <h2 className="text-xl font-bold text-emerald-900">🎉 Everything here is mastered</h2>
            <p className="mt-1 text-sm text-slate-700">Take another test to find new weak spots.</p>
            <Link href="/practice-tests" className="site-btn-primary mt-4 px-5 py-3">
              Take a practice test
            </Link>
          </section>
        )
      )}

      {topics.length > 0 && (
        <section className="site-section">
          <h2 className="text-xl font-bold text-slate-900">Your weakest topics</h2>
          <ul className="mt-4 space-y-3">
            {topics.slice(0, 6).map((t) => (
              <li key={`${t.category}|${t.topic}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="min-w-0">
                  <span className="mr-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">{label(t.category)}</span>
                  <span className="font-medium text-slate-900">{t.topic}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-rose-700">{t.open} to master</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {reviewOnly.length > 0 && (
        <section className="site-section">
          <h2 className="text-xl font-bold text-slate-900">Review and retest</h2>
          <p className="mt-1 text-sm text-slate-700">These questions need their reading passage or recording, so review the answers here, then retake the test.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {retestTests.map(([href, title]) => (
              <li key={href}>
                <Link href={href} className="site-btn-secondary">
                  🔁 Retest: {title}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {reviewOnly.slice(0, 20).map((m) => (
              <details key={m.id} className="group p-4">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-medium text-slate-900">
                  <span>{m.prompt}</span>
                  <span className="shrink-0 text-blue-700 transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-emerald-800">
                  <strong>Answer:</strong> {m.answerText}
                </p>
                {m.explanation && <p className="mt-1 text-sm leading-6 text-slate-700">{m.explanation}</p>}
                <p className="mt-1 text-xs text-slate-600">From {m.testTitle}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      <div className="text-right">
        {confirmClear ? (
          <span className="inline-flex items-center gap-3 text-sm">
            Delete all saved mistakes on this device?
            <button
              type="button"
              className="font-semibold text-rose-700 underline"
              onClick={() => {
                clearMistakes();
                setConfirmClear(false);
              }}
            >
              Yes, delete
            </button>
            <button type="button" className="text-slate-700 underline" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button type="button" className="text-sm text-slate-600 underline hover:text-slate-900" onClick={() => setConfirmClear(true)}>
            Clear my saved mistakes
          </button>
        )}
      </div>
    </div>
  );
}

function PracticeSession({ session, setSession, onDone }: { session: Session; setSession: (s: Session | null) => void; onDone: () => void }) {
  const finished = session.index >= session.queue.length;

  if (finished) {
    return (
      <section className="site-section text-center" role="status">
        <p className="text-4xl" aria-hidden="true">
          {session.right === session.queue.length ? "🏆" : "💪"}
        </p>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">
          You got {session.right} of {session.queue.length} right
        </h2>
        <p className="mt-2 text-slate-700">
          {session.masteredNow > 0 ? `${session.masteredNow} mistake${session.masteredNow === 1 ? "" : "s"} mastered this round. ` : ""}
          Keep going: questions you got wrong will come back next time.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            className="site-btn-primary px-5 py-3"
            onClick={() => {
              onDone();
              setSession(null);
            }}
          >
            Back to my mistakes
          </button>
          <Link href="/agents/daily-coach" className="site-btn-secondary px-5 py-3">
            See today&apos;s plan
          </Link>
        </div>
      </section>
    );
  }

  const q = session.queue[session.index];
  const answered = session.chosen !== undefined;
  const right = session.chosen === q.answer;

  const choose = (id: string) => {
    if (answered) return;
    const isRight = id === q.answer;
    const willMaster = isRight && q.streak + 1 >= MASTERY_STREAK;
    recordResults([answerAgain(q, isRight)]);
    setSession({ ...session, chosen: id, right: session.right + (isRight ? 1 : 0), masteredNow: session.masteredNow + (willMaster ? 1 : 0) });
  };

  return (
    <section className="site-section" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
        <span>
          Question {session.index + 1} of {session.queue.length} · {label(q.category)} · {q.topic}
        </span>
        <button type="button" className="underline hover:text-slate-900" onClick={() => setSession({ ...session, index: session.queue.length })}>
          End
        </button>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-violet-600" style={{ width: `${(session.index / session.queue.length) * 100}%` }} />
      </div>
      <h2 className="mt-5 text-lg font-semibold leading-7 text-slate-900">{q.prompt}</h2>
      <div className="mt-4 space-y-2">
        {q.options?.map((option) => {
          const isAnswer = option.id === q.answer;
          const isChosen = option.id === session.chosen;
          const style = !answered
            ? "border-slate-200 bg-white hover:border-violet-400"
            : isAnswer
              ? "border-emerald-500 bg-emerald-50"
              : isChosen
                ? "border-rose-400 bg-rose-50"
                : "border-slate-200 bg-white opacity-70";
          return (
            <button key={option.id} type="button" onClick={() => choose(option.id)} disabled={answered} className={`flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left text-base ${style}`}>
              <span className="font-bold text-slate-700">{option.id}</span>
              <span className="text-slate-900">{option.text}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`mt-4 rounded-xl p-4 ${right ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
          <p className="font-semibold">{right ? (q.streak + 1 >= MASTERY_STREAK ? "✅ Right! Mastered." : "✅ Right! Get it right once more to master it.") : `❌ Not quite. The answer is ${q.answerText}.`}</p>
          {q.explanation && <p className="mt-1 text-sm leading-6 text-slate-800">{q.explanation}</p>}
          <button type="button" className="site-btn-primary mt-3 px-5 py-2" onClick={() => setSession({ ...session, index: session.index + 1, chosen: undefined })}>
            {session.index + 1 < session.queue.length ? "Next question →" : "See results"}
          </button>
        </div>
      )}
    </section>
  );
}
