import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const scalingAndLlmops: Lesson = {
  slug: "scaling-and-llmops",
  title: "Scaling and LLMOps",
  summary:
    "Running AI at organisation scale: the AI gateway in detail, routing and fallbacks, capacity and rate limits, caching, latency engineering, cost management and chargeback, version and deprecation management, and the platform team that keeps it all working.",
  minutes: 17,
  objectives: [
    "Design an AI gateway with routing, limits, caching, fallbacks and observability",
    "Plan capacity, latency and cost for many AI features at once",
    "Set up the operating model: versions, deprecations, budgets and a platform team",
  ],
  blocks: [
    { type: "h2", id: "what-llmops", text: "What LLMOps means" },
    {
      type: "p",
      text: "**LLMOps** is the set of practices and tools for running language-model features reliably in production: deploying prompts and models, routing traffic, monitoring quality and cost, and managing change. One AI feature can be run by hand; twenty features across ten teams need shared infrastructure and clear operating practices.",
    },

    { type: "h2", id: "gateway", text: "The AI gateway" },
    { type: "diagram", id: "llm-gateway", caption: "Every feature calls the gateway; the gateway applies policy, routes to the right model, caches, falls back during outages and records everything." },
    {
      type: "table",
      headers: ["Gateway capability", "Why it matters"],
      rows: [
        ["Authentication and keys", "Provider keys never leave the gateway; each feature has its own identity"],
        ["Routing", "Send each request to the right model by task, cost tier, region or experiment"],
        ["Rate limiting and quotas", "Protect providers' limits and budgets per team, feature and user"],
        ["Caching", "Reuse identical results and repeated prompt prefixes to cut cost and latency"],
        ["Fallbacks and retries", "Retry with backoff; switch to a backup model or provider during outages"],
        ["Guardrail hooks", "Apply shared input and output checks consistently"],
        ["Observability", "Central logs, traces, token counts and cost per feature"],
      ],
    },

    { type: "h2", id: "capacity", text: "Capacity and rate limits" },
    {
      type: "list",
      items: [
        "Know each provider's limits on requests and tokens per minute, and request increases well before launches.",
        "Forecast demand per feature, including peaks such as Monday mornings or month-end.",
        "Separate interactive traffic from batch jobs, and give interactive traffic priority.",
        "For steady high volume, some providers offer reserved or provisioned capacity; compare its cost with pay-as-you-go.",
        "If self-hosting, plan GPU capacity, autoscaling and the time it takes to start new instances.",
      ],
    },

    { type: "h2", id: "latency", text: "Latency engineering" },
    {
      type: "list",
      items: [
        "**Stream** user-facing responses (Lesson 12).",
        "**Trim context**: fewer, better retrieved chunks; summarise long histories.",
        "**Right-size models**: route simple tasks to faster models.",
        "**Parallelise**: run independent steps, such as retrieval and a classification call, at the same time.",
        "**Cache carefully**: exact-match caching is safe; caching \"similar\" questions by meaning can return a wrong answer for a subtly different question, so use it only where that risk is acceptable.",
        "**Measure the slow tail**: track the slowest 5% of requests, not just the average.",
      ],
    },

    { type: "h2", id: "cost", text: "Cost management at scale" },
    {
      type: "list",
      items: [
        "Tag every request with feature, team and environment, so costs can be reported and charged back.",
        "Set budgets and alerts per feature and per team; cap spend per user and per agent run.",
        "Review the biggest cost drivers monthly: long contexts, chatty agents, oversized models, missing caching.",
        "Make evaluation spend visible too, and optimise it with caching and sampling (Lesson 23).",
      ],
    },
    {
      type: "example",
      title: "A monthly AI cost review",
      input: "Top features by cost: Support copilot 46%, Document summariser 22%, Sales email drafts 14%, Others 18%\nFinding: summariser sends whole documents (avg 18,000 tokens) even for one-page answers\nAction: chunk and retrieve the relevant sections only; route summaries under 2 pages to a smaller model\nExpected: −60% summariser cost, quality checked on the evaluation set before rollout",
      output: "Cost data plus evaluation evidence turns \"AI is expensive\" into specific, safe savings.",
    },

    { type: "h2", id: "versions", text: "Versions, deprecations and change" },
    {
      type: "list",
      items: [
        "Keep a catalogue of which features use which model versions, prompts and embedding models.",
        "Subscribe to provider deprecation notices and plan migrations early, with evaluation runs and gradual rollout (Lesson 18).",
        "Re-embedding a large document collection after an embedding model change takes time and money; schedule it.",
        "Use the same release discipline for prompts and configuration as for code: review, versioning and rollback.",
      ],
    },

    { type: "h2", id: "operating-model", text: "The operating model" },
    {
      type: "p",
      text: "Many organisations create a small **AI platform team** that owns the gateway, retrieval services, evaluation tooling, observability and the approved model catalogue, while product teams own their features, prompts and evaluation sets. The platform team publishes standards, templates and office hours, so product teams don't have to become infrastructure experts.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Route all model calls through the gateway with feature tags, use its caching and fallbacks, and keep prompts and model choices in versioned configuration.",
        qa: "Include capacity, latency tail and fallback behaviour in pre-release testing, and re-run evaluations for every model migration.",
        ba: "Provide demand forecasts and peak patterns for each AI feature, so capacity and budgets can be planned.",
        lead: "Design and own the gateway, the model and version catalogue, the cost model with chargeback, and the migration process for deprecations.",
        pm: "Track AI cost per feature against value, own the budget, and plan migration work when providers retire models.",
        sm: "Help platform and product teams agree service levels, request channels and release calendars, so shared AI infrastructure doesn't become a bottleneck.",
      },
    },
    {
      type: "try",
      title: "Try it: design your gateway policy",
      steps: [
        "List three AI features and, for each, the model tier, latency target, monthly budget and fallback model.",
        "Write the routing rules and rate limits the gateway would apply to each.",
        "Pick one feature and list two cost drivers you would check first in a monthly review.",
      ],
    },
  ],
  takeaways: [
    "LLMOps is the practice of running AI features reliably: deployment, routing, monitoring, cost and change.",
    "An AI gateway centralises keys, routing, limits, caching, fallbacks, guardrail hooks and observability.",
    "Plan capacity and latency deliberately, cache carefully, and manage costs with tagging, budgets and monthly reviews.",
    "Track versions and deprecations, release prompts like code, and support product teams with a platform team.",
  ],
  glossary: [
    { term: "LLMOps", definition: "Practices and tooling for operating language-model applications in production." },
    { term: "Chargeback", definition: "Assigning shared infrastructure costs to the teams or features that use them." },
    { term: "Provisioned capacity", definition: "Reserved model throughput bought in advance, often for steady high volume." },
    { term: "Semantic caching", definition: "Reusing answers for questions judged similar in meaning, which risks wrong answers for subtly different questions." },
  ],
  quiz: [
    q("aic-27-1", "Which of these is a gateway responsibility?", ["Routing, rate limiting, caching, fallbacks and logging for all AI traffic", "Writing each feature's user interface", "Labelling evaluation data", "Designing the company logo"], "A", "The gateway is the shared control point for AI traffic.", "gateway", "easy"),
    q("aic-27-2", "Why tag every AI request with feature and team?", ["So costs can be reported, budgeted and charged back accurately", "To make prompts longer", "Because providers require tags", "To improve model accuracy"], "A", "Tagging makes cost visible and attributable.", "cost", "easy"),
    q("aic-27-3", "What is the main risk of caching answers for questions that are merely similar in meaning?", ["Returning a wrong answer for a subtly different question", "It is always slower", "It increases token costs", "It disables streaming"], "A", "Semantic caching trades accuracy risk for savings.", "latency", "medium"),
    q("aic-27-4", "A provider announces a model you use will be retired. What should you do?", ["Plan a migration: evaluate replacements, then roll out gradually before the retirement date", "Wait until it stops working", "Remove the feature", "Switch all traffic immediately without testing"], "A", "Deprecations need planned, evaluated migrations.", "versions", "easy"),
    q("aic-27-5", "Which latency metric best shows the worst user experience?", ["The slowest 5% of requests", "The average", "The fastest request", "Total tokens per day"], "A", "Averages hide slow outliers that frustrate users.", "latency", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/shipping-and-monitoring", label: "Lesson 18: Shipping and monitoring AI features" },
    { href: "/ai-skills-course/reference-architectures", label: "Lesson 24: Reference architectures" },
  ],
};
