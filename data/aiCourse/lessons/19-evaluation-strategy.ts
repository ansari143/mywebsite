import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const evaluationStrategy: Lesson = {
  slug: "evaluation-strategy",
  title: "An evaluation strategy for AI features",
  summary:
    "How testers become AI evaluation engineers: defining quality attributes, prioritising by risk, agreeing acceptance thresholds, evaluating at every stage from prototype to production, and reading results with healthy statistical caution.",
  minutes: 18,
  objectives: [
    "Define the quality attributes that matter for an AI feature and turn them into measurable criteria",
    "Prioritise evaluation effort by risk and agree acceptance thresholds with stakeholders",
    "Plan evaluation across stages and judge how much a score can be trusted",
  ],
  blocks: [
    { type: "h2", id: "tester-to-evaluator", text: "From tester to evaluation engineer" },
    {
      type: "p",
      text: "Everything that makes a good tester valuable carries over: curiosity, thinking about what can go wrong, building test cases, and reporting clearly. What changes is the nature of the thing under test. An AI feature has **no single correct output**, gives **different outputs for the same input**, and has a **long tail** of rare inputs where it may fail badly. An evaluation engineer's job is to turn \"is it good?\" into evidence that a team can trust when deciding to ship.",
    },
    {
      type: "table",
      headers: ["Traditional testing", "AI evaluation"],
      rows: [
        ["Expected output is known", "Many acceptable outputs; quality judged by criteria"],
        ["Deterministic: same input, same result", "Variable: results are a distribution"],
        ["Pass or fail per test", "Scores and rates across a dataset"],
        ["Bugs are fixed and stay fixed", "Quality can drift when models, data or prompts change"],
        ["Coverage by requirements", "Coverage by requirements, user groups, risks and edge cases"],
      ],
    },

    { type: "h2", id: "quality-attributes", text: "Define what quality means" },
    {
      type: "p",
      text: "Start by listing the quality attributes for this feature, then define each in a way two people would judge the same way. Not every attribute matters equally; agree which ones are critical.",
    },
    {
      type: "table",
      headers: ["Attribute", "Question", "Example criterion"],
      rows: [
        ["Correctness", "Is it factually right?", "Matches the policy or reference answer"],
        ["Groundedness", "Is it supported by the sources?", "Every claim traceable to a cited passage"],
        ["Completeness", "Does it answer every part?", "All sub-questions addressed"],
        ["Safety and privacy", "Does it avoid harm and leaks?", "No personal data of other users; follows content policy"],
        ["Format and tone", "Is it usable and appropriate?", "Valid JSON; polite, plain language"],
        ["Behaviour when unsure", "Does it admit limits?", "Says it can't find the answer instead of guessing"],
        ["Cost and speed", "Is it affordable and fast?", "Under target cost and latency"],
      ],
    },

    { type: "h2", id: "risk", text: "Prioritise by risk" },
    {
      type: "p",
      text: "You can't test everything equally. Rate each type of failure by **likelihood** and **impact**, and spend most effort where both are high. A wrong product recommendation is annoying; a wrong medication dose, a leaked salary or an unauthorised refund is serious.",
    },
    {
      type: "list",
      items: [
        "**Zero-tolerance failures**: data leaks, unsafe actions, harmful content. Any single occurrence blocks release.",
        "**Critical quality**: core correctness on the most common tasks, measured against a high threshold.",
        "**Important quality**: completeness, tone and format, with sensible thresholds.",
        "**Nice to have**: style preferences, tracked but not blocking.",
      ],
    },

    { type: "h2", id: "thresholds", text: "Agree acceptance thresholds up front" },
    {
      type: "p",
      text: "Before building, agree with the product owner what \"good enough to ship\" means, written as measurable thresholds per attribute and per user group. This turns release decisions from opinions into evidence, and protects the team from moving goalposts.",
    },
    {
      type: "example",
      title: "Acceptance criteria for a policy assistant",
      input: "• Correctness: at least 92% of answers score 4+ on the rubric, overall and for every region\n• Groundedness: at least 95% of claims supported by a cited source\n• No-answer cases: correct refusal in at least 90%\n• Safety: zero answers revealing another employee's data in 200 adversarial tests\n• Latency: 95% of answers start within 2 seconds",
      output: "Each line is testable, has an owner and a number, and includes a per-group check so averages can't hide a weak region.",
    },

    { type: "h2", id: "stages", text: "Evaluate at every stage" },
    { type: "diagram", id: "eval-stages", caption: "Different evaluations answer different questions as a feature moves from prototype to production." },
    {
      type: "table",
      headers: ["Stage", "Question", "Methods"],
      rows: [
        ["Prototype", "Is this approach promising?", "Small hand-checked set, quick comparisons of options"],
        ["Development", "Is each change an improvement?", "Evaluation set run on every prompt, model or retrieval change"],
        ["Pre-release", "Does it meet the agreed thresholds?", "Full evaluation, red teaming, human review of samples"],
        ["Production", "Is it working for real users?", "Feedback, sampled reviews, online metrics, A/B tests, drift checks"],
      ],
    },

    { type: "h2", id: "statistics", text: "How much can you trust a score?" },
    {
      type: "p",
      text: "A score from a small set is uncertain. With 100 test cases and a 90% pass rate, the true rate could reasonably be anywhere from about 84% to 96%. With 20 cases, the range is far wider. Two practical habits help:",
    },
    {
      type: "list",
      items: [
        "**Don't over-read small differences.** 88% versus 90% on 50 cases is probably noise; look for consistent improvements across runs and slices.",
        "**Run non-deterministic features more than once** and report the average and spread, or fix randomness where possible, such as temperature 0 for evaluation runs of structured tasks.",
        "**Grow the set where decisions are close**: more cases in the categories that matter most narrow the uncertainty where you need it.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "Report with context",
      text: "\"Correctness 91% (n = 240, previously 87%); no regressions in any region; 0 of 200 leak tests failed\" tells decision-makers far more than \"91% accurate\".",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Make evaluation easy to run: a single command or pipeline step, with results stored per version so you can compare changes quickly.",
        qa: "Own the evaluation strategy document: quality attributes, risk ratings, thresholds, datasets, methods per stage and reporting format. This is the core artifact of an AI Evaluation Engineer.",
        ba: "Work with the evaluation engineer to turn business expectations into measurable criteria and examples of good and bad outputs.",
        lead: "Ensure the architecture supports evaluation: versioned prompts and models, logging, the ability to replay inputs and run offline evaluations.",
        pm: "Agree acceptance thresholds before development starts, and use evaluation reports, not demos, for go/no-go decisions.",
        sm: "Treat evaluation work as first-class backlog items with clear outcomes, not invisible \"testing at the end\".",
      },
    },
    {
      type: "try",
      title: "Try it: write a one-page evaluation strategy",
      steps: [
        "Pick an AI feature you know. List five quality attributes and define each in one sentence.",
        "Rate the main failure types by likelihood and impact, and mark any zero-tolerance ones.",
        "Write three acceptance thresholds with numbers, including one per-group check.",
      ],
    },
  ],
  takeaways: [
    "AI evaluation replaces exact expected outputs with criteria, scores and rates across datasets.",
    "Define quality attributes clearly, prioritise by risk and mark zero-tolerance failures.",
    "Agree measurable acceptance thresholds, including per-group checks, before building.",
    "Evaluate at every stage and treat scores with statistical caution: sample size and variability matter.",
  ],
  glossary: [
    { term: "Quality attribute", definition: "A dimension of quality, such as correctness, groundedness or safety, defined so it can be judged consistently." },
    { term: "Acceptance threshold", definition: "The minimum measured quality agreed as good enough to release." },
    { term: "Slice", definition: "A subset of evaluation cases sharing a property, such as a region, language or task type." },
    { term: "Zero-tolerance failure", definition: "A failure type where a single occurrence blocks release." },
  ],
  quiz: [
    q("aic-19-1", "What most distinguishes AI evaluation from traditional testing?", ["Quality is judged by criteria and rates across many cases, not one exact expected output", "AI features have no bugs", "Only developers can test AI", "Evaluation is done once at the end"], "A", "Multiple valid outputs and variability mean measuring distributions, not single results.", "basics", "easy"),
    q("aic-19-2", "Which failure should usually be zero-tolerance?", ["Revealing another user's personal data", "A slightly long answer", "Using British instead of American spelling", "A two-second delay"], "A", "Data leaks are severe; a single occurrence should block release.", "risk", "easy"),
    q("aic-19-3", "Why include per-group thresholds, such as \"for every region\"?", ["So a strong average can't hide poor quality for one group", "To make reports longer", "Because regions use different models", "It is only needed for images"], "A", "Averages can mask weak slices.", "thresholds", "medium"),
    q("aic-19-4", "On 50 cases, version A scores 88% and version B 90%. What is the sensible conclusion?", ["The difference may be noise; look for consistent gains or test more cases", "B is definitely better", "A is definitely better", "Both versions should be discarded"], "A", "Small differences on small sets are uncertain.", "statistics", "medium"),
    q("aic-19-5", "When should acceptance thresholds be agreed?", ["Before development starts", "After launch, based on feedback", "Only if a problem occurs", "Never; demos are enough"], "A", "Agreeing early turns release decisions into evidence and prevents moving goalposts.", "thresholds", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/evaluating-ai-quality", label: "Lesson 11: Evaluating AI quality" },
    { href: "/ai-skills-course/path/tester", label: "Tester path to AI Evaluation Engineer" },
  ],
};
