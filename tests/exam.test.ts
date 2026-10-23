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
      if (group.type === "write" || group.type === "speak") {
        expect(question.task?.modelAnswer.length, `${where}: model answer`).toBeGreaterThan(0);
        expect(question.task?.checklist.length, `${where}: checklist`).toBeGreaterThan(0);
        continue;
      }
      expect(question.explanation.trim(), `${where}: explanation`).not.toBe("");
      if (group.type === "build") {
        const tiles = (question.options ?? []).map((tile) => tile.text);
        for (const answer of acceptedAnswers(question)) {
          expect([...answer.split(" ")].sort(), `${where}: tiles don't match "${answer}"`).toEqual([...tiles].sort());
        }
        expect(tiles.join(" "), `${where}: tiles already in order`).not.toBe(acceptedAnswers(question)[0]);
      } else if (group.type === "words") {
        const [missing, full] = acceptedAnswers(question);
        const shown = question.prompt.replace(/_+$/, "");
        expect(shown + missing, `${where}: word parts`).toBe(full);
        expect(question.prompt.length - shown.length, `${where}: gap length`).toBe(missing.length);
        expect(group.text, `${where}: gap missing from paragraph`).toContain(`{{${question.id}}}`);
      } else if (group.type === "completion") {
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

  it("have typed answers that appear in the passage or recording", () => {
    // Letters spelled out ("K, O, W...") and punctuation are ignored when comparing.
    const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
    for (const set of examSets) {
      for (const { group, question, number, sectionIndex } of numberedQuestions(set.exam!)) {
        if (group.type !== "completion") continue;
        const section = set.exam!.sections[sectionIndex];
        const source = squash(
          [
            ...(section.passage?.paragraphs.map((p) => p.text) ?? []),
            ...(section.audio?.script.map((line) => ("text" in line ? line.text : "")) ?? []),
          ].join(" "),
        );
        const found = acceptedAnswers(question).some((answer) => source.includes(squash(answer)));
        expect(found, `${set.slug} Q${number}: answer not found in source`).toBe(true);
      }
    }
  });

  it("give listening parts ten questions, audio and a voice for every speaker", () => {
    const listening = examSets.filter((s) => s.practiceGroup === "ielts-listening");
    expect(listening.length).toBeGreaterThanOrEqual(2);
    for (const set of listening) {
      expect(set.exam!.sections.length).toBe(4);
      for (const section of set.exam!.sections) {
        expect(section.groups.reduce((n, g) => n + g.questions.length, 0), `${set.slug} ${section.title}`).toBe(10);
        expect(section.audio, `${set.slug} ${section.title}: audio`).toBeDefined();
        for (const line of section.audio!.script) {
          if ("speaker" in line) expect(section.audio!.voices[line.speaker], `${set.slug}: no voice for ${line.speaker}`).toBeDefined();
        }
      }
    }
  });

  it("cover the TOEFL 2026 task types", () => {
    const toefl = examSets.filter((s) => s.category === "toefl");
    expect(toefl.filter((s) => s.practiceGroup === "toefl-reading").length).toBeGreaterThanOrEqual(2);
    expect(toefl.filter((s) => s.practiceGroup === "toefl-listening").length).toBeGreaterThanOrEqual(2);
    for (const group of ["toefl-writing", "toefl-speaking"]) {
      expect(toefl.filter((s) => s.practiceGroup === group).length, group).toBeGreaterThanOrEqual(2);
    }
    for (const set of toefl) {
      if (set.practiceGroup !== "toefl-speaking") expect(set.exam!.scoring).toBe("toefl");
      const titles = set.exam!.sections.map((section) => section.title).join(" ");
      if (set.practiceGroup === "toefl-reading") {
        for (const task of ["Complete the Words", "Daily Life", "Academic Passage"]) expect(titles).toContain(task);
      } else if (set.practiceGroup === "toefl-writing") {
        for (const task of ["Build a Sentence", "Write an Email", "Academic Discussion"]) expect(titles).toContain(task);
      } else if (set.practiceGroup === "toefl-speaking") {
        for (const task of ["Listen and Repeat", "Take an Interview"]) expect(titles).toContain(task);
      } else {
        for (const task of ["Responses", "Conversation", "Announcement", "Academic Talk"]) expect(titles).toContain(task);
        expect(set.exam!.audioFlow).toBe("per-section");
      }
    }
  });

  it("spread correct answers across A-D in TOEFL choice questions", () => {
    const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
    for (const set of examSets.filter((s) => s.category === "toefl")) {
      for (const { group, question } of numberedQuestions(set.exam!)) {
        if (group.type === "mcq") counts[acceptedAnswers(question)[0]] += 1;
      }
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    for (const letter of "ABCD") expect(counts[letter] / total, `share of ${letter}`).toBeGreaterThan(0.15);
  });

  it("have writing and speaking tasks that meet their own rules", () => {
    const tasks = examSets.flatMap((set) =>
      numberedQuestions(set.exam!)
        .filter(({ group }) => group.type === "write" || group.type === "speak")
        .map((item) => ({ ...item, slug: set.slug })),
    );
    expect(tasks.filter((t) => t.group.type === "write").length).toBeGreaterThanOrEqual(12);
    expect(tasks.filter((t) => t.group.type === "speak").length).toBeGreaterThanOrEqual(30);
    for (const { group, question, slug } of tasks) {
      const task = question.task!;
      const where = `${slug} ${question.id}`;
      if (group.type === "write") {
        const words = task.modelAnswer.join(" ").split(/\s+/).length;
        if (task.minWords) expect(words, `${where}: model answer below ${task.minWords} words`).toBeGreaterThanOrEqual(task.minWords);
      } else {
        expect(task.speakSeconds, `${where}: speaking time`).toBeGreaterThan(0);
        expect(task.spoken?.text.trim(), `${where}: spoken prompt`).toBeTruthy();
        if (task.hidePrompt) expect(task.modelAnswer[0], `${where}: repeat model`).toBe(task.spoken!.text);
      }
    }
  });

  it("label maps only with spots that are drawn", () => {
    for (const set of examSets) {
      for (const { group, question } of numberedQuestions(set.exam!)) {
        if (!group.map) continue;
        expect(group.map.spots.map((spot) => spot.id)).toContain(acceptedAnswers(question)[0]);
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
      if (answers.size > 0) expect(answers.has("NOT GIVEN"), `${set.slug}: no NOT GIVEN answer`).toBe(true);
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

  it("gives a rough TOEFL 1-6 band", () => {
    expect(estimateBand("toefl", 40, 40)).toBe(6);
    expect(estimateBand("toefl", 30, 40)).toBe(4.5);
    expect(estimateBand("toefl", 0, 40)).toBe(1);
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
