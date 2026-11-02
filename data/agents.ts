// "Live Useful Agents": small tools that act on the visitor's own progress to guide what to do next.
// They run in the visitor's browser and use the site's own tests, courses and guides.

export const AGENTS_PATH = "/agents";

export type AgentCategoryKey = "learn" | "career" | "study-abroad" | "everyday";

export const AGENT_CATEGORIES: { key: AgentCategoryKey; title: string; icon: string; summary: string }[] = [
  { key: "learn", title: "Learn", icon: "📚", summary: "Study smarter with a daily plan and practice that targets your weak spots." },
  { key: "career", title: "Career", icon: "💼", summary: "Prepare for interviews and the next step in your career." },
  { key: "study-abroad", title: "Study Abroad", icon: "🌍", summary: "Plan where and how to study, with dated, checked facts." },
  { key: "everyday", title: "Everyday Tools", icon: "🧰", summary: "Small helpers for everyday study and work tasks." },
];

export type Agent = {
  slug: string;
  name: string;
  icon: string;
  category: AgentCategoryKey;
  tagline: string;
  description: string;
  /** What the agent does, step by step. */
  does: string[];
  live: boolean;
};

export const AGENTS: Agent[] = [
  {
    slug: "daily-coach",
    name: "Daily Learning Coach",
    icon: "🧭",
    category: "learn",
    tagline: "Tells you exactly what to study today.",
    description:
      "Pick your goal and how much time you have. The coach reads your saved tests, lessons and mistakes and builds today's plan: fix mistakes, practise, finish what you started and retest weak areas. It tracks your streak and the days left until your exam.",
    does: ["Reads your progress on this device", "Builds a plan that fits 10, 20 or 40 minutes", "Tracks your daily streak and exam countdown"],
    live: true,
  },
  {
    slug: "mistake-to-mastery",
    name: "Mistake-to-Mastery",
    icon: "🎯",
    category: "learn",
    tagline: "Turns every wrong answer into a skill.",
    description:
      "Every question you get wrong in a practice test or daily set is saved on your device. This agent shows your weakest topics, re-asks the questions you missed with explanations, and marks them mastered once you get them right twice in a row.",
    does: ["Collects mistakes from all your tests", "Ranks your weakest topics", "Re-tests you until each mistake is mastered"],
    live: true,
  },
  {
    slug: "ai-architect-interview-coach",
    name: "AI Architect Interview Coach",
    icon: "🏗️",
    category: "career",
    tagline: "Mock interviews for AI engineer and architect roles.",
    description:
      "Practise real AI interview questions, from system design and RAG to evaluation and agents. Answer out loud or in writing, compare with a model answer, check the key points you covered, and get the questions you missed again until you are confident.",
    does: ["Asks timed interview questions by topic", "Shows model answers with key-point checklists", "Brings back the questions you found hard"],
    live: true,
  },
  {
    slug: "country-matcher",
    name: "Study Country Matcher",
    icon: "🗺️",
    category: "study-abroad",
    tagline: "Find the study destination that fits your budget and goals.",
    description:
      "Answer 6 quick questions about your budget, degree, subject and priorities. The matcher ranks the USA, Canada, the UK, Australia and Europe for you, explains why each fits, and warns about costs and recent rule changes, using our dated, fact-checked study abroad data.",
    does: ["Ranks 5 study destinations for you", "Flags countries likely over your budget", "Explains reasons and recent rule changes"],
    live: true,
  },
  {
    slug: "study-planner",
    name: "Exam Countdown Planner",
    icon: "🗓️",
    category: "everyday",
    tagline: "Turn your exam date into a week-by-week plan.",
    description:
      "Enter your exam date and weekly study time. The planner builds a week-by-week plan, from a diagnostic week to mock exams and a calm final week, linked to our practice tests. Print it, add it to your calendar or send it to your Daily Learning Coach.",
    does: ["Builds a week-by-week plan to your exam", "Puts your hardest sections first", "Prints or adds to your calendar"],
    live: true,
  },
];

export const liveAgents = AGENTS.filter((agent) => agent.live);

export function getAgent(slug: string) {
  return AGENTS.find((agent) => agent.slug === slug && agent.live);
}

/** The learning journey the agents work through together. */
export const JOURNEY = [
  { step: "Take a test", href: "/practice-tests", icon: "📝" },
  { step: "Find weak spots", href: `${AGENTS_PATH}/mistake-to-mastery`, icon: "🔍" },
  { step: "Get a plan", href: `${AGENTS_PATH}/daily-coach`, icon: "🧭" },
  { step: "Practise", href: `${AGENTS_PATH}/mistake-to-mastery`, icon: "💪" },
  { step: "Retest", href: "/practice-tests", icon: "🔁" },
];
