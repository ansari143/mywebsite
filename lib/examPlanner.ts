// Exam Countdown Planner: turns an exam date and weekly study time into a week-by-week plan
// linked to the site's practice tests. Pure functions, so the plan is easy to test.

export type PlannerTest = { title: string; href: string; minutes: number };
export type PlannerSection = { key: string; label: string; tests: PlannerTest[] };
export type PlannerExam = { key: string; label: string; coachGoal: string; dailyHref?: string; sections: PlannerSection[] };

export type SessionKind = "test" | "daily" | "mistakes" | "review" | "rest";
export type PlanSession = { title: string; detail: string; href?: string; minutes: number; kind: SessionKind };
export type Phase = "Diagnose" | "Build" | "Mock exams" | "Final week";
export type PlanWeek = { number: number; start: string; end: string; phase: Phase; goal: string; sessions: PlanSession[] };

export const MAX_WEEKS = 26;
const SESSION_MINUTES = 45;

export const PHASE_GOALS: Record<Phase, string> = {
  Diagnose: "Take one test in each section to find your starting point and weak spots.",
  Build: "Practise your weakest sections most, and fix mistakes every week.",
  "Mock exams": "Take full timed tests under exam conditions, then review every mistake.",
  "Final week": "Review, keep skills warm and rest. No new topics now.",
};

const pad = (n: number) => String(n).padStart(2, "0");
const toDate = (s: string) => new Date(`${s}T12:00:00`);
const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (s: string, days: number) => {
  const d = toDate(s);
  d.setDate(d.getDate() + days);
  return fmt(d);
};
export const daysBetween = (from: string, to: string) => Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86400000);

export function sessionsPerWeek(hoursPerWeek: number): number {
  return Math.min(14, Math.max(2, Math.round((hoursPerWeek * 60) / SESSION_MINUTES)));
}

/** Section order for practice: focus sections come up twice as often, interleaved with the rest. */
export function rotation(sections: PlannerSection[], focus: string[]): PlannerSection[] {
  const usable = sections.filter((s) => s.tests.length);
  const f = usable.filter((s) => focus.includes(s.key));
  const others = usable.filter((s) => !focus.includes(s.key));
  if (!f.length) return usable;
  if (!others.length) return f;
  const out: PlannerSection[] = [];
  let fi = 0;
  for (const o of others) {
    out.push(f[fi++ % f.length], o);
  }
  // Make sure every focus section appears at least once.
  for (const s of f) if (!out.includes(s)) out.push(s);
  return out;
}

export type PlanInput = { exam: PlannerExam; today: string; examDate: string; hoursPerWeek: number; focus: string[] };
export type ExamPlan = { daysLeft: number; weeks: PlanWeek[]; perWeek: number; trimmed: boolean };

