"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

export type CoachQuestion = { id: string; topic: string; topicTitle: string; question: string; answer: string[]; tip?: string };
export type CoachTopic = { slug: string; title: string; count: number; lessons: { href: string; title: string }[] };

const STORE_KEY = "ng-interview-coach-v1";
const ANSWER_SECONDS = 120;
/** Topics most relevant to AI engineer and architect interviews, used by default. */
const ARCHITECT_FOCUS = ["ml-system-design", "production-and-evaluation", "rag", "ai-agents", "generative-ai-deep-dive", "llms-and-prompting"];

type Rating = 0 | 1 | 2;
type Ratings = Record<string, { rating: Rating; at: number }>;
type Session = { questions: CoachQuestion[]; index: number; revealed: boolean; covered: number[]; results: Rating[] };

const RATING_LABELS: Record<Rating, string> = { 0: "Missed it", 1: "Partly", 2: "Nailed it" };

function loadRatings(): Ratings {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function saveRatings(ratings: Ratings) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(ratings));
  } catch {
    // Storage blocked: the session still works.
  }
}

/** The first sentence of each answer paragraph becomes a key point to check. */
function keyPoints(answer: string[]): string[] {
  return answer.map((paragraph) => {
    const first = paragraph.match(/^.*?[.!?](\s|$)/)?.[0]?.trim() ?? paragraph;
    return first.length > 180 ? `${first.slice(0, 177)}…` : first;
  });
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function InterviewCoach({ questions, topics }: { questions: CoachQuestion[]; topics: CoachTopic[] }) {
  const [ratings, setRatings] = useState<Ratings>({});
  const [selected, setSelected] = useState<string[]>(ARCHITECT_FOCUS);
  const [length, setLength] = useState(5);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => setRatings(loadRatings()), []);

  const weak = useMemo(() => questions.filter((q) => ratings[q.id] && ratings[q.id].rating < 2), [questions, ratings]);
  const practised = Object.keys(ratings).length;
  const nailed = Object.values(ratings).filter((r) => r.rating === 2).length;

  const start = (pool: CoachQuestion[]) => {
    // New questions first, then ones rated lower, so each session teaches something.
    const ordered = shuffle(pool).sort((a, b) => (ratings[a.id]?.rating ?? -1) - (ratings[b.id]?.rating ?? -1));
    const picked = ordered.slice(0, length);
    if (picked.length) setSession({ questions: picked, index: 0, revealed: false, covered: [], results: [] });
  };

  const rate = (rating: Rating) => {
    if (!session) return;
    const q = session.questions[session.index];
    const next = { ...ratings, [q.id]: { rating, at: Date.now() } };
    setRatings(next);
    saveRatings(next);
    setSession({ ...session, index: session.index + 1, revealed: false, covered: [], results: [...session.results, rating] });
  };

  if (session) {
    if (session.index >= session.questions.length) {
      return <SessionSummary session={session} topics={topics} onAgain={() => setSession(null)} />;
    }
    return <QuestionCard key={session.index} session={session} setSession={setSession} onRate={rate} />;
  }

  return (
    <div className="space-y-6">
      {practised > 0 && (
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            ["Questions practised", practised, "text-slate-900"],
            ["Nailed", nailed, "text-emerald-700"],
            ["To practise again", weak.length, "text-rose-700"],
          ].map(([title, value, color]) => (
            <div key={title as string} className="site-card text-center">
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{title}</p>
            </div>
          ))}
        </section>
      )}

      {weak.length > 0 && (
        <section className="rounded-3xl border border-rose-200 bg-rose-50 p-6">
          <h2 className="text-xl font-bold text-slate-900">Practise your hard questions</h2>
          <p className="mt-1 text-sm text-slate-700">
            {weak.length} question{weak.length === 1 ? "" : "s"} you rated &quot;Missed it&quot; or &quot;Partly&quot;.
          </p>
          <button type="button" className="site-btn-primary mt-4 px-5 py-3" onClick={() => start(weak)}>
            Practise again →
          </button>
        </section>
      )}

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Start a mock interview</h2>
        <fieldset className="mt-5">
          <legend className="font-semibold text-slate-900">Topics</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="rounded-full border border-violet-300 bg-white px-3 py-1.5 text-sm font-semibold text-violet-800" onClick={() => setSelected(ARCHITECT_FOCUS)}>
              Architect focus
            </button>
            <button type="button" className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700" onClick={() => setSelected(topics.map((t) => t.slug))}>
              All topics
            </button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((t) => (
              <label key={t.slug} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 focus-within:ring-2 focus-within:ring-violet-400 ${selected.includes(t.slug) ? "border-violet-500 bg-violet-50" : "border-slate-200 bg-white"}`}>
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-violet-600"
                  checked={selected.includes(t.slug)}
                  onChange={() => setSelected((s) => (s.includes(t.slug) ? s.filter((x) => x !== t.slug) : [...s, t.slug]))}
                />
                <span className="text-sm font-medium text-slate-900">
                  {t.title} <span className="text-slate-600">({t.count})</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-5">
          <legend className="font-semibold text-slate-900">Questions per session</legend>
          <div className="mt-2 flex gap-2">
            {[3, 5, 10].map((n) => (
              <label key={n} className={`cursor-pointer rounded-xl border-2 px-4 py-2 font-semibold focus-within:ring-2 focus-within:ring-violet-400 ${length === n ? "border-violet-500 bg-violet-50 text-violet-900" : "border-slate-200 bg-white text-slate-700"}`}>
                <input type="radio" name="length" className="sr-only" checked={length === n} onChange={() => setLength(n)} />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          disabled={!selected.length}
          className="site-btn-primary mt-6 min-h-12 px-6 text-base disabled:opacity-50"
          onClick={() => start(questions.filter((q) => selected.includes(q.topic)))}
        >
          Start interview →
        </button>
        {!selected.length && <p className="mt-2 text-sm text-rose-700">Choose at least one topic.</p>}
      </section>
    </div>
  );
}

function QuestionCard({ session, setSession, onRate }: { session: Session; setSession: (s: Session) => void; onRate: (r: Rating) => void }) {
  const q = session.questions[session.index];
  const points = keyPoints(q.answer);
  const [seconds, setSeconds] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const startTimer = () => {
    window.clearInterval(timer.current);
    setSeconds(ANSWER_SECONDS);
    timer.current = window.setInterval(() => setSeconds((s) => (s && s > 0 ? s - 1 : 0)), 1000);
  };

  const reveal = () => {
    window.clearInterval(timer.current);
    setSession({ ...session, revealed: true });
  };

  const suggested: Rating = session.covered.length === points.length ? 2 : session.covered.length > 0 ? 1 : 0;

  return (
    <section className="site-section" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
        <span>
          Question {session.index + 1} of {session.questions.length} · {q.topicTitle}
        </span>
        <button type="button" className="underline hover:text-slate-900" onClick={() => setSession({ ...session, index: session.questions.length })}>
          End
        </button>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-violet-600" style={{ width: `${(session.index / session.questions.length) * 100}%` }} />
      </div>

      <h2 className="mt-5 text-xl font-bold leading-8 text-slate-900">{q.question}</h2>

      {!session.revealed ? (
        <>
          <p className="mt-3 text-sm text-slate-700">Answer out loud as if you were in the interview, or type notes below. Aim for about two minutes.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" className="site-btn-secondary" onClick={startTimer}>
              ⏱️ {seconds === null ? "Start 2-minute timer" : "Restart timer"}
            </button>
            {seconds !== null && (
              <span className={`text-lg font-bold tabular-nums ${seconds === 0 ? "text-rose-700" : "text-slate-900"}`} role="timer" aria-live="off">
                {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
                {seconds === 0 && " · time's up"}
              </span>
            )}
          </div>
          <label htmlFor="notes" className="sr-only">
            Your answer notes
          </label>
          <textarea id="notes" rows={5} placeholder="Your answer notes (optional, not saved)" className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-500" />
          <button type="button" className="site-btn-primary mt-4 min-h-12 px-6 text-base" onClick={reveal}>
            Show model answer
          </button>
        </>
      ) : (
        <>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">Model answer</p>
            <div className="mt-2 space-y-3 text-base leading-7 text-slate-800">
              {q.answer.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {q.tip && (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                <strong>Tip:</strong> {q.tip}
              </p>
            )}
          </div>

          <fieldset className="mt-5">
            <legend className="font-semibold text-slate-900">Did you cover these key points?</legend>
            <div className="mt-2 space-y-2">
              {points.map((point, i) => (
                <label key={point} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0 accent-violet-600"
                    checked={session.covered.includes(i)}
                    onChange={() => setSession({ ...session, covered: session.covered.includes(i) ? session.covered.filter((x) => x !== i) : [...session.covered, i] })}
                  />
                  <span className="text-sm leading-6 text-slate-800">{point}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className="mt-5 font-semibold text-slate-900">How did you do?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {([0, 1, 2] as Rating[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onRate(r)}
                className={`rounded-xl border-2 px-4 py-2.5 font-semibold ${r === suggested ? "border-violet-500 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-violet-300"}`}
              >
                {RATING_LABELS[r]}
                {r === suggested && <span className="sr-only"> (suggested from your checklist)</span>}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-600">Highlighted rating is suggested from the points you ticked. Questions you missed come back in later sessions.</p>
        </>
      )}
    </section>
  );
}

function SessionSummary({ session, topics, onAgain }: { session: Session; topics: CoachTopic[]; onAgain: () => void }) {
  const answered = session.results.length;
  const nailed = session.results.filter((r) => r === 2).length;
  const weakTopicSlugs = [...new Set(session.questions.slice(0, answered).filter((_, i) => session.results[i] < 2).map((q) => q.topic))];
  const lessons = weakTopicSlugs.flatMap((slug) => topics.find((t) => t.slug === slug)?.lessons ?? []);
  const uniqueLessons = [...new Map(lessons.map((l) => [l.href, l])).values()].slice(0, 4);

  return (
    <section className="site-section" role="status">
      <h2 className="text-2xl font-bold text-slate-900">Interview complete</h2>
      <p className="mt-2 text-slate-700">
        You nailed {nailed} of {answered} question{answered === 1 ? "" : "s"}.
        {answered > nailed ? " The others will come back in your next sessions." : answered ? " Excellent work." : ""}
      </p>
      <ol className="mt-4 space-y-2">
        {session.questions.slice(0, answered).map((q, i) => (
          <li key={q.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
            <span className="text-slate-800">{q.question}</span>
            <span className={`shrink-0 font-semibold ${session.results[i] === 2 ? "text-emerald-700" : session.results[i] === 1 ? "text-amber-700" : "text-rose-700"}`}>{RATING_LABELS[session.results[i]]}</span>
          </li>
        ))}
      </ol>
      {uniqueLessons.length > 0 && (
        <div className="mt-5 rounded-2xl border border-violet-200 bg-violet-50 p-4">
          <p className="font-semibold text-slate-900">Strengthen these areas in the free AI Skills course:</p>
          <ul className="mt-2 space-y-1">
            {uniqueLessons.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-blue-700 underline">
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="site-btn-primary px-5 py-3" onClick={onAgain}>
          Another interview
        </button>
        <Link href="/ai-interview-questions" className="site-btn-secondary px-5 py-3 text-center">
          Browse all interview questions
        </Link>
      </div>
    </section>
  );
}
