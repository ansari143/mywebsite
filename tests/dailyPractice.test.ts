import { describe, expect, it } from "vitest";
import {
  DAILY_EXAMS,
  DAILY_QUESTION_COUNT,
  getDailyPool,
  pickDailyQuestions,
  todayUtc,
} from "@/lib/dailyPractice";

describe("daily practice", () => {
  it.each(DAILY_EXAMS.map((exam) => [exam.slug, exam] as const))("%s has a usable pool", (_slug, exam) => {
    const pool = getDailyPool(exam);
    // At least three days of fresh questions before any repeat is possible.
    expect(pool.length).toBeGreaterThanOrEqual(DAILY_QUESTION_COUNT * 3);
    for (const q of pool) {
      expect(q.options.map((o) => o.id)).toContain(q.correct);
      expect(q.source.href).toMatch(/^\/practice-tests\/[^/]+\/[^/]+$/);
    }
  });

  it("is stable for a date and changes between dates", () => {
    const pool = getDailyPool(DAILY_EXAMS[0]);
    const ids = (date: string) => pickDailyQuestions(pool, DAILY_EXAMS[0].slug, date).map((q) => q.id);
    expect(ids("2026-10-11")).toEqual(ids("2026-10-11"));
    expect(ids("2026-10-11")).not.toEqual(ids("2026-10-12"));
    expect(new Set(ids("2026-10-11")).size).toBe(DAILY_QUESTION_COUNT);
  });

  it("rolls the day over at midnight UTC", () => {
    expect(todayUtc(new Date("2026-10-11T23:59:00Z"))).toBe("2026-10-11");
    expect(todayUtc(new Date("2026-10-12T00:00:00Z"))).toBe("2026-10-12");
  });
});
