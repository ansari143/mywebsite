import { describe, expect, it } from "vitest";
import { matchCountries } from "@/lib/countryMatcher";
import { MAX_WEEKS, buildExamPlan, rotation, sessionsPerWeek, toIcs, type PlannerExam } from "@/lib/examPlanner";

const exam: PlannerExam = {
  key: "ielts",
  label: "IELTS",
  coachGoal: "ielts",
  dailyHref: "/practice-tests/daily/ielts",
  sections: [
    { key: "listening", label: "Listening", tests: [1, 2, 3].map((n) => ({ title: `Listening ${n}`, href: `/l${n}`, minutes: 30 })) },
    { key: "reading", label: "Reading", tests: [1, 2].map((n) => ({ title: `Reading ${n}`, href: `/r${n}`, minutes: 60 })) },
    { key: "writing", label: "Writing", tests: [{ title: "Writing 1", href: "/w1", minutes: 60 }] },
    { key: "speaking", label: "Speaking", tests: [{ title: "Speaking 1", href: "/s1", minutes: 15 }] },
  ],
};

describe("exam countdown planner", () => {
  it("converts weekly hours into 45-minute sessions, within limits", () => {
    expect(sessionsPerWeek(3)).toBe(4);
    expect(sessionsPerWeek(0.5)).toBe(2);
    expect(sessionsPerWeek(40)).toBe(14);
  });

  it("gives focus sections extra turns", () => {
    const order = rotation(exam.sections, ["writing"]).map((s) => s.key);
    expect(order.filter((k) => k === "writing").length).toBe(3);
    expect(order).toEqual(expect.arrayContaining(["listening", "reading", "speaking"]));
  });

  it("builds diagnose, build, mock and final weeks up to the exam", () => {
    const plan = buildExamPlan({ exam, today: "2026-11-02", examDate: "2026-12-28", hoursPerWeek: 4, focus: [] })!;
    expect(plan.daysLeft).toBe(56);
    expect(plan.weeks).toHaveLength(8);
    expect(plan.weeks.map((w) => w.phase)).toEqual(["Diagnose", "Build", "Build", "Build", "Build", "Mock exams", "Mock exams", "Final week"]);
    expect(plan.weeks[0].sessions.filter((s) => s.kind === "test").map((s) => s.detail)).toEqual(expect.arrayContaining(["Listening", "Reading", "Writing", "Speaking"]));
    expect(plan.weeks.at(-1)!.end).toBe("2026-12-27");
    expect(plan.weeks.at(-1)!.sessions.some((s) => s.kind === "rest")).toBe(true);
    // Tests are reused as retakes once a section runs out.
    expect(plan.weeks.flatMap((w) => w.sessions).some((s) => s.title.startsWith("Retake: "))).toBe(true);
  });

  it("handles exams this week, past dates and very long plans", () => {
    const crash = buildExamPlan({ exam, today: "2026-11-02", examDate: "2026-11-05", hoursPerWeek: 3, focus: [] })!;
    expect(crash.weeks).toHaveLength(1);
    expect(crash.weeks[0].phase).toBe("Final week");
    expect(buildExamPlan({ exam, today: "2026-11-02", examDate: "2026-11-02", hoursPerWeek: 3, focus: [] })).toBeNull();
    const long = buildExamPlan({ exam, today: "2026-11-02", examDate: "2027-11-02", hoursPerWeek: 3, focus: [] })!;
    expect(long.weeks).toHaveLength(MAX_WEEKS);
    expect(long.trimmed).toBe(true);
  });

  it("exports a calendar with every week and the exam day", () => {
    const plan = buildExamPlan({ exam, today: "2026-11-02", examDate: "2026-11-30", hoursPerWeek: 3, focus: [] })!;
    const ics = toIcs(plan, "IELTS", "2026-11-30");
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(plan.weeks.length + 1);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261130");
  });
});

describe("study country matcher", () => {
  it("puts Europe first for a low budget focused on cost, and flags over-budget countries", () => {
    const matches = matchCountries({ budget: "under-15k", level: "masters", field: "stem", priorities: ["low-cost"], newLanguage: true, family: false });
    expect(matches[0].slug).toBe("europe");
    expect(matches.filter((m) => m.overBudget).map((m) => m.slug)).toEqual(expect.arrayContaining(["usa", "uk", "canada", "australia"]));
  });

  it("favours the UK for a fast master's and Canada for work rights", () => {
    expect(matchCountries({ budget: "over-50k", level: "masters", field: "business", priorities: ["fast-degree"], newLanguage: false, family: false })[0].slug).toBe("uk");
    expect(matchCountries({ budget: "30-50k", level: "bachelors", field: "other", priorities: ["work-after", "settle"], newLanguage: false, family: false })[0].slug).toBe("canada");
  });

  it("warns about dependants in the UK for taught degrees", () => {
    const uk = matchCountries({ budget: "over-50k", level: "masters", field: "business", priorities: ["fast-degree"], newLanguage: false, family: true }).find((m) => m.slug === "uk")!;
    expect(uk.watchOuts[0]).toMatch(/dependants/);
  });
});
