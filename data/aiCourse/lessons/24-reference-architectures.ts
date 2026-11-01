import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const referenceArchitectures: Lesson = {
  slug: "reference-architectures",
  title: "Reference architectures for AI systems",
  summary:
    "The common patterns for AI systems (assistants, RAG, workflows, agents, batch enrichment and embedded copilots), the shared building blocks of an AI platform, the trade-offs between them, and how to document AI architecture decisions.",
  minutes: 18,
  objectives: [
    "Recognise the main AI system patterns and when each fits",
    "Describe the shared building blocks of an AI platform",
    "Weigh trade-offs and record AI architecture decisions clearly",
  ],
  blocks: [
    { type: "h2", id: "architect-role", text: "What an AI architect decides" },
    {
      type: "p",
      text: "An AI technical architect turns business ideas into systems that are reliable, secure, affordable and possible to evolve. Most of the job isn't choosing a clever model. It is choosing the right **pattern**, designing the **shared building blocks** many features reuse, and making the trade-offs explicit, so the organisation doesn't end up with twenty AI features each built differently, with twenty sets of keys, logs and risks.",
    },

    { type: "h2", id: "patterns", text: "Six common patterns" },
    {
      type: "table",
      headers: ["Pattern", "Shape", "Fits when", "Watch out for"],
      rows: [
        ["Assistant", "Chat UI → model, with instructions", "Open-ended help, drafting, Q&A on general knowledge", "Hallucination, scope creep"],
        ["RAG", "Question → retrieve → model answers with sources", "Answers must come from your documents", "Retrieval quality, permissions, freshness"],
        ["Workflow (pipeline)", "Fixed steps, model used for some steps", "Known process: classify, extract, summarise", "Brittle steps if inputs vary a lot"],
        ["Agent", "Model chooses tools in a loop", "Steps depend on what's found; flexible tasks", "Cost, unpredictability, security"],
        ["Batch enrichment", "Offline jobs over many records", "Tag, translate or summarise large volumes", "Throughput, cost, quality sampling"],
        ["Embedded copilot", "AI inside an existing product screen", "Help users in context, such as drafting in a form", "UX, latency, clear human control"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Patterns combine",
      text: "Real systems mix patterns: a support copilot might use a workflow to classify a ticket, RAG to find policy, and a narrowly scoped agent to look up the order, all inside an embedded UI.",
    },

    { type: "h2", id: "building-blocks", text: "The shared building blocks" },
    { type: "diagram", id: "ai-platform", caption: "Features sit on shared platform services: a gateway to models, prompt and configuration management, retrieval, tools, guardrails and observability with evaluation." },
    {
      type: "list",
      items: [
        "**AI gateway**: a single path to all model providers, handling keys, routing, rate limits, caching, fallbacks and logging (Lesson 27).",
        "**Prompt and configuration registry**: versioned prompts, model choices and settings, changeable without redeploying.",
        "**Retrieval layer**: ingestion, chunking, embeddings, vector and keyword search, with permission filtering.",
        "**Tool layer**: approved tools and MCP servers with scoped credentials and approval rules.",
        "**Guardrails**: input and output checks, policy enforcement and data protection.",
        "**Observability and evaluation**: traces, metrics, cost tracking, evaluation runs and dashboards.",
        "**Data stores**: conversation history, memory and feedback, with retention rules.",
      ],
    },

    { type: "h2", id: "tradeoffs", text: "Key trade-offs" },
    {
      type: "table",
      headers: ["Trade-off", "One side", "Other side"],
      rows: [
        ["Flexibility vs predictability", "Agents adapt to new situations", "Workflows are cheaper, faster and easier to test"],
        ["Quality vs cost and speed", "Larger models, more context, more steps", "Smaller models, focused context, caching"],
        ["Build vs buy", "Custom features tuned to your process", "Vendor products: faster to adopt, less control"],
        ["Central platform vs team autonomy", "Consistency, security, shared cost", "Speed for individual teams"],
        ["Real-time vs batch", "Immediate answers for users", "Lower cost and higher throughput offline"],
      ],
    },

    { type: "h2", id: "nfrs", text: "Non-functional requirements for AI" },
    {
      type: "list",
      items: [
        "**Quality targets** defined by evaluation thresholds (Lesson 19), not just uptime.",
        "**Latency**: time to first token and total time, per use case.",
        "**Cost**: per request, per user and per month, with budgets.",
        "**Security and privacy**: data classification, residency, retention and access control (Lesson 26).",
        "**Resilience**: behaviour during provider outages, rate limits and model deprecations.",
        "**Auditability**: which model, prompt and data produced each output.",
      ],
    },

    { type: "h2", id: "adrs", text: "Recording decisions" },
    {
      type: "example",
      title: "An AI architecture decision record (ADR)",
      input: "Title: Use RAG with hybrid search for the HR policy assistant\nContext: 400 policy documents updated monthly; answers must cite sources; employees see only their country's policies\nDecision: RAG over the policy repository, hybrid search with reranking, permission filter by country, answers must cite sources, refuse when nothing relevant is retrieved\nAlternatives: fine-tuning (rejected: knowledge changes monthly, no citations); agent (rejected: no actions needed)\nConsequences: content owners must keep documents current; nightly re-index; retrieval evaluation added to CI",
      output: "Short, explicit and reviewable. When someone asks \"why not fine-tune?\" in a year, the answer is written down.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build features on the shared platform blocks instead of calling providers directly, and raise gaps in the platform rather than working around them.",
        qa: "Ask for the pattern and non-functional requirements of each AI feature; they tell you what to evaluate, from retrieval quality to agent trajectories.",
        ba: "Match business needs to patterns early: does the user need answers from documents (RAG), a fixed process (workflow) or flexible action (agent)?",
        lead: "Own the reference architecture, the shared building blocks and the ADRs. Review new AI features against them before they are built.",
        pm: "Expect platform work, such as a gateway and observability, to be planned and funded once, then reused by many features.",
        sm: "Help platform and feature teams coordinate: shared components need clear ownership, roadmaps and support channels.",
      },
    },
    {
      type: "try",
      title: "Try it: architect one AI feature",
      steps: [
        "Pick an AI idea from your organisation and choose its pattern or combination of patterns.",
        "Sketch which shared building blocks it uses, and list its non-functional requirements with numbers.",
        "Write a five-line ADR: context, decision, two alternatives rejected and the consequences.",
      ],
    },
  ],
  takeaways: [
    "Most AI systems use six patterns: assistant, RAG, workflow, agent, batch enrichment and embedded copilot, often combined.",
    "Shared building blocks (gateway, prompt registry, retrieval, tools, guardrails, observability) prevent every team reinventing them.",
    "Make trade-offs explicit: flexibility vs predictability, quality vs cost, build vs buy, central vs autonomous.",
    "Define AI non-functional requirements and record decisions in ADRs.",
  ],
  glossary: [
    { term: "Reference architecture", definition: "A reusable template of components and patterns for building similar systems." },
    { term: "AI gateway", definition: "A shared service that all AI traffic passes through for keys, routing, limits, caching and logging." },
    { term: "ADR", definition: "Architecture decision record: a short document capturing a decision, its context, alternatives and consequences." },
    { term: "Non-functional requirement", definition: "A requirement about how a system performs, such as speed, cost, security or reliability." },
  ],
  quiz: [
    q("aic-24-1", "Answers must come from frequently changing internal documents, with citations. Which pattern fits best?", ["RAG", "Fine-tuned assistant without retrieval", "Batch enrichment", "Fully autonomous agent"], "A", "RAG grounds answers in current documents with sources.", "patterns", "easy"),
    q("aic-24-2", "Why build a shared AI gateway?", ["One controlled path for keys, routing, limits, caching and logging across features", "To make every feature slower", "Because models require it", "To avoid evaluation"], "A", "Centralising access gives consistency, security and cost control.", "building blocks", "medium"),
    q("aic-24-3", "A known three-step process runs at high volume. Which pattern is usually best?", ["A workflow with fixed steps", "An agent that chooses its own steps", "A general chat assistant", "Training a new model"], "A", "Workflows are cheaper, faster and more predictable for known steps.", "tradeoffs", "easy"),
    q("aic-24-4", "Which is a non-functional requirement for an AI feature?", ["95% of answers start within 2 seconds", "Users can ask about leave policy", "The button is blue", "Answers are written in English"], "A", "Latency targets are non-functional; the others are functional or design details.", "nfrs", "medium"),
    q("aic-24-5", "What belongs in an ADR?", ["Context, decision, alternatives considered and consequences", "Only the final decision", "The full source code", "Meeting attendance"], "A", "ADRs capture why a decision was made, including rejected options.", "adrs", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/path/tech-lead", label: "Tech Lead path to AI Technical Architect" },
    { href: "/skills", label: "AI skills roadmaps: AI Architect" },
  ],
};
