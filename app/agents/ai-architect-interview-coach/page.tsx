import type { Metadata } from "next";
import { AgentHero, JourneyStrip } from "@/components/agents/AgentLayout";
import InterviewCoach, { type CoachQuestion, type CoachTopic } from "@/components/agents/InterviewCoach";
import { AGENTS_PATH, getAgent } from "@/data/agents";
import { COURSE_PATH, findLesson } from "@/data/aiCourse/curriculum";
import { aiInterviewTopics } from "@/data/aiInterviewQuestions";

const agent = getAgent("ai-architect-interview-coach")!;

export const metadata: Metadata = {
  title: "AI Architect Interview Coach: free mock interviews for AI engineer roles",
  description:
    "Practise AI engineer and AI architect interview questions on system design, RAG, agents, LLMs and evaluation. Timed answers, model answers, key-point checklists and repeat practice for hard questions. Free, no sign-up.",
  alternates: { canonical: `https://www.nishaglobaleducation.com${AGENTS_PATH}/${agent.slug}` },
};

// AI Skills course lessons that strengthen each interview topic.
const TOPIC_LESSONS: Record<string, string[]> = {
  "ai-ml-fundamentals": ["what-is-ai", "how-machines-learn"],
  "llms-and-prompting": ["how-llms-work", "advanced-prompting"],
  rag: ["rag-explained", "rag-in-practice"],
  "ai-agents": ["tools-and-agents", "agents-in-practice"],
  "production-and-evaluation": ["evaluating-ai-quality", "shipping-and-monitoring", "evals-in-ci"],
  "deep-learning": ["how-machines-learn"],
  "python-and-coding": ["first-llm-app"],
  "data-and-statistics": ["building-eval-datasets", "metrics-and-llm-judges"],
  "ml-system-design": ["reference-architectures", "model-selection", "scaling-and-llmops"],
  "generative-ai-deep-dive": ["how-llms-work", "embeddings-and-semantic-search"],
  "behavioural-and-projects": ["capstone-projects", "ai-career-plan"],
};

export default function InterviewCoachPage() {
  const questions: CoachQuestion[] = aiInterviewTopics.flatMap((topic) =>
    topic.questions.map((q, index) => ({ id: `${topic.slug}#${index}`, topic: topic.slug, topicTitle: topic.title, question: q.question, answer: q.answer, tip: q.tip })),
  );
  const topics: CoachTopic[] = aiInterviewTopics.map((topic) => ({
    slug: topic.slug,
    title: topic.title,
    count: topic.questions.length,
    lessons: (TOPIC_LESSONS[topic.slug] ?? []).flatMap((slug) => {
      const found = findLesson(slug);
      return found ? [{ href: `${COURSE_PATH}/${slug}`, title: `Lesson ${found.lessonNumber}: ${found.lesson.title}` }] : [];
    }),
  }));

  return (
    <div className="site-page">
      <AgentHero agent={agent} />
      <InterviewCoach questions={questions} topics={topics} />
      <JourneyStrip current="Practise" />
      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How to get the most from it</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>Answer out loud with the 2-minute timer. Speaking your answer is the closest thing to a real interview.</li>
          <li>Be honest with the checklist. Questions you rate &quot;Missed it&quot; or &quot;Partly&quot; come back until you nail them.</li>
          <li>For system design questions, structure your answer: requirements, architecture, data, evaluation, risks and cost.</li>
          <li>Go deeper with the linked AI Skills course lessons, especially the AI Technical Architect track.</li>
        </ul>
      </section>
    </div>
  );
}
