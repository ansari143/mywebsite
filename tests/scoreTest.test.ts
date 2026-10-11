import { describe, expect, it } from "vitest";
import { getTestBySlug } from "@/data/tests";
import { scoreTest } from "@/app/tests/[slug]/quiz/actions";

const engineering = getTestBySlug("engineering")!;
const allCorrect = Object.fromEntries(engineering.questions.map((q) => [q.id, q.correct]));

describe("scoreTest", () => {
  it("returns null for an unknown test", async () => {
    expect(await scoreTest("does-not-exist", {})).toBeNull();
  });

  it("scores a perfect attempt as 100%", async () => {
    const scored = await scoreTest("engineering", allCorrect);
    expect(scored?.result).toMatchObject({ slug: "engineering", percent: 100, correct: 50, total: 50 });
    expect(scored?.details.every((d) => d.isCorrect)).toBe(true);
  });

  it("scores wrong answers and keeps topic totals consistent", async () => {
    const firstTen = engineering.questions.slice(0, 10).map((q) => q.id);
    const answers = { ...allCorrect };
    for (const id of firstTen) {
      const correct = allCorrect[id];
      answers[id] = correct === "A" ? "B" : "A";
    }

    const scored = await scoreTest("engineering", answers);
    expect(scored?.result.correct).toBe(40);
    expect(scored?.result.percent).toBe(80);

    const topics = Object.values(scored!.result.topicScores);
    expect(topics.reduce((sum, t) => sum + t.total, 0)).toBe(50);
    expect(topics.reduce((sum, t) => sum + t.correct, 0)).toBe(40);
  });
});
