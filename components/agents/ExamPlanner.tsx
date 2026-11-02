"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { addDays, buildExamPlan, toIcs, type PlannerExam } from "@/lib/examPlanner";
import { loadCoachState, localDate, saveCoachState, type GoalKey, type Minutes } from "@/lib/coach";

const STORE_KEY = "ng-exam-planner-v1";
const HOURS = [1, 2, 3, 5, 8, 12];
const KIND_ICONS = { test: "📝", daily: "📅", mistakes: "🎯", review: "📖", rest: "😴" } as const;

type Saved = { exam: string; examDate: string; hours: number; focus: string[] };

export default function ExamPlanner({ exams }: { exams: PlannerExam[] }) {
  const [form, setForm] = useState<Saved>({ exam: exams[0].key, examDate: "", hours: 3, focus: [] });
  const [shown, setShown] = useState<Saved | null>(null);
  const [today, setToday] = useState("");
  const [error, setError] = useState("");
  const [coachSaved, setCoachSaved] = useState(false);

  useEffect(() => {
    setToday(localDate());
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "null") as Saved | null;
      if (saved && exams.some((e) => e.key === saved.exam)) {
        setForm(saved);
        if (saved.examDate > localDate()) setShown(saved);
      }
    } catch {
      // Start fresh.
    }
  }, [exams]);

  const exam = exams.find((e) => e.key === form.exam)!;
  const shownExam = shown ? exams.find((e) => e.key === shown.exam) : undefined;
  const plan = useMemo(
    () => (shown && shownExam && today ? buildExamPlan({ exam: shownExam, today, examDate: shown.examDate, hoursPerWeek: shown.hours, focus: shown.focus }) : null),
    [shown, shownExam, today],
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.examDate || form.examDate <= today) {
      setError("Please choose an exam date after today.");
      return;
    }
    setError("");
    setShown(form);
    setCoachSaved(false);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(form));
    } catch {
      // Not remembered, but the plan still shows.
    }
    requestAnimationFrame(() => document.getElementById("exam-plan")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const download = () => {
    if (!plan || !shown || !shownExam) return;
    const blob = new Blob([toIcs(plan, shownExam.label, shown.examDate)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${shownExam.key}-study-plan.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const print = () => {
    document.body.classList.add("print-plan");
    window.addEventListener("afterprint", () => document.body.classList.remove("print-plan"), { once: true });
    window.print();
  };

  const useInCoach = () => {
    if (!shown || !shownExam) return;
    const perDay = (shown.hours * 60) / 7;
    const minutes: Minutes = perDay >= 30 ? 40 : perDay >= 15 ? 20 : 10;
    const state = loadCoachState();
    saveCoachState({ ...state, settings: { goal: shownExam.coachGoal as GoalKey, minutes, examDate: shown.examDate } });
    setCoachSaved(true);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="site-section space-y-6" noValidate>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Plan your preparation</h2>
          <p className="mt-1 text-sm text-slate-700">Four quick choices. Your plan is saved on this device.</p>
        </div>

        <fieldset>
          <legend className="font-semibold text-slate-900">1. Which exam or goal?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {exams.map((e) => (
              <label key={e.key} className={`cursor-pointer rounded-xl border-2 px-4 py-2.5 text-sm font-semibold focus-within:ring-2 focus-within:ring-violet-400 ${form.exam === e.key ? "border-violet-500 bg-violet-50 text-violet-900" : "border-slate-200 bg-white text-slate-700 hover:border-violet-300"}`}>
                <input type="radio" name="exam" className="sr-only" checked={form.exam === e.key} onChange={() => setForm({ ...form, exam: e.key, focus: [] })} />
                {e.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="examDate" className="font-semibold text-slate-900">
              2. Exam date
            </label>
            <input
              id="examDate"
              type="date"
              value={form.examDate}
              min={today ? addDays(today, 1) : undefined}
              onChange={(e) => setForm({ ...form, examDate: e.target.value })}
              aria-invalid={error ? true : undefined}
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="hours" className="font-semibold text-slate-900">
              3. Study time per week
            </label>
            <select id="hours" value={form.hours} onChange={(e) => setForm({ ...form, hours: Number(e.target.value) })} className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900">
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {h} hour{h === 1 ? "" : "s"} a week
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="font-semibold text-slate-900">
            4. Sections you find hardest <span className="font-normal text-slate-600">(optional; not sure? week 1 finds them)</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {exam.sections
              .filter((s) => s.tests.length)
              .map((s) => {
                const active = form.focus.includes(s.key);
                return (
                  <label key={s.key} className={`cursor-pointer rounded-xl border-2 px-4 py-2 text-sm font-semibold focus-within:ring-2 focus-within:ring-violet-400 ${active ? "border-violet-500 bg-violet-50 text-violet-900" : "border-slate-200 bg-white text-slate-700 hover:border-violet-300"}`}>
                    <input type="checkbox" className="sr-only" checked={active} onChange={() => setForm({ ...form, focus: active ? form.focus.filter((x) => x !== s.key) : [...form.focus, s.key] })} />
                    {active ? "✓ " : ""}
                    {s.label}
                  </label>
                );
              })}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-900">
            {error}
          </p>
        )}
        <button type="submit" className="site-btn-primary min-h-12 px-6 text-base">
          {shown ? "Update my plan" : "Make my plan →"}
        </button>
      </form>

      {plan && shown && shownExam && (
        <section id="exam-plan" className="site-section scroll-mt-24" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Your {shownExam.label} plan</h2>
              <p className="mt-1 text-sm text-slate-700">
                {plan.daysLeft} days to go · exam on {new Date(`${shown.examDate}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" })} · {plan.perWeek} sessions a week
              </p>
              {plan.trimmed && <p className="mt-1 text-sm text-slate-600">Your exam is more than {plan.weeks.length} weeks away, so the plan covers the final {plan.weeks.length} weeks. Use daily practice until then.</p>}
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button type="button" onClick={download} className="site-btn-secondary">
                📅 Add to calendar
              </button>
              <button type="button" onClick={print} className="site-btn-secondary">
                🖨️ Print
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-4 print:hidden">
            {coachSaved ? (
              <p className="text-sm text-slate-800">
                ✅ Saved. Your <Link href="/agents/daily-coach" className="font-semibold text-blue-700 underline">Daily Learning Coach</Link> now counts down to this exam.
              </p>
            ) : (
              <p className="flex flex-wrap items-center gap-3 text-sm text-slate-800">
                Want a short to-do list each day too?
                <button type="button" onClick={useInCoach} className="font-semibold text-blue-700 underline">
                  Send this exam to my Daily Learning Coach
                </button>
              </p>
            )}
          </div>

          <ol className="mt-6 space-y-4">
            {plan.weeks.map((week) => {
              const current = today >= week.start && today <= week.end;
              return (
                <li key={week.number} className={`rounded-2xl border p-4 sm:p-5 ${current ? "border-violet-400 bg-violet-50/50" : "border-slate-200"}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">
                      Week {week.number}: {week.phase}
                      {current && <span className="ml-2 rounded-full bg-violet-600 px-2.5 py-0.5 align-middle text-xs font-semibold text-white">This week</span>}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {new Date(`${week.start}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" })} – {new Date(`${week.end}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{week.goal}</p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {week.sessions.map((s, i) => (
                      <li key={`${s.title}-${i}`} className="flex items-start gap-2 rounded-xl bg-white p-3 text-sm ring-1 ring-slate-200">
                        <span aria-hidden="true">{KIND_ICONS[s.kind]}</span>
                        <span className="min-w-0">
                          {s.href ? (
                            <Link href={s.href} className="font-semibold text-blue-700 hover:underline">
                              {s.title}
                            </Link>
                          ) : (
                            <span className="font-semibold text-slate-900">{s.title}</span>
                          )}
                          <span className="block text-slate-600">
                            {s.detail}
                            {s.minutes ? ` · ${s.minutes} min` : ""}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-xs text-slate-600">Missed a week? Just carry on from this week. Update the plan any time your exam date or study time changes.</p>
        </section>
      )}
    </div>
  );
}
