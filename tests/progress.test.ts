import { describe, expect, it } from "vitest";
import { isResumable, parseDraft, parseProgress, recentActivity, withResult, withStart } from "@/lib/progress";

describe("practice progress", () => {
  it("ignores missing or corrupt saved data", () => {
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress("not json")).toEqual({});
    expect(parseProgress("[1,2]")).toEqual({});
    expect(parseProgress(JSON.stringify({ a: { title: 1 } }))).toEqual({});
  });

  it("keeps the best score and the last score", () => {
    let p = withStart({}, "ielts/a", "Test A", "/a", 1);
    p = withResult(p, "ielts/a", "Test A", "/a", 80, 2);
    p = withStart(p, "ielts/a", "Test A", "/a", 3);
    p = withResult(p, "ielts/a", "Test A", "/a", 60, 4);
    expect(p["ielts/a"]).toMatchObject({ bestPercent: 80, lastPercent: 60, finishedAt: 4 });
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });

  it("lists recent activity newest first and marks restarted tests as unfinished", () => {
    let p = withResult({}, "a", "A", "/a", 50, 10);
    p = withStart(p, "b", "B", "/b", 20);
    p = withResult(p, "c", "C", "/c", null, 30);
    p = withStart(p, "a", "A", "/a", 40);
    expect(recentActivity(p).map((item) => [item.key, item.unfinished])).toEqual([
      ["a", true],
      ["c", false],
      ["b", true],
    ]);
    expect(p.c.bestPercent).toBeUndefined();
  });
});

describe("unfinished attempts", () => {
  const draft = {
    questionCount: 40,
    timed: true,
    usedSeconds: 600,
    answers: { q1: "B", q2: "" },
    flagged: { q1: true },
    sectionIndex: 1,
    audioFinished: [0],
    savedAt: 1_000,
  };

  it("reads a saved attempt back", () => {
    expect(parseDraft(JSON.stringify(draft), 40, 2_000)).toEqual(draft);
  });

  it("ignores corrupt, outdated or mismatched attempts", () => {
    expect(parseDraft(null, 40, 2_000)).toBeNull();
    expect(parseDraft("{bad", 40, 2_000)).toBeNull();
    expect(parseDraft(JSON.stringify(draft), 39, 2_000)).toBeNull();
    expect(parseDraft(JSON.stringify(draft), 40, 1_000 + 31 * 24 * 60 * 60 * 1000)).toBeNull();
  });

  it("offers to resume only with an answer and time left", () => {
    expect(isResumable(draft, 3_600)).toBe(true);
    expect(isResumable({ ...draft, answers: { q1: " " } }, 3_600)).toBe(false);
    expect(isResumable({ ...draft, usedSeconds: 3_600 }, 3_600)).toBe(false);
    expect(isResumable({ ...draft, timed: false, usedSeconds: 9_999 }, 3_600)).toBe(true);
  });
});
