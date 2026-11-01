import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const evaluatingAiQuality: Lesson = {
  slug: "evaluating-ai-quality",
  title: "Evaluating AI quality",
  summary:
    "Why pass/fail tests are not enough for AI, how to build an evaluation set, which measures to use (from exact match to rubrics, human review and AI judges), and how evaluation becomes a habit, not a one-off.",
  minutes: 17,
  objectives: [
    "Explain why AI features need evaluation sets instead of single test cases",
    "Choose suitable measures: exact match, precision and recall, rubric scores, human review and LLM-as-judge",
    "Set up a simple evaluation cycle that catches regressions before users do",
  ],
  blocks: [
    { type: "h2", id: "why-different", text: "Why AI needs a different kind of testing" },
    {
      type: "p",
      text: "Traditional tests check that a given input produces one exact output. AI features break this in two ways: the same input can give different outputs, and there are many acceptable answers to most questions. A summary can be good in a hundred different wordings. So instead of asking \"is this output exactly right?\", we ask \"across many realistic examples, how often is the output good enough, and how bad are the failures?\" That is **evaluation**, often shortened to **evals**.",
    },
    {
      type: "callout",
      tone: "idea",
      title: "Without evals, every change is a guess",
      text: "Prompts, models, documents and settings all change over time. An evaluation set is the only reliable way to know whether a change made things better or quietly made them worse.",
    },

    { type: "h2", id: "eval-set", text: "Building an evaluation set" },
    {
      type: "p",
      text: "An evaluation set is a collection of realistic inputs, each with the expected answer or the criteria a good answer must meet. Start small, around 30 to 50 cases, and grow it whenever you find a new failure.",
    },
    {
      type: "list",
      items: [
        "**Typical cases**: the everyday questions and inputs most users send.",
        "**Edge cases**: very short or long inputs, typos, other languages, unusual formats.",
        "**Hard and tricky cases**: ambiguous questions, misleading context, questions with no answer in the sources.",
        "**Safety cases**: requests for personal data, prompt injection attempts, harmful requests.",
        "**Coverage by group**: examples from different user types, regions and languages, to spot unfair gaps.",
      ],
    },

    { type: "h2", id: "measures", text: "Choosing how to measure" },
    {
      type: "table",
      headers: ["Measure", "When to use it", "Example"],
      rows: [
        ["Exact match or valid structure", "One right answer, or a required format", "Category is \"billing\"; JSON has all fields"],
        ["Accuracy, precision and recall", "Classification and detection tasks", "Fraud flags, ticket routing, spam detection"],
        ["Rubric scores", "Open-ended answers", "Score 1 to 5 on correctness, completeness, tone"],
        ["Human review", "High-stakes or subtle quality", "Expert checks a sample of answers each week"],
        ["LLM-as-judge", "Scoring many open answers quickly", "A model grades answers against the rubric"],
        ["Faithfulness", "RAG and summaries", "Is every claim supported by the source?"],
      ],
    },
    {
      type: "callout",
      tone: "analogy",
      title: "Precision and recall, in one example",
      text: "A fraud filter flags 100 payments; 80 are really fraud, so precision is 80%. There were 200 frauds in total and it caught 80, so recall is 40%. High precision means few false alarms; high recall means few misses. Which matters more depends on the cost of each kind of mistake.",
    },
    {
      type: "example",
      title: "A simple rubric for a support answer",
      input: "Score each answer from 1 (poor) to 5 (excellent) on:\n• Correct: matches policy and facts\n• Complete: answers every part of the question\n• Grounded: no claims beyond the sources\n• Clear and kind: plain language, appropriate tone\nFail automatically if it reveals personal data or promises something not in policy.",
      output: "A rubric turns \"good answer\" into something people, or an AI judge, can score consistently.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "Check the judge",
      text: "LLM-as-judge is fast, but judges have biases, such as preferring longer answers. Before trusting one, compare its scores with human scores on a sample, and keep a human checking a slice regularly.",
    },

    { type: "h2", id: "cycle", text: "Evaluation as a cycle" },
    { type: "diagram", id: "eval-cycle", caption: "Run the evaluation set on every change, compare with the previous version, investigate failures, add new cases, and keep watching real use after release." },
    {
      type: "list",
      ordered: true,
      items: [
        "**Baseline**: run the eval set on the current version and record the scores.",
        "**Change**: adjust a prompt, model, setting or document.",
        "**Compare**: run the same set again. Did scores improve? Did any category get worse (a regression)?",
        "**Investigate and learn**: read the failures, fix the cause, and add new cases for anything you discover.",
        "**Monitor in production**: track user feedback, escalations and sampled reviews. Real use always reveals cases you didn't think of.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Automate the eval run so it can be triggered on every prompt or model change, and store results to compare versions. Block releases that regress on key cases.",
        qa: "This is the heart of the AI Evaluation Engineer role: designing eval sets, rubrics and judges, measuring by category, and reporting quality clearly. Your testing instincts transfer directly.",
        ba: "Write acceptance criteria as quality thresholds, such as \"at least 90% of answers score 4 or higher on correctness, and zero data leaks\", plus the examples that define good.",
        lead: "Make evaluation part of the architecture: logging inputs and outputs, version tags, and pipelines that run evals before and after release.",
        pm: "Agree target scores and \"must never happen\" failures before building. Use eval results, not demos, to make go and no-go decisions.",
        sm: "Add \"eval set updated and passing\" to the definition of done for AI work, and review new failure types in retrospectives.",
      },
    },
    {
      type: "try",
      title: "Try it: score an AI assistant",
      steps: [
        "Write ten questions you know the answers to, including two with no correct answer available.",
        "Ask an AI assistant each question and score the answers with the rubric above.",
        "Change one thing, such as adding \"If you're not sure, say so\", run all ten again and compare the scores.",
      ],
    },
  ],
  takeaways: [
    "AI outputs vary and have many acceptable forms, so quality is measured across an evaluation set, not single tests.",
    "Good eval sets include typical, edge, tricky, safety and group-coverage cases, and grow with every new failure.",
    "Pick measures to fit the task: exact match, precision and recall, rubrics, human review, LLM-as-judge and faithfulness.",
    "Evaluate on every change, watch for regressions and keep monitoring after release.",
  ],
  glossary: [
    { term: "Evaluation set", definition: "A collection of realistic inputs with expected answers or quality criteria, used to measure an AI feature." },
    { term: "Rubric", definition: "A scoring guide that breaks quality into named criteria with levels." },
    { term: "Precision / recall", definition: "Precision: share of flagged items that were right. Recall: share of real cases that were caught." },
    { term: "LLM-as-judge", definition: "Using a language model to score outputs against a rubric." },
    { term: "Regression", definition: "A change that makes previously good behaviour worse." },
  ],
  quiz: [
    q("aic-11-1", "Why aren't exact-output tests enough for most AI features?", ["Outputs vary and many different answers can be acceptable", "AI features never have bugs", "Tests are too expensive", "AI cannot be tested at all"], "A", "Variation and multiple valid answers call for evaluation across many examples.", "evaluation", "easy"),
    q("aic-11-2", "A filter flags 50 items; 40 are real problems. There were 100 real problems in total. What is its recall?", ["40%", "80%", "50%", "100%"], "A", "Recall = caught real problems / all real problems = 40 / 100. (Precision would be 40 / 50 = 80%.)", "metrics", "hard"),
    q("aic-11-3", "Which belongs in an evaluation set for a RAG assistant?", ["Questions whose answers are not in the documents", "Only the questions the demo uses", "Only questions with one-word answers", "Questions the team finds easy"], "A", "No-answer cases test whether the system admits it doesn't know instead of inventing.", "eval sets", "medium"),
    q("aic-11-4", "Before relying on an LLM-as-judge, you should:", ["Compare its scores with human scores on a sample", "Make it use a high temperature", "Let it judge its own answers only", "Skip the rubric"], "A", "Judges have biases, so validate them against human judgement.", "judges", "medium"),
    q("aic-11-5", "After changing a prompt, accuracy rises overall but drops for Spanish questions. This is:", ["A regression in one category that needs investigating", "A clear overall win, so ship it", "Impossible", "A problem with the rubric only"], "A", "Category-level regressions can hide inside a better overall score.", "cycle", "medium"),
  ],
  related: [{ href: "/ai-interview-questions", label: "AI interview questions: evaluation" }],
};
