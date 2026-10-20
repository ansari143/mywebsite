import { describe, expect, it } from "vitest";
import {
  DAILY_EXAMS,
  DAILY_QUESTION_COUNT,
  getDailyPool,
  pickDailyQuestions,
  todayInIndia,
} from "@/lib/dailyPractice";
import { parseShareScore, shareResultPath } from "@/lib/resultGuidance";

describe("daily practice", () => {
  it.each(DAILY_EXAMS.map((exam) => [exam.slug, exam] as const))("%s has a usable pool", (_slug, exam) => {
    const pool = getDailyPool(exam);
    expect(pool.length).toBeGreaterThanOrEqual(DAILY_QUESTION_COUNT * 5);
    for (const q of pool) {
      expect(q.options.map((o) => o.id)).toContain(q.correct);
      expect(q.source.href).toMatch(/^\/practice-tests\/[^/]+\/[^/]+$/);
    }
  });

  it("is stable for a date and changes between dates", () => {
    const pool = getDailyPool(DAILY_EXAMS[0]);
    const ids = (date: string) => pickDailyQuestions(pool, "ssc", date).map((q) => q.id);
    expect(ids("2026-10-11")).toEqual(ids("2026-10-11"));
    expect(ids("2026-10-11")).not.toEqual(ids("2026-10-12"));
    expect(new Set(ids("2026-10-11")).size).toBe(DAILY_QUESTION_COUNT);
  });

  it("rolls the day over at midnight IST, not UTC", () => {
    // 19:00 UTC on Oct 11 is 00:30 IST on Oct 12.
    expect(todayInIndia(new Date("2026-10-11T19:00:00Z"))).toBe("2026-10-12");
    expect(todayInIndia(new Date("2026-10-11T18:00:00Z"))).toBe("2026-10-11");
  });
});

describe("share links", () => {
  it("accepts only whole scores from 0 to 100", () => {
    expect(parseShareScore("0")).toBe(0);
    expect(parseShareScore("82")).toBe(82);
    expect(parseShareScore("100")).toBe(100);
    for (const bad of ["101", "-1", "8.5", "abc", "", "0100"]) {
      expect(parseShareScore(bad), bad).toBeNull();
    }
  });

  it("builds the public path", () => {
    expect(shareResultPath("engineering", 81.6)).toBe("/r/engineering/82");
  });
});
