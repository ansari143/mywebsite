// "AI Skills for All": a free, text-based course that takes any role in a software team
// from zero to confident AI practitioner. Lessons without `content` are listed as
// "coming soon" so learners can see the whole journey.
import type { CourseModule, CurriculumLesson, Lesson, RoleKey } from "@/data/aiCourse/types";
import { whatIsAi } from "@/data/aiCourse/lessons/01-what-is-ai";
import { howMachinesLearn } from "@/data/aiCourse/lessons/02-how-machines-learn";
import { howLlmsWork } from "@/data/aiCourse/lessons/03-how-llms-work";
import { whyAiGetsItWrong } from "@/data/aiCourse/lessons/04-why-ai-gets-it-wrong";
import { promptingFundamentals } from "@/data/aiCourse/lessons/05-prompting-fundamentals";
import { usingAiSafelyAtWork } from "@/data/aiCourse/lessons/06-using-ai-safely-at-work";

export const COURSE_PATH = "/ai-skills-course";

export const AI_COURSE = {
  title: "AI Skills for All",
  subtitle: "From zero to confident AI practitioner, for every role in a tech team",
  description:
    "A free, step-by-step text course that teaches developers, testers, business analysts, tech leads, project, delivery and product managers and Scrum Masters how AI works and how to use it in their jobs, with diagrams, examples, exercises and quizzes. No coding or maths needed to start.",
};

export const ROLES: { key: RoleKey; slug: string; label: string; covers: string; becomes: string; icon: string }[] = [
  { key: "dev", slug: "developer", label: "Developer", covers: "Developers and software engineers", becomes: "AI Engineer", icon: "💻" },
  { key: "qa", slug: "tester", label: "Tester / QA", covers: "Testers, QA and test automation engineers", becomes: "AI Evaluation Engineer", icon: "🧪" },
  { key: "ba", slug: "business-analyst", label: "Business Analyst / PO", covers: "Business analysts, product owners and product managers", becomes: "AI Business Analyst / Product Owner", icon: "📋" },
  { key: "lead", slug: "tech-lead", label: "Tech Lead / Architect", covers: "Tech leads and solution architects", becomes: "AI Technical Architect", icon: "🏗️" },
  { key: "pm", slug: "project-manager", label: "Project / Delivery Manager", covers: "Project, program, technical project and delivery managers", becomes: "AI Technical Project / Delivery Manager", icon: "📈" },
  { key: "sm", slug: "scrum-master", label: "Scrum Master / Agile", covers: "Scrum Masters and agile coaches", becomes: "AI-ready Agile Coach", icon: "🔄" },
];

const soon = (slug: string, title: string, summary: string): CurriculumLesson => ({ slug, title, summary });
const published = (lesson: Lesson): CurriculumLesson => ({ slug: lesson.slug, title: lesson.title, summary: lesson.summary, content: lesson });

