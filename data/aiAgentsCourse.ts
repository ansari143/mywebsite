// AI Agents video course. Add a lesson by appending to a chapter's `videos`
// with the video's id (the part after youtu.be/ in the share link).

export type CourseVideo = {
  slug: string;
  title: string;
  videoId: string;
  durationSeconds: number;
  uploadDate: string; // ISO 8601, required for video search results
  summary: string;
  learn: string[];
};

export type CourseChapter = {
  number: number;
  title: string;
  summary: string;
  plannedVideos: number;
  plannedLength: string;
  topics: string[];
  videos: CourseVideo[];
};

export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@NishaglobalEducation";
export const youtubeSubscribeUrl = `${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`;
export const youtubeWatchUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

export const COURSE = {
  slug: "ai-agents",
  title: "AI Agents Course: Beginner to AI Agent Architect",
  shortTitle: "AI Agents Course",
  description:
    "A free, chapter-wise video course on AI agents and agentic AI. Start with no coding or AI background and progress to production-ready multi-agent systems.",
};

export const courseChapters: CourseChapter[] = [
  {
    number: 1,
    title: "AI Foundations",
    summary: "The core ideas behind modern AI, explained from zero, before you build anything.",
    plannedVideos: 4,
    plannedLength: "45–60 minutes",
    topics: ["AI, machine learning and deep learning", "Generative AI and LLMs", "Tokens, prompts and context windows", "Transformers and how ChatGPT works"],
    videos: [
      {
        slug: "what-is-an-ai-agent",
        title: "What Is an AI Agent? AI Agents Explained for Beginners",
        videoId: "YmlLg-gWwwg",
        durationSeconds: 1127,
        uploadDate: "2026-10-19T07:30:23-07:00",
        summary:
          "Learn what an AI agent is, how AI agents work, and how agentic AI is changing artificial intelligence, automation and software development. A beginner-friendly start, from zero.",
        learn: [
          "What artificial intelligence, machine learning and deep learning are",
          "What generative AI and large language models (LLMs) are",
          "How LLMs understand and generate text",
          "What an AI agent is, and how it differs from a chatbot",
          "How AI agents think, plan, use tools and take actions",
          "Reasoning, planning, memory and tools in AI agents",
          "Real-world examples: travel, business automation, customer support and research",
          "How agents interact with APIs, databases and other applications",
          "Agent safety, human oversight and limitations",
        ],
      },
      {
        slug: "how-ai-agents-work",
        title: "How AI Agents Work: LLMs, Tools, Memory and RAG Explained",
        videoId: "FCVHBk8RCGY",
        durationSeconds: 813,
        uploadDate: "2026-10-22T18:30:23-07:00",
        summary:
          "Learn how AI agents work step by step: understanding the user's goal, planning, calling tools, observing results, using memory and RAG, and completing real tasks safely with human approval and guardrails.",
        learn: [
          "How AI agents understand a user's goal from natural language",
          "How a large language model acts as the agent's reasoning engine",
          "How agents plan and break complex tasks into steps",
          "How tool calling and API integration work",
          "How agents observe results and adjust, in the agent execution loop",
          "Short-term memory, long-term memory and context management",
          "Retrieval-augmented generation (RAG) explained",
          "Human-in-the-loop approval, error handling and retries",
          "Agent security, prompt injection defence and guardrails",
          "A complete real-world agent workflow and architecture",
        ],
      },
      {
        slug: "llm-vs-ai-agent-vs-ai-workflow",
        title: "LLM vs AI Agent vs AI Workflow Explained",
        videoId: "tiwex9WmAaE",
        durationSeconds: 1025,
        uploadDate: "2026-11-03T06:30:15-08:00",
        summary:
          "Learn the difference between large language models, chatbots, AI workflows and autonomous AI agents, with real examples, and how to choose the right architecture: not every AI application needs an agent.",
        learn: [
          "What a large language model (LLM) is, and how it generates responses using tokens",
          "What an AI chatbot is, and how it differs from an LLM",
          "What an AI workflow is: fixed steps versus dynamic AI decisions",
          "What makes an AI agent different: autonomy, planning, tools and memory",
          "LLM vs workflow vs AI agent, side by side",
          "Real-world examples: business trip planning and email automation",
          "When not to use AI agents",
          "How to choose the right AI architecture, including single-agent vs multi-agent systems",
        ],
      },
    ],
  },
  {
    number: 2,
    title: "AI Agents Fundamentals",
    summary: "What makes an agent an agent, and how it runs.",
    plannedVideos: 5,
    plannedLength: "60–75 minutes",
    topics: ["Agents vs chatbots", "Autonomy and goals", "Reasoning and planning", "Actions, tools and observations", "Agent execution loops"],
    videos: [],
  },
  {
    number: 3,
    title: "Core Components of AI Agents",
    summary: "The building blocks every agent is made of.",
    plannedVideos: 6,
    plannedLength: "75–90 minutes",
    topics: ["The LLM brain and instructions", "Short-term and long-term memory", "Tool calling and structured outputs", "State and context engineering", "RAG and vector databases"],
    videos: [],
  },
  {
    number: 4,
    title: "Agent Architectures and Patterns",
    summary: "Proven designs for single agents and teams of agents.",
    plannedVideos: 6,
    plannedLength: "75–90 minutes",
    topics: ["ReAct and reflection", "Plan-and-execute and routing", "Parallel agents", "Supervisor-worker and hierarchical agents", "Multi-agent collaboration", "Human-in-the-loop"],
    videos: [],
  },
  {
    number: 5,
    title: "Python for AI Agents",
    summary: "Just enough Python to build your first agent.",
    plannedVideos: 6,
    plannedLength: "75–100 minutes",
    topics: ["Python basics, functions, dictionaries and classes", "JSON, APIs and HTTP", "Async programming", "Environment variables", "Building your first agent"],
    videos: [],
  },
  {
    number: 6,
    title: "Agent Frameworks and Protocols",
    summary: "The main frameworks and protocols, and when to use each.",
    plannedVideos: 7,
    plannedLength: "90–110 minutes",
    topics: ["LangChain and LangGraph", "OpenAI Agents SDK, CrewAI and AutoGen", "MCP and A2A", "Tools, state graphs and checkpointing", "Framework comparisons"],
    videos: [],
  },
  {
    number: 7,
    title: "Production AI Agent Engineering",
    summary: "Making agents reliable, safe and affordable in production.",
    plannedVideos: 7,
    plannedLength: "90–110 minutes",
    topics: ["Testing and evaluations", "Guardrails, prompt injection and security", "Permissions", "Observability and tracing", "Latency, cost, retries and deployment"],
    videos: [],
  },
  {
    number: 8,
    title: "Real Projects and AI Architect Masterclass",
    summary: "End-to-end projects and the architect's view.",
    plannedVideos: 8,
    plannedLength: "100–140 minutes",
    topics: ["Research, document Q&A and customer-support agents", "SQL and coding agents", "A multi-agent project", "Enterprise architecture", "Architect interview preparation"],
    videos: [],
  },
];

export function getCourseVideo(slug: string) {
  for (const chapter of courseChapters) {
    const index = chapter.videos.findIndex((video) => video.slug === slug);
    if (index >= 0) return { chapter, video: chapter.videos[index], index };
  }
  return undefined;
}

export function allCourseVideos() {
  return courseChapters.flatMap((chapter) => chapter.videos.map((video, index) => ({ chapter, video, index })));
}

export function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ISO 8601 duration for structured data, e.g. PT18M47S.
export function isoDuration(seconds: number) {
  return `PT${Math.floor(seconds / 60)}M${seconds % 60}S`;
}
