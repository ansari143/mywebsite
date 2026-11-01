import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const capstoneProjects: Lesson = {
  slug: "capstone-projects",
  title: "Capstone projects by role",
  summary:
    "Put the course into practice with a guided capstone project for your role: what to build or produce, the steps, what \"good\" looks like, and a checklist so the result can be shown to a manager or employer as real evidence of your AI skills.",
  minutes: 18,
  objectives: [
    "Choose a capstone project that fits your role and target AI role",
    "Plan and complete it in small steps using what you learned in the course",
    "Present the result as clear, credible evidence of your skills",
  ],
  blocks: [
    { type: "h2", id: "why-capstone", text: "Why a capstone matters" },
    {
      type: "p",
      text: "Reading about AI builds understanding. Doing something real with it builds skill, and gives you **evidence**: something you can show a manager, a hiring panel or a client. A good capstone is small enough to finish in two to four weeks of part-time effort, and realistic enough that it could be used at work.",
    },
    { type: "diagram", id: "capstone-flow", caption: "Every capstone follows the same arc: pick a real problem, build or produce something, measure it honestly, and write it up so others can understand and trust the result." },
    {
      type: "callout",
      tone: "warning",
      title: "Use safe data",
      text: "Use public data, made-up examples or work data you are clearly allowed to use with approved tools. Never put confidential or personal data into a personal project or a public portfolio (Lesson 6).",
    },

    { type: "h2", id: "projects", text: "Capstone projects by role" },
    {
      type: "table",
      headers: ["Role path", "Capstone project", "What you produce"],
      rows: [
        ["Developer → AI Engineer", "A RAG assistant over a public document set (e.g. a product's documentation), with citations, guardrails and an evaluation set", "Working app, code repository, evaluation results, short design note"],
        ["Tester → AI Evaluation Engineer", "An evaluation suite for an AI feature: 100+ cases across slices, a calibrated LLM judge, a red-team set and a CI gate", "Dataset, rubric, judge calibration results, evaluation report"],
        ["Tech Lead → AI Architect", "A reference architecture for an AI use case, with ADRs, model selection, governance controls and a cost model", "Architecture diagram, 3–5 ADRs, cost estimate, risk controls"],
        ["PM / DM → AI Delivery Manager", "A delivery plan for an AI initiative: stages and gate criteria, evidence-based milestones, risk register and value case", "Stage plan, gate criteria, risk register, ROI model"],
        ["BA / PO → AI BA / PO", "A use case discovery and specification: scored opportunities, one-pager, AI requirements with examples and data readiness check", "Opportunity scores, one-pager, requirement spec, readiness checklist"],
        ["Scrum Master → AI-ready Agile Coach", "An AI adoption playbook for a team: working agreement, AI definition of done, ceremony helpers and a learning plan, trialled for two sprints", "Playbook, trial results, retrospective findings"],
      ],
    },

    { type: "h2", id: "steps", text: "Six steps for any capstone" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Pick a real problem** you or your organisation recognise, and write it in two sentences with who has it and why it matters.",
        "**Set success criteria** up front: what will you measure, and what result would count as good? (Lessons 19 and 33)",
        "**Build or produce the smallest useful version** in about a week.",
        "**Measure honestly** with realistic examples, including failure cases, not just the best demo.",
        "**Improve once or twice** based on what the measurement showed, and record what changed.",
        "**Write it up** in one to two pages: problem, approach, results, limitations and what you'd do next.",
      ],
    },

    { type: "h2", id: "good-looks-like", text: "What \"good\" looks like" },
    {
      type: "table",
      headers: ["Weak capstone", "Strong capstone"],
      rows: [
        ["\"I built a chatbot\"", "\"A policy assistant that answers 86% of 120 test questions correctly with sources, and refuses when nothing relevant is found\""],
        ["Only shows impressive examples", "Shows typical cases, failures and what was done about them"],
        ["No numbers", "Baseline, target and measured results"],
        ["Hides limitations", "States limitations and risks clearly"],
        ["Only the final result", "Shows decisions and trade-offs along the way"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Honest limitations increase trust",
      text: "Experienced reviewers know AI is imperfect. A write-up that says \"it struggles with tables in scanned PDFs; next I'd try a better extraction step\" shows more skill than one claiming perfection.",
    },

    { type: "h2", id: "checklist", text: "Capstone checklist" },
    {
      type: "example",
      title: "Before you call it done",
      input: "☐ Problem statement in two sentences\n☐ Success criteria written before building\n☐ Safe data only, and tools approved for it\n☐ Realistic test set, including hard and failure cases\n☐ Measured results with numbers\n☐ At least one improvement cycle documented\n☐ Limitations and risks stated\n☐ One- to two-page write-up with a diagram\n☐ Shared for feedback with at least one colleague or peer",
      output: "This checklist also works as the structure of your write-up.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build the RAG assistant capstone; your evaluation results and design note matter as much as the code.",
        qa: "Build the evaluation suite capstone; show judge calibration and slice results, which are rare and valued skills.",
        ba: "Do the discovery and specification capstone; a well-scored opportunity and a testable AI requirement are strong evidence.",
        lead: "Do the reference architecture capstone; ADRs and a cost model show architect-level thinking.",
        pm: "Do the delivery plan capstone; gate criteria, a risk register and a value case show you can deliver AI, not just talk about it.",
        sm: "Run the team adoption playbook for two sprints; real retrospective findings make it credible.",
      },
    },
    {
      type: "try",
      title: "Try it: plan your capstone today",
      steps: [
        "Choose the capstone for your role path, or adapt it to a real problem at work.",
        "Write the two-sentence problem statement and three success criteria with numbers.",
        "Put three one-week milestones in your calendar: build, measure and improve, write up.",
      ],
    },
  ],
  takeaways: [
    "A capstone turns knowledge into skill and gives you evidence others can see.",
    "Each role path has a capstone matched to its target AI role.",
    "Follow six steps: real problem, success criteria, small build, honest measurement, improvement, write-up.",
    "Strong capstones show numbers, failures, limitations and decisions, using only safe data.",
  ],
  glossary: [
    { term: "Capstone project", definition: "A final project that brings together what was learned in a course into one practical piece of work." },
    { term: "Portfolio", definition: "A collection of work samples that show your skills to others." },
    { term: "Write-up", definition: "A short document explaining a project's problem, approach, results and limitations." },
  ],
  quiz: [
    q("aic-37-1", "Which capstone description is strongest?", ["A policy assistant answering 86% of 120 test questions correctly with sources, and refusing when nothing relevant is found", "I built a chatbot", "An AI that is very smart", "A demo that worked on three questions"], "A", "Specific, measured and honest about behaviour.", "good looks like", "easy"),
    q("aic-37-2", "When should success criteria for a capstone be written?", ["Before building", "After seeing the results", "Never", "Only if a manager asks"], "A", "Criteria set in advance keep the measurement honest.", "steps", "easy"),
    q("aic-37-3", "What data should a personal capstone use?", ["Public, made-up or clearly permitted data with approved tools", "Any customer data you can access", "Confidential documents from work", "Colleagues' personal records"], "A", "Never put confidential or personal data in a personal project.", "data", "easy"),
    q("aic-37-4", "Why include limitations in your write-up?", ["It shows judgement and makes the results more credible", "It is required by law", "To make the project look worse", "It isn't useful"], "A", "Reviewers trust honest, specific limitations.", "good looks like", "medium"),
    q("aic-37-5", "Which capstone fits a tester moving toward AI Evaluation Engineer?", ["An evaluation suite with slices, a calibrated judge, red-team cases and a CI gate", "A company logo redesign", "A sprint planning template", "A cost model for GPUs"], "A", "It shows the core evaluation engineering skills.", "projects", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/evaluation-strategy", label: "Lesson 19: Evaluation strategy" },
    { href: "/ai-skills-course/requirements-for-ai", label: "Lesson 33: Requirements for AI" },
  ],
};
