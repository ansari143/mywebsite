import { describe, expect, it } from "vitest";
import { getNextPracticeSets, practiceCategories, practiceSets } from "@/data/practiceTests";
import { aiInterviewTopics } from "@/data/aiInterviewQuestions";
import { blogPosts } from "@/data/blogs";
import { MODULES, ROLE_PATHS, allLessons, publishedLessons } from "@/data/aiCourse/curriculum";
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

describe("answer positions", () => {
  it("are spread across A–D, so no set can be passed by always picking one letter", () => {
    for (const set of practiceSets.filter((item) => item.questions.length >= 8)) {
      const counts = new Map<string, number>();
      for (const question of set.questions) counts.set(question.correctAnswer, (counts.get(question.correctAnswer) ?? 0) + 1);
      const most = Math.max(...counts.values());
      expect(most / set.questions.length, `${set.slug}: ${JSON.stringify(Object.fromEntries(counts))}`).toBeLessThanOrEqual(0.5);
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

describe("course links", () => {
  it("point at specific course pages, not search results", async () => {
    const { readFileSync } = await import("node:fs");
    for (const file of ["data/aiCareerRoadmaps.ts", "app/skills/ai-roadmap/page.tsx"]) {
      const text = readFileSync(file, "utf8");
      expect(text, `${file}: search link`).not.toMatch(/udemy\.com\/courses\/search/);
      const links = text.match(/https:\/\/www\.(udemy\.com|linkedin\.com)\/[^"]+/g) ?? [];
      for (const link of links) {
        expect(link, `${file}: ${link}`).toMatch(/^https:\/\/www\.(udemy\.com\/course\/[a-z0-9-]+\/|linkedin\.com\/learning\/[a-z0-9-]+)$/);
      }
    }
  });
});

describe("next practice sets", () => {
  it("every live set suggests at least one other set in its category", () => {
    for (const set of practiceSets.filter((item) => item.isLive !== false)) {
      const next = getNextPracticeSets(set);
      expect(next.length, `${set.slug}: no next set`).toBeGreaterThan(0);
      for (const item of next) {
        expect(item.slug, `${set.slug}: suggests itself`).not.toBe(set.slug);
        expect(item.category).toBe(set.category);
      }
    }
  });
});

describe("AI Skills for All course", () => {
  it("has unique lesson slugs and module ids, and role paths point at real modules", () => {
    expect(duplicates(allLessons.map((item) => item.lesson.slug))).toEqual([]);
    expect(duplicates(MODULES.map((module) => module.id))).toEqual([]);
    for (const [role, ids] of Object.entries(ROLE_PATHS)) {
      for (const id of ids) expect(MODULES.some((module) => module.id === id), `${role}: ${id}`).toBe(true);
    }
  });

  it("published lessons are complete: objectives, sections, takeaways and a fair quiz", () => {
    expect(publishedLessons.length).toBeGreaterThan(0);
    for (const { lesson } of publishedLessons) {
      const content = lesson.content!;
      const where = content.slug;
      expect(content.objectives.length, `${where}: objectives`).toBeGreaterThanOrEqual(2);
      expect(content.takeaways.length, `${where}: takeaways`).toBeGreaterThanOrEqual(3);
      const headings = content.blocks.filter((block) => block.type === "h2").map((block) => (block as { id: string }).id);
      expect(headings.length, `${where}: sections`).toBeGreaterThanOrEqual(3);
      expect(duplicates(headings), `${where}: duplicate section ids`).toEqual([]);
      expect(content.blocks.some((block) => block.type === "roles"), `${where}: role notes`).toBe(true);
      expect(content.blocks.some((block) => block.type === "try"), `${where}: exercise`).toBe(true);
      expect(content.quiz.length, `${where}: quiz length`).toBeGreaterThanOrEqual(4);
      for (const question of content.quiz) expectValidOptions(`${where} ${question.id}`, question.options, question.correctAnswer);
      const counts = new Map<string, number>();
      content.quiz.forEach((question) => counts.set(question.correctAnswer, (counts.get(question.correctAnswer) ?? 0) + 1));
      expect(Math.max(...counts.values()), `${where}: answers all on one letter`).toBeLessThan(content.quiz.length);
    }
    const quizIds = publishedLessons.flatMap(({ lesson }) => lesson.content!.quiz.map((question) => question.id));
    expect(duplicates(quizIds)).toEqual([]);
  });
});
