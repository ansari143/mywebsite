import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiAcrossTheSdlc: Lesson = {
  slug: "ai-across-the-sdlc",
  title: "AI across the software lifecycle",
  summary:
    "Where AI helps in discovery, requirements, design, coding, testing, release, operations and support, what to keep human, how teams adopt it without chaos, and how to measure whether it is really helping.",
  minutes: 16,
  objectives: [
    "Identify useful, low-risk AI uses in each phase of software delivery",
    "Decide which work must stay human-led and why",
    "Plan a team rollout with clear guidelines and honest measures of impact",
  ],
  blocks: [
    { type: "h2", id: "big-picture", text: "AI is now part of every phase" },
    {
      type: "p",
      text: "So far you have learned how AI works and the building blocks behind AI products. This lesson turns to your daily work: how AI can help a whole team deliver software, from the first idea to supporting customers. The biggest gains rarely come from one clever tool. They come from many small improvements across the lifecycle, used with good judgement.",
    },
    { type: "diagram", id: "sdlc-ai", caption: "AI can assist in every phase. People stay responsible for the decisions in each one." },

    { type: "h2", id: "by-phase", text: "Useful AI by phase" },
    {
      type: "table",
      headers: ["Phase", "Where AI helps", "Keep human"],
      rows: [
        ["Discovery", "Summarise interviews and feedback, group themes, draft personas", "Deciding what problem matters and for whom"],
        ["Requirements", "Draft user stories and acceptance criteria, find gaps and ambiguities", "Agreeing scope and priorities with stakeholders"],
        ["Design", "Compare options, draft diagrams and decision records, list risks", "Architecture decisions and trade-offs"],
        ["Coding", "Suggest code, explain unfamiliar code, write unit tests, refactor", "Code review, security and final responsibility"],
        ["Testing", "Generate test ideas and data, draft automation, analyse failures", "Test strategy, exploratory testing, release judgement"],
        ["Release and operations", "Draft release notes, summarise incidents and logs, suggest runbook steps", "Go/no-go decisions and incident command"],
        ["Support", "Draft replies, route tickets, find duplicates, update help articles", "Sensitive cases, refunds, complaints and empathy"],
        ["Management", "Draft status reports, meeting notes, risk lists and plans", "Commitments, people decisions and accountability"],
      ],
    },
    {
      type: "example",
      title: "One user story, many helpers",
      input: "Story: \"As a customer, I want to save my card so checkout is faster.\"",
      output: "BA: AI drafts acceptance criteria and flags open questions (expired cards? multiple cards?).\nDev: AI suggests code for tokenised card storage; the developer reviews it against security rules.\nQA: AI proposes test cases, including negative and security cases; the tester adds exploratory charters.\nPM: AI drafts the release note and stakeholder update from the closed tickets.",
    },

    { type: "h2", id: "coding-assistants", text: "A word on coding assistants" },
    {
      type: "p",
      text: "Coding assistants are often the first AI tool a team adopts. They can speed up routine work a lot, but they also produce code that looks right and isn't: calls to functions that don't exist, outdated libraries, missing edge cases or security weaknesses. The rule that works: **AI-written code gets the same review, tests and security checks as any other code, and the person who merges it owns it.**",
    },
    {
      type: "callout",
      tone: "warning",
      title: "Watch for silent quality loss",
      text: "If AI makes it easy to produce more code and more documents, review can become the bottleneck, and quality can slip without anyone noticing. Measure defects and rework, not just speed.",
    },

    { type: "h2", id: "rollout", text: "Rolling AI out across a team" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Agree the guardrails**: approved tools, what data may be used (Lesson 6), and review rules for AI output.",
        "**Start with a few high-value, low-risk uses**: for example meeting notes, test idea generation and code explanation.",
        "**Share what works**: a shared prompt library and short demos in team meetings.",
        "**Measure honestly** against a baseline (see below), and keep what helps.",
        "**Revisit regularly**: tools change fast, so review practices every few months.",
      ],
    },

    { type: "h2", id: "measuring", text: "Measuring whether AI is helping" },
    {
      type: "table",
      headers: ["Look at", "Examples"],
      rows: [
        ["Flow", "Cycle time, time from story to release, time to first review"],
        ["Quality", "Escaped defects, rework, incidents, review comments per change"],
        ["People", "Developer and tester satisfaction, time spent on repetitive tasks"],
        ["Customers", "Support resolution time, satisfaction, repeat contacts"],
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "Compare against a baseline",
      text: "Record how things are before introducing AI, then compare after a few sprints. \"It feels faster\" is a start; \"cycle time down, defects flat\" is evidence.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Use AI for boilerplate, tests, explanations and refactoring. Keep design thinking, security review and ownership firmly yours, and keep commits small so reviews stay meaningful.",
        qa: "Use AI to widen coverage: more test ideas, data variations and faster failure analysis. Spend the time saved on exploratory testing, where human curiosity finds what scripts miss.",
        ba: "Let AI do the first draft of stories and summaries, then spend your time on the conversations that clarify value and resolve ambiguity.",
        lead: "Set the team's standards for AI-assisted code and design, and watch review load and quality metrics as adoption grows.",
        pm: "Use AI to cut reporting overhead, and use the baseline-and-compare approach to show leadership the real impact, not just anecdotes.",
        sm: "Facilitate the rollout: guardrails, experiments, sharing sessions and retrospectives focused on how AI is changing the team's way of working.",
      },
    },
    {
      type: "try",
      title: "Try it: map AI onto your team's lifecycle",
      steps: [
        "List your team's main activities from idea to support.",
        "For each, write one AI assist you could try this month and the human decision that stays with a person.",
        "Pick the two with the best value and lowest risk, and decide how you would measure whether they helped.",
      ],
    },
  ],
  takeaways: [
    "AI can assist in every phase of software delivery, from discovery to support.",
    "People stay responsible for decisions, reviews, security, commitments and sensitive cases.",
    "AI-written code needs the same review and testing as any other code, and the merger owns it.",
    "Roll out with guardrails and shared practices, and measure flow, quality, people and customer outcomes against a baseline.",
  ],
  glossary: [
    { term: "SDLC", definition: "Software development lifecycle: the phases from idea to running and supporting software." },
    { term: "Coding assistant", definition: "An AI tool that suggests, explains or edits code inside a developer's tools." },
    { term: "Baseline", definition: "Measurements taken before a change, used to judge its real effect." },
  ],
  quiz: [
    q("aic-13-1", "Which task should stay human-led even with AI help?", ["Deciding scope and priorities with stakeholders", "Drafting first versions of user stories", "Summarising interview notes", "Generating test data variations"], "A", "Agreeing what to build is a judgement and accountability decision.", "phases", "easy"),
    q("aic-13-2", "How should AI-written code be treated?", ["With the same review, tests and security checks as any code; the person merging it owns it", "As already tested because AI wrote it", "As lower priority for review", "As something only AI should maintain"], "A", "AI code can look right and be wrong, so normal engineering discipline applies.", "coding", "easy"),
    q("aic-13-3", "Your team says AI made them faster. What is the best evidence?", ["Cycle time improved against a baseline while defects stayed flat or fell", "Everyone feels busier", "More lines of code were written", "The AI tool's own report"], "A", "Compare flow and quality metrics against a pre-AI baseline.", "measuring", "medium"),
    q("aic-13-4", "What is a sensible first step when rolling out AI to a team?", ["Agree guardrails: approved tools, data rules and review rules", "Let everyone use any tool with any data", "Automate releases with an agent", "Replace code review with AI review"], "A", "Guardrails first, then low-risk, high-value uses.", "rollout", "easy"),
    q("aic-13-5", "What hidden risk can appear when AI makes producing code and documents easier?", ["Review becomes a bottleneck and quality slips unnoticed", "Teams have too much free time", "Models stop working", "Costs always fall to zero"], "A", "More output needs more review; watch defects and rework.", "risks", "medium"),
  ],
  related: [
    { href: "/skills", label: "AI skills roadmaps by role" },
    { href: "/blog/ai-careers-without-coding", label: "AI careers without coding" },
  ],
};
