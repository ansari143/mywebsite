import type { Metadata } from "next";
import { AgentHero, JourneyStrip } from "@/components/agents/AgentLayout";
import ExamPlanner from "@/components/agents/ExamPlanner";
import { AGENTS_PATH, getAgent } from "@/data/agents";
import { practiceSets, type PracticeSet } from "@/data/practiceTests";
import type { PlannerExam, PlannerSection } from "@/lib/examPlanner";

const agent = getAgent("study-planner")!;

export const metadata: Metadata = {
  title: "Exam Countdown Planner: free week-by-week IELTS and TOEFL study plan",
  description:
    "Enter your exam date and weekly study time to get a free week-by-week study plan for IELTS, TOEFL, AI skills or aviation, linked to practice tests. Print it or add it to your calendar.",
  alternates: { canonical: `https://www.nishaglobaleducation.com${AGENTS_PATH}/${agent.slug}` },
};

const live = practiceSets.filter((set) => set.isLive !== false);
const toTest = (set: PracticeSet) => ({ title: set.title, href: `/practice-tests/${set.category}/${set.slug}/start`, minutes: set.estimatedMinutes });
const section = (key: string, label: string, match: (set: PracticeSet) => boolean): PlannerSection => ({ key, label, tests: live.filter(match).map(toTest) });

function plannerExams(): PlannerExam[] {
  const grammar = (s: PracticeSet) => s.category === "ielts" && !s.practiceGroup;
  return [
    {
      key: "ielts-academic",
      label: "IELTS Academic",
      coachGoal: "ielts",
      dailyHref: "/practice-tests/daily/ielts",
      sections: [
        section("listening", "Listening", (s) => s.practiceGroup === "ielts-listening"),
        section("reading", "Academic Reading", (s) => s.practiceGroup === "ielts-academic-reading"),
        section("writing", "Writing", (s) => s.practiceGroup === "ielts-writing" && s.slug.includes("academic")),
        section("speaking", "Speaking", (s) => s.practiceGroup === "ielts-speaking"),
        section("grammar", "Grammar and vocabulary", grammar),
      ],
    },
    {
      key: "ielts-general",
      label: "IELTS General Training",
      coachGoal: "ielts",
      dailyHref: "/practice-tests/daily/ielts",
      sections: [
        section("listening", "Listening", (s) => s.practiceGroup === "ielts-listening"),
        section("reading", "General Training Reading", (s) => s.practiceGroup === "ielts-general-reading"),
        section("writing", "Writing", (s) => s.practiceGroup === "ielts-writing" && s.slug.includes("general")),
        section("speaking", "Speaking", (s) => s.practiceGroup === "ielts-speaking"),
        section("grammar", "Grammar and vocabulary", grammar),
      ],
    },
    {
      key: "toefl",
      label: "TOEFL iBT",
      coachGoal: "toefl",
      dailyHref: "/practice-tests/daily/toefl",
      sections: ["reading", "listening", "writing", "speaking"].map((name) =>
        section(name, name[0].toUpperCase() + name.slice(1), (s) => s.practiceGroup === `toefl-${name}`),
      ),
    },
    {
      key: "ai-skills",
      label: "AI skills / interview",
      coachGoal: "ai-skills",
      dailyHref: "/practice-tests/daily/ai-skills",
      sections: live.filter((s) => s.category === "ai-skills").map((s) => ({ key: s.slug, label: s.sectionLabel ?? s.title, tests: [toTest(s)] })),
    },
    {
      key: "aviation",
      label: "Aviation careers",
      coachGoal: "aviation",
      dailyHref: "/practice-tests/daily/aviation",
      sections: [
        section("cabin-crew", "Cabin crew", (s) => s.slug.startsWith("aviation-cabin-crew")),
        section("ground-staff", "Ground staff", (s) => s.slug.startsWith("aviation-ground-staff")),
        section("support-staff", "Support staff", (s) => s.slug.startsWith("aviation-support-staff")),
        section("english", "Aviation English", (s) => s.slug.startsWith("aviation-english")),
        section("knowledge", "Aviation knowledge", (s) => s.slug.startsWith("aviation-knowledge")),
      ],
    },
  ];
}

export default function StudyPlannerPage() {
  return (
    <div className="site-page">
      <AgentHero agent={agent} />
      <ExamPlanner exams={plannerExams()} />
      <JourneyStrip current="Get a plan" />
      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How the plan is built</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>
            <strong>Diagnose (week 1):</strong> one test in every section to find your starting point.
          </li>
          <li>
            <strong>Build:</strong> your hardest sections come up twice as often, with daily questions and mistake practice every week.
          </li>
          <li>
            <strong>Mock exams:</strong> full timed tests in the weeks before your exam (one week for shorter plans, two for longer ones).
          </li>
          <li>
            <strong>Final week:</strong> review mistakes, keep skills warm, and rest the day before.
          </li>
        </ol>
      </section>
    </div>
  );
}
