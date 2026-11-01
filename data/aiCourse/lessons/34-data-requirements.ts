import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const dataRequirements: Lesson = {
  slug: "data-requirements",
  title: "Data requirements and readiness",
  summary:
    "What data an AI feature needs and whether it is ready: the four kinds of data (knowledge, context, examples, feedback), data quality dimensions, ownership and freshness, privacy and permission limits, and a readiness checklist to use before committing to build.",
  minutes: 16,
  objectives: [
    "Identify the four kinds of data an AI feature needs",
    "Assess data quality, ownership, freshness and access",
    "Respect privacy and permission limits, and judge data readiness before building",
  ],
  blocks: [
    { type: "h2", id: "data-matters", text: "AI is only as good as its data" },
    {
      type: "p",
      text: "Most AI features in business don't train their own model, but they still depend heavily on data. A policy assistant is only as good as the policy documents it searches. A complaint summary is only as useful as the ticket data it can see. Data problems discovered late are one of the most common reasons AI projects stall (Lesson 28).",
    },

    { type: "h2", id: "four-kinds", text: "The four kinds of data" },
    { type: "diagram", id: "ai-data-kinds", caption: "An AI feature typically needs knowledge to draw on, context about the current case, examples to evaluate against and feedback to improve." },
    {
      type: "table",
      headers: ["Kind", "What it is", "Example (support assistant)"],
      rows: [
        ["Knowledge", "Documents and records the AI retrieves answers from", "Policies, product manuals, help articles"],
        ["Context", "Information about the current user or case", "The ticket, order history, customer tier"],
        ["Examples", "Inputs with known good outputs, for evaluation and few-shot prompts", "200 past tickets with expert-approved replies"],
        ["Feedback", "Signals from real use", "Accepted, edited or rejected drafts; thumbs up or down"],
      ],
    },

    { type: "h2", id: "quality", text: "Data quality dimensions" },
    {
      type: "table",
      headers: ["Dimension", "Question", "AI symptom when it's poor"],
      rows: [
        ["Accuracy", "Is it correct?", "Confident answers based on wrong information"],
        ["Completeness", "Is anything missing?", "\"I can't find that\" for common questions"],
        ["Freshness", "Is it up to date?", "Answers based on last year's policy"],
        ["Consistency", "Do sources agree?", "Different answers to the same question"],
        ["Structure", "Is it readable by machines?", "Scanned PDFs, tables broken in extraction"],
        ["Coverage", "Does it cover all users, languages and cases?", "Poor results for some regions or languages"],
      ],
    },
    {
      type: "callout",
      tone: "analogy",
      title: "A new employee with a messy filing cabinet",
      text: "Give a new employee three conflicting versions of the refund policy, one of them outdated, and they will give inconsistent answers. AI behaves the same way. Cleaning up the knowledge base often improves AI answers more than any prompt change.",
    },

    { type: "h2", id: "ownership", text: "Ownership, freshness and access" },
    {
      type: "list",
      items: [
        "**Owner**: who is responsible for each source being correct? Without owners, content goes stale.",
        "**Update process**: when a policy changes, how quickly does the AI see it? Who triggers re-indexing?",
        "**Access**: can the system technically reach the data (APIs, exports), and is it allowed to?",
        "**Single source of truth**: remove or mark duplicates and old versions so retrieval doesn't find them.",
      ],
    },

    { type: "h2", id: "privacy", text: "Privacy and permission limits" },
    {
      type: "list",
      items: [
        "**Purpose**: is using this data for this AI feature compatible with why it was collected? Check with privacy colleagues.",
        "**Minimisation**: include only the fields the task needs; mask the rest.",
        "**Permissions**: users must only see AI answers based on data they are allowed to see.",
        "**Sensitive categories**: health, financial, children's and similar data need extra care and approval.",
        "**Evaluation data**: real examples may contain personal data; anonymise them or control access to the evaluation set.",
        "**Retention**: how long are prompts, outputs and feedback kept?",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Permissions are easy to break by accident",
      text: "If all documents are indexed into one search store without permission filtering, the AI can reveal confidential HR or finance documents to anyone who asks the right question. Specify permission rules as requirements.",
    },

    { type: "h2", id: "readiness", text: "A data readiness checklist" },
    {
      type: "example",
      title: "Before committing to build",
      input: "☐ Each needed source identified, with an owner\n☐ Access is technically possible and approved\n☐ Quality checked on a sample: accurate, complete, current, consistent\n☐ Outdated and duplicate content removed or marked\n☐ Update process defined (who, how often)\n☐ Permission rules defined for who can see what\n☐ Privacy review done: purpose, minimisation, sensitive data, retention\n☐ At least 100 realistic examples collected for evaluation\n☐ Plan to capture feedback from real use",
      output: "Unticked boxes are risks or work items for the plan, not reasons to ignore the gap.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build ingestion that respects permissions, handles messy formats, tracks the source version and re-indexes when content changes.",
        qa: "Test with stale, conflicting and restricted documents to make sure the AI picks current sources and never leaks restricted ones.",
        ba: "Own the data requirements: list sources, owners, quality issues, permission rules and the readiness checklist.",
        lead: "Design ingestion, permission filtering and freshness into the architecture, and flag inaccessible data early.",
        pm: "Plan and fund data clean-up and ownership as real work, and treat the readiness checklist as a gate before build.",
        sm: "Make data work visible on the board and help the team get time from content owners.",
      },
    },
    {
      type: "try",
      title: "Try it: run a data readiness check",
      steps: [
        "Pick an AI use case and list the knowledge, context, examples and feedback data it would need.",
        "For one knowledge source, check 10 documents for accuracy, freshness and duplicates.",
        "Go through the readiness checklist and turn each unticked box into a work item with an owner.",
      ],
    },
  ],
  takeaways: [
    "AI features depend on four kinds of data: knowledge, context, examples and feedback.",
    "Check accuracy, completeness, freshness, consistency, structure and coverage; data clean-up often beats prompt tweaks.",
    "Every source needs an owner, an update process and approved access.",
    "Respect purpose, minimisation, permissions and retention, and use a readiness checklist before building.",
  ],
  glossary: [
    { term: "Data readiness", definition: "Whether the data a feature needs is available, accessible, good enough and approved for use." },
    { term: "Data owner", definition: "The person responsible for a data source being accurate, current and used correctly." },
    { term: "Permission filtering", definition: "Making sure AI answers only use data the current user is allowed to see." },
    { term: "Anonymisation", definition: "Removing or altering personal details so individuals can't be identified." },
  ],
  quiz: [
    q("aic-34-1", "The AI gives answers based on last year's policy. Which data quality dimension failed?", ["Freshness", "Structure", "Coverage", "Consistency"], "A", "Outdated content leads to outdated answers.", "quality", "easy"),
    q("aic-34-2", "Which kind of data are past tickets with expert-approved replies?", ["Examples for evaluation", "Feedback", "Context", "Knowledge"], "A", "Inputs with known good outputs are examples.", "kinds", "medium"),
    q("aic-34-3", "All company documents are indexed into one search store without permission filters. What is the risk?", ["The AI may reveal confidential documents to people not allowed to see them", "Search becomes too accurate", "Costs fall too much", "None"], "A", "Permission filtering is essential in retrieval.", "privacy", "easy"),
    q("aic-34-4", "Three conflicting versions of a policy are in the knowledge base. What usually helps most?", ["Remove or mark the outdated versions so there is one source of truth", "A longer prompt", "A bigger model", "Higher temperature"], "A", "Cleaning data often beats prompt changes.", "ownership", "easy"),
    q("aic-34-5", "What should happen to unticked items on the data readiness checklist?", ["Become work items or risks in the plan", "Be ignored", "Be hidden from stakeholders", "Be fixed after launch only"], "A", "Gaps are planned for, not ignored.", "readiness", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/rag-in-practice", label: "Lesson 15: RAG in practice" },
    { href: "/ai-skills-course/security-privacy-governance", label: "Lesson 26: Security, privacy and governance" },
  ],
};
