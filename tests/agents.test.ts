import { describe, expect, it } from "vitest";
import { MASTERY_STREAK, applyResults, parseMistakes, practiceQueue, weakTopics, type AnswerResult } from "@/lib/mistakes";
import { buildPlan, currentStreak, daysUntil, parseCoachState, type CatalogItem } from "@/lib/coach";

const question = (id: string, correct: boolean, extra: Partial<AnswerResult> = {}): AnswerResult => ({
  id,
  category: "ai-skills",
  topic: "RAG",
  testTitle: "RAG test",
  href: "/practice-tests/ai-skills/rag/start",
  prompt: `Question ${id}`,
  options: [
    { id: "A", text: "Right" },
    { id: "B", text: "Wrong" },
  ],
  answer: "A",
  answerText: "A. Right",
  explanation: "Because.",
  needsContext: false,
  correct,
  ...extra,
});

describe("mistakes", () => {
  it("ignores missing or corrupt saved data", () => {
    expect(parseMistakes(null)).toEqual({});
    expect(parseMistakes("not json")).toEqual({});
    expect(parseMistakes("[1]")).toEqual({});
  });

  it("stores wrong answers but not right answers to questions never missed", () => {
    const m = applyResults({}, [question("q1", false), question("q2", true)], 1);
    expect(Object.keys(m)).toEqual(["q1"]);
    expect(m.q1).toMatchObject({ wrong: 1, streak: 0, mastered: false });
  });

  it("masters a mistake after enough right answers in a row, and resets on a new miss", () => {
    let m = applyResults({}, [question("q1", false)], 1);
    m = applyResults(m, [question("q1", true)], 2);
    expect(m.q1.mastered).toBe(MASTERY_STREAK <= 1);
    m = applyResults(m, [question("q1", false)], 3);
    expect(m.q1).toMatchObject({ wrong: 2, streak: 0, mastered: false });
    for (let i = 0; i < MASTERY_STREAK; i++) m = applyResults(m, [question("q1", true)], 4 + i);
    expect(m.q1.mastered).toBe(true);
  });

  it("ranks weak topics and builds a practice queue of stand-alone questions", () => {
    const m = applyResults(
      {},
      [
        question("q1", false),
        question("q2", false),
        question("q3", false, { topic: "Agents" }),
        question("q4", false, { topic: "Reading", needsContext: true, category: "ielts" }),
      ],
      1,
    );
    expect(weakTopics(m)[0]).toMatchObject({ topic: "RAG", open: 2 });
    const queue = practiceQueue(m);
    expect(queue.map((q) => q.id).sort()).toEqual(["q1", "q2", "q3"]);
    expect(practiceQueue(m, 10, "ielts")).toEqual([]);
  });
});

describe("daily coach", () => {
  const tests: CatalogItem[] = [
    { key: "ai-skills/one", title: "Test one", href: "/one", minutes: 10 },
    { key: "ai-skills/two", title: "Test two", href: "/two", minutes: 10 },
    { key: "ai-skills/three", title: "Test three", href: "/three", minutes: 10 },
  ];
  const lessons: CatalogItem[] = [
    { key: "l1", title: "Lesson 1", href: "/l1", minutes: 12 },
    { key: "l2", title: "Lesson 2", href: "/l2", minutes: 14 },
  ];

  it("starts a new learner with daily questions and a first test", () => {
    const plan = buildPlan({ settings: { goal: "ai-skills", minutes: 20 }, tests, lessons, progress: {}, completedLessons: {}, openMistakes: 0 });
    expect(plan.map((p) => p.kind)).toEqual(["daily", "next"]);
  });

  it("puts mistakes first, then finishing and retesting weak tests", () => {
    const progress = {
      "ai-skills/one": { title: "Test one", href: "/one", startedAt: 1, finishedAt: 2, bestPercent: 40 },
      "ai-skills/two": { title: "Test two", href: "/two", startedAt: 5 },
    };
    const plan = buildPlan({ settings: { goal: "ai-skills", minutes: 40 }, tests, lessons, progress, completedLessons: {}, openMistakes: 6 });
    expect(plan.map((p) => p.kind)).toEqual(["mistakes", "daily", "continue", "retest", "next"]);
    const short = buildPlan({ settings: { goal: "ai-skills", minutes: 10 }, tests, lessons, progress, completedLessons: {}, openMistakes: 6 });
    expect(short.map((p) => p.kind)).toEqual(["mistakes", "daily"]);
  });

  it("follows the course in order for the AI Skills course goal", () => {
    const plan = buildPlan({ settings: { goal: "ai-course", minutes: 20 }, tests, lessons, progress: {}, completedLessons: { l1: {} }, openMistakes: 0 });
    expect(plan[0]).toMatchObject({ kind: "lesson", title: "Lesson 2" });
  });

  it("counts streaks and days until the exam", () => {
    expect(currentStreak({ "2026-11-01": ["a"], "2026-10-31": ["b"], "2026-10-29": ["c"] }, "2026-11-01")).toBe(2);
    expect(currentStreak({ "2026-10-31": ["b"] }, "2026-11-01")).toBe(1);
    expect(currentStreak({}, "2026-11-01")).toBe(0);
    expect(daysUntil("2026-11-11", "2026-11-01")).toBe(10);
    expect(daysUntil("2026-10-01", "2026-11-01")).toBeNull();
  });

  it("ignores corrupt coach settings", () => {
    expect(parseCoachState("nope")).toEqual({ done: {} });
    expect(parseCoachState(JSON.stringify({ settings: { goal: "x", minutes: 20 } })).settings).toBeUndefined();
  });
});
