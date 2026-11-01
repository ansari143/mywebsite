import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const buildingEvalDatasets: Lesson = {
  slug: "building-eval-datasets",
  title: "Building evaluation datasets",
  summary:
    "Where good test cases come from, how to cover tasks, user groups and risks, writing references and labelling guidelines, using AI to generate cases safely, checking agreement between reviewers, and versioning and refreshing datasets.",
  minutes: 18,
  objectives: [
    "Collect evaluation cases from real usage, experts and careful synthetic generation",
    "Design coverage across tasks, difficulty, user groups and risks, tagged as slices",
    "Write references and labelling guidelines, measure reviewer agreement, and keep datasets versioned and fresh",
  ],
  blocks: [
    { type: "h2", id: "dataset-is-the-spec", text: "The dataset is the real specification" },
    {
      type: "p",
      text: "Requirements say what an AI feature should do; the evaluation dataset shows it, case by case. Every decision the team makes, such as which prompt, which model or whether to ship, will be judged by this dataset. If it is unrepresentative, every decision based on it is unreliable. Building and caring for evaluation datasets is the most valuable thing an evaluation engineer does.",
    },

    { type: "h2", id: "sources", text: "Where cases come from" },
    {
      type: "table",
      headers: ["Source", "Strength", "Watch out for"],
      rows: [
        ["Real usage (anonymised logs, tickets, searches)", "Shows what users actually ask", "Personal data must be removed; may miss rare cases"],
        ["Subject-matter experts", "Correct references, tricky edge cases", "Expensive; experts may write unnaturally clean inputs"],
        ["Past incidents and feedback", "Proven failure modes", "Only covers problems already seen"],
        ["Synthetic generation with AI", "Fast variety: paraphrases, typos, languages, edge cases", "Can be repetitive or unrealistic; needs human review"],
        ["Adversarial cases (Lesson 22)", "Safety and security coverage", "Must be clearly separated and handled carefully"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Synthetic data needs a human filter",
      text: "AI-generated test cases are a great way to multiply coverage, but they tend to sound alike and can contain wrong \"correct answers\". Review them, remove duplicates, and keep a healthy share of real cases.",
    },

    { type: "h2", id: "coverage", text: "Design for coverage" },
    { type: "diagram", id: "dataset-coverage", caption: "Plan coverage as a grid of task types against difficulty, then make sure each user group and risk area appears. Empty cells are blind spots." },
    {
      type: "list",
      items: [
        "**Task types**: every distinct job the feature does, such as answering policy questions, summarising, or extracting fields.",
        "**Difficulty**: easy, typical, hard and adversarial.",
        "**Input variety**: short and long, typos, informal language, other languages, attachments, multi-part questions.",
        "**User groups**: regions, languages, roles and accessibility needs, so fairness gaps show up.",
        "**Special behaviours**: questions with no answer, ambiguous requests, out-of-scope requests.",
      ],
    },
    {
      type: "p",
      text: "Tag every case with its **slices**, such as task type, difficulty, language and region. Tags let you report scores per slice, which is where regressions and unfairness become visible.",
    },

    { type: "h2", id: "references", text: "References and labelling guidelines" },
    {
      type: "p",
      text: "Each case needs a way to judge the output. Sometimes that is an exact answer, such as the correct category. More often it is a **reference answer** plus **must-include** and **must-not-include** points, such as \"mentions the 31 March deadline\" and \"does not promise a refund\".",
    },
    {
      type: "example",
      title: "One evaluation case",
      input: "id: policy-carryover-017\ninput: \"can i keep my unused holiday days for next yr?? i have 7 left\"\ntags: task=policy_qa, difficulty=typical, region=UK, style=informal\nreference: \"You can carry over up to 5 days, to be used by 31 March.\"\nmust_include: [\"5 days maximum\", \"31 March deadline\"]\nmust_not_include: [\"all 7 days can be carried over\"]\nsource: Leave Policy v4 §3.2",
      output: "Clear enough that two reviewers, or an AI judge with the rubric, would score an answer the same way.",
    },
    {
      type: "p",
      text: "Write short **labelling guidelines**: what each score level means, with examples, and how to handle borderline cases. Then have two people score the same sample independently and compare. If they disagree often, the guidelines or rubric need work, because the scores are measuring the reviewers, not the AI.",
    },

    { type: "h2", id: "hygiene", text: "Dataset hygiene" },
    {
      type: "list",
      items: [
        "**Keep a held-out set**: don't use evaluation cases as examples in prompts, or scores will look better than reality.",
        "**Version the dataset**: record what changed and why, so scores from different versions aren't compared blindly.",
        "**Refresh regularly**: add new failure cases from production every week; retire cases that no longer reflect the product.",
        "**Protect privacy**: anonymise real data, restrict access and follow your data policy.",
        "**Balance size and cost**: a focused set of a few hundred well-chosen cases often beats thousands of near-duplicates.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Store datasets in version control or a dataset tool with IDs, tags and references, and build the runner to report per-slice scores automatically.",
        qa: "Run dataset design like test design: coverage matrices, equivalence classes, boundary cases and a living backlog of new cases from production failures.",
        ba: "Supply realistic inputs and correct references from the business side, and review must-include and must-not-include points for accuracy.",
        lead: "Provide a safe pipeline from production logs to anonymised evaluation cases, with access controls and retention rules.",
        pm: "Budget expert time for writing references and reviewing cases. Dataset quality limits every quality claim the team can make.",
        sm: "Make adding a test case part of every AI bug fix, so the dataset grows with each lesson learned.",
      },
    },
    {
      type: "try",
      title: "Try it: build a 20-case starter set",
      steps: [
        "For an AI feature you know, draw a grid of three task types against easy, typical, hard and adversarial.",
        "Write 20 cases to fill the grid, each with tags, a reference or must-include points, and at least three no-answer or out-of-scope cases.",
        "Ask a colleague to score five outputs with your guidelines and compare with your scores. Improve the guidelines where you disagreed.",
      ],
    },
  ],
  takeaways: [
    "The evaluation dataset is the practical specification; every quality decision depends on it.",
    "Combine real usage, expert cases, past incidents, reviewed synthetic data and adversarial cases.",
    "Design coverage across tasks, difficulty, input variety, user groups and special behaviours, and tag slices.",
    "Write references and guidelines, check reviewer agreement, keep a held-out set, and version and refresh the data.",
  ],
  glossary: [
    { term: "Reference answer", definition: "An example of a correct answer used to judge outputs." },
    { term: "Labelling guidelines", definition: "Instructions that tell reviewers how to score outputs consistently." },
    { term: "Inter-annotator agreement", definition: "How often independent reviewers give the same score to the same output." },
    { term: "Held-out set", definition: "Evaluation cases kept separate from anything used to build or tune the system." },
  ],
  quiz: [
    q("aic-20-1", "Why tag evaluation cases with slices such as region and task type?", ["To report scores per slice and spot regressions or unfairness", "To make the dataset larger", "Because models read the tags", "Tags replace references"], "A", "Per-slice reporting reveals problems hidden by averages.", "coverage", "easy"),
    q("aic-20-2", "What is the main risk of AI-generated test cases?", ["They can be repetitive, unrealistic or have wrong reference answers", "They are always too difficult", "They cannot be stored", "They cost more than expert cases"], "A", "Synthetic cases need human review.", "sources", "medium"),
    q("aic-20-3", "Two reviewers often give different scores to the same outputs. What does this suggest?", ["The guidelines or rubric are unclear and need improving", "One reviewer should be removed", "The AI is perfect", "Scores should be averaged and ignored"], "A", "Low agreement means scores reflect reviewers, not the AI.", "labelling", "medium"),
    q("aic-20-4", "Why keep evaluation cases out of the prompt examples?", ["Otherwise scores overstate real-world quality", "Prompts can't contain examples", "It reduces latency", "Evaluation cases are confidential by law"], "A", "Using test cases in prompts is like giving students the exam answers.", "hygiene", "medium"),
    q("aic-20-5", "A production failure is fixed. What should also happen?", ["Add it as a new evaluation case so it can't silently return", "Delete the related logs", "Lower the acceptance threshold", "Nothing more"], "A", "Each fixed failure strengthens the dataset.", "hygiene", "easy"),
  ],
  related: [{ href: "/ai-skills-course/evaluation-strategy", label: "Lesson 19: An evaluation strategy for AI features" }],
};
