import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const promptingFundamentals: Lesson = {
  slug: "prompting-fundamentals",
  title: "Prompting fundamentals: getting useful answers",
  summary:
    "The six parts of a strong prompt, before-and-after examples for real work tasks, how to iterate, and reusable templates for developers, testers, analysts and managers.",
  minutes: 16,
  objectives: [
    "Write prompts using the six building blocks: role, task, context, format, constraints and examples",
    "Improve a weak answer by iterating instead of starting over",
    "Build a small personal library of reusable prompts for your role",
  ],
  blocks: [
    { type: "h2", id: "why-prompts", text: "Why the prompt matters so much" },
    {
      type: "p",
      text: "The model only knows what is in its training and in your prompt. A vague prompt forces it to guess what you want, so you get a generic answer. A clear prompt that gives the task, the context and the expected format usually gets a useful answer first time. Prompting is not a trick; it is clear communication, the same skill as briefing a new colleague.",
    },
    {
      type: "callout",
      tone: "analogy",
      title: "Brief it like a smart new colleague",
      text: "Imagine a capable colleague who joined today. They know a lot in general, but nothing about your project, your users or your standards. Whatever you would need to tell them, tell the model.",
    },

    { type: "h2", id: "six-parts", text: "The six building blocks of a strong prompt" },
    { type: "diagram", id: "prompt-anatomy", caption: "Not every prompt needs all six parts, but the task, the context and the format matter most." },
    {
      type: "table",
      headers: ["Block", "What to include", "Example"],
      rows: [
        ["Role", "Who the model should act as", "You are a senior QA engineer"],
        ["Task", "Exactly what to do, with an action verb", "Write test cases for the login page"],
        ["Context", "Background it cannot know", "Users log in with email and a one-time code; we support 3 languages"],
        ["Format", "Shape of the answer", "A table with columns: ID, scenario, steps, expected result"],
        ["Constraints", "Limits and rules", "Maximum 12 cases; include 3 negative cases; no UI wording assumptions"],
        ["Examples", "One sample of a good output", "TC-01 | Valid code | ... | User sees dashboard"],
      ],
    },

    { type: "h2", id: "before-after", text: "Before and after" },
    {
      type: "example",
      title: "A business analyst summarising interviews",
      input: "Weak: Summarise these interview notes.\n\nStrong: You are a business analyst. Summarise the five customer interview notes below for the product team. Group findings into: pain points, requested features and quotes worth sharing. For each pain point, say how many customers mentioned it. Use bullet points, under 250 words. Do not add anything that is not in the notes.\n\n[notes pasted here]",
      output: "The strong prompt gives a role, audience, structure, counting rule, length limit and a guard against invented content, so the summary is usable straight away.",
    },
    {
      type: "example",
      title: "A developer asking for code review",
      input: "Weak: Is this code OK?\n\nStrong: Review this TypeScript function for bugs, edge cases and readability. It runs on our checkout API under high load. List problems in order of severity, each with the line, why it matters and a suggested fix. If there are no serious problems, say so.\n\n[code pasted here]",
      output: "The strong prompt sets the criteria, the setting (high load), the format and permission to say nothing is wrong.",
    },

    { type: "h2", id: "techniques", text: "Five techniques that work almost everywhere" },
    {
      type: "list",
      items: [
        "**Give examples** (often called few-shot prompting): one or two samples of the output you want are worth paragraphs of description.",
        "**Ask for step-by-step thinking on hard problems**: for analysis or tricky logic, ask the model to work through the steps before giving its answer.",
        "**Separate instructions from material**: put pasted documents between clear markers such as `<notes>` and `</notes>`, so the model knows what is data.",
        "**Ask it to ask you**: \"Before you start, ask me up to three questions about anything unclear.\"",
        "**Request a format you can use directly**: a table, a checklist, JSON, or a Jira-ready user story.",
      ],
    },

    { type: "h2", id: "iterate", text: "Iterate instead of starting over" },
    {
      type: "p",
      text: "The first answer is a draft. Improve it with short, specific follow-ups rather than rewriting your whole prompt: \"Make it shorter\", \"Use simpler words for non-technical readers\", \"Add two edge cases about expired codes\", or \"Show this as a table\". When you get a result you like, save the final prompt so you can reuse it.",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Build your prompt library",
      text: "Keep a document with your best prompts for repeated tasks, such as status reports, test cases, code reviews and meeting summaries. Share it with your team. A good shared prompt library is one of the fastest ways a team gains from AI.",
    },

    { type: "h2", id: "templates", text: "Starter templates for your role" },
    {
      type: "roles",
      notes: {
        dev: "\"Explain what this code does, step by step, for someone new to the codebase. Then list three risks if we change it.\" Also: \"Write unit tests for this function covering normal, edge and error cases, using [framework].\"",
        qa: "\"Act as a QA engineer. From this user story and its acceptance criteria, write test cases in a table: ID, scenario, preconditions, steps, expected result. Include negative and boundary cases.\"",
        ba: "\"Turn these meeting notes into user stories in the format As a… I want… so that…, each with three acceptance criteria in Given/When/Then form. Flag anything ambiguous as an open question.\"",
        lead: "\"Compare these two technical approaches for [problem] on: complexity, cost, risk, scalability and time to deliver. End with a recommendation and the main trade-off.\"",
        pm: "\"From these updates, write a one-page status report for senior stakeholders: overall status (RAG), key progress, top three risks with owners, and decisions needed. Plain English, no jargon.\"",
        sm: "\"Suggest five retrospective formats for a team that has just finished a stressful release. For each: purpose, steps and time needed.\"",
      },
    },
    {
      type: "try",
      title: "Try it: upgrade one real prompt",
      steps: [
        "Take a task you did this week and write the prompt you would normally type.",
        "Rewrite it using at least four of the six building blocks.",
        "Run both and compare. Then make two short follow-up requests to improve the better one, and save the final prompt in your library.",
      ],
    },
  ],
  takeaways: [
    "Prompting is clear briefing: tell the model what a new colleague would need to know.",
    "Role, task, context, format, constraints and examples are the six building blocks; task, context and format matter most.",
    "Examples, clear separation of material, and asking for a usable format improve almost any prompt.",
    "Treat the first answer as a draft, iterate with short follow-ups, and save prompts that work.",
  ],
  glossary: [
    { term: "Prompt", definition: "The instructions and material you give a model." },
    { term: "Few-shot prompting", definition: "Including a few examples of the desired output in the prompt." },
    { term: "System prompt", definition: "Standing instructions set by an application that apply to every message in a conversation." },
  ],
  quiz: [
    q("aic-5-1", "Which three prompt blocks usually matter most?", ["Task, context and format", "Role, tone and emojis", "Length, language and font", "Examples, temperature and tokens"], "A", "Saying what to do, giving the background and specifying the output shape has the biggest effect.", "building blocks", "medium"),
    q("aic-5-2", "What is few-shot prompting?", ["Including a few examples of the output you want", "Keeping the prompt under a few words", "Asking several models at once", "Running the prompt a few times"], "A", "Examples show the model exactly what good output looks like.", "techniques", "easy"),
    q("aic-5-3", "The first answer is close but too long and too technical. What is the best next step?", ["Ask a short follow-up: make it shorter and simpler for non-technical readers", "Start a new chat and retype everything", "Give up and write it yourself", "Raise the temperature"], "A", "Iterating with specific follow-ups is faster than starting over.", "iteration", "easy"),
    q("aic-5-4", "Why put pasted documents between markers like <notes> and </notes>?", ["So the model can tell your instructions apart from the material", "Because the model cannot read plain text", "To reduce the price", "To make the answer longer"], "A", "Clear separation helps the model treat pasted content as data, not instructions.", "techniques", "medium"),
    q("aic-5-5", "Which prompt is strongest for a status report?", ["Write a one-page report for senior stakeholders: RAG status, progress, top three risks with owners, decisions needed", "Write a report", "Make this sound good", "Summarise"], "A", "It gives audience, structure, content and length.", "practice", "easy"),
  ],
  related: [
    { href: "/practice-tests/ai-skills/prompt-engineering-practice-test", label: "Prompt engineering practice test" },
    { href: "/blog/prompt-engineering-career-guide", label: "Prompt engineering career guide" },
  ],
};
