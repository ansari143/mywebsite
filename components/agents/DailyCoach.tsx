"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { COURSE_PROGRESS_EVENT, loadCourseProgress, type CourseProgress } from "@/lib/aiCourseProgress";
import {
  GOALS,
  MINUTE_OPTIONS,
  buildPlan,
  currentStreak,
  daysUntil,
  loadCoachState,
  localDate,
  saveCoachState,
  type CatalogItem,
  type CoachSettings,
  type CoachState,
  type GoalKey,
  type Minutes,
} from "@/lib/coach";
import { MISTAKES_EVENT, loadMistakes, weakTopics, type Mistakes } from "@/lib/mistakes";
import { PROGRESS_EVENT, loadProgress, type Progress } from "@/lib/progress";

const KIND_ICONS = { mistakes: "🎯", daily: "📅", continue: "▶️", next: "📝", retest: "🔁", lesson: "📘" } as const;

export default function DailyCoach({ testsByCategory, lessons }: { testsByCategory: Record<string, CatalogItem[]>; lessons: CatalogItem[] }) {
  const [state, setState] = useState<CoachState | null>(null);
  const [editing, setEditing] = useState(false);
  const [progress, setProgress] = useState<Progress>({});
  const [course, setCourse] = useState<CourseProgress>({ completed: {} });
  const [mistakes, setMistakes] = useState<Mistakes>({});
  const [today, setToday] = useState("");

  useEffect(() => {
    const refresh = () => {
      setProgress(loadProgress());
      setCourse(loadCourseProgress());
      setMistakes(loadMistakes());
    };
    setState(loadCoachState());
    setToday(localDate());
    refresh();
    const events = [PROGRESS_EVENT, COURSE_PROGRESS_EVENT, MISTAKES_EVENT, "storage", "focus"];
    events.forEach((e) => window.addEventListener(e, refresh));
    return () => events.forEach((e) => window.removeEventListener(e, refresh));
  }, []);

  const settings = state?.settings;
  const goalCategory = settings?.goal === "ai-course" ? undefined : settings?.goal;
  const openMistakes = useMemo(() => Object.values(mistakes).filter((m) => !m.mastered && (!goalCategory || m.category === goalCategory)).length, [mistakes, goalCategory]);
  const plan = useMemo(
    () =>
      settings
        ? buildPlan({ settings, tests: testsByCategory[settings.goal] ?? [], lessons, progress, completedLessons: course.completed, openMistakes })
        : [],
    [settings, testsByCategory, lessons, progress, course.completed, openMistakes],
  );
  const topics = useMemo(() => weakTopics(mistakes).filter((t) => !goalCategory || t.category === goalCategory).slice(0, 3), [mistakes, goalCategory]);

  if (!state) return <p className="text-slate-600">Loading your coach…</p>;

  const save = (next: CoachState) => {
    setState(next);
    saveCoachState(next);
  };

  if (!settings || editing) {
    return <CoachSetup initial={settings} onSave={(s) => { save({ ...state, settings: s }); setEditing(false); }} onCancel={settings ? () => setEditing(false) : undefined} />;
  }

  const doneToday = state.done[today] ?? [];
  const streak = currentStreak(state.done, today);
  const daysLeft = daysUntil(settings.examDate, today);
  const goal = GOALS.find((g) => g.key === settings.goal)!;
  const doneCount = plan.filter((p) => doneToday.includes(p.id)).length;

  const toggle = (id: string) => {
    const list = doneToday.includes(id) ? doneToday.filter((x) => x !== id) : [...doneToday, id];
    save({ ...state, done: { ...state.done, [today]: list } });
  };

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="site-card p-3 sm:p-5">
          <p className="text-sm font-medium text-slate-600">Goal</p>
          <p className="mt-1 text-sm font-bold text-slate-900 sm:text-lg">
            <span aria-hidden="true">{goal.icon}</span> {goal.label}
          </p>
          <p className="text-sm text-slate-600">{settings.minutes} minutes a day</p>
        </div>
        <div className="site-card p-3 sm:p-5">
          <p className="text-sm font-medium text-slate-600">Streak</p>
          <p className="mt-1 text-sm font-bold text-slate-900 sm:text-lg">🔥 {streak} day{streak === 1 ? "" : "s"}</p>
          <p className="hidden text-sm text-slate-600 sm:block">Finish one task a day to keep it going</p>
        </div>
        <div className="site-card p-3 sm:p-5">
          <p className="text-sm font-medium text-slate-600">Exam</p>
          <p className="mt-1 text-sm font-bold text-slate-900 sm:text-lg">{daysLeft === null ? "No date set" : daysLeft === 0 ? "Today. Good luck!" : `${daysLeft} days to go`}</p>
          <button type="button" className="text-sm text-blue-700 underline" onClick={() => setEditing(true)}>
            Change goal or date
          </button>
        </div>
      </section>

      <section className="site-section">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold text-slate-900">Today&apos;s plan</h2>
          <p className="text-sm font-medium text-slate-700">
            {doneCount} of {plan.length} done · about {plan.reduce((sum, p) => sum + p.minutes, 0)} min
          </p>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={plan.length} aria-label="Today's plan progress">
          <div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${plan.length ? (doneCount / plan.length) * 100 : 0}%` }} />
        </div>
        {plan.length === 0 ? (
          <p className="mt-5 text-slate-700">You&apos;ve finished everything for this goal. 🎉 Try another goal or retake a test to beat your best score.</p>
        ) : (
          <ol className="mt-5 space-y-3">
            {plan.map((item) => {
              const done = doneToday.includes(item.id);
              return (
                <li key={item.id} className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${done ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}>
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                    <input type="checkbox" checked={done} onChange={() => toggle(item.id)} className="mt-1 h-5 w-5 shrink-0 accent-violet-600" aria-label={`Mark "${item.title}" as done`} />
                    <span className="min-w-0">
                      <span className={`block font-semibold ${done ? "text-slate-600 line-through" : "text-slate-900"}`}>
                        <span aria-hidden="true">{KIND_ICONS[item.kind]}</span> {item.title}
                      </span>
                      <span className="block text-sm text-slate-600">
                        {item.detail} · {item.minutes} min
                      </span>
                    </span>
                  </label>
                  <Link href={item.href} className={`${done ? "site-btn-secondary" : "site-btn-primary"} shrink-0 px-4 py-2 text-center`}>
                    {done ? "Open again" : "Start"}
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-4 text-xs text-slate-600">Tick a task when you finish it. Your plan updates as you take tests, finish lessons and fix mistakes.</p>
      </section>

      {topics.length > 0 && (
        <section className="site-section">
          <h2 className="text-xl font-bold text-slate-900">Focus areas</h2>
          <p className="mt-1 text-sm text-slate-700">Topics where you have the most mistakes to fix.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {topics.map((t) => (
              <li key={`${t.category}|${t.topic}`} className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-900">
                {t.topic} · {t.open}
              </li>
            ))}
          </ul>
          <Link href="/agents/mistake-to-mastery" className="mt-4 inline-block font-semibold text-blue-700 hover:underline">
            Practise these in Mistake-to-Mastery →
          </Link>
        </section>
      )}
    </div>
  );
}

function CoachSetup({ initial, onSave, onCancel }: { initial?: CoachSettings; onSave: (s: CoachSettings) => void; onCancel?: () => void }) {
  const [goal, setGoal] = useState<GoalKey>(initial?.goal ?? "ielts");
  const [minutes, setMinutes] = useState<Minutes>(initial?.minutes ?? 20);
  const [examDate, setExamDate] = useState(initial?.examDate ?? "");

  return (
    <form
      className="site-section space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ goal, minutes, examDate: examDate || undefined });
      }}
    >
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{initial ? "Update your goal" : "Set up your coach"}</h2>
        <p className="mt-1 text-sm text-slate-700">Takes 20 seconds. You can change it any time.</p>
      </div>

      <fieldset>
        <legend className="font-semibold text-slate-900">1. What are you working towards?</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GOALS.map((g) => (
            <label key={g.key} className={`cursor-pointer rounded-2xl border-2 p-4 focus-within:ring-2 focus-within:ring-violet-400 ${goal === g.key ? "border-violet-500 bg-violet-50" : "border-slate-200 bg-white hover:border-violet-300"}`}>
              <input type="radio" name="goal" value={g.key} checked={goal === g.key} onChange={() => setGoal(g.key)} className="sr-only" />
              <span className="block font-semibold text-slate-900">
                <span aria-hidden="true">{g.icon}</span> {g.label}
              </span>
              <span className="mt-1 block text-sm text-slate-600">{g.detail}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-semibold text-slate-900">2. How much time do you have each day?</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {MINUTE_OPTIONS.map((m) => (
            <label key={m} className={`cursor-pointer rounded-xl border-2 px-5 py-3 font-semibold focus-within:ring-2 focus-within:ring-violet-400 ${minutes === m ? "border-violet-500 bg-violet-50 text-violet-900" : "border-slate-200 bg-white text-slate-700 hover:border-violet-300"}`}>
              <input type="radio" name="minutes" value={m} checked={minutes === m} onChange={() => setMinutes(m)} className="sr-only" />
              {m} minutes
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="examDate" className="font-semibold text-slate-900">
          3. Exam or deadline date <span className="font-normal text-slate-600">(optional)</span>
        </label>
        <input id="examDate" type="date" value={examDate} min={localDate()} onChange={(e) => setExamDate(e.target.value)} className="mt-2 block w-full max-w-xs rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900" />
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="site-btn-primary min-h-12 px-6 text-base">
          {initial ? "Save changes" : "Show today's plan →"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="site-btn-secondary">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
