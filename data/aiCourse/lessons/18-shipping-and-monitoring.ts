import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const shippingAndMonitoring: Lesson = {
  slug: "shipping-and-monitoring",
  title: "Shipping and monitoring AI features",
  summary:
    "Releasing AI features safely with flags, shadow runs and gradual rollouts, tracing every request, collecting user feedback, building dashboards and alerts for quality, cost and speed, and handling incidents and model changes.",
  minutes: 17,
  objectives: [
    "Plan a safe release using feature flags, shadow mode and gradual rollout",
    "Define what to log and monitor for AI features: quality, cost, latency, errors and safety",
    "Respond to AI incidents and manage provider model updates without surprises",
  ],
  blocks: [
    { type: "h2", id: "launch-is-start", text: "Launch is the start, not the finish" },
    {
      type: "p",
      text: "Normal software mostly behaves the same after release as in testing. AI features keep surprising you: real users ask things your evaluation set never imagined, documents change, costs move with usage, and providers update models. Successful teams treat AI features as living systems they watch and improve every week.",
    },
    { type: "diagram", id: "ai-production-loop", caption: "Release gradually, observe real behaviour, learn from feedback and failures, improve, and re-evaluate before the next release." },

    { type: "h2", id: "release", text: "Releasing safely" },
    {
      type: "table",
      headers: ["Technique", "How it works", "Why"],
      rows: [
        ["Feature flag", "Turn the feature on or off without a deploy", "Instant rollback and targeted access"],
        ["Shadow mode", "The AI runs on real traffic but its output isn't shown; compare with what happened", "Measure quality on real inputs with zero user risk"],
        ["Internal beta", "Staff use it first", "Fast feedback from forgiving users"],
        ["Gradual rollout", "1%, then 10%, then 50%, then everyone, with checks between steps", "Limits the impact of problems"],
        ["A/B test", "Compare against the old experience or another version", "Proves real-world value, not just demo quality"],
      ],
    },

    { type: "h2", id: "tracing", text: "Trace every request" },
    {
      type: "p",
      text: "When a user reports a bad answer, you need to see exactly what happened. Log a **trace** for each AI request, protecting personal data as Lesson 17 describes:",
    },
    {
      type: "list",
      items: [
        "Request ID, user or tenant (pseudonymised where possible), feature and timestamp",
        "Model and version, prompt template version and key settings",
        "Retrieved documents or chunk IDs, and tool calls with inputs and results",
        "Input and output token counts, cost, latency and time to first token",
        "Validation results, errors, retries and fallbacks used",
        "User feedback attached later, such as thumbs up or down, edits or escalation",
      ],
    },

    { type: "h2", id: "feedback", text: "Feedback: your best source of new test cases" },
    {
      type: "p",
      text: "Make feedback easy: thumbs up or down with an optional comment, \"report a problem\", and implicit signals such as users editing the AI's draft heavily, retrying or asking for a human. Review negative feedback every week, find the patterns, fix the causes and add the examples to your evaluation set (Lesson 11).",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Sample and review",
      text: "Feedback is biased towards strong reactions. Also review a small random sample of ordinary conversations each week; quiet failures often hide there.",
    },

    { type: "h2", id: "dashboards", text: "Dashboards and alerts" },
    {
      type: "table",
      headers: ["Area", "Watch", "Alert when"],
      rows: [
        ["Quality", "Feedback rate, sampled rubric scores, escalation rate", "Negative feedback jumps or scores drop"],
        ["Safety", "Blocked inputs, policy violations, data-leak checks", "Any confirmed leak or a spike in blocks"],
        ["Cost", "Cost per request, per feature, per day", "Daily spend exceeds budget or a single user consumes too much"],
        ["Speed", "Time to first token, total latency (median and slowest 5%)", "Latency climbs past your target"],
        ["Reliability", "Errors, timeouts, rate limits, fallback usage", "Error or fallback rate rises"],
      ],
    },

    { type: "h2", id: "incidents", text: "When things go wrong" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Contain**: switch the feature off with its flag, fall back to a safe path, or block the problem input.",
        "**Investigate**: use traces to find which prompt, model, document or tool caused it.",
        "**Fix and verify**: correct the cause, add the case to the evaluation set and re-run it.",
        "**Communicate and learn**: tell affected users if needed, and hold a blameless review.",
      ],
    },

    { type: "h2", id: "model-changes", text: "Managing model changes" },
    {
      type: "p",
      text: "Providers release new models and retire old ones. A new model can be better overall but worse for your use case. Pin versions in production, watch provider deprecation notices, and treat any model change like a code change: run your evaluation set, compare cost and latency, shadow or gradually roll out, and keep the ability to roll back until the old version is retired.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Ship with flags, tracing, cost tracking and fallbacks built in. Make model and prompt changes configuration you can roll back in minutes.",
        qa: "Own post-release quality: weekly sampled reviews, feedback analysis and turning failures into new evaluation cases. Re-run evals before every model change.",
        ba: "Define the business signals of success and failure, such as resolution rate or edits needed, so dashboards show value, not just technical health.",
        lead: "Standardise observability for all AI features: one trace format, shared dashboards, alert thresholds and a documented model upgrade process.",
        pm: "Plan the rollout stages and success criteria for each stage, and budget ongoing time after launch for monitoring and improvement.",
        sm: "Add a short weekly AI quality review to the team's rhythm: feedback, incidents, cost and the top improvement for next sprint.",
      },
    },
    {
      type: "try",
      title: "Try it: write a launch and monitoring plan",
      steps: [
        "For an AI feature you know, list the rollout stages and the check that must pass before each step.",
        "Pick five metrics for the dashboard and an alert threshold for each.",
        "Write your three-step incident plan: how you switch it off, where you look first and who you inform.",
      ],
    },
  ],
  takeaways: [
    "AI features keep changing after launch, so plan to observe and improve them continuously.",
    "Release with feature flags, shadow mode and gradual rollouts, and prove value with A/B tests.",
    "Trace every request with model, prompt version, retrieval, tools, tokens, cost, latency and feedback.",
    "Alert on quality, safety, cost, speed and reliability; contain incidents fast; treat model changes like code changes.",
  ],
  glossary: [
    { term: "Feature flag", definition: "A switch that turns a feature on or off without redeploying." },
    { term: "Shadow mode", definition: "Running a new system on real traffic without showing its output, to compare results safely." },
    { term: "Gradual rollout", definition: "Releasing to a growing percentage of users with checks between steps." },
    { term: "Deprecation", definition: "A provider's notice that a model version will be retired." },
  ],
  quiz: [
    q("aic-18-1", "What does shadow mode do?", ["Runs the AI on real traffic without showing its output, so you can compare safely", "Hides the feature from search engines", "Uses a dark colour theme", "Turns off logging"], "A", "Shadow mode measures real-world behaviour with no user risk.", "release", "easy"),
    q("aic-18-2", "A user reports a bad answer. What do you need to investigate it?", ["A trace with model, prompt version, retrieved documents, tool calls and output", "Only the final answer text", "The user's password", "Nothing; AI errors can't be traced"], "A", "Traces show exactly what happened in that request.", "tracing", "easy"),
    q("aic-18-3", "Negative feedback suddenly doubles after a deploy. What is the first step?", ["Contain it: switch off or roll back with the feature flag", "Wait a month to see if it settles", "Delete the feedback", "Raise the temperature"], "A", "Contain first, then investigate with traces.", "incidents", "medium"),
    q("aic-18-4", "The provider releases a newer model. How should you adopt it?", ["Run evals, compare cost and latency, then roll out gradually with rollback ready", "Switch all traffic immediately because newer is better", "Never upgrade", "Ask users to test it in production"], "A", "Treat model changes like code changes.", "model changes", "medium"),
    q("aic-18-5", "Why review a random sample of ordinary conversations, not just negative feedback?", ["Quiet failures that nobody reports often hide there", "It is required by law", "Positive feedback is always wrong", "It reduces token cost"], "A", "Feedback is biased to strong reactions; sampling finds silent problems.", "feedback", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/evaluating-ai-quality", label: "Lesson 11: Evaluating AI quality" },
    { href: "/ai-skills-course/cost-speed-and-scale", label: "Lesson 12: Cost, speed and scale" },
  ],
};
