import { describe, expect, it } from "vitest";
import { practiceSets } from "@/data/practiceTests";
import {
  acceptedAnswers,
  estimateBand,
  examFor,
  isCorrect,
  numberedQuestions,
  optionsFor,
  wordCount,
  type ExamGroup,
} from "@/lib/exam";

const examSets = practiceSets.filter((set) => set.exam);

describe("official-format tests", () => {
  it("exist for IELTS Academic and General Training reading", () => {
    expect(examSets.filter((s) => s.practiceGroup === "ielts-academic-reading").length).toBeGreaterThanOrEqual(2);
    expect(examSets.filter((s) => s.practiceGroup === "ielts-general-reading").length).toBeGreaterThanOrEqual(2);
  });

  it.each(examSets.map((set) => [set.slug, set] as const))("%s is well formed", (_slug, set) => {
    const all = numberedQuestions(set.exam!);
    expect(all.length).toBe(set.questionCount);
    expect(new Set(all.map((item) => item.question.id)).size).toBe(all.length);

    for (const { group, question, number } of all) {
      const where = `${set.slug} Q${number}`;
      expect(question.prompt.trim(), `${where}: prompt`).not.toBe("");
      expect(question.explanation.trim(), `${where}: explanation`).not.toBe("");
      if (group.type === "completion") {
        expect(group.wordLimit, `${where}: word limit`).toBeGreaterThan(0);
        for (const answer of acceptedAnswers(question)) {
          expect(wordCount(answer), `${where}: "${answer}" over limit`).toBeLessThanOrEqual(group.wordLimit!);
        }
      } else {
        const ids = optionsFor(group, question).map((option) => option.id);
        expect(ids, `${where}: answer not among options`).toContain(acceptedAnswers(question)[0]);
      }
    }
  });

  it("use every option in True/False/Not Given and Yes/No/Not Given groups", () => {
    for (const set of examSets) {
      const answers = new Set(
        numberedQuestions(set.exam!)
          .filter(({ group }) => group.type === "tfng" || group.type === "ynng")
          .map(({ question }) => acceptedAnswers(question)[0]),
      );
      expect(answers.has("NOT GIVEN"), `${set.slug}: no NOT GIVEN answer`).toBe(true);
    }
  });
});

describe("answer checking", () => {
  const completion: ExamGroup = { type: "completion", instructions: "", wordLimit: 2, questions: [] };
  const question = { id: "x", prompt: "", answer: ["spare parts"], explanation: "" };

  it("ignores case, extra spaces and punctuation", () => {
    expect(isCorrect(completion, question, "  Spare   Parts. ")).toBe(true);
    expect(isCorrect(completion, question, "spare part")).toBe(false);
  });

  it("marks answers over the word limit wrong", () => {
    expect(isCorrect(completion, { ...question, answer: ["the spare parts"] }, "the spare parts")).toBe(false);
  });

  it("treats blank answers as wrong", () => {
    expect(isCorrect(completion, question, undefined)).toBe(false);
  });
});

describe("band estimate", () => {
  it("follows the published Academic Reading guide", () => {
    expect(estimateBand("ielts-academic-reading", 40, 40)).toBe(9);
    expect(estimateBand("ielts-academic-reading", 30, 40)).toBe(7);
    expect(estimateBand("ielts-academic-reading", 23, 40)).toBe(6);
    expect(estimateBand("ielts-academic-reading", 15, 40)).toBe(5);
  });

  it("is stricter for General Training Reading", () => {
    expect(estimateBand("ielts-general-reading", 30, 40)).toBe(6);
    expect(estimateBand("ielts-general-reading", 34, 40)).toBe(7);
  });

  it("is not given for non-IELTS sets", () => {
    expect(estimateBand("percent", 10, 15)).toBeNull();
  });

  it("converts every multiple-choice set", () => {
    for (const set of practiceSets.filter((s) => !s.exam)) {
      expect(numberedQuestions(examFor(set)).length).toBe(set.questions.length);
    }
  });
});
