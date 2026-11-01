import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const measuringAiValue: Lesson = {
  slug: "measuring-ai-value",
  title: "Measuring value and ROI",
  summary:
    "How to prove whether AI is worth it: linking AI quality to business outcomes, measuring a baseline before you start, comparing fairly with control groups, calculating ROI including all costs, and reporting results honestly.",
  minutes: 16,
  objectives: [
    "Connect AI quality and adoption metrics to business outcomes",
    "Measure a baseline and compare fairly using control groups or before-and-after data",
    "Calculate ROI with all costs and report results honestly",
  ],
  blocks: [
    { type: "h2", id: "why-measure", text: "Why measuring value matters" },
    {
      type: "p",
      text: "\"Our team loves the AI assistant\" is nice but not enough to keep funding it. Leaders need to know whether AI saves time, reduces cost, improves quality or increases revenue, and by how much. Projects that can show value get scaled; those that can't are cut, even when they are actually useful.",
    },

    { type: "h2", id: "metric-tree", text: "From AI quality to business outcomes" },
    { type: "diagram", id: "value-metrics-tree", caption: "Business outcomes depend on adoption, which depends on quality. Measure all three layers to understand why value is or isn't appearing." },
    {
      type: "table",
      headers: ["Layer", "Example metrics"],
      rows: [
        ["Business outcomes", "Handling time, cost per case, revenue, customer satisfaction, errors, compliance findings"],
        ["Adoption and usage", "Active users, how often drafts are used, accepted vs edited vs rejected, repeat use"],
        ["AI quality", "Evaluation scores, accuracy, groundedness, safety, latency"],
        ["Cost", "Model and infrastructure cost, team cost, support cost"],
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "Diagnose with the layers",
      text: "Good quality but low adoption suggests a workflow or training problem. High adoption but no outcome change suggests the AI is used on tasks that don't matter much, or time saved isn't being redirected.",
    },

    { type: "h2", id: "baseline", text: "Measure the baseline first" },
    {
      type: "p",
      text: "You can't show improvement without knowing where you started. Before launch, measure the current process: how long tasks take, error rates, volumes and costs. Many AI projects skip this and later can't prove anything.",
    },
    {
      type: "list",
      items: [
        "Use existing system data where possible (ticket times, case volumes), as it is more reliable than surveys.",
        "Measure over a long enough period to cover normal variation, such as several weeks.",
        "Agree the definitions: what exactly counts as \"handling time\" or an \"error\".",
      ],
    },

    { type: "h2", id: "fair-comparison", text: "Compare fairly" },
    {
      type: "table",
      headers: ["Method", "How it works", "Strength"],
      rows: [
        ["Control group (A/B)", "Some users get AI, similar users don't, same period", "Strongest evidence; rules out seasonal changes"],
        ["Staggered rollout", "Teams adopt at different times; compare as each switches", "Practical when everyone will get it eventually"],
        ["Before and after", "Compare the same team before and after launch", "Simple, but other changes can distort it"],
        ["Self-reported time saved", "Ask users how much time they save", "Easy, but often overestimates"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Watch for the novelty effect and hidden costs",
      text: "Usage often peaks early and then drops. Measure over months, not days. And check for hidden costs: time spent checking and fixing AI output counts against the savings.",
    },

    { type: "h2", id: "roi", text: "Calculating ROI" },
    {
      type: "example",
      title: "A simple ROI calculation",
      input: "Pilot: 40 support agents with the AI drafting assistant vs 40 similar agents without, over 8 weeks\nResult: average handling time 9.0 → 7.2 minutes (−20%), quality scores unchanged\nScale: 400 agents × 30 cases/day × 1.8 min saved × 21 days ≈ 7,560 hours/month\nValue: 7,560 h × $30/h ≈ $227,000/month in capacity\nCosts: model + platform ≈ $6,000/month; team and support ≈ $40,000/month\nROI: (227,000 − 46,000) / 46,000 ≈ 3.9× per month",
      output: "Measured against a control group, with all costs included, and stated as capacity freed rather than guaranteed savings.",
      note: "Time saved only becomes money saved if it is used for something valuable or reduces costs. Say what will happen to the freed capacity.",
    },

    { type: "h2", id: "reporting", text: "Reporting honestly" },
    {
      type: "list",
      items: [
        "Report ranges and confidence, not just the best number.",
        "Include what didn't work and where AI made things worse.",
        "Show quality and safety alongside value, since savings that come with more errors are not real savings.",
        "Re-measure regularly: value can fade as models, processes and users change.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Instrument features to log usage, acceptance and edits from day one, so value can be measured without extra projects later.",
        qa: "Make sure quality is tracked alongside value; a faster process that produces more errors is a regression.",
        ba: "Define the business metrics and baseline in discovery, with precise definitions agreed with the business owner.",
        lead: "Design the system so control groups, feature flags and analytics are possible without major changes.",
        pm: "Own the value case: baseline, comparison method, ROI with all costs and honest regular reporting to sponsors.",
        sm: "Bring outcome data into reviews and retrospectives, so the team optimises for value, not just features shipped.",
      },
    },
    {
      type: "try",
      title: "Try it: build a value case",
      steps: [
        "Pick an AI use case and write one business outcome, two adoption metrics and two quality metrics for it.",
        "Describe how you'd measure the baseline and which comparison method you'd use.",
        "Sketch the ROI calculation, including all costs and what happens to time saved.",
      ],
    },
  ],
  takeaways: [
    "Measure value in layers: AI quality drives adoption, which drives business outcomes.",
    "Measure the baseline before launch, with agreed definitions.",
    "Compare fairly, ideally with a control group, and watch for novelty effects and hidden checking time.",
    "Calculate ROI with all costs, explain what happens to time saved, and report honestly with ranges.",
  ],
  glossary: [
    { term: "Baseline", definition: "Measurements of the current process before a change, used for comparison." },
    { term: "Control group", definition: "Similar users who don't get the change, used to isolate its effect." },
    { term: "ROI", definition: "Return on investment: the benefit gained relative to the cost." },
    { term: "Novelty effect", definition: "A temporary boost in usage or performance because something is new." },
  ],
  quiz: [
    q("aic-31-1", "What should be measured before launching an AI feature?", ["A baseline of the current process", "Nothing; measure only after launch", "Only the model's benchmark score", "Only user enthusiasm"], "A", "Without a baseline you can't show improvement.", "baseline", "easy"),
    q("aic-31-2", "Which comparison gives the strongest evidence of AI impact?", ["A control group of similar users without AI over the same period", "Asking users how much time they saved", "Comparing this year with five years ago", "Counting how many prompts were sent"], "A", "Control groups rule out seasonal and other changes.", "comparison", "medium"),
    q("aic-31-3", "Quality scores are high but few people use the AI feature. What does this suggest?", ["A workflow, trust or training problem rather than a model problem", "The model must be replaced", "The feature is a success", "Costs are too low"], "A", "Quality without adoption points to how it fits into work.", "metric tree", "medium"),
    q("aic-31-4", "Which cost is often forgotten when estimating time saved?", ["Time spent checking and fixing AI output", "The price of a laptop", "Office rent", "The project name"], "A", "Review and correction time reduces the real savings.", "roi", "easy"),
    q("aic-31-5", "Why re-measure value regularly after launch?", ["Value can fade as models, processes and users change", "Regulators require weekly reports", "To increase costs", "It isn't necessary"], "A", "Novelty fades and conditions change, so value must be tracked.", "reporting", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/shipping-and-monitoring", label: "Lesson 18: Shipping and monitoring" },
    { href: "/ai-skills-course/planning-ai-work", label: "Lesson 29: Estimating and planning AI work" },
  ],
};
