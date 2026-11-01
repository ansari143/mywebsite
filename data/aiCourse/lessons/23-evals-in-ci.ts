import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const evalsInCi: Lesson = {
  slug: "evals-in-ci",
  title: "Evaluation in CI and production",
  summary:
    "Automating evaluation so every change is checked: fast smoke evals and full runs, comparing against a baseline with tolerances, release gates, handling non-determinism and cost, then online evaluation, A/B tests, drift detection and quality reporting.",
  minutes: 18,
  objectives: [
    "Design an automated evaluation pipeline with smoke and full runs and baseline comparison",
    "Set release gates that handle non-determinism without becoming flaky",
    "Continue evaluation in production with online metrics, A/B tests and drift detection",
  ],
  blocks: [
    { type: "h2", id: "why-automate", text: "Why evaluation must be automated" },
    {
      type: "p",
      text: "An evaluation set run by hand once before launch protects you once. AI features change constantly: prompt tweaks, new documents, model upgrades, library updates. Automating evaluation in your continuous integration (CI) pipeline means every change is measured the same way, regressions are caught before users see them, and the team can move fast with confidence.",
    },

    { type: "h2", id: "pipeline", text: "The evaluation pipeline" },
    { type: "diagram", id: "eval-pipeline", caption: "Cheap checks run on every change; the full evaluation runs before release; results are compared with the baseline and gate the release; production monitoring feeds new cases back." },
    {
      type: "table",
      headers: ["Run", "When", "What", "Time and cost"],
      rows: [
        ["Unit tests with mocks", "Every commit", "Prompt building, parsing, validation, error paths", "Seconds, free"],
        ["Smoke eval", "Every pull request touching AI behaviour", "A small, representative subset (e.g. 30–50 cases) plus all zero-tolerance tests", "Minutes, low"],
        ["Full eval", "Before release and nightly", "Entire dataset, all slices, judge scoring, attack suite", "Longer, moderate"],
        ["Human review", "Before major releases", "Sample of outputs and all borderline judge scores", "Hours, people time"],
      ],
    },

    { type: "h2", id: "baseline", text: "Compare with a baseline, not a fixed number only" },
    {
      type: "p",
      text: "Each run is compared with the current production version's scores, the **baseline**, as well as with the absolute acceptance thresholds (Lesson 19). A change can pass the thresholds and still be a regression worth investigating.",
    },
    {
      type: "example",
      title: "An evaluation report on a pull request",
      input: "Prompt change: support-reply v7 → v8   (dataset v12, 260 cases, 3 runs each)\nCorrectness ≥4:   91.2% → 93.1%   ✅ (+1.9)\nGroundedness:     95.8% → 95.4%   ✅ within tolerance (−0.4, tolerance 1.0)\nNo-answer refusals: 90.0% → 84.0% ❌ regression beyond tolerance\nSlice: Spanish    88.0% → 86.5%   ⚠ below threshold 88%\nZero-tolerance (leaks, unsafe actions): 0 / 140   ✅\nCost per request: $0.011 → $0.012   ✅\nVerdict: BLOCKED — refusals and Spanish slice need attention",
      output: "Decision-makers see improvements and regressions at a glance, per slice, with a clear verdict.",
    },

    { type: "h2", id: "gates", text: "Release gates that aren't flaky" },
    {
      type: "list",
      items: [
        "**Zero-tolerance tests are hard gates**: any failure blocks the release.",
        "**Quality scores use tolerances**: block only if a score drops more than an agreed margin, or falls below the threshold.",
        "**Reduce randomness where possible**: temperature 0 for structured tasks, pinned model versions, fixed judge prompts.",
        "**Repeat where variable**: run open-ended cases several times and compare averages, so one unlucky sample doesn't fail the build.",
        "**Make overrides explicit**: a human can approve a known, accepted regression, but the decision and reason are recorded.",
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Keep evaluation affordable",
      text: "Cache outputs for unchanged inputs and versions, use the smoke subset for routine changes, run the full set nightly, and track evaluation spend like any other cost.",
    },

    { type: "h2", id: "online", text: "Evaluation in production" },
    {
      type: "table",
      headers: ["Method", "What it tells you"],
      rows: [
        ["User feedback and implicit signals", "Thumbs, edits, retries, escalations: how real users experience quality"],
        ["Sampled judge and human review", "Ongoing quality scores on real traffic, not just the test set"],
        ["A/B tests", "Whether a new version actually improves business outcomes, such as resolution rate"],
        ["Guardrail metrics", "Safety blocks, leak detections, refusal rates, cost and latency"],
        ["Drift detection", "Changes in what users ask, or in score trends, that suggest the dataset or system needs updating"],
      ],
    },
    {
      type: "p",
      text: "Close the loop: production failures become new dataset cases, the dataset gets a new version, the baseline is re-run, and the next change is measured against reality, not last year's assumptions.",
    },

    { type: "h2", id: "reporting", text: "Reporting quality to stakeholders" },
    {
      type: "list",
      items: [
        "A one-page quality dashboard per AI feature: key scores against thresholds, per-slice status, zero-tolerance results, trend over releases, cost and latency.",
        "Plain-language release notes about quality: what improved, what got worse and why it is acceptable.",
        "A clear list of known limitations, so support and product teams can set expectations.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Wire evaluation into CI: a runner that loads the versioned dataset, runs the system, scores with checks and judges, compares with the baseline and posts a report on the pull request.",
        qa: "Define the smoke subset, tolerances, gates and override process, and own the quality dashboard. You are the guardian of the release gate.",
        ba: "Translate quality reports into business impact for stakeholders, and keep the list of known limitations current.",
        lead: "Make evaluation infrastructure shared across AI features: one runner, one report format, cached results and controlled evaluation spend.",
        pm: "Use the evaluation report and A/B results for go/no-go and roadmap decisions, and require explicit, recorded approval for accepted regressions.",
        sm: "Add the evaluation gate to the definition of done, and review quality trends in sprint reviews alongside features delivered.",
      },
    },
    {
      type: "try",
      title: "Try it: design your evaluation gate",
      steps: [
        "Choose 30 cases from your dataset as a smoke set, covering every slice and all zero-tolerance tests.",
        "Write the gate rules: hard fails, tolerances per score and the minimum thresholds.",
        "Draft the pull-request report format, using the example above, and decide who can approve an override.",
      ],
    },
  ],
  takeaways: [
    "Automate evaluation in CI so every AI change is measured consistently.",
    "Use layered runs: mocks on every commit, a smoke eval on pull requests, full runs before release and nightly.",
    "Gate on zero-tolerance failures and on regressions beyond agreed tolerances, managing randomness and cost.",
    "Keep evaluating in production with feedback, sampled review, A/B tests and drift detection, and feed failures back into the dataset.",
  ],
  glossary: [
    { term: "Continuous integration (CI)", definition: "Automatically building and testing every change before it is merged." },
    { term: "Baseline", definition: "The scores of the current production version that new changes are compared with." },
    { term: "Tolerance", definition: "The allowed drop in a score before a change is treated as a regression." },
    { term: "Drift", definition: "A gradual change in inputs or behaviour that makes past evaluation less representative." },
  ],
  quiz: [
    q("aic-23-1", "What should run on every pull request that changes AI behaviour?", ["A smoke eval on a representative subset plus all zero-tolerance tests", "Only a spelling check", "The full human review", "Nothing until release day"], "A", "Fast, representative checks catch most regressions early and cheaply.", "pipeline", "easy"),
    q("aic-23-2", "A change keeps overall correctness above the threshold but drops refusals well beyond tolerance. What should happen?", ["Block it as a regression and investigate", "Ship it, because the threshold is met", "Delete the refusal tests", "Lower the tolerance permanently"], "A", "Baseline comparison catches regressions that thresholds alone miss.", "gates", "medium"),
    q("aic-23-3", "How do you stop non-determinism from making the gate flaky?", ["Use tolerances, reduce randomness and repeat variable cases", "Run each case once and fail on any change", "Turn off the gate", "Increase temperature during evaluation"], "A", "Tolerances, fixed settings and repeats make gates stable.", "gates", "medium"),
    q("aic-23-4", "Which shows whether a new version improves real business outcomes?", ["An A/B test in production", "The smoke eval", "Unit tests with mocks", "The length of the prompt"], "A", "A/B tests measure real-world impact.", "online", "easy"),
    q("aic-23-5", "What should happen to production failures?", ["They become new dataset cases, and the baseline is re-run", "They are ignored if rare", "They replace the whole dataset", "They are only discussed in meetings"], "A", "Closing the loop keeps evaluation representative of reality.", "online", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/shipping-and-monitoring", label: "Lesson 18: Shipping and monitoring AI features" },
    { href: "/ai-skills-course/metrics-and-llm-judges", label: "Lesson 21: Metrics, rubrics and LLM-as-judge" },
  ],
};