export function buildExamPlan({ exam, today, examDate, hoursPerWeek, focus }: PlanInput): ExamPlan | null {
  const daysLeft = daysBetween(today, examDate);
  if (daysLeft < 1) return null;

  const perWeek = sessionsPerWeek(hoursPerWeek);
  const totalWeeks = Math.ceil(daysLeft / 7);
  const weeksCount = Math.min(totalWeeks, MAX_WEEKS);
  const firstWeekOffset = totalWeeks - weeksCount; // when trimmed, the plan covers the last MAX_WEEKS weeks
  const order = rotation(exam.sections, focus);
  const pointer = new Map<string, number>();

  const nextTest = (section: PlannerSection): PlanSession => {
    const i = pointer.get(section.key) ?? 0;
    pointer.set(section.key, i + 1);
    const test = section.tests[i % section.tests.length];
    const retake = i >= section.tests.length;
    return { title: `${retake ? "Retake: " : ""}${test.title}`, detail: section.label, href: test.href, minutes: test.minutes, kind: "test" };
  };
  const daily: PlanSession = exam.dailyHref
    ? { title: "Daily 10 questions", detail: "A fresh mixed set, with explanations", href: exam.dailyHref, minutes: 10, kind: "daily" }
    : { title: "Short practice", detail: "Any short set from the list", minutes: 15, kind: "daily" };
  const mistakes: PlanSession = { title: "Fix your mistakes", detail: "Re-try what you got wrong in Mistake-to-Mastery", href: "/agents/mistake-to-mastery", minutes: 15, kind: "mistakes" };

  // Longer plans get more mock-exam weeks before the final week.
  const mockWeeks = weeksCount >= 8 ? 2 : weeksCount >= 4 ? 1 : 0;
  const weeks: PlanWeek[] = [];
  let rot = 0;
  for (let w = 0; w < weeksCount; w++) {
    const start = addDays(today, (firstWeekOffset + w) * 7);
    const end = addDays(start, 6) < examDate ? addDays(start, 6) : addDays(examDate, -1);
    const isLast = w === weeksCount - 1;
    const phase: Phase = isLast ? "Final week" : w === 0 ? "Diagnose" : w >= weeksCount - 1 - mockWeeks ? "Mock exams" : "Build";
    const sessions: PlanSession[] = [];

    if (phase === "Diagnose" || phase === "Mock exams") {
      for (const section of exam.sections.filter((s) => s.tests.length)) sessions.push(nextTest(section));
      if (phase === "Mock exams") sessions.push(mistakes);
      while (sessions.length < perWeek) sessions.push(sessions.length % 2 ? daily : nextTest(order[rot++ % order.length]));
    } else if (phase === "Build") {
      const pattern: ("test" | "daily" | "mistakes")[] = ["test", "daily", "test", "mistakes", "test", "daily"];
      for (let i = 0; sessions.length < perWeek; i++) {
        const kind = pattern[i % pattern.length];
        sessions.push(kind === "test" ? nextTest(order[rot++ % order.length]) : kind === "daily" ? daily : mistakes);
      }
    } else {
      sessions.push(mistakes);
      if (order.length) sessions.push(nextTest(order[rot++ % order.length]));
      sessions.push(daily);
      sessions.push({ title: "Light review", detail: "Re-read explanations and your notes; no new topics", minutes: 20, kind: "review" });
      sessions.push({ title: "Rest the day before your exam", detail: "Sleep well, check your ID, time and route", minutes: 0, kind: "rest" });
    }

    weeks.push({ number: firstWeekOffset + w + 1, start, end, phase, goal: PHASE_GOALS[phase], sessions: phase === "Final week" ? sessions : sessions.slice(0, perWeek) });
  }
  return { daysLeft, weeks, perWeek, trimmed: firstWeekOffset > 0 };
}

/** iCalendar file with one all-day event per week and one for the exam. */
export function toIcs(plan: ExamPlan, examLabel: string, examDate: string): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const day = (s: string) => s.replace(/-/g, "");
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const events = plan.weeks.map((w) =>
    [
      "BEGIN:VEVENT",
      `UID:ng-plan-${day(w.start)}-${w.number}@nishaglobaleducation.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day(w.start)}`,
      `DTEND;VALUE=DATE:${day(addDays(w.end, 1))}`,
      `SUMMARY:${esc(`${examLabel} plan: week ${w.number} (${w.phase})`)}`,
      `DESCRIPTION:${esc(`${w.goal}\n\n${w.sessions.map((s, i) => `${i + 1}. ${s.title}${s.href ? ` https://www.nishaglobaleducation.com${s.href}` : ""}`).join("\n")}`)}`,
      "END:VEVENT",
    ].join("\r\n"),
  );
  events.push(
    ["BEGIN:VEVENT", `UID:ng-exam-${day(examDate)}@nishaglobaleducation.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(examDate)}`, `DTEND;VALUE=DATE:${day(addDays(examDate, 1))}`, `SUMMARY:${esc(`${examLabel} exam day. Good luck!`)}`, "END:VEVENT"].join("\r\n"),
  );
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nishaglobal Education//Exam Countdown Planner//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR"].join("\r\n");
}
