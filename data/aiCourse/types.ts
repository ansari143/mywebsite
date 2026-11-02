// Types for "AI Skills for All", the free text course at /ai-skills-course.
import type { PracticeQuestion } from "@/data/practiceTests";

/** Roles the course writes notes for. Every lesson can speak to each of them. */
export type RoleKey = "dev" | "qa" | "ba" | "lead" | "pm" | "sm";

export type DiagramId =
  | "ai-family"
  | "rules-vs-learning"
  | "training-loop"
  | "next-token"
  | "context-window"
  | "verify-loop"
  | "prompt-anatomy"
  | "data-traffic-light"
  | "prompt-chain"
  | "embedding-space"
  | "rag-pipeline"
  | "agent-loop"
  | "eval-cycle"
  | "cost-levers"
  | "sdlc-ai"
  | "llm-app-architecture"
  | "chunking-overlap"
  | "mcp-architecture"
  | "defense-layers"
  | "ai-production-loop"
  | "eval-stages"
  | "dataset-coverage"
  | "judge-calibration"
  | "attack-surface"
  | "eval-pipeline"
  | "ai-platform"
  | "model-decision-ladder"
  | "governance-controls"
  | "llm-gateway"
  | "ai-project-stages"
  | "ai-plan-cone"
  | "ai-risk-matrix"
  | "value-metrics-tree"
  | "use-case-fit"
  | "ai-requirement-parts"
  | "ai-data-kinds"
  | "experiment-cycle"
  | "ceremony-ai-map"
  | "capstone-flow"
  | "career-bridge"
  | "ai-toolkit-layers"
  | "framework-chooser"
  | "model-tiers"
  | "ml-framework-picker"
  | "agent-framework-map"
  | "rag-production-stack";

/** One piece of lesson content. Text supports **bold** and `code`. */
export type LessonBlock =
  | { type: "h2"; id: string; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "callout"; tone: "idea" | "analogy" | "warning" | "tip"; title: string; text: string }
  | { type: "diagram"; id: DiagramId; caption: string }
  | { type: "example"; title: string; input?: string; output?: string; note?: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "roles"; notes: Partial<Record<RoleKey, string>> }
  | { type: "try"; title: string; steps: string[] };

export type Lesson = {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  objectives: string[];
  blocks: LessonBlock[];
  takeaways: string[];
  glossary: { term: string; definition: string }[];
  quiz: PracticeQuestion[];
  /** Practice tests, guides or videos on the site that go with this lesson. */
  related?: { href: string; label: string }[];
};

/** A lesson as listed in the curriculum; `content` is present once it is published. */
export type CurriculumLesson = {
  slug: string;
  title: string;
  summary: string;
  content?: Lesson;
};

export type CourseModule = {
  id: string;
  /** 1-4 are the course levels; 5 is the Toolkit reference module, usable at any time. */
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  summary: string;
  /** Which learners this module is for. */
  audience: string;
  lessons: CurriculumLesson[];
};
