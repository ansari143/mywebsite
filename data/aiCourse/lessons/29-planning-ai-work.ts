import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const planningAiWork: Lesson = {
  slug: "planning-ai-work",
  title: "Estimating and planning AI work",
  summary:
    "How to plan work whose outcome is uncertain: time-boxed experiments, the work people forget (data, evaluation, review, integration, change), milestones based on evidence, running-cost estimates, and how to communicate plans and progress to stakeholders.",
  minutes: 16,
  objectives: [
    "Plan AI work with time-boxed experiments and evidence-based milestones",
    "Include the often-forgotten work: data, evaluation, expert review, integration and adoption",
    "Estimate running costs and communicate uncertainty honestly",
  ],
  blocks: [
    { type: "h2", id: "uncertainty", text: "Planning when you don't know if it will work" },
    {
      type: "p",
      text: "You can't promise \"the AI will be 95% accurate by March\" before you've measured anything. What you **can** promise is a time-boxed effort to find out, and a decision at the end. Plan the **learning** first, then plan the building once the evidence is in.",
    },
    {
      type: "list",
      items: [
        "**Time-box experiments**: \"two weeks to test whether retrieval finds the right policy for 80% of questions\", not \"build the policy assistant\".",
        "**Fix time, flex scope**: if quality isn't there, narrow the use case rather than extending the deadline indefinitely.",
        "**Plan in stages** (Lesson 28): commit firmly to the next stage and roughly to the ones after.",
        "**Give ranges**, not single dates, until evidence reduces the uncertainty.",
      ],
    },
    { type: "diagram", id: "ai-plan-cone", caption: "Uncertainty narrows as evidence comes in. Estimates should be ranges early, becoming firmer after the proof of concept and pilot." },

    { type: "h2", id: "forgotten-work", text: "The work people forget" },
    {
      type: "p",
      text: "AI estimates often cover only the build: prompts, code, integration. In practice, much of the effort lies elsewhere.",
    },
    {
      type: "table",
      headers: ["Work item", "What it involves", "Who"],
      rows: [
        ["Data access and preparation", "Approvals, extraction, cleaning, permissions, keeping documents current", "Data owners, engineers"],
        ["Evaluation set", "Collecting and labelling realistic cases, agreeing rubrics", "Domain experts, evaluation engineer"],
        ["Evaluation runs and iteration", "Many cycles of change, measure, improve", "Engineers, QA"],
        ["Safety and red teaming", "Adversarial testing, guardrails", "QA, security"],
        ["Reviews and approvals", "Security, privacy, legal, risk", "Specialist teams"],
        ["Integration and UX", "Fitting into existing systems and screens, fallback when AI fails", "Developers, designers"],
        ["Monitoring and operations", "Dashboards, alerts, runbooks, support", "Platform, operations"],
        ["Change and training", "Updated processes, user training, communication", "Business owner, change team"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "A useful rule of thumb",
      text: "Teams often find the core prompt or model work is a minority of the total effort. If your plan is mostly \"build the AI\", look again for data, evaluation, approvals, integration and change work.",
    },

    { type: "h2", id: "milestones", text: "Milestones based on evidence" },
    {
      type: "p",
      text: "Make milestones prove something, not just finish something. \"Prompt written\" says little; \"85% usable on the 150-case evaluation set\" says a lot.",
    },
    {
      type: "table",
      headers: ["Weak milestone", "Evidence-based milestone"],
      rows: [
        ["RAG pipeline built", "Correct document retrieved for ≥ 85% of evaluation questions"],
        ["Pilot launched", "Pilot of 40 users running for 4 weeks with weekly quality and adoption report"],
        ["Model integrated", "Drafts accepted with light edits ≥ 70% in the pilot; average handling time measured"],
        ["Security done", "Red team run with no critical findings open; approval recorded"],
      ],
    },

    { type: "h2", id: "running-costs", text: "Estimating running costs" },
    {
      type: "example",
      title: "A simple monthly cost estimate",
      input: "Users: 400 agents × 30 drafts/day × 21 working days = 252,000 drafts/month\nTokens per draft: 3,000 input + 400 output (measured in the proof of concept)\nPrice (example): $1 per million input, $4 per million output tokens\nModel cost: 252,000 × (3,000 × $1 + 400 × $4) / 1,000,000 ≈ $1,160/month\nAdd: evaluation runs, retrieval and hosting, monitoring, a safety margin of 30–50%",
      output: "Measured tokens × realistic volume × current prices, plus the extras. Re-check it in the pilot with real usage.",
      note: "Prices are illustrative. Use your provider's current prices.",
    },

    { type: "h2", id: "communicating", text: "Communicating plans and progress" },
    {
      type: "list",
      items: [
        "Show **quality trends** over time on the evaluation set, not just tasks completed.",
        "State confidence explicitly: \"likely\", \"uncertain until the pilot\", with what would change it.",
        "Report **risks and decisions needed** first, since stakeholders can act on those.",
        "Avoid demo-driven expectations: show typical and failure cases, not only the best ones.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Estimate in experiments and iterations, measure token usage early, and tell the plan owner as soon as quality looks stuck.",
        qa: "Make evaluation work visible in the plan, with time for labelling, rubric agreement and repeated runs.",
        ba: "Bring volumes, peak times and current process timings, which drive both cost estimates and the value case.",
        lead: "Identify integration, platform and approval work early, and estimate running cost and capacity per feature.",
        pm: "Plan learning before building, use ranges and evidence-based milestones, include all the forgotten work, and secure expert time in writing.",
        sm: "Help the team break AI work into small experiments with clear questions, and keep evaluation results visible in reviews.",
      },
    },
    {
      type: "try",
      title: "Try it: re-plan an AI initiative",
      steps: [
        "Take an AI plan or idea and list every work item, using the forgotten-work table as a checklist.",
        "Rewrite three milestones so each proves something with a number.",
        "Make a rough monthly running-cost estimate using volume × tokens × price, plus a margin.",
      ],
    },
  ],
  takeaways: [
    "Plan the learning first with time-boxed experiments; fix time and flex scope.",
    "Include data, evaluation, review, approvals, integration, monitoring and change work, which often outweigh the core build.",
    "Use evidence-based milestones and ranges that narrow as results come in.",
    "Estimate running cost from measured tokens, realistic volume and current prices, and communicate uncertainty openly.",
  ],
  glossary: [
    { term: "Time-box", definition: "A fixed amount of time for a piece of work, after which you decide based on what you learned." },
    { term: "Cone of uncertainty", definition: "The idea that estimates are very uncertain early and become more precise as work progresses." },
    { term: "Evidence-based milestone", definition: "A milestone defined by a measured result rather than by completing an activity." },
  ],
  quiz: [
    q("aic-29-1", "Which is the better way to plan the first phase of an AI feature?", ["A two-week time-boxed experiment to test whether quality can reach a target", "Commit to 95% accuracy by a fixed date", "Build the full product, then measure", "Skip planning until launch"], "A", "Plan the learning first, then the building.", "uncertainty", "easy"),
    q("aic-29-2", "Which work is most often missing from AI estimates?", ["Data preparation, evaluation, approvals, integration and change", "Writing the prompt", "Choosing a model name", "Creating the project folder"], "A", "The core AI build is often a minority of the effort.", "forgotten work", "easy"),
    q("aic-29-3", "Which is an evidence-based milestone?", ["Correct document retrieved for 85% of evaluation questions", "RAG pipeline built", "Prompt written", "Meeting held"], "A", "It proves something measurable.", "milestones", "easy"),
    q("aic-29-4", "Quality is below target as the deadline approaches. What does \"fix time, flex scope\" suggest?", ["Narrow the use case to where quality is good enough", "Extend the deadline indefinitely", "Launch anyway at full scope", "Stop measuring quality"], "A", "Reduce scope rather than drifting on time.", "uncertainty", "medium"),
    q("aic-29-5", "What should a running-cost estimate be based on?", ["Measured tokens per use × realistic volume × current prices, plus a margin", "A guess", "The cost of the demo", "Only the hosting bill"], "A", "Measure in the proof of concept, re-check in the pilot.", "costs", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/cost-speed-and-scale", label: "Lesson 12: Cost, speed and scale" },
    { href: "/ai-skills-course/ai-project-lifecycle", label: "Lesson 28: The AI project lifecycle" },
  ],
};
