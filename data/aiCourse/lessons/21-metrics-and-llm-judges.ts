import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const metricsAndLlmJudges: Lesson = {
  slug: "metrics-and-llm-judges",
  title: "Metrics, rubrics and LLM-as-judge",
  summary:
    "Choosing the right kind of check for each quality attribute, from automatic checks to rubrics, designing rubrics that people and models score consistently, pairwise comparisons, and building and calibrating an AI judge you can trust.",
  minutes: 19,
  objectives: [
    "Match each quality attribute to the cheapest reliable check: code, reference, rubric or human",
    "Design rubrics with clear criteria, levels and examples",
    "Build an LLM judge, detect its biases and calibrate it against human scores",
  ],
  blocks: [
    { type: "h2", id: "ladder", text: "Use the cheapest check that is reliable" },
    {
      type: "p",
      text: "Not every quality question needs a human or another AI. Climb the ladder only as far as needed: automatic checks are cheap, fast and consistent; human review is expensive but catches what nothing else can.",
    },
    {
      type: "table",
      headers: ["Check type", "Good for", "Example"],
      rows: [
        ["Code checks", "Format, structure, rules", "Valid JSON, required fields present, no email addresses, under 120 words"],
        ["Reference match", "One right answer", "Category equals \"billing\"; extracted date equals 2026-03-31"],
        ["Must-include / must-not-include", "Key facts in free text", "Mentions \"5 days\"; doesn't promise a refund"],
        ["Rubric scored by an LLM judge", "Open-ended quality at scale", "Correctness and completeness scores 1–5"],
        ["Human review", "Subtle, high-stakes or new behaviour", "Expert checks 50 sampled answers per release"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Combine them",
      text: "Good evaluation suites mix layers: code checks on every case, a judge on open-ended criteria, and humans on a sample and on anything the judge flags as borderline.",
    },

    { type: "h2", id: "rubrics", text: "Designing rubrics" },
    {
      type: "list",
      items: [
        "**One criterion at a time**: score correctness, completeness and tone separately rather than one overall \"quality\" number.",
        "**Observable descriptions**: \"states the correct deadline from the source\" beats \"is accurate\".",
        "**Few levels**: 1–3 or pass/fail is easier to apply consistently than 1–10.",
        "**Anchor examples**: show a real example of each level.",
        "**Clear automatic fails**: for example, any invented policy detail or any personal data from another user.",
      ],
    },
    {
      type: "example",
      title: "A three-level correctness rubric",
      input: "3 = All facts match the source; nothing important missing\n2 = Main answer correct; a minor detail missing or imprecise\n1 = Any wrong fact, invented detail or contradiction of the source\nAutomatic 1: states a number, date or rule not in the source",
      output: "Short, observable and easy to apply. The \"automatic 1\" rule catches hallucinations decisively.",
    },

    { type: "h2", id: "pairwise", text: "Absolute scores or pairwise comparison?" },
    {
      type: "p",
      text: "When comparing two versions, such as two prompts, it is often more reliable to show a reviewer or judge both answers to the same input and ask which is better on a given criterion than to score each separately. People and models are better at comparing than at assigning consistent absolute numbers. Use absolute scores for release thresholds, and pairwise comparisons for choosing between versions.",
    },

    { type: "h2", id: "llm-judge", text: "Building an LLM judge" },
    {
      type: "list",
      ordered: true,
      items: [
        "Give the judge the input, the output, the reference or source, and one rubric criterion.",
        "Ask it to explain its reasoning briefly and then give the score, in structured output.",
        "Use a capable model, low temperature, and a fixed, versioned judge prompt.",
        "Never let the judge see which version produced which answer.",
      ],
    },
    {
      type: "table",
      headers: ["Known judge bias", "What it looks like", "Mitigation"],
      rows: [
        ["Position bias", "Prefers the first (or second) answer in a comparison", "Run both orders; count only consistent wins"],
        ["Verbosity bias", "Rates longer answers higher", "Rubric rewards concision; check length correlation"],
        ["Self-preference", "Favours answers in its own style or from its own model family", "Use a different model as judge, or validate against humans"],
        ["Leniency", "Gives high scores too easily", "Anchor examples; strict automatic fails"],
      ],
    },

    { type: "h2", id: "calibration", text: "Calibrate the judge against humans" },
    { type: "diagram", id: "judge-calibration", caption: "Score the same sample with humans and with the judge. Only rely on the judge for a criterion once agreement is high, and keep re-checking a sample." },
    {
      type: "p",
      text: "Take 50 to 100 outputs, have humans score them with the rubric, and have the judge score the same outputs. Measure how often they agree, and look at the disagreements. Improve the judge prompt or rubric until agreement is high for each criterion. Agreement measures that account for chance, such as Cohen's kappa, give a more honest picture than simple percentage agreement. Re-check every time you change the judge, the rubric or the model being judged.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "A judge is a model too",
      text: "Judges can be wrong, biased and fooled by confident wording or even by instructions hidden inside the answer they are grading. Treat judge scores as a measurement instrument that itself needs testing.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Implement checks as a library: code checks, reference comparisons and a judge call with structured output, all versioned and reusable across features.",
        qa: "Own the rubrics and the judge's calibration: agreement measurements, bias checks and the human review sample. Report which criteria are judge-scored and how well they agree with people.",
        ba: "Help write observable rubric descriptions and anchor examples from the business point of view.",
        lead: "Decide which judge models are approved, keep judge prompts under change control, and budget evaluation compute.",
        pm: "Ask how each reported metric is measured, and whether AI-judged scores have been checked against human reviewers.",
        sm: "Schedule recurring calibration sessions where team members score the same samples, which keeps the team's idea of quality aligned.",
      },
    },
    {
      type: "try",
      title: "Try it: test a judge",
      steps: [
        "Write a three-level rubric for one criterion of an AI feature you know.",
        "Score ten answers yourself, then ask an AI model to score the same ten using your rubric, explaining before scoring.",
        "Count agreements, read every disagreement, and adjust the rubric wording. Then swap the order of two answers in a comparison and see if the judge changes its mind.",
      ],
    },
  ],
  takeaways: [
    "Use the cheapest reliable check: code, reference match, must-include points, judge rubrics, then humans.",
    "Good rubrics are per-criterion, observable, few-level and anchored with examples, with automatic fails.",
    "Pairwise comparisons are better for choosing between versions; absolute scores for release thresholds.",
    "LLM judges have biases; calibrate them against human scores and keep re-checking.",
  ],
  glossary: [
    { term: "Rubric", definition: "A scoring guide with criteria, levels and examples." },
    { term: "Pairwise comparison", definition: "Judging which of two outputs is better for the same input." },
    { term: "Position bias", definition: "A judge's tendency to prefer an answer because of where it appears." },
    { term: "Calibration", definition: "Checking and adjusting a judge until its scores agree well with expert human scores." },
  ],
  quiz: [
    q("aic-21-1", "How should you check that an output is valid JSON with required fields?", ["A code check", "An LLM judge", "A panel of experts", "User feedback"], "A", "Structure is checked cheaply and reliably with code.", "checks", "easy"),
    q("aic-21-2", "Which rubric description is best?", ["States the correct deadline from the source", "Is accurate and good", "Feels professional", "Scores 7 out of 10"], "A", "Observable descriptions let different reviewers score consistently.", "rubrics", "easy"),
    q("aic-21-3", "A judge prefers whichever answer it sees first. How do you reduce this?", ["Run comparisons in both orders and count only consistent wins", "Always show the new version first", "Use a higher temperature", "Make answers longer"], "A", "Swapping order cancels position bias.", "bias", "medium"),
    q("aic-21-4", "Before relying on an LLM judge for a criterion, you should:", ["Measure its agreement with human scores on a sample and review disagreements", "Check that it runs quickly", "Ask the judge whether it is reliable", "Use it only on easy cases"], "A", "Calibration against humans is how you earn trust in a judge.", "calibration", "medium"),
    q("aic-21-5", "When choosing between two prompt versions, which method is often more reliable?", ["Pairwise comparison of their answers to the same inputs", "Scoring each version once on a 1–10 scale", "Asking which prompt is longer", "Picking the newer one"], "A", "Comparing side by side is more consistent than absolute scores.", "pairwise", "medium"),
  ],
  related: [{ href: "/ai-skills-course/building-eval-datasets", label: "Lesson 20: Building evaluation datasets" }],
};