export const MODULES: CourseModule[] = [
  {
    id: "foundations",
    level: 1,
    title: "Foundations",
    summary: "How AI works, why it fails, how to ask it well and how to use it safely.",
    audience: "Everyone. Start here.",
    lessons: [
      published(whatIsAi),
      published(howMachinesLearn),
      published(howLlmsWork),
      published(whyAiGetsItWrong),
      published(promptingFundamentals),
      published(usingAiSafelyAtWork),
    ],
  },
  {
    id: "practitioner",
    level: 2,
    title: "Practitioner",
    summary: "The building blocks behind real AI products, explained without code.",
    audience: "Everyone, after Foundations.",
    lessons: [
      soon("advanced-prompting", "Advanced prompting and structured output", "Chaining tasks, getting JSON and tables you can use, and prompts that hold up across many inputs."),
      soon("embeddings-and-semantic-search", "Embeddings and semantic search", "How AI finds text by meaning, not keywords, and why this powers search and RAG."),
      soon("rag-explained", "Retrieval-augmented generation (RAG)", "Giving models your own documents so answers are grounded and up to date."),
      soon("tools-and-agents", "Tool calling and AI agents", "How models use tools, run multi-step tasks, and when agents are worth the risk."),
      soon("evaluating-ai-quality", "Evaluating AI quality", "Test sets, rubrics and metrics: how to know whether an AI feature is good enough."),
      soon("cost-speed-and-scale", "Cost, speed and scale", "Tokens, latency, caching and model choice: the economics of AI features."),
      soon("ai-across-the-sdlc", "AI across the software lifecycle", "Where AI helps in requirements, design, coding, testing, release and support."),
    ],
  },
  {
    id: "track-ai-engineer",
    level: 3,
    title: "Track: AI Engineer",
    summary: "Build reliable AI features and agents. For developers moving into AI engineering.",
    audience: "Developers, tech leads.",
    lessons: [
      soon("first-llm-app", "Your first LLM-powered feature", "Calling a model API, prompts in code, structured output and error handling."),
      soon("rag-in-practice", "RAG in practice", "Chunking, embeddings, vector stores, retrieval quality and citations."),
      soon("agents-in-practice", "Agents and MCP in practice", "Tool design, step limits, the Model Context Protocol and human approval."),
      soon("guardrails-and-security", "Guardrails and security for AI apps", "Input and output checks, prompt injection defence and least privilege."),
      soon("shipping-and-monitoring", "Shipping and monitoring AI features", "Logging, tracing, feedback loops, cost tracking and incident handling."),
    ],
  },
  {
    id: "track-evaluation-engineer",
    level: 3,
    title: "Track: AI Evaluation Engineer",
    summary: "Measure and improve AI quality. For testers and QA moving into AI evaluation.",
    audience: "Testers, QA, automation engineers.",
    lessons: [
      soon("evaluation-strategy", "An evaluation strategy for AI features", "What to measure, when, and how evaluation differs from traditional testing."),
      soon("building-eval-datasets", "Building evaluation datasets", "Golden sets, edge cases, coverage by user group and keeping data fresh."),
      soon("metrics-and-llm-judges", "Metrics, rubrics and LLM-as-judge", "Scoring open-ended answers reliably, and checking the judge itself."),
      soon("red-teaming", "Red teaming and adversarial testing", "Prompt injection, jailbreaks, data leakage and harmful output tests."),
      soon("evals-in-ci", "Evaluation in CI and production", "Regression gates, A/B tests and monitoring quality after release."),
    ],
  },
  {
    id: "track-ai-architect",
    level: 3,
    title: "Track: AI Technical Architect",
    summary: "Design AI systems that are secure, scalable and affordable.",
    audience: "Tech leads, architects, senior developers.",
    lessons: [
      soon("reference-architectures", "Reference architectures for AI systems", "Common patterns: assistants, RAG, agents, batch processing and their trade-offs."),
      soon("model-selection", "Choosing models: build, buy or fine-tune", "Model selection, hosted versus self-hosted, and when fine-tuning pays off."),
      soon("security-privacy-governance", "Security, privacy and governance by design", "Data flows, access control, audit, compliance and responsible AI controls."),
      soon("scaling-and-llmops", "Scaling and LLMOps", "Caching, routing, rate limits, observability and cost control at scale."),
    ],
  },
  {
    id: "track-ai-delivery",
    level: 3,
    title: "Track: AI Technical Project & Delivery Manager",
    summary: "Plan, run and deliver AI projects that actually reach production.",
    audience: "Project, program, technical project and delivery managers.",
    lessons: [
      soon("ai-project-lifecycle", "The AI project lifecycle", "From idea to pilot to production, and why AI projects stall."),
      soon("planning-ai-work", "Estimating and planning AI work", "Experiments, milestones, data work and evaluation in the plan."),
      soon("ai-risk-management", "Managing AI risk and responsible AI", "Risk registers for AI, approvals, compliance and incident response."),
      soon("measuring-ai-value", "Measuring value and ROI", "Choosing success metrics, baselines and reporting results honestly."),
    ],
  },
  {
    id: "track-ai-analyst",
    level: 3,
    title: "Track: AI Business Analyst & Product Owner",
    summary: "Find the right AI opportunities and specify them clearly.",
    audience: "Business analysts, product owners, product managers.",
    lessons: [
      soon("finding-ai-use-cases", "Finding good AI use cases", "Spotting tasks where AI helps, and where a rule or a person is better."),
      soon("requirements-for-ai", "Requirements and acceptance criteria for AI", "Specifying quality, failure behaviour and examples instead of exact outputs."),
      soon("data-requirements", "Data requirements and readiness", "What data an AI feature needs, its quality and its privacy limits."),
    ],
  },
  {
    id: "track-agile",
    level: 3,
    title: "Track: Agile Teams and Scrum Masters",
    summary: "Help teams adopt AI well, with experiments and good working agreements.",
    audience: "Scrum Masters, agile coaches, team leads.",
    lessons: [
      soon("agile-for-ai", "Agile for AI work", "Spikes, uncertainty, definition of done for AI features and team learning."),
      soon("ai-for-team-ceremonies", "Using AI in team ceremonies", "Planning, refinement, stand-ups and retrospectives with AI helpers, safely."),
    ],
  },
  {
    id: "capstone",
    level: 4,
    title: "Capstone and career",
    summary: "Put it all together, build proof of your skills and plan your next role.",
    audience: "Everyone who completes their track.",
    lessons: [
      soon("capstone-projects", "Capstone projects by role", "A guided project for each role, with a checklist to show employers."),
      soon("ai-career-plan", "Your AI career plan", "Portfolio, CV, interviews and the next 90 days of learning."),
    ],
  },
];

/** Recommended route through the course for each role. */
export const ROLE_PATHS: Record<RoleKey, string[]> = {
  dev: ["foundations", "practitioner", "track-ai-engineer", "track-ai-architect", "capstone"],
  qa: ["foundations", "practitioner", "track-evaluation-engineer", "capstone"],
  ba: ["foundations", "practitioner", "track-ai-analyst", "capstone"],
  lead: ["foundations", "practitioner", "track-ai-architect", "track-ai-engineer", "capstone"],
  pm: ["foundations", "practitioner", "track-ai-delivery", "track-ai-analyst", "capstone"],
  sm: ["foundations", "practitioner", "track-agile", "track-ai-delivery", "capstone"],
};

export const allLessons = MODULES.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson })));
export const publishedLessons = allLessons.filter((item) => item.lesson.content);

export function findLesson(slug: string) {
  const index = publishedLessons.findIndex((item) => item.lesson.slug === slug);
  if (index < 0) return null;
  return {
    ...publishedLessons[index],
    lessonNumber: allLessons.findIndex((item) => item.lesson.slug === slug) + 1,
    previous: publishedLessons[index - 1]?.lesson,
    next: publishedLessons[index + 1]?.lesson ?? allLessons.find((item) => !item.lesson.content)?.lesson,
  };
}
