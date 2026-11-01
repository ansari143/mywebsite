import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const firstLlmApp: Lesson = {
  slug: "first-llm-app",
  title: "Your first LLM-powered feature",
  summary:
    "The architecture of a real AI feature, what goes into a model API call, getting validated structured output, handling errors, timeouts and rate limits, keeping keys safe, and testing it properly.",
  minutes: 18,
  objectives: [
    "Sketch the architecture of an AI feature and explain why the model is called from your backend",
    "Describe the parts of a model API request and response",
    "Build in validation, error handling, streaming and tests from the start",
  ],
  blocks: [
    { type: "h2", id: "architecture", text: "The architecture of a simple AI feature" },
    {
      type: "p",
      text: "Most AI features follow the same shape. The user interacts with your app. Your **backend** builds the prompt from a template, the user's input and any data it needs, then calls the model provider's API. It checks the response, stores what it needs for monitoring, and returns a result to the user. The model is a service you call, much like a payment or email API.",
    },
    { type: "diagram", id: "llm-app-architecture", caption: "The browser never talks to the model provider directly. Your backend owns the key, the prompt, validation and logging." },
    {
      type: "callout",
      tone: "warning",
      title: "Never put an API key in the browser or mobile app",
      text: "Anything shipped to a user's device can be read. Keep provider keys in a secrets manager on the server, call the model from your backend, and add your own authentication and usage limits in front of it.",
    },

    { type: "h2", id: "api-call", text: "What goes into a model API call" },
    {
      type: "p",
      text: "Provider APIs differ in detail, but almost all chat-style calls contain the same parts. The example below is simplified pseudo-code, not any specific SDK.",
    },
    {
      type: "example",
      title: "A typical request (pseudo-code)",
      input: "response = model_api.create({\n  model: \"<model name, pinned to a version>\",\n  system: load_template(\"ticket-triage\", version=\"v3\"),\n  messages: [{ role: \"user\", content: ticket_text }],\n  max_output_tokens: 300,\n  temperature: 0,\n  response_format: TRIAGE_JSON_SCHEMA,\n  timeout_seconds: 20\n})",
      output: "The response contains the generated content (here, JSON), token counts for input and output, a stop reason (finished, hit the token limit, or asked to call a tool) and an ID you should log.",
    },
    {
      type: "table",
      headers: ["Part", "Why it matters"],
      rows: [
        ["Model and version", "Pin a version so behaviour doesn't change under you; upgrade deliberately after re-running evals"],
        ["System prompt", "Stable instructions loaded from a versioned template"],
        ["Messages", "The user input and any retrieved context, clearly separated"],
        ["Max output tokens", "Caps cost and latency; check the stop reason for truncated answers"],
        ["Temperature", "Low for extraction and classification, higher for creative text"],
        ["Response format / schema", "Asks for, or enforces, structured output"],
        ["Timeout", "A slow call shouldn't hang your app"],
      ],
    },

    { type: "h2", id: "validation", text: "Validate everything that comes back" },
    {
      type: "p",
      text: "Treat model output like input from an untrusted user. Parse it, validate it against your schema, check allowed values and lengths, and decide what to do when it fails: retry once with the error message, fall back to a safe default, or send the case to a person.",
    },
    {
      type: "example",
      title: "Validation flow (pseudo-code)",
      input: "result = parse_json(response.content)\nif not TRIAGE_SCHEMA.is_valid(result):\n    result = retry_once_with_feedback(errors)\nif not TRIAGE_SCHEMA.is_valid(result):\n    return route_to_human(ticket)\nif result.category not in ALLOWED_CATEGORIES:\n    result.category = \"other\"",
      output: "The feature keeps working even when the model misbehaves, and bad outputs never reach your database unchecked.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "Never execute model output directly",
      text: "Don't run AI-generated SQL, shell commands or HTML without strict checks. Rendering unescaped model output in a web page, or executing it, is one of the most common security mistakes in AI apps (more in Lesson 17).",
    },

    { type: "h2", id: "errors", text: "Errors, timeouts and rate limits" },
    {
      type: "list",
      items: [
        "**Timeouts**: set them on every call, and show the user a helpful message if one fires.",
        "**Rate limits**: providers return a \"too many requests\" error (HTTP 429). Retry with exponential backoff and jitter, and queue non-urgent work.",
        "**Transient errors**: retry a small number of times; don't retry errors caused by a bad request.",
        "**Truncation**: if the stop reason says the token limit was hit, the answer may be cut off. Handle it rather than showing half a sentence.",
        "**Fallbacks**: a secondary model, a cached answer or a simple non-AI path keeps the feature usable during an outage.",
      ],
    },

    { type: "h2", id: "ux", text: "User experience: streaming and honesty" },
    {
      type: "p",
      text: "For text users read, stream the response so words appear immediately. Show that the content is AI-generated where users rely on it, offer a way to report problems, and make it easy to edit or undo AI suggestions. For structured tasks, such as tagging or routing, streaming is unnecessary. Return the validated result instead.",
    },

    { type: "h2", id: "testing", text: "Testing an AI feature" },
    {
      type: "table",
      headers: ["Test type", "What it checks", "Runs"],
      rows: [
        ["Unit tests with a mocked model", "Prompt building, parsing, validation, retries, fallbacks", "Every commit, fast and free"],
        ["Evaluation set (Lesson 11)", "Real quality on realistic inputs with the real model", "On prompt, model or retrieval changes"],
        ["Contract tests", "Your code still handles the provider's response format", "Regularly and on SDK upgrades"],
        ["Load and cost tests", "Latency, rate limits and cost at expected volume", "Before launch and major changes"],
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build a thin, well-tested wrapper around model calls: versioned prompts, schema validation, retries with backoff, timeouts, streaming and structured logging of model, prompt version, tokens and latency.",
        qa: "Mock the model to test error paths: invalid JSON, wrong values, timeouts, 429s and truncated output. Then run the evaluation set against the real model for quality.",
        ba: "Specify what happens when the AI fails or is unsure: the fallback, the message users see, and when a person takes over.",
        lead: "Standardise one model-access layer for the team, with secrets handling, version pinning, logging and cost tracking, rather than every feature calling providers its own way.",
        pm: "Ask for the fallback plan and the cost per request before launch. A feature with no plan for outages or bad output isn't ready.",
        sm: "Include \"error paths tested\" and \"evaluation set passing\" in the team's definition of done for AI features.",
      },
    },
    {
      type: "try",
      title: "Try it: design the request and the failure plan",
      steps: [
        "Pick a small feature, such as tagging support tickets with a category and urgency.",
        "Write the JSON schema with allowed values, the system prompt and the request settings (model version, temperature, max tokens, timeout).",
        "List four ways the call could fail and exactly what your code does in each case.",
      ],
    },
  ],
  takeaways: [
    "Call models from your backend; keep keys server-side and add your own auth and limits.",
    "A request combines a pinned model, a versioned system prompt, messages, limits, temperature and an output format.",
    "Validate every response like untrusted input, and never execute model output directly.",
    "Plan for timeouts, rate limits, truncation and outages; test error paths with mocks and quality with an evaluation set.",
  ],
  glossary: [
    { term: "API", definition: "An interface your software calls to use another service, such as a model provider." },
    { term: "Exponential backoff", definition: "Retrying after waits that grow each time, often with a little randomness (jitter)." },
    { term: "HTTP 429", definition: "The standard \"too many requests\" response sent when you exceed a rate limit." },
    { term: "Stop reason", definition: "Why the model stopped generating: it finished, hit the token limit or requested a tool." },
  ],
  quiz: [
    q("aic-14-1", "Where should the model provider's API key live?", ["In a secrets manager on your backend", "In the mobile app so calls are faster", "In the web page's JavaScript", "In the prompt"], "A", "Anything shipped to a device can be extracted; keys stay server-side.", "architecture", "easy"),
    q("aic-14-2", "Why pin the model version in production?", ["So behaviour doesn't change unexpectedly; you upgrade after re-running evals", "Pinned versions are always cheaper", "It increases the context window", "Providers require it for streaming"], "A", "Unpinned models can change underneath you; upgrade deliberately.", "api", "medium"),
    q("aic-14-3", "The model returns JSON with a category not in your allowed list. What should your code do?", ["Handle it: map to a safe default, retry or route to a person", "Save it to the database anyway", "Crash so someone notices", "Show the raw JSON to the user"], "A", "Validate and handle bad output instead of trusting it.", "validation", "easy"),
    q("aic-14-4", "You receive HTTP 429 from the provider. What is the right response?", ["Retry with exponential backoff and jitter, and queue non-urgent work", "Retry immediately in a tight loop", "Switch off the feature permanently", "Increase max output tokens"], "A", "429 means rate-limited; back off and retry.", "errors", "medium"),
    q("aic-14-5", "Which test is fast, free and runs on every commit?", ["Unit tests with a mocked model", "A full evaluation run with the real model", "A load test at peak volume", "User acceptance testing"], "A", "Mocks test your code paths without calling the real model.", "testing", "easy"),
  ],
  related: [
    { href: "/practice-tests/ai-skills", label: "AI Skills practice tests: Python for AI and LLMs" },
    { href: "/blog/how-to-become-an-ai-engineer-in-usa", label: "How to become an AI engineer" },
  ],
};
