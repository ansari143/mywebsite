// Daily Learning Coach: builds today's plan from the visitor's goal, saved progress and open
// mistakes. Everything runs and is stored in the visitor's own browser.

export const COACH_KEY = "ng-coach-v1";

export type GoalKey = "ielts" | "toefl" | "ai-skills" | "aviation" | "ai-course";

export const GOALS: { key: GoalKey; label: string; icon: string; detail: string }[] = [
  { key: "ielts", label: "IELTS", icon: "🎓", detail: "Reading, listening, writing and speaking practice" },
  { key: "toefl", label: "TOEFL", icon: "📝", detail: "TOEFL iBT practice in the 2026 format" },
  { key: "ai-course", label: "AI Skills course", icon: "🤖", detail: "Learn AI for your role, one lesson at a time" },
  { key: "ai-skills", label: "AI skills tests", icon: "🧠", detail: "ML, prompting, LLMs, RAG and agents quizzes" },
  { key: "aviation", label: "Aviation careers", icon: "✈️", detail: "Cabin crew and airport role practice" },
];

export const MINUTE_OPTIONS = [10, 20, 40] as const;
export type Minutes = (typeof MINUTE_OPTIONS)[number];

export type CoachSettings = { goal: GoalKey; minutes: Minutes; examDate?: string };
export type CoachState = { settings?: CoachSettings; done: Record<string, string[]> };

export type CatalogItem = { key: string; title: string; href: string; minutes: number };
export type PlanItem = { id: string; kind: "mistakes" | "daily" | "continue" | "next" | "retest" | "lesson"; title: string; detail: string; href: string; minutes: number };

type ProgressLike = Record<string, { title: string; href: string; startedAt: number; finishedAt?: number; bestPercent?: number }>;

export type PlanInput = {
  settings: CoachSettings;
  /** Practice tests for the goal's category, in recommended order. */
  tests: CatalogItem[];
  /** Course lessons in order (used for the AI Skills course goal). */
  lessons: CatalogItem[];
  progress: ProgressLike;
  completedLessons: Record<string, unknown>;
  openMistakes: number;
};

const RETEST_BELOW = 70;

export function buildPlan({ settings, tests, lessons, progress, completedLessons, openMistakes }: PlanInput): PlanItem[] {
  const candidates: PlanItem[] = [];

  if (openMistakes >= 3) {
    candidates.push({
      id: "mistakes",
      kind: "mistakes",
      title: `Fix ${Math.min(openMistakes, 10)} of your mistakes`,
      detail: "Re-try questions you got wrong until you get them right twice.",
      href: `/agents/mistake-to-mastery${settings.goal === "ai-course" ? "" : `?category=${settings.goal}`}`,
      minutes: Math.min(10, Math.max(5, openMistakes)),
    });
  }

  if (settings.goal === "ai-course") {
    const remaining = lessons.filter((lesson) => !completedLessons[lesson.key]);
    remaining.slice(0, 3).forEach((lesson, index) =>
      candidates.push({ id: `lesson:${lesson.key}`, kind: "lesson", title: lesson.title, detail: index === 0 ? "Your next lesson, with a 5-question quiz." : "The lesson after that.", href: lesson.href, minutes: lesson.minutes }),
    );
  } else {
    candidates.push({ id: "daily", kind: "daily", title: "Today's 10 daily questions", detail: "A fresh mixed set every day, with explanations.", href: `/practice-tests/daily/${settings.goal}`, minutes: 10 });

    const unfinished = tests.find((test) => progress[test.key] && (!progress[test.key].finishedAt || progress[test.key].startedAt > (progress[test.key].finishedAt ?? 0)));
    const untried = tests.filter((test) => !progress[test.key]);
    const retest = tests
      .filter((test) => typeof progress[test.key]?.bestPercent === "number" && (progress[test.key].bestPercent ?? 100) < RETEST_BELOW)
      .sort((a, b) => (progress[a.key].bestPercent ?? 0) - (progress[b.key].bestPercent ?? 0))[0];

    if (unfinished) candidates.push({ id: `continue:${unfinished.key}`, kind: "continue", title: `Finish ${unfinished.title}`, detail: "You started this test. Pick up where you left off.", href: unfinished.href, minutes: unfinished.minutes });
    if (retest) candidates.push({ id: `retest:${retest.key}`, kind: "retest", title: `Retest: ${retest.title}`, detail: `Your best score is ${progress[retest.key].bestPercent}%. Aim for ${RETEST_BELOW}%+.`, href: retest.href, minutes: retest.minutes });
    if (untried[0]) candidates.push({ id: `next:${untried[0].key}`, kind: "next", title: untried[0].title, detail: "A new test to find your weak spots.", href: untried[0].href, minutes: untried[0].minutes });
    if (untried[1]) candidates.push({ id: `next:${untried[1].key}`, kind: "next", title: untried[1].title, detail: "Another new test, if you have time.", href: untried[1].href, minutes: untried[1].minutes });
  }

  // Fill the daily time budget in priority order, always giving at least two tasks when available.
  const plan: PlanItem[] = [];
  let used = 0;
  for (const item of candidates) {
    if (plan.length >= 2 && used + item.minutes > settings.minutes * 1.25) break;
    plan.push(item);
    used += item.minutes;
  }
  return plan;
}

/** Local calendar date as YYYY-MM-DD. */
export function localDate(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return localDate(d);
}

/** Days in a row with at least one finished task, counting back from today (or yesterday). */
export function currentStreak(done: Record<string, string[]>, today: string): number {
  let day = done[today]?.length ? today : shiftDate(today, -1);
  let streak = 0;
  while (done[day]?.length) {
    streak += 1;
    day = shiftDate(day, -1);
  }
  return streak;
}

export function daysUntil(date: string | undefined, today: string): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const diff = Math.round((new Date(`${date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  return diff >= 0 ? diff : null;
}

export function parseCoachState(raw: string | null): CoachState {
  try {
    const value = raw ? (JSON.parse(raw) as Partial<CoachState>) : null;
    const settings = value?.settings && GOALS.some((g) => g.key === value.settings?.goal) && MINUTE_OPTIONS.includes(value.settings.minutes) ? value.settings : undefined;
    const done = value?.done && typeof value.done === "object" ? value.done : {};
    return { settings, done };
  } catch {
    return { done: {} };
  }
}

export function loadCoachState(): CoachState {
  try {
    return parseCoachState(window.localStorage.getItem(COACH_KEY));
  } catch {
    return { done: {} };
  }
}

export function saveCoachState(state: CoachState) {
  try {
    // Keep only the last 60 days of history.
    const days = Object.keys(state.done).sort().slice(-60);
    window.localStorage.setItem(COACH_KEY, JSON.stringify({ ...state, done: Object.fromEntries(days.map((d) => [d, state.done[d]])) }));
  } catch {
    // Storage blocked: the plan still works for this visit.
  }
}
