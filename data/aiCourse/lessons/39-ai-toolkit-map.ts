import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiToolkitMap: Lesson = {
  slug: "ai-toolkit-map",
  title: "The AI developer toolkit: a map",
  summary:
    "A beginner-friendly map of the tools used to build AI applications: models, model access, building blocks, agents, data, evaluation and operations. What each layer does, the popular tools in each, and how to decide whether you need a framework at all.",
  minutes: 16,
  objectives: [
    "Explain what an AI framework is and why teams use them",
    "Name the layers of an AI application and the popular tools in each",
    "Decide when to use a provider SDK directly and when a framework helps",
  ],
  blocks: [
    { type: "h2", id: "what-is-framework", text: "What is a framework?" },
    {
      type: "p",
      text: "A **framework** is a ready-made set of code that handles common jobs so you don't have to build them from scratch. In AI applications, frameworks help you call models, connect them to your documents, give them tools, run multi-step workflows and check the quality of their answers.",
    },
    {
      type: "callout",
      tone: "analogy",
      title: "Cooking from scratch versus kitchen appliances",
      text: "You can make bread entirely by hand, or use a mixer and a bread machine. The appliances save time on common steps, but you have to learn how they work and you have less control over each detail. Frameworks are the same: faster for common patterns, but an extra thing to learn and depend on.",
    },
    {
      type: "p",
      text: "You don't need to learn every tool in this module. The goal is to know **what exists, what each one is for, and how to choose**. The next lessons show each popular tool with a short, simple example.",
    },

    { type: "h2", id: "layers", text: "The layers of an AI application" },
    { type: "diagram", id: "ai-toolkit-layers", caption: "Most AI applications are built from the same layers. You choose one tool (or none) in each layer, depending on what you are building." },
    {
      type: "table",
      headers: ["Layer", "What it does", "Popular tools", "Covered in"],
      rows: [
        ["Models", "The AI itself: understands and generates text, images, audio or code", "GPT, Claude, Gemini, Llama, Mistral, Qwen, DeepSeek", "Lesson 44"],
        ["Model access", "How your code talks to a model", "Provider SDKs (OpenAI, Anthropic, Google), cloud platforms (Amazon Bedrock, Microsoft Foundry, Google Vertex AI), local runners (Ollama)", "Lessons 41, 43"],
        ["Classic machine learning", "Training your own models on your own data", "scikit-learn, PyTorch, TensorFlow/Keras, Hugging Face Transformers", "Lesson 40"],
        ["Application frameworks", "Prompts, chains, retrieval and integrations", "LangChain, LlamaIndex, Haystack, Semantic Kernel, DSPy, Vercel AI SDK", "Lesson 41"],
        ["Agents and tools", "Models that plan, use tools and work in steps", "LangGraph, CrewAI, Microsoft Agent Framework, OpenAI Agents SDK, Claude Agent SDK, Google ADK, MCP", "Lesson 42"],
        ["Data and retrieval", "Storing and searching your documents by meaning", "Chroma, pgvector, Pinecone, Qdrant, Weaviate, Elasticsearch", "Lesson 43"],
        ["Quality and operations", "Testing, monitoring and running AI in production", "promptfoo, Ragas, DeepEval, Langfuse, LangSmith, vLLM", "Lesson 43"],
      ],
    },

    { type: "h2", id: "do-you-need-one", text: "Do you need a framework at all?" },
    {
      type: "p",
      text: "Often, no. Every model provider offers a small official library, called an **SDK** (software development kit), that sends a prompt and returns an answer in a few lines of code. For many features, that plus your own code is all you need.",
    },
    {
      type: "table",
      headers: ["Start with the provider SDK when…", "Add a framework when…"],
      rows: [
        ["You make one or a few model calls per request", "You need retrieval over many documents (RAG) with loaders, chunking and indexes"],
        ["You want full control and few dependencies", "You want to swap between model providers easily"],
        ["Your team is learning the basics", "You build multi-step agents with tools, memory and human approval"],
        ["The feature is simple and stable", "You need ready-made integrations with many data sources and tools"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "A good default",
      text: "Start with the provider SDK and a clear prompt. Add a framework when you feel real pain that it solves, such as document retrieval or multi-step agents. You will understand the framework much better once you've done the basics by hand.",
    },

    { type: "h2", id: "choosing", text: "How to choose between tools" },
    {
      type: "list",
      items: [
        "**Language**: most tools are Python-first; for web apps in JavaScript or TypeScript, check for official JS support (for example the Vercel AI SDK or LangChain.js).",
        "**Fit**: pick the tool built for your main job, such as LlamaIndex for document Q&A or LangGraph for controlled agent workflows.",
        "**Maturity and community**: active maintenance, documentation and many users make problems easier to solve.",
        "**Lock-in**: prefer tools that work with several model providers.",
        "**Licence and cost**: open-source, free tiers, and what managed services charge at your volume.",
        "**Your team and platform**: a Microsoft .NET team may prefer Microsoft's tools; a team on Google Cloud may prefer Vertex AI and ADK.",
      ],
    },
    {
      type: "example",
      title: "A typical stack for a customer-support assistant",
      input:
        "Model:        a mid-tier model from Anthropic, OpenAI or Google (via its SDK)\nRetrieval:    LlamaIndex to load and index help articles, stored in pgvector (Postgres)\nWorkflow:     LangGraph: classify ticket → retrieve → draft reply → human approval\nTools:        an MCP server exposing order status from the company system\nEvaluation:   promptfoo test cases run in CI on every prompt change\nMonitoring:   Langfuse traces of every request, with cost and feedback",
      output: "Each layer has one clear job. You could replace any single tool later without rebuilding everything.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "These tools change fast",
      text: "AI frameworks release new versions often and sometimes merge or rename. The ideas in this module last much longer than any one tool's syntax. Always check the official documentation for current code, and use our live AI model releases page for the newest models.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Learn one provider SDK well first, then one framework in the layer your work needs most. Keep model calls behind your own small interface so tools can be swapped.",
        qa: "Ask which layers a feature uses: each layer has its own failure modes, such as retrieval misses, tool errors or prompt regressions, and needs its own tests.",
        ba: "Use the layer map in requirements discussions: does this feature need retrieval, tools or multi-step workflows? That shapes cost, risk and effort.",
        lead: "Standardise one tool per layer for the organisation, document why in an ADR, and review it each year as tools change.",
        pm: "Expect framework choices to affect delivery speed and running cost. Budget time for upgrades, since these tools change often.",
        sm: "When the team debates tools, steer it to a short time-boxed spike comparing two options on a real task, rather than long opinion debates.",
      },
    },
    {
      type: "try",
      title: "Try it: map an AI feature",
      steps: [
        "Pick an AI feature you use or want to build.",
        "For each layer in the table, write which tool it uses (or 'none needed').",
        "Circle the one layer where a framework would save the most effort, and read that lesson next.",
      ],
    },
  ],
  takeaways: [
    "Frameworks are ready-made code for common AI jobs: faster for common patterns, but another thing to learn and depend on.",
    "AI applications have layers: models, model access, application frameworks, agents and tools, data and retrieval, quality and operations.",
    "Start with the provider SDK; add a framework when it solves a real problem such as retrieval or multi-step agents.",
    "Choose by language, fit, maturity, lock-in, licence and your team's platform, and expect tools to change.",
  ],
  glossary: [
    { term: "Framework", definition: "Ready-made code that handles common jobs so you build applications faster." },
    { term: "SDK", definition: "Software development kit: a provider's official library for calling its service from code." },
    { term: "Stack", definition: "The set of tools and services an application is built from." },
    { term: "Open source", definition: "Software whose code is public and can be used and changed under its licence." },
  ],
  quiz: [
    q("aic-39-1", "You need one model call to summarise an email. What should you start with?", ["The provider's SDK and a clear prompt", "A multi-agent framework", "Training your own model", "A vector database"], "A", "Simple features rarely need a framework.", "frameworks", "easy"),
    q("aic-39-2", "Which layer handles searching your documents by meaning?", ["Data and retrieval (vector databases)", "Model access", "Classic machine learning", "Observability"], "A", "Vector databases store embeddings for semantic search.", "layers", "easy"),
    q("aic-39-3", "When does adding a framework usually make sense?", ["When you need retrieval over many documents or multi-step agents", "Always, from the first line of code", "Never", "Only for image generation"], "A", "Frameworks pay off when they solve a real, recurring problem.", "frameworks", "medium"),
    q("aic-39-4", "Why prefer tools that work with several model providers?", ["To reduce lock-in and make switching models easier", "Because they are always faster", "Because providers require it", "To avoid testing"], "A", "Portability keeps future model choices open.", "choosing", "easy"),
    q("aic-39-5", "What is the best source for current code examples of a framework?", ["Its official documentation", "A two-year-old blog post", "A random forum answer", "Guessing from memory"], "A", "AI tools change fast; official docs are kept current.", "choosing", "easy"),
  ],
  related: [
    { href: "/ai-models", label: "Latest AI model releases (updated daily)" },
    { href: "/ai-skills-course/first-llm-app", label: "Lesson 14: Building your first LLM app" },
  ],
};
