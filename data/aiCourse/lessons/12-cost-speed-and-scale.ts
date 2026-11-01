import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const costSpeedAndScale: Lesson = {
  slug: "cost-speed-and-scale",
  title: "Cost, speed and scale",
  summary:
    "How AI features are priced, a worked cost estimate, why some answers feel slow, and the levers teams use to make AI cheaper and faster: shorter context, the right model, caching, batching and limits.",
  minutes: 15,
  objectives: [
    "Estimate the running cost of an AI feature from tokens and volume",
    "Explain what makes AI responses slow and how streaming helps",
    "Choose cost and speed levers: context size, model choice, caching, batching and output limits",
  ],
  blocks: [
    { type: "h2", id: "pricing", text: "How AI is priced" },
    {
      type: "p",
      text: "Most AI models used through an API are paid per token (Lesson 3). There is a price for **input tokens**, everything you send including instructions, history and documents, and a usually higher price for **output tokens**, what the model writes. Bigger, more capable models cost more per token than smaller ones. The bill for a feature is roughly tokens per request × price × number of requests.",
    },

    { type: "h2", id: "estimate", text: "A worked estimate" },
    {
      type: "example",
      title: "A support-reply assistant (illustrative prices)",
      input: "Assume a model costs $3 per million input tokens and $15 per million output tokens.\nEach request sends 2,000 input tokens (instructions + retrieved policy + customer email) and gets 500 output tokens back.\nVolume: 10,000 requests a day.",
      output: "Input:  2,000 × $3 ÷ 1,000,000 = $0.006 per request\nOutput:   500 × $15 ÷ 1,000,000 = $0.0075 per request\nTotal ≈ $0.0135 per request → about $135 a day → about $4,000 a month",
      note: "Prices here are made up for the exercise and change often. Use your provider's current price list. The method is what matters.",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Always do this sum before you launch",
      text: "Multiply tokens per request by price and expected volume, then add a safety margin for retries and growth. Surprises usually come from long contexts, long chats and agents that make many calls per task.",
    },

    { type: "h2", id: "speed", text: "Why some answers feel slow" },
    {
      type: "list",
      items: [
        "**Output length**: models write token by token, so long answers take longer.",
        "**Model size**: larger models are usually slower than smaller ones.",
        "**Input size**: very long prompts take longer to process before the first word appears.",
        "**Multiple steps**: chains and agents make several calls in a row, and the waiting adds up.",
      ],
    },
    {
      type: "p",
      text: "Two measures matter to users: **time to first token** (how long before anything appears) and total time. **Streaming**, showing the answer as it is written, makes waits feel much shorter even when the total time is the same. That is why chat assistants type their answers out live.",
    },

    { type: "h2", id: "levers", text: "The levers for cost and speed" },
    { type: "diagram", id: "cost-levers", caption: "Five common levers. Most reduce both cost and waiting time; always re-run your evaluation set to check quality didn't drop." },
    {
      type: "table",
      headers: ["Lever", "What it means", "Example"],
      rows: [
        ["Send less context", "Only the instructions and passages really needed", "Retrieve 3 good chunks instead of 15"],
        ["Right-size the model", "Use smaller, cheaper models for simple steps", "Small model classifies; large model writes the reply"],
        ["Cache", "Reuse work that repeats", "Prompt caching for a long fixed system prompt; saved answers to identical questions"],
        ["Batch", "Process non-urgent work in bulk", "Overnight tagging of the day's tickets, often at a discount"],
        ["Limit output", "Ask for concise answers and set a maximum length", "\"Answer in under 120 words\""],
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "Routing: the right model for each job",
      text: "Many teams send each request to the cheapest model that can handle it well, and only escalate hard cases to a larger model. With a good evaluation set (Lesson 11), you can prove the cheaper route is good enough.",
    },

    { type: "h2", id: "scale", text: "Running at scale" },
    {
      type: "list",
      items: [
        "**Rate limits**: providers cap requests and tokens per minute. Plan for peaks and request higher limits early.",
        "**Retries and fallbacks**: calls sometimes fail or time out. Retry sensibly and have a fallback, such as a simpler model or a friendly \"try again\" message.",
        "**Monitoring**: track cost, speed, error rates and quality per feature, with budget alerts.",
        "**Usage caps**: limit how much one user or one agent run can consume, to prevent runaway bills.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Log tokens, latency and cost for every call. Use streaming for user-facing answers, cache what repeats, set maximum output lengths and implement retries with backoff.",
        qa: "Add performance checks: time to first token, total time and token counts for typical and worst-case inputs. Re-run quality evals whenever a cheaper model or shorter context is proposed.",
        ba: "Capture volume, response-time expectations and budget as requirements. \"Answers within 3 seconds for 95% of requests\" is testable; \"fast\" is not.",
        lead: "Design for routing, caching and fallbacks from the start, and make cost per request a tracked architecture metric.",
        pm: "Get a cost-per-request estimate and a monthly forecast before launch, set budget alerts, and review actual against forecast after release.",
        sm: "Make AI cost and speed visible on the team's dashboard so trade-offs are discussed openly in planning.",
      },
    },
    {
      type: "try",
      title: "Try it: cost your own idea",
      steps: [
        "Pick an AI feature idea and estimate input and output tokens per request (about 1.3 tokens per English word).",
        "Look up a current price for a small and a large model from a provider's pricing page.",
        "Calculate the monthly cost for both at your expected volume, and list two levers that would cut the cost.",
      ],
    },
  ],
  takeaways: [
    "Cost ≈ tokens per request × price × volume, with output tokens usually priced higher than input.",
    "Speed depends on output length, model size, input size and the number of steps; streaming improves perceived speed.",
    "The main levers are less context, right-sized models, caching, batching and output limits.",
    "At scale, plan for rate limits, retries, fallbacks, monitoring and usage caps, and check quality after every saving.",
  ],
  glossary: [
    { term: "Latency", definition: "How long a response takes, often measured as time to first token and total time." },
    { term: "Streaming", definition: "Showing a model's output as it is generated, token by token." },
    { term: "Caching", definition: "Storing and reusing results or repeated prompt parts to save cost and time." },
    { term: "Rate limit", definition: "A provider's cap on requests or tokens per minute." },
  ],
  quiz: [
    q("aic-12-1", "A request uses 1,000 input tokens at $2 per million and 200 output tokens at $10 per million. What does it cost?", ["$0.004", "$0.012", "$0.04", "$2.20"], "A", "1,000 × $2 / 1M = $0.002, plus 200 × $10 / 1M = $0.002, so $0.004.", "cost", "hard"),
    q("aic-12-2", "What does streaming improve?", ["How fast the answer feels, by showing it as it is written", "The accuracy of the answer", "The price per token", "The context window size"], "A", "Streaming shows output immediately, improving perceived speed.", "speed", "easy"),
    q("aic-12-3", "A RAG assistant sends 15 long chunks with every question. What lever most directly cuts cost and time?", ["Send fewer, more relevant chunks", "Raise the temperature", "Use a larger model", "Ask for longer answers"], "A", "Less context means fewer input tokens and faster processing.", "levers", "medium"),
    q("aic-12-4", "What is model routing?", ["Sending each request to the cheapest model that handles it well, escalating hard cases", "Moving servers to another country", "Splitting a document into chunks", "Changing the API key every day"], "A", "Routing matches task difficulty to model cost.", "levers", "medium"),
    q("aic-12-5", "After switching to a cheaper model, what must you do?", ["Re-run the evaluation set to confirm quality is still acceptable", "Nothing; cheaper is always fine", "Double the output length", "Turn off monitoring"], "A", "Every cost saving should be checked against quality.", "quality", "easy"),
  ],
  related: [{ href: "/ai-interview-questions", label: "AI interview questions" }],
};
