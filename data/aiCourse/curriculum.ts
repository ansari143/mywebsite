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
import { advancedPrompting } from "@/data/aiCourse/lessons/07-advanced-prompting";
import { embeddingsAndSemanticSearch } from "@/data/aiCourse/lessons/08-embeddings-and-semantic-search";
import { ragExplained } from "@/data/aiCourse/lessons/09-rag-explained";
import { toolsAndAgents } from "@/data/aiCourse/lessons/10-tools-and-agents";
import { evaluatingAiQuality } from "@/data/aiCourse/lessons/11-evaluating-ai-quality";
import { costSpeedAndScale } from "@/data/aiCourse/lessons/12-cost-speed-and-scale";
import { aiAcrossTheSdlc } from "@/data/aiCourse/lessons/13-ai-across-the-sdlc";
import { firstLlmApp } from "@/data/aiCourse/lessons/14-first-llm-app";
import { ragInPractice } from "@/data/aiCourse/lessons/15-rag-in-practice";
import { agentsInPractice } from "@/data/aiCourse/lessons/16-agents-in-practice";
import { guardrailsAndSecurity } from "@/data/aiCourse/lessons/17-guardrails-and-security";
import { shippingAndMonitoring } from "@/data/aiCourse/lessons/18-shipping-and-monitoring";
import { evaluationStrategy } from "@/data/aiCourse/lessons/19-evaluation-strategy";
import { buildingEvalDatasets } from "@/data/aiCourse/lessons/20-building-eval-datasets";
import { metricsAndLlmJudges } from "@/data/aiCourse/lessons/21-metrics-and-llm-judges";
import { redTeaming } from "@/data/aiCourse/lessons/22-red-teaming";
import { evalsInCi } from "@/data/aiCourse/lessons/23-evals-in-ci";
import { referenceArchitectures } from "@/data/aiCourse/lessons/24-reference-architectures";
import { modelSelection } from "@/data/aiCourse/lessons/25-model-selection";
import { securityPrivacyGovernance } from "@/data/aiCourse/lessons/26-security-privacy-governance";
import { scalingAndLlmops } from "@/data/aiCourse/lessons/27-scaling-and-llmops";
import { aiProjectLifecycle } from "@/data/aiCourse/lessons/28-ai-project-lifecycle";
import { planningAiWork } from "@/data/aiCourse/lessons/29-planning-ai-work";
import { aiRiskManagement } from "@/data/aiCourse/lessons/30-ai-risk-management";
import { measuringAiValue } from "@/data/aiCourse/lessons/31-measuring-ai-value";
import { findingAiUseCases } from "@/data/aiCourse/lessons/32-finding-ai-use-cases";
import { requirementsForAi } from "@/data/aiCourse/lessons/33-requirements-for-ai";
import { dataRequirements } from "@/data/aiCourse/lessons/34-data-requirements";
import { agileForAi } from "@/data/aiCourse/lessons/35-agile-for-ai";
import { aiForTeamCeremonies } from "@/data/aiCourse/lessons/36-ai-for-team-ceremonies";
import { capstoneProjects } from "@/data/aiCourse/lessons/37-capstone-projects";
import { aiCareerPlan } from "@/data/aiCourse/lessons/38-ai-career-plan";
import { aiToolkitMap } from "@/data/aiCourse/lessons/39-ai-toolkit-map";
import { mlFrameworks } from "@/data/aiCourse/lessons/40-ml-frameworks";
import { llmAppFrameworks } from "@/data/aiCourse/lessons/41-llm-app-frameworks";
import { agentFrameworks } from "@/data/aiCourse/lessons/42-agent-frameworks";
import { aiInfrastructureTools } from "@/data/aiCourse/lessons/43-ai-infrastructure-tools";
import { choosingAiModels } from "@/data/aiCourse/lessons/44-choosing-ai-models";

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
      published(advancedPrompting),
      published(embeddingsAndSemanticSearch),
      published(ragExplained),
      published(toolsAndAgents),
      published(evaluatingAiQuality),
      published(costSpeedAndScale),
      published(aiAcrossTheSdlc),
    ],
  },
  {
    id: "track-ai-engineer",
    level: 3,
    title: "Track: AI Engineer",
    summary: "Build reliable AI features and agents. For developers moving into AI engineering.",
    audience: "Developers, tech leads.",
    lessons: [
      published(firstLlmApp),
      published(ragInPractice),
      published(agentsInPractice),
      published(guardrailsAndSecurity),
      published(shippingAndMonitoring),
    ],
  },
  {
    id: "track-evaluation-engineer",
    level: 3,
    title: "Track: AI Evaluation Engineer",
    summary: "Measure and improve AI quality. For testers and QA moving into AI evaluation.",
    audience: "Testers, QA, automation engineers.",
    lessons: [
      published(evaluationStrategy),
      published(buildingEvalDatasets),
      published(metricsAndLlmJudges),
      published(redTeaming),
      published(evalsInCi),
    ],
  },
  {
    id: "track-ai-architect",
    level: 3,
    title: "Track: AI Technical Architect",
    summary: "Design AI systems that are secure, scalable and affordable.",
    audience: "Tech leads, architects, senior developers.",
    lessons: [
      published(referenceArchitectures),
      published(modelSelection),
      published(securityPrivacyGovernance),
      published(scalingAndLlmops),
    ],
  },
  {
    id: "track-ai-delivery",
    level: 3,
    title: "Track: AI Technical Project & Delivery Manager",
    summary: "Plan, run and deliver AI projects that actually reach production.",
    audience: "Project, program, technical project and delivery managers.",
    lessons: [
      published(aiProjectLifecycle),
      published(planningAiWork),
      published(aiRiskManagement),
      published(measuringAiValue),
    ],
  },
  {
    id: "track-ai-analyst",
    level: 3,
    title: "Track: AI Business Analyst & Product Owner",
    summary: "Find the right AI opportunities and specify them clearly.",
    audience: "Business analysts, product owners, product managers.",
    lessons: [
      published(findingAiUseCases),
      published(requirementsForAi),
      published(dataRequirements),
    ],
  },
  {
    id: "track-agile",
    level: 3,
    title: "Track: Agile Teams and Scrum Masters",
    summary: "Help teams adopt AI well, with experiments and good working agreements.",
    audience: "Scrum Masters, agile coaches, team leads.",
    lessons: [
      published(agileForAi),
      published(aiForTeamCeremonies),
    ],
  },
  {
    id: "capstone",
    level: 4,
    title: "Capstone and career",
    summary: "Put it all together, build proof of your skills and plan your next role.",
    audience: "Everyone who completes their track.",
    lessons: [
      published(capstoneProjects),
      published(aiCareerPlan),
    ],
  },
  {
    id: "toolkit",
    level: 5,
    title: "Toolkit: AI frameworks and models",
    summary: "Every popular framework for building AI applications, how to use it, and which model to use for which job.",
    audience: "Anyone building or planning AI applications. Use any time, alongside any track.",
    lessons: [
      published(aiToolkitMap),
      published(mlFrameworks),
      published(llmAppFrameworks),
      published(agentFrameworks),
      published(aiInfrastructureTools),
      published(choosingAiModels),
    ],
  },
];

/** Recommended route through the course for each role. */
export const ROLE_PATHS: Record<RoleKey, string[]> = {
  dev: ["foundations", "practitioner", "track-ai-engineer", "track-ai-architect", "capstone", "toolkit"],
  qa: ["foundations", "practitioner", "track-evaluation-engineer", "capstone", "toolkit"],
  ba: ["foundations", "practitioner", "track-ai-analyst", "capstone"],
  lead: ["foundations", "practitioner", "track-ai-architect", "track-ai-engineer", "capstone", "toolkit"],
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
