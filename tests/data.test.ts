import { describe, expect, it } from "vitest";
import { tests } from "@/data/tests";
import { testInsights } from "@/data/testInsights";
import { practiceSets, govPracticeCategories } from "@/data/practiceTests";
import { blogPosts } from "@/data/blogs";
import { skillsPages } from "@/data/skillsPages";
import { resourcePages } from "@/data/resourcePages";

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

describe("career tests", () => {
  it("have unique slugs", () => {
    expect(duplicates(tests.map((t) => t.slug))).toEqual([]);
  });

  it("each have 50 well-formed bilingual questions", () => {
    for (const test of tests) {
      expect(test.questions.length, `${test.slug}: question count`).toBe(50);
      expect(duplicates(test.questions.map((q) => q.id)), `${test.slug}: duplicate ids`).toEqual([]);

      for (const q of test.questions) {
        const where = `${test.slug}/${q.id}`;
        expect(q.text.trim(), `${where}: empty text`).not.toBe("");
        expect(q.hi.trim(), `${where}: missing Hindi`).not.toBe("");
        expectValidOptions(where, q.options, q.correct);
      }
    }
  });

  it("have result insights whose backup streams exist", () => {
    const slugs = new Set(tests.map((t) => t.slug));
    for (const test of tests) {
      const insight = testInsights[test.slug];
      expect(insight, `${test.slug}: missing insight`).toBeDefined();
      for (const backup of insight.backupSlugs) {
        expect(slugs.has(backup), `${test.slug}: unknown backup "${backup}"`).toBe(true);
      }
    }
  });
});

describe("practice sets", () => {
  it("have unique category/slug pairs", () => {
    expect(duplicates(practiceSets.map((s) => `${s.category}/${s.slug}`))).toEqual([]);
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

describe("government practice sets", () => {
  it("have unique category and set slugs", () => {
    expect(duplicates(govPracticeCategories.map((c) => c.slug))).toEqual([]);
    for (const category of govPracticeCategories) {
      expect(duplicates(category.sets.map((s) => s.slug)), `${category.slug}: duplicate set slugs`).toEqual([]);
    }
  });

  it("live sets have well-formed questions", () => {
    for (const category of govPracticeCategories) {
      for (const set of category.sets.filter((s) => s.isLive)) {
        const where = `${category.slug}/${set.slug}`;
        const questions = set.questions ?? [];
        expect(questions.length, `${where}: live set has no questions`).toBeGreaterThan(0);
        expect(duplicates(questions.map((q) => q.id)), `${where}: duplicate ids`).toEqual([]);
        for (const q of questions) {
          expectValidOptions(`${where}/${q.id}`, q.options, q.correct);
        }
      }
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

  it("skills and resource pages have unique slugs", () => {
    expect(duplicates(skillsPages.map((p) => p.slug))).toEqual([]);
    expect(duplicates(resourcePages.map((p) => p.slug))).toEqual([]);
  });
});
