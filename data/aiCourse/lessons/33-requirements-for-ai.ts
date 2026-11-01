import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const requirementsForAi: Lesson = {
  slug: "requirements-for-ai",
  title: "Requirements and acceptance criteria for AI",
  summary:
    "How to specify AI features when outputs can't be predicted exactly: describing behaviour with examples, quality thresholds instead of exact outputs, failure and fallback behaviour, scope and refusal rules, user experience requirements, and acceptance criteria that can actually be tested.",
  minutes: 17,
  objectives: [
    "Write AI requirements as behaviour, examples and measurable quality thresholds",
    "Specify what happens when the AI is unsure, wrong or out of scope",
    "Write acceptance criteria for AI features that QA can test",
  ],
  blocks: [
    { type: "h2", id: "why-different", text: "Why ordinary requirements don't work" },
    {
      type: "p",
      text: "A normal requirement says \"when the user clicks Save, the record is stored\". It either happens or it doesn't. An AI requirement like \"summarise the customer's complaint\" can be met in thousands of ways, some good and some bad. You can't list the exact expected output, so you specify **behaviour, examples and quality levels** instead.",
    },
    { type: "diagram", id: "ai-requirement-parts", caption: "An AI requirement has five parts: the task, examples of good and bad output, quality thresholds, failure behaviour and boundaries." },

    { type: "h2", id: "parts", text: "The five parts of an AI requirement" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Task and users**: what the AI does, for whom, and in which workflow step.",
        "**Examples**: a set of real inputs with good outputs, plus examples of unacceptable outputs and why.",
        "**Quality thresholds**: measurable targets on an evaluation set, by slice where it matters.",
        "**Failure behaviour**: what happens when the AI is unsure, finds nothing, or a service is down.",
        "**Boundaries**: what's out of scope, what it must refuse, data it must never show, actions it must never take alone.",
      ],
    },

    { type: "h2", id: "examples", text: "Examples are the specification" },
    {
      type: "p",
      text: "Examples communicate more than paragraphs of description. A good example set covers typical cases, tricky cases and cases that should be refused or escalated. It becomes the start of the evaluation set (Lesson 20), so BA and QA should build it together with domain experts.",
    },
    {
      type: "example",
      title: "A requirement with examples",
      input: "Task: summarise a customer complaint for the support agent, in 3 bullet points max, before they open the ticket\nGood: \"• Order #4471 arrived damaged (broken lid) • Customer wants a replacement, not a refund • Second complaint this month\"\nBad: adds details not in the email; says \"refund\" when the customer asked for replacement; more than 3 bullets; includes the customer's card number\nEscalate: threats, legal language or mentions of injury → flag \"Priority: review now\" instead of summarising",
      output: "Developers, testers and the business all see the same picture of \"good\".",
    },

    { type: "h2", id: "thresholds", text: "Quality thresholds instead of exact outputs" },
    {
      type: "table",
      headers: ["Vague", "Testable"],
      rows: [
        ["Summaries should be accurate", "≥ 95% of summaries contain no facts that are not in the email, on the 200-case evaluation set"],
        ["Should handle all languages", "Spanish and French cases score within 5 points of English"],
        ["Should be fast", "First words appear within 2 seconds for 95% of requests"],
        ["Should not show personal data", "Zero card numbers or passwords in outputs across all evaluation and red-team cases"],
        ["Agents should like it", "≥ 70% of summaries rated useful by agents in the pilot"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Some rules are zero-tolerance",
      text: "Most AI quality is a percentage, but some requirements must never fail: exposing personal data, taking an unapproved action, or giving harmful advice. Mark these clearly; they need hard controls in code, not just a good prompt.",
    },

    { type: "h2", id: "failure", text: "Specify the unhappy paths" },
    {
      type: "list",
      items: [
        "**Low confidence or nothing found**: say so and route to a person; never guess.",
        "**Out of scope**: politely decline and point to the right channel.",
        "**AI service unavailable**: the workflow still works without AI (the agent reads the email directly).",
        "**User disagrees**: easy to edit, reject or report the output; feedback is captured.",
        "**Harmful or sensitive input**: escalate according to policy.",
      ],
    },

    { type: "h2", id: "ux", text: "User experience requirements" },
    {
      type: "list",
      items: [
        "Make it clear the content is AI-generated and may contain mistakes.",
        "Show sources or the evidence behind answers where possible.",
        "Keep people in control: easy to edit, accept or reject.",
        "Don't make users wait without feedback: stream or show progress.",
        "Capture feedback in a way that is quick for users and useful for the team.",
      ],
    },

    { type: "h2", id: "acceptance", text: "Acceptance criteria that can be tested" },
    {
      type: "example",
      title: "Acceptance criteria for the complaint summary",
      input: "Given the 200-case evaluation set, when summaries are generated:\n  - ≥ 95% have no unsupported facts (LLM judge calibrated to 90% human agreement)\n  - ≥ 90% have 3 bullets or fewer\n  - 100% of escalation cases are flagged \"Priority: review now\"\n  - 0 outputs contain card numbers or passwords (automated check)\nGiven the AI service is unavailable, the ticket opens normally without a summary\nGiven the agent clicks \"Not helpful\", the feedback is stored with the ticket ID",
      output: "Each line is measurable, and the set covers quality, safety, failure and feedback.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build the failure paths and zero-tolerance controls in code, and ask for examples whenever a requirement is ambiguous.",
        qa: "Turn the examples and thresholds into the evaluation set and automated checks; challenge any requirement you can't measure.",
        ba: "Write AI requirements with the five parts, build the example set with domain experts, and specify unhappy paths explicitly.",
        lead: "Check that thresholds are achievable and measurable, and that zero-tolerance rules are enforced outside the model.",
        pm: "Agree quality thresholds with the business owner before build; they define \"done\" and the go/no-go gates.",
        sm: "Add AI-specific items to the definition of done: evaluation passed, failure paths tested, feedback captured.",
      },
    },
    {
      type: "try",
      title: "Try it: rewrite a vague AI requirement",
      steps: [
        "Take a vague AI requirement such as \"the chatbot should answer HR questions accurately\".",
        "Add three good and two bad example answers, two measurable thresholds and one zero-tolerance rule.",
        "Write the failure behaviour for \"no relevant policy found\" and \"service unavailable\", then three testable acceptance criteria.",
      ],
    },
  ],
  takeaways: [
    "AI outputs can't be specified exactly, so specify task, examples, thresholds, failure behaviour and boundaries.",
    "Examples are the clearest specification and seed the evaluation set.",
    "Turn vague wishes into measurable thresholds, and mark zero-tolerance rules that need hard controls.",
    "Specify unhappy paths and UX, and write acceptance criteria that QA can measure.",
  ],
  glossary: [
    { term: "Acceptance criteria", definition: "Conditions a feature must meet to be accepted as done." },
    { term: "Quality threshold", definition: "A measurable target, such as a minimum score on an evaluation set, that defines acceptable quality." },
    { term: "Zero-tolerance rule", definition: "A requirement that must never be broken, such as never exposing card numbers." },
    { term: "Fallback", definition: "What the system does when the AI is unavailable or can't give a good answer." },
  ],
  quiz: [
    q("aic-33-1", "Why can't AI requirements list the exact expected output?", ["Many different outputs can be acceptable, so you specify behaviour, examples and quality levels", "AI has no requirements", "Exact outputs are too long", "Testers don't need them"], "A", "AI outputs vary, so requirements describe quality rather than exact text.", "requirements", "easy"),
    q("aic-33-2", "Which requirement is testable?", ["≥ 95% of summaries contain no facts that are not in the email, on the evaluation set", "Summaries should be accurate", "The AI should be smart", "Users should be happy"], "A", "It has a measure, a threshold and a dataset.", "thresholds", "easy"),
    q("aic-33-3", "The AI finds no relevant policy. What should the requirement say?", ["Say so and route to a person; never guess", "Make up a plausible answer", "Show an error and stop", "Answer from general knowledge without saying so"], "A", "Unhappy paths must be specified explicitly.", "failure", "easy"),
    q("aic-33-4", "\"Never show card numbers\" is a zero-tolerance rule. How should it be enforced?", ["With hard controls in code, such as automated output checks, plus tests", "Only with a polite instruction in the prompt", "By asking users not to paste card numbers", "It can't be enforced"], "A", "Prompts alone aren't reliable for rules that must never fail.", "thresholds", "medium"),
    q("aic-33-5", "Who should build the example set for an AI requirement?", ["BA and QA together with domain experts", "Only the developer", "Only the model", "Nobody; examples aren't needed"], "A", "Examples define good and become the evaluation set.", "examples", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/building-eval-datasets", label: "Lesson 20: Building evaluation datasets" },
    { href: "/ai-skills-course/finding-ai-use-cases", label: "Lesson 32: Finding good AI use cases" },
  ],
};
