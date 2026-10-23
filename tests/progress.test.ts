import { describe, expect, it } from "vitest";
import { parseProgress, recentActivity, withResult, withStart } from "@/lib/progress";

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
