import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiForTeamCeremonies: Lesson = {
  slug: "ai-for-team-ceremonies",
  title: "Using AI in team ceremonies",
  summary:
    "Practical, safe ways to use AI helpers in agile ceremonies: refinement, sprint planning, stand-ups, reviews and retrospectives, plus meeting notes and reporting. Includes ready-to-use prompts, privacy and trust rules, and where AI should stay out of the room.",
  minutes: 15,
  objectives: [
    "Use AI to prepare for and follow up on refinement, planning, reviews and retrospectives",
    "Apply privacy, consent and trust rules when using AI with team conversations",
    "Recognise where AI adds noise or harm, and keep human conversation at the centre",
  ],
  blocks: [
    { type: "h2", id: "principle", text: "The guiding principle: prepare and follow up, don't replace" },
    {
      type: "p",
      text: "Ceremonies exist so people can talk, decide and commit together. AI is most useful **before** a ceremony (preparing, summarising, spotting gaps) and **after** it (notes, actions, reports). It should not replace the conversation, make decisions for the team, or monitor individuals.",
    },
    { type: "diagram", id: "ceremony-ai-map", caption: "Where AI helps around each ceremony: mostly preparation before and follow-up after, while the conversation itself stays human." },

    { type: "h2", id: "refinement", text: "Backlog refinement" },
    {
      type: "list",
      items: [
        "Draft acceptance criteria and edge cases for a story, for the team to review and correct.",
        "Spot ambiguous wording, missing information and hidden dependencies before the session.",
        "Suggest how to split large stories into smaller vertical slices.",
        "Generate test ideas early, so QA can raise risks during refinement.",
      ],
    },
    {
      type: "example",
      title: "A refinement prompt",
      input: "You are helping an agile team refine a user story before the session.\nStory: \"As a customer, I want to change my delivery address after ordering.\"\nContext: orders ship within 24 hours; address changes after dispatch go through the courier.\nList: (1) questions the team should answer, (2) draft acceptance criteria in Given/When/Then, (3) edge cases, (4) ways to split it into smaller stories.\nMark anything you are unsure about as an assumption.",
      output: "A starting point the team challenges and improves, not a finished answer.",
    },

    { type: "h2", id: "planning", text: "Sprint planning" },
    {
      type: "list",
      items: [
        "Summarise the state of the backlog and carry-over work before planning.",
        "Draft a sprint goal from the top-priority items for the team to discuss.",
        "Break agreed stories into a first list of tasks.",
        "Highlight risks and dependencies from story descriptions.",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Estimates belong to the team",
      text: "AI can't know your codebase, skills or capacity as well as the team does, and AI-suggested estimates can anchor people's thinking. Let the team estimate; use AI only to surface questions that affect the estimate.",
    },

    { type: "h2", id: "standup", text: "Daily stand-up" },
    {
      type: "p",
      text: "Stand-ups are short and conversational, so AI has a small role. A useful one is a daily summary of the board, blocked items and build status shared before the stand-up, so the meeting focuses on collaboration rather than status reporting.",
    },

    { type: "h2", id: "review", text: "Sprint review" },
    {
      type: "list",
      items: [
        "Draft release notes and a summary of what was delivered, from completed stories.",
        "Prepare a stakeholder-friendly explanation of technical changes.",
        "Summarise stakeholder feedback after the review into themes and candidate backlog items.",
      ],
    },

    { type: "h2", id: "retro", text: "Retrospectives" },
    {
      type: "list",
      items: [
        "Group anonymous retro notes into themes, which saves time with large teams.",
        "Suggest new retrospective formats to keep sessions fresh.",
        "Track action items across retros and flag recurring themes.",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Protect psychological safety",
      text: "Retrospectives depend on people feeling safe to speak honestly. Never record or transcribe a retro without clear team agreement, never use AI to analyse individuals' sentiment or performance, and keep retro content inside approved tools.",
    },

    { type: "h2", id: "notes", text: "Meeting notes and reporting" },
    {
      type: "list",
      items: [
        "AI transcription and summaries help people who missed the meeting and reduce note-taking.",
        "Tell everyone when a meeting is transcribed, and follow company policy and local law on recording.",
        "Check summaries for accuracy before sharing; AI can misattribute who said or decided what.",
        "Use AI to draft status reports from the board and team updates, then edit for accuracy and tone.",
      ],
    },

    { type: "h2", id: "rules", text: "Rules for using AI with team conversations" },
    {
      type: "table",
      headers: ["Rule", "Why"],
      rows: [
        ["Use approved tools only", "Meeting content often includes confidential plans, customer data and people topics"],
        ["Get agreement before recording", "Consent, trust and, in many places, the law"],
        ["Never monitor individuals", "AI-based productivity or sentiment tracking damages trust and may be unlawful"],
        ["Humans decide", "AI suggests; the team discusses and commits"],
        ["Check before sharing", "Summaries can contain errors and misattributions"],
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Use AI to break stories into tasks and surface technical risks before planning, then bring them to the team as questions.",
        qa: "Use AI to generate test ideas and edge cases ahead of refinement, so quality risks are discussed early.",
        ba: "Use AI to draft acceptance criteria and spot gaps before refinement, then refine them with the team and stakeholders.",
        lead: "Use AI summaries of dependencies and risks to prepare for planning, and keep estimates with the team.",
        pm: "Use AI to draft status reports and stakeholder summaries, and always check them before sending.",
        sm: "Introduce AI helpers into ceremonies gradually with team agreement, protect psychological safety, and keep the conversation human.",
      },
    },
    {
      type: "try",
      title: "Try it: prepare one ceremony with AI",
      steps: [
        "Pick a story for your next refinement and use the refinement prompt with an approved tool.",
        "Mark which suggestions were useful, which were wrong and which raised good questions.",
        "Share the result with your team and agree together whether and how to use AI in that ceremony.",
      ],
    },
  ],
  takeaways: [
    "Use AI to prepare for and follow up on ceremonies; keep the conversation and decisions human.",
    "AI helps most in refinement (criteria, edge cases, splitting), reviews (notes, summaries) and retro theming.",
    "Estimates belong to the team; AI should only surface questions.",
    "Use approved tools, get agreement before recording, never monitor individuals and check summaries before sharing.",
  ],
  glossary: [
    { term: "Backlog refinement", definition: "Regular work to clarify, split and prepare upcoming backlog items." },
    { term: "Psychological safety", definition: "A shared belief that the team is safe for honest speaking and taking risks." },
    { term: "Anchoring", definition: "The tendency to rely too much on the first number or suggestion seen." },
  ],
  quiz: [
    q("aic-36-1", "Where does AI help most with team ceremonies?", ["Preparing before and following up after, while the conversation stays human", "Replacing ceremonies entirely", "Making team decisions", "Monitoring individuals' performance"], "A", "AI supports ceremonies; it doesn't replace them.", "principle", "easy"),
    q("aic-36-2", "Why should the team, not AI, estimate stories?", ["The team knows its codebase and capacity, and AI numbers can anchor thinking", "AI can't count", "Estimates are not important", "AI estimates are always too high"], "A", "AI estimates lack context and can bias the team.", "planning", "medium"),
    q("aic-36-3", "Someone suggests recording and transcribing retrospectives. What should happen first?", ["Clear team agreement, approved tools and following policy and law", "Record without telling anyone", "Analyse each person's sentiment", "Share the transcript publicly"], "A", "Retros depend on trust and consent.", "retro", "easy"),
    q("aic-36-4", "Which is a good AI use in refinement?", ["Drafting acceptance criteria and edge cases for the team to review", "Accepting AI stories without discussion", "Letting AI prioritise the backlog alone", "Asking AI to assign work to people"], "A", "AI drafts; the team reviews and decides.", "refinement", "easy"),
    q("aic-36-5", "What should you do before sharing an AI-generated meeting summary?", ["Check it for accuracy, including who said and decided what", "Nothing; AI summaries are always right", "Add more AI text", "Delete the original notes"], "A", "Summaries can misattribute statements and decisions.", "notes", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/prompting-fundamentals", label: "Lesson 5: Prompting fundamentals" },
    { href: "/ai-skills-course/agile-for-ai", label: "Lesson 35: Agile for AI work" },
  ],
};
