"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUDGETS, FIELDS, LEVELS, PRIORITIES, matchCountries, type MatcherAnswers, type Match, type Priority } from "@/lib/countryMatcher";

const STORE_KEY = "ng-country-matcher-v1";
const MAX_PRIORITIES = 3;
const EMPTY: Partial<MatcherAnswers> = { priorities: [] };

const chip = (active: boolean) =>
  `cursor-pointer rounded-xl border-2 px-4 py-2.5 text-sm font-semibold focus-within:ring-2 focus-within:ring-violet-400 ${active ? "border-violet-500 bg-violet-50 text-violet-900" : "border-slate-200 bg-white text-slate-700 hover:border-violet-300"}`;

export default function CountryMatcher({ lastReviewed }: { lastReviewed: string }) {
  const [answers, setAnswers] = useState<Partial<MatcherAnswers>>(EMPTY);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [error, setError] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "null");
      if (saved && typeof saved === "object") setAnswers({ ...EMPTY, ...saved });
    } catch {
      // Start fresh.
    }
  }, []);

  const set = <K extends keyof MatcherAnswers>(key: K, value: MatcherAnswers[K]) => setAnswers((a) => ({ ...a, [key]: value }));
  const togglePriority = (p: Priority) =>
    setAnswers((a) => {
      const list = a.priorities ?? [];
      return { ...a, priorities: list.includes(p) ? list.filter((x) => x !== p) : list.length < MAX_PRIORITIES ? [...list, p] : list };
    });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const { budget, level, field, priorities = [], newLanguage, family } = answers;
    if (!budget || !level || !field || newLanguage === undefined || family === undefined) {
      setError("Please answer every question so the match is accurate.");
      return;
    }
    if (!priorities.length) {
      setError("Please choose at least one thing that matters to you.");
      return;
    }
    setError("");
    const full: MatcherAnswers = { budget, level, field, priorities, newLanguage, family };
    setMatches(matchCountries(full));
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(full));
    } catch {
      // Not remembered, but results still show.
    }
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="site-section space-y-6" noValidate>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tell us about your plans</h2>
          <p className="mt-1 text-sm text-slate-700">6 quick questions. Your answers stay on this device.</p>
        </div>

        <fieldset>
          <legend className="font-semibold text-slate-900">1. Yearly budget for tuition and living (rough US dollars)</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <label key={b.key} className={chip(answers.budget === b.key)}>
                <input type="radio" name="budget" className="sr-only" checked={answers.budget === b.key} onChange={() => set("budget", b.key)} />
                {b.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold text-slate-900">2. What will you study for?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <label key={l.key} className={chip(answers.level === l.key)}>
                <input type="radio" name="level" className="sr-only" checked={answers.level === l.key} onChange={() => set("level", l.key)} />
                {l.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold text-slate-900">3. Your subject area</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {FIELDS.map((f) => (
              <label key={f.key} className={chip(answers.field === f.key)}>
                <input type="radio" name="field" className="sr-only" checked={answers.field === f.key} onChange={() => set("field", f.key)} />
                {f.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold text-slate-900">
            4. What matters most? <span className="font-normal text-slate-600">(choose up to {MAX_PRIORITIES})</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRIORITIES.map((p) => {
              const active = answers.priorities?.includes(p.key) ?? false;
              const full = !active && (answers.priorities?.length ?? 0) >= MAX_PRIORITIES;
              return (
                <label key={p.key} className={`${chip(active)} ${full ? "opacity-50" : ""}`}>
                  <input type="checkbox" className="sr-only" checked={active} disabled={full} onChange={() => togglePriority(p.key)} />
                  {active ? "✓ " : ""}
                  {p.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold text-slate-900">5. Would you study in, or learn, another language such as German?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              [true, "Yes, I'm open to it"],
              [false, "No, English only"],
            ].map(([value, text]) => (
              <label key={String(value)} className={chip(answers.newLanguage === value)}>
                <input type="radio" name="language" className="sr-only" checked={answers.newLanguage === value} onChange={() => set("newLanguage", value as boolean)} />
                {text}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-semibold text-slate-900">6. Do you plan to bring a partner or children?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              [false, "No"],
              [true, "Yes"],
            ].map(([value, text]) => (
              <label key={String(value)} className={chip(answers.family === value)}>
                <input type="radio" name="family" className="sr-only" checked={answers.family === value} onChange={() => set("family", value as boolean)} />
                {text}
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-900">
            {error}
          </p>
        )}
        <button type="submit" className="site-btn-primary min-h-12 px-6 text-base">
          {matches ? "Update my matches" : "Show my matches →"}
        </button>
      </form>

      {matches && (
        <div ref={resultsRef} className="scroll-mt-24 space-y-4" aria-live="polite">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Your matches</h2>
            <p className="mt-1 text-sm text-slate-700">
              Based on facts checked {lastReviewed}. A match is a starting point: always check the official sites before you decide.
            </p>
          </div>
          {matches.map((m, i) => (
            <article key={m.slug} className={`site-section ${i === 0 && !m.overBudget ? "ring-2 ring-violet-400" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-slate-900">
                  {i + 1}. {m.name}
                  {i === 0 && !m.overBudget && <span className="ml-2 rounded-full bg-violet-600 px-2.5 py-0.5 align-middle text-xs font-semibold text-white">Best match</span>}
                  {m.overBudget && <span className="ml-2 rounded-full bg-rose-100 px-2.5 py-0.5 align-middle text-xs font-semibold text-rose-900">Over budget</span>}
                </h3>
                <p className="text-lg font-bold text-violet-800">{m.percent}% match</p>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${m.percent}% match`}>
                <div className={`h-full rounded-full ${m.overBudget ? "bg-rose-400" : "bg-violet-600"}`} style={{ width: `${m.percent}%` }} />
              </div>
              <p className="mt-3 text-sm text-slate-700">
                <strong className="text-slate-900">Typical cost:</strong> {m.costNote}
              </p>
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {m.reasons.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-emerald-800">Why it fits</p>
                    <ul className="mt-1 space-y-1 text-sm leading-6 text-slate-700">
                      {m.reasons.map((r) => (
                        <li key={r}>✓ {r}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-amber-800">Watch out for</p>
                  <ul className="mt-1 space-y-1 text-sm leading-6 text-slate-700">
                    {m.watchOuts.map((w) => (
                      <li key={w}>! {w}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <Link href={m.href} className="mt-4 inline-block font-semibold text-blue-700 hover:underline">
                Read the full {m.name.replace(/ \(.*\)/, "")} guide →
              </Link>
            </article>
          ))}
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <p className="font-semibold text-slate-900">Next steps</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <Link href="/study-abroad#compare" className="text-blue-700 underline">
                  Compare all five countries side by side
                </Link>
              </li>
              <li>
                <Link href="/agents/study-planner" className="text-blue-700 underline">
                  Plan your IELTS or TOEFL preparation with the Exam Countdown Planner
                </Link>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
