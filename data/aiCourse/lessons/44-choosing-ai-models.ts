import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const choosingAiModels: Lesson = {
  slug: "choosing-ai-models",
  title: "Which model for which job?",
  summary:
    "A plain-English guide to AI model types and families: large and small language models, reasoning models, open-weight models, embedding, image, speech and code models, and the main families from OpenAI, Anthropic, Google, Meta, Mistral, Alibaba (Qwen) and DeepSeek. With a job-by-job table of which kind of model to use, and a live list of the latest releases.",
  minutes: 18,
  objectives: [
    "Recognise the main types of AI model and what each is for",
    "Know the major model families and their size tiers",
    "Match common jobs to the right kind of model, and test the choice",
  ],
  blocks: [
    { type: "h2", id: "types", text: "Types of AI model" },
    {
      type: "table",
      headers: ["Type", "What it does", "Example jobs"],
      rows: [
        ["Large language model (LLM)", "Understands and writes text, often also images and audio", "Chat assistants, drafting, summarising, analysis"],
        ["Reasoning model / mode", "Thinks step by step before answering, slower but stronger on hard problems", "Complex coding, maths, planning, difficult analysis"],
        ["Small / fast model", "A cheaper, quicker LLM for simpler tasks", "Classification, extraction, routing, high-volume work"],
        ["Open-weight model", "A model you can download and run yourself, under its licence", "Private or offline use, custom fine-tuning, cost control at scale"],
        ["Embedding model", "Turns text into vectors for search by meaning (Lesson 8)", "RAG, semantic search, recommendations, clustering"],
        ["Reranker", "Re-orders search results by relevance", "Improving RAG retrieval quality"],
        ["Image models", "Generate or edit images from text", "Marketing images, mock-ups, illustrations"],
        ["Speech models", "Speech to text and text to speech", "Transcription, voice assistants, accessibility"],
        ["Code models", "LLMs tuned for programming", "Coding assistants, code review, test generation"],
      ],
    },

    { type: "h2", id: "families", text: "The main model families" },
    {
      type: "p",
      text: "New versions arrive every few months, so it is more useful to know the **families** and their **tiers** than any single version. Most providers offer a large, most capable tier and smaller, faster, cheaper tiers.",
    },
    {
      type: "table",
      headers: ["Family", "Maker", "Notes"],
      rows: [
        ["GPT", "OpenAI", "Widely used general and reasoning models, with smaller \"mini\"-style variants; also open-weight gpt-oss models"],
        ["Claude", "Anthropic", "Tiers from most capable to fastest: Opus, Sonnet and Haiku; strong for coding, agents and long documents"],
        ["Gemini", "Google", "Pro and Flash tiers, very long context, strong with images, video and audio; Gemma is Google's open-weight family"],
        ["Llama", "Meta", "Popular open-weight family in many sizes"],
        ["Mistral", "Mistral AI (France)", "Open-weight and commercial models, including Codestral for code"],
        ["Qwen", "Alibaba", "Open-weight family in many sizes, strong multilingual support"],
        ["DeepSeek", "DeepSeek", "Open-weight models known for strong reasoning at low cost"],
        ["Others", "Various", "Grok (xAI), Command (Cohere, enterprise RAG), Nova (Amazon), Phi (Microsoft small models)"],
      ],
    },
    { type: "diagram", id: "model-tiers", caption: "Within each family, bigger tiers are more capable but slower and more expensive. Use the smallest model that passes your quality bar." },

    { type: "h2", id: "jobs", text: "Which model for which job?" },
    {
      type: "table",
      headers: ["Job", "Kind of model to start with", "Why"],
      rows: [
        ["Customer chat assistant", "Mid-tier LLM (e.g. Sonnet, Flash or a mid-size GPT) with RAG", "Good quality at reasonable cost and speed"],
        ["Classify or route thousands of tickets", "Small, fast model (e.g. Haiku, Flash-Lite or a mini GPT)", "Simple task, high volume, low cost"],
        ["Complex coding or long agent tasks", "Top-tier or reasoning model (e.g. Opus, a top GPT or Gemini Pro)", "Hard problems need the strongest reasoning"],
        ["Search your documents", "An embedding model, plus a reranker", "Meaning-based retrieval for RAG"],
        ["Sensitive data that must stay in-house", "Open-weight model (e.g. Llama, Qwen, Mistral, Gemma) run with Ollama or vLLM", "Data never leaves your infrastructure"],
        ["Very long documents or video", "A long-context or multimodal model (e.g. Gemini Pro or Claude)", "Fits large inputs in one request"],
        ["Meeting transcription", "A speech-to-text model (e.g. Whisper or a provider's speech API)", "Built for accurate transcription"],
        ["Marketing images", "An image generation model", "LLMs describe images; image models create them"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Examples, not endorsements",
      text: "The names above are examples to help you recognise each tier. The best choice changes as new versions arrive and depends on your own tasks, so always confirm with your own evaluation set (Lessons 20 and 25).",
    },

    { type: "h2", id: "how-to-choose", text: "A simple way to choose" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Start with the job**: what type of model does it need (text, embeddings, images, speech)?",
        "**Check the constraints**: data rules, budget per request, speed, languages and context length.",
        "**Shortlist two or three** models from different families or tiers.",
        "**Test them on your evaluation set** with the same prompts, comparing quality, cost and speed (Lesson 43 shows promptfoo for this).",
        "**Pick the smallest model that passes**, and re-test when new versions are released.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "See the newest models every day",
      text: "Our AI model releases page lists the latest announcements and open-model releases from the providers' own channels, refreshed daily. Use it to know when it's time to re-test your choice.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Keep the model name in configuration, not code, so switching tiers or providers is a config change plus an evaluation run.",
        qa: "Run the same evaluation set on every candidate model and on each new version before switching.",
        ba: "Note data sensitivity and volume for each use case; they often decide between hosted, small or open-weight models.",
        lead: "Maintain an approved model catalogue with the job each model is approved for, and review it when major releases arrive.",
        pm: "Smaller models can cut running costs dramatically; ask whether the top tier is really needed for each feature.",
        sm: "When a new model is released, timebox a quick comparison on the team's evaluation set instead of switching on hype.",
      },
    },
    {
      type: "try",
      title: "Try it: pick models for three jobs",
      steps: [
        "Write three AI jobs from your work, such as summarising meetings, tagging tickets and answering policy questions.",
        "For each, choose the model type and tier from the table, and note one constraint (cost, privacy, speed).",
        "Open the AI model releases page and see whether any new model might be worth testing for one of your jobs.",
      ],
    },
  ],
  takeaways: [
    "Model types include LLMs, reasoning models, small fast models, open-weight, embedding, reranker, image, speech and code models.",
    "Know the families (GPT, Claude, Gemini, Llama, Mistral, Qwen, DeepSeek) and their tiers, not just versions.",
    "Match the job to a model type and tier, and use the smallest model that meets your quality bar.",
    "Choose with your own evaluation set, and re-test when new models are released.",
  ],
  glossary: [
    { term: "Model family", definition: "A series of related models from one maker, released in versions and sizes." },
    { term: "Tier", definition: "A size level within a family, trading capability against speed and cost." },
    { term: "Open-weight", definition: "A model whose trained weights you can download and run yourself, under its licence." },
    { term: "Multimodal", definition: "Able to work with more than one kind of input, such as text, images, audio and video." },
  ],
  quiz: [
    q("aic-44-1", "You need to tag 200,000 support tickets into 8 categories cheaply. Which model kind should you test first?", ["A small, fast model", "The largest reasoning model", "An image generation model", "A speech model"], "A", "Simple high-volume tasks suit small, cheap models.", "jobs", "easy"),
    q("aic-44-2", "Which kind of model powers search by meaning in RAG?", ["An embedding model", "An image model", "A text-to-speech model", "A reasoning model only"], "A", "Embeddings turn text into vectors for semantic search.", "types", "easy"),
    q("aic-44-3", "Patient data must never leave your servers. What fits?", ["An open-weight model run on your own infrastructure", "Any public chatbot", "A model chosen by popularity", "An image model"], "A", "Self-hosted open-weight models keep data in-house.", "jobs", "medium"),
    q("aic-44-4", "What are Opus, Sonnet and Haiku?", ["Tiers of Anthropic's Claude models, from most capable to fastest", "Three separate companies", "Vector databases", "Agent frameworks"], "A", "Providers offer tiers that trade capability for speed and cost.", "families", "easy"),
    q("aic-44-5", "What is the best final step when choosing a model?", ["Test shortlisted models on your own evaluation set and pick the smallest that passes", "Pick the newest model", "Pick the most expensive model", "Ask on social media"], "A", "Evidence from your tasks beats general rankings.", "how-to-choose", "easy"),
  ],
  related: [
    { href: "/ai-models", label: "Latest AI model releases (updated daily)" },
    { href: "/ai-skills-course/model-selection", label: "Lesson 25: Choosing models: build, buy or fine-tune" },
  ],
};
