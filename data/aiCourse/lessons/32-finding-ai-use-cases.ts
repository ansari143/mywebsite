import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const findingAiUseCases: Lesson = {
  slug: "finding-ai-use-cases",
  title: "Finding good AI use cases",
  summary:
    "How to spot where AI genuinely helps: the kinds of tasks AI is good and bad at, when a simple rule or a person is the better answer, discovering opportunities with users, and scoring and prioritising ideas by value, feasibility and risk.",
  minutes: 16,
  objectives: [
    "Recognise tasks where AI fits well, and where rules, ordinary software or people are better",
    "Discover AI opportunities by studying real work, not starting from the technology",
    "Score and prioritise use cases by value, feasibility and risk",
  ],
  blocks: [
    { type: "h2", id: "problem-first", text: "Start from the problem, not the technology" },
    {
      type: "p",
      text: "\"We need to use AI\" is not a use case. Good AI projects start from a real problem: a task that is slow, expensive, error-prone or impossible today. Then you ask whether AI is the right tool for it. Sometimes the answer is a simple rule, a better form or a process change, and that's a good outcome too.",
    },

    { type: "h2", id: "good-fit", text: "Where AI fits well" },
    {
      type: "table",
      headers: ["AI is usually good at…", "Examples"],
      rows: [
        ["Understanding messy language", "Classifying emails, extracting fields from documents, detecting intent"],
        ["Drafting and rewriting", "First drafts of replies, summaries, reports, translations"],
        ["Finding information", "Answering questions from policies, manuals or past cases with sources"],
        ["Spotting patterns at volume", "Grouping feedback themes, flagging unusual cases for review"],
        ["Assisting expert work", "Suggesting test cases, reviewing code, checking documents against a checklist"],
      ],
    },
    {
      type: "table",
      headers: ["Better without AI (or with a person)", "Why"],
      rows: [
        ["Exact calculations, totals, prices", "Ordinary code is precise and cheaper"],
        ["Clear, stable rules (\"if amount > 500, needs approval\")", "A rule is predictable and easy to audit"],
        ["Decisions needing accountability or empathy", "People must own decisions about others' jobs, health or rights"],
        ["Tasks where any error is unacceptable and can't be checked", "AI makes mistakes; you need a way to catch them"],
        ["Rare tasks done a few times a year", "Not worth the build, evaluation and upkeep"],
      ],
    },
    { type: "diagram", id: "use-case-fit", caption: "A quick fit test: AI suits tasks with lots of language or variety, where errors can be checked or are low-cost. Clear rules belong in code; high-stakes judgement stays with people." },

    { type: "h2", id: "discovery", text: "Discovering opportunities" },
    {
      type: "list",
      items: [
        "**Shadow the work**: watch people do the task. Where do they copy, search, re-type, summarise or wait?",
        "**Map the process**: list each step with time, volume and error rate. Look for high-volume, language-heavy steps.",
        "**Ask about pain**: \"What do you spend time on that feels like it shouldn't need you?\"",
        "**Check the data**: does the information the AI would need exist and can it be accessed? (Lesson 34)",
        "**Look at existing tools**: the feature might already exist in software you have.",
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Assist before automate",
      text: "A first version where AI drafts and a person approves is lower risk, builds trust and creates the feedback data you need. Full automation can come later for the cases where quality is proven.",
    },

    { type: "h2", id: "scoring", text: "Scoring and prioritising" },
    {
      type: "table",
      headers: ["Dimension", "Questions", "Score 1–5"],
      rows: [
        ["Value", "Time or cost saved, revenue, quality, customer impact; how many people and how often?", "Higher is better"],
        ["Feasibility", "Is the data available? Can AI do it well (quick test)? How hard is integration?", "Higher is better"],
        ["Risk", "Who is affected by errors? Personal data? Regulation? Reputation?", "Lower is better"],
        ["Measurability", "Can we measure the baseline and the improvement?", "Higher is better"],
      ],
    },
    {
      type: "example",
      title: "Comparing three ideas",
      input: "A · Draft replies to delivery-status emails · value 4, feasibility 5, risk 2, measurable 5\nB · Auto-approve expense claims · value 4, feasibility 3, risk 4, measurable 4\nC · Summarise sales calls into CRM notes · value 3, feasibility 4, risk 2, measurable 3",
      output: "Start with A: high value, data ready, low risk and easy to measure. C is a good second. B needs rules for most claims and human approval for exceptions, so redesign it before using AI.",
    },

    { type: "h2", id: "one-pager", text: "The use case one-pager" },
    {
      type: "list",
      items: [
        "Problem and who has it, with current numbers (volume, time, errors).",
        "Proposed AI help and where people stay in control.",
        "Success metric and target.",
        "Data needed and whether it is accessible.",
        "Main risks and how errors would be caught.",
        "Smallest first version worth testing.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Offer quick feasibility tests: an afternoon prompt experiment on 20 real examples often answers \"can AI do this?\" better than a long debate.",
        qa: "Ask how errors would be caught for each idea; if nobody can say, the use case isn't ready.",
        ba: "Lead discovery: shadow work, map processes with numbers, score ideas and write the one-pagers.",
        lead: "Assess feasibility honestly: data access, integration effort and whether a rule or existing tool would do the job.",
        pm: "Use scoring to build a balanced portfolio: quick wins first, bigger bets once the team has proven the approach.",
        sm: "Run short discovery workshops with the team and users, and keep the backlog of AI ideas visible and prioritised.",
      },
    },
    {
      type: "try",
      title: "Try it: score three ideas",
      steps: [
        "Write down three tasks in your team that take a lot of time or cause errors.",
        "For each, decide whether AI, a rule, a process change or a person is the best answer.",
        "Score the AI candidates on value, feasibility, risk and measurability, and write a one-pager for the top one.",
      ],
    },
  ],
  takeaways: [
    "Start from a real problem; AI is one possible answer alongside rules, process changes and people.",
    "AI suits language-heavy, varied, high-volume tasks where errors can be checked or are low-cost.",
    "Discover opportunities by studying real work and data, and prefer assist-before-automate.",
    "Score ideas on value, feasibility, risk and measurability, and capture each in a one-pager.",
  ],
  glossary: [
    { term: "Use case", definition: "A specific task or problem where a solution, such as AI, is applied for a defined group of users." },
    { term: "Human-in-the-loop", definition: "A design where people review or approve AI outputs before they take effect." },
    { term: "Feasibility", definition: "How practical it is to build something, given data, technology, skills and effort." },
  ],
  quiz: [
    q("aic-32-1", "Which task is the best fit for AI?", ["Drafting replies to thousands of varied customer emails for agents to check", "Adding up invoice totals", "Applying a fixed rule: orders over $500 need approval", "Deciding who gets promoted"], "A", "Language-heavy, varied, high-volume work with human checks suits AI.", "fit", "easy"),
    q("aic-32-2", "Expense claims follow clear written rules. What is the best approach?", ["Use rules for clear cases and people for exceptions; AI only where it adds something", "Let AI approve all claims", "Ignore the rules", "Ask AI to invent new rules"], "A", "Clear, stable rules belong in code.", "fit", "medium"),
    q("aic-32-3", "Where should AI use case discovery start?", ["Studying real work and its problems", "Picking the newest AI tool", "A list of AI features from a vendor", "The cheapest model available"], "A", "Problem first, technology second.", "discovery", "easy"),
    q("aic-32-4", "What does \"assist before automate\" mean?", ["AI drafts and a person approves first; automate only where quality is proven", "Never automate anything", "Automate everything immediately", "Only use AI for internal chat"], "A", "Assisting builds trust and feedback data with lower risk.", "discovery", "easy"),
    q("aic-32-5", "Which idea should usually be prioritised first?", ["High value, data ready, low risk and easy to measure", "High risk with unclear data", "Low value but technically interesting", "Impossible to measure"], "A", "Quick, measurable wins build momentum and trust.", "scoring", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/path/business-analyst", label: "Business Analyst / PO path" },
    { href: "/ai-skills-course/measuring-ai-value", label: "Lesson 31: Measuring value and ROI" },
  ],
};
