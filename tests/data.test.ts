import { describe, expect, it } from "vitest";
import { practiceCategories, practiceSets } from "@/data/practiceTests";
import { aiInterviewTopics } from "@/data/aiInterviewQuestions";
import { blogPosts } from "@/data/blogs";
import { skillsPages } from "@/data/skillsPages";

const OPTION_IDS = ["A", "B", "C", "D"];

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(values.filter((v) => seen.has(v) || !seen.add(v)))];
}

function expectValidOptions(where: string, options: { id: string; text: string }[], correct: string) {
  expect(options.map((o) => o.id), `${where}: option ids`).toEqual(OPTION_IDS);
  for (const option of options) {
    expect(option.text.trim(), `${where}: option ${option.id} is empty`).not.toBe("");
  }
  expect(OPTION_IDS, `${where}: correct answer "${correct}"`).toContain(correct);
}

describe("practice sets", () => {
  it("have unique category/slug pairs", () => {
    expect(duplicates(practiceSets.map((s) => `${s.category}/${s.slug}`))).toEqual([]);
  });

  it("belong to a listed category", () => {
    const categories = new Set(practiceCategories.map((c) => c.slug));
    for (const set of practiceSets) {
      expect(categories.has(set.category as never), `${set.slug}: unknown category "${set.category}"`).toBe(true);
    }
  });

  it("report the right question count", () => {
    for (const set of practiceSets.filter((s) => s.category === "ai-skills")) {
      expect(set.questionCount, `${set.slug}: questionCount`).toBe(set.questions.length);
    }
  });

  it("have well-formed questions", () => {
    for (const set of practiceSets) {
      expect(duplicates(set.questions.map((q) => q.id)), `${set.slug}: duplicate ids`).toEqual([]);
      for (const q of set.questions) {
        const where = `${set.category}/${set.slug}/${q.id}`;
        expect(q.question.trim(), `${where}: empty question`).not.toBe("");
        expectValidOptions(where, q.options, q.correctAnswer);
      }
    }
  });
});

describe("AI interview questions", () => {
  it("have unique topic slugs and questions, each with an answer", () => {
    expect(duplicates(aiInterviewTopics.map((t) => t.slug))).toEqual([]);
    const questions = aiInterviewTopics.flatMap((t) => t.questions);
    expect(duplicates(questions.map((q) => q.question))).toEqual([]);
    for (const q of questions) {
      expect(q.answer.length, `${q.question}: no answer`).toBeGreaterThan(0);
    }
  });
});

describe("content pages", () => {
  it("blog posts have unique slugs, valid dates and existing related posts", () => {
    expect(duplicates(blogPosts.map((p) => p.slug))).toEqual([]);
    const slugs = new Set(blogPosts.map((p) => p.slug));

    for (const post of blogPosts) {
      for (const field of ["date", "updatedAt"] as const) {
        expect(Number.isNaN(new Date(post[field]).getTime()), `${post.slug}: invalid ${field}`).toBe(false);
      }
      for (const related of post.relatedSlugs ?? []) {
        expect(slugs.has(related), `${post.slug}: unknown related slug "${related}"`).toBe(true);
      }
    }
  });

  it("skills pages have unique slugs", () => {
    expect(duplicates(skillsPages.map((p) => p.slug))).toEqual([]);
  });
});
