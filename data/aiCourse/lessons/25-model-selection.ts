import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const modelSelection: Lesson = {
  slug: "model-selection",
  title: "Choosing models: build, buy or fine-tune",
  summary:
    "How to pick models with evidence: selection criteria, hosted APIs versus cloud platforms versus self-hosted open-weight models, when fine-tuning pays off, total cost of ownership, and avoiding lock-in.",
  minutes: 17,
  objectives: [
    "Compare models on quality for your task, cost, speed, capabilities and data terms",
    "Choose between hosted APIs, cloud-platform models and self-hosting",
    "Decide when to prompt, retrieve, fine-tune or train, and limit lock-in",
  ],
  blocks: [
    { type: "h2", id: "no-best-model", text: "There is no \"best model\"" },
    {
      type: "p",
      text: "Public leaderboards are a starting point, not an answer. The right model is the one that meets **your quality thresholds on your evaluation set** at an acceptable cost, speed and risk. Often that means different models for different jobs: a small, fast model for classification, a capable model for complex reasoning, and an embedding model for search.",
    },

    { type: "h2", id: "criteria", text: "Selection criteria" },
    {
      type: "table",
      headers: ["Criterion", "Questions to ask"],
      rows: [
        ["Quality on your tasks", "How does it score on our evaluation set, per slice?"],
        ["Cost", "Price per input and output token at our volume; any discounts for batch or caching?"],
        ["Speed", "Time to first token and throughput for our typical request size"],
        ["Capabilities", "Context window, tool calling, structured output, images or audio, languages we need"],
        ["Data and compliance", "Data retention, use for training, regions where data is processed, certifications"],
        ["Reliability and support", "Uptime record, rate limits, deprecation policy, enterprise support"],
        ["Licence (open-weight models)", "Is commercial use allowed for our case? Any usage restrictions?"],
      ],
    },

    { type: "h2", id: "deployment", text: "Where the model runs" },
    {
      type: "table",
      headers: ["Option", "Pros", "Cons"],
      rows: [
        ["Provider API", "Fastest start, latest models, no infrastructure", "Data leaves your environment; less control over versions and limits"],
        ["Cloud AI platform", "Models available in your existing cloud account, region and security setup", "Model choice and features can lag direct APIs; cloud lock-in"],
        ["Self-hosted open-weight model", "Full control of data and versions; can be cheaper at very high steady volume", "You run GPUs, scaling, security and updates; often lower capability than top hosted models"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Self-hosting is a product, not a download",
      text: "Running models yourself means capacity planning, GPU costs, serving software, monitoring, security patching and upgrades. Compare total cost of ownership, including people, not just the price per token.",
    },

    { type: "h2", id: "ladder", text: "Prompt, retrieve, fine-tune or train?" },
    { type: "diagram", id: "model-decision-ladder", caption: "Climb only as far as needed. Most business needs are met by good prompting plus retrieval; fine-tuning and training are for specific, proven gaps." },
    {
      type: "list",
      ordered: true,
      items: [
        "**Prompting**: clear instructions, examples and structured output. Always start here.",
        "**Retrieval (RAG)**: when the model needs your knowledge or current facts.",
        "**Fine-tuning**: when you need consistent behaviour that prompting can't achieve, such as a specific format or style, a narrow classification task, or a smaller, cheaper model trained to match a larger one on your task.",
        "**Training from scratch**: almost never for typical organisations. It needs vast data, money and expertise.",
      ],
    },
    {
      type: "table",
      headers: ["Fine-tuning is a good fit when…", "Fine-tuning is the wrong tool when…"],
      rows: [
        ["You have hundreds or more high-quality examples of the exact behaviour", "You want the model to know facts that change (use RAG)"],
        ["Prompting is close but inconsistent", "You haven't tried good prompting and evaluation yet"],
        ["Volume is high and a smaller tuned model would cut cost", "You can't maintain the training data and re-tuning"],
      ],
    },

    { type: "h2", id: "lock-in", text: "Avoiding lock-in" },
    {
      type: "list",
      items: [
        "Call models through your own gateway or abstraction layer, not provider SDKs scattered across the codebase.",
        "Keep prompts, evaluation sets and tool definitions provider-neutral where possible.",
        "Re-run your evaluation set on alternative models periodically, so switching is a measured decision, not a rewrite.",
        "Be careful with provider-specific features: use them when the value is clear, and document the dependency.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Keep model choice in configuration behind a common interface, so swapping or routing models is a config change plus an evaluation run.",
        qa: "Run model comparisons on the full evaluation set with per-slice results, cost and latency, and present them side by side.",
        ba: "Bring the data and compliance constraints, such as residency and retention, into model selection early; they can rule options out.",
        lead: "Own the approved model catalogue, deployment choices, total-cost comparisons and the lock-in strategy, documented in ADRs.",
        pm: "Expect model choices to change over the product's life. Budget for periodic re-evaluation and migrations, including deprecations.",
        sm: "Encourage evidence-based model debates: \"what do the evals say?\" settles arguments faster than opinions.",
      },
    },
    {
      type: "try",
      title: "Try it: run a mini model comparison",
      steps: [
        "Take 20 cases from an evaluation set (or write them) for one task.",
        "Run them on two different models and score with the same rubric; record cost and response time for each.",
        "Write a short recommendation: which model, for which task, and what would make you revisit the choice.",
      ],
    },
  ],
  takeaways: [
    "Choose models with your own evaluation set, cost, speed, capabilities and data terms, not leaderboards alone.",
    "Provider APIs, cloud platforms and self-hosting trade speed of start, control and operational burden.",
    "Climb the ladder: prompting, then retrieval, then fine-tuning for specific proven gaps; training from scratch rarely.",
    "Limit lock-in with a gateway, provider-neutral assets and periodic re-evaluation.",
  ],
  glossary: [
    { term: "Open-weight model", definition: "A model whose trained weights are published so it can be run on your own infrastructure, subject to its licence." },
    { term: "Total cost of ownership", definition: "All costs of an option over time, including infrastructure, people, support and upgrades." },
    { term: "Lock-in", definition: "Dependence on one vendor that makes switching difficult or expensive." },
    { term: "Distillation", definition: "Training a smaller model to imitate a larger model's behaviour on specific tasks." },
  ],
  quiz: [
    q("aic-25-1", "What is the most reliable way to choose a model for your feature?", ["Compare candidates on your own evaluation set with cost and latency", "Pick the top of a public leaderboard", "Choose the newest model", "Choose the cheapest model"], "A", "Your tasks, slices and constraints decide; leaderboards are only a starting point.", "criteria", "easy"),
    q("aic-25-2", "The model must know company policies that change monthly. What should you use?", ["Retrieval (RAG)", "Fine-tuning every month", "Training a model from scratch", "A higher temperature"], "A", "Changing knowledge belongs in retrieval, not model weights.", "ladder", "easy"),
    q("aic-25-3", "When is fine-tuning a good fit?", ["Prompting is close but inconsistent, and you have many high-quality examples", "You haven't tried prompting yet", "You need the model to know today's news", "You have five examples"], "A", "Fine-tuning helps consistent behaviour with enough good examples.", "fine-tuning", "medium"),
    q("aic-25-4", "What is often underestimated when self-hosting an open-weight model?", ["The operational work and total cost: GPUs, scaling, security and upgrades", "Download speed", "The size of the model's name", "Nothing; it is always cheaper"], "A", "Self-hosting is an ongoing service to run, not a one-off download.", "deployment", "medium"),
    q("aic-25-5", "Which practice reduces vendor lock-in?", ["Calling models through your own gateway and keeping prompts and evals provider-neutral", "Using provider SDKs directly in every file", "Never re-evaluating other models", "Storing prompts only in a vendor's console"], "A", "Abstraction and portable assets keep switching affordable.", "lock-in", "easy"),
  ],
  related: [{ href: "/ai-skills-course/cost-speed-and-scale", label: "Lesson 12: Cost, speed and scale" }],
};
