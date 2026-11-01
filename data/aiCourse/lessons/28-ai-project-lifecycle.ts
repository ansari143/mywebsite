import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiProjectLifecycle: Lesson = {
  slug: "ai-project-lifecycle",
  title: "The AI project lifecycle",
  summary:
    "How AI projects move from idea to discovery, proof of concept, pilot and production, what makes them different from ordinary software projects, the go/no-go gates between stages, and the common reasons AI projects stall in \"pilot purgatory\".",
  minutes: 17,
  objectives: [
    "Explain how AI projects differ from traditional software projects",
    "Run an AI project through clear stages with evidence-based go/no-go gates",
    "Spot and prevent the common reasons AI projects stall before production",
  ],
  blocks: [
    { type: "h2", id: "different", text: "Why AI projects are different" },
    {
      type: "p",
      text: "In a traditional project, if the team builds what was specified, it works. In an AI project, you can build everything correctly and still find the AI isn't good enough for the job. Quality is uncertain until you measure it with real data. That single fact changes how you plan, report and make decisions.",
    },
    {
      type: "table",
      headers: ["Traditional software", "AI features"],
      rows: [
        ["Behaviour is specified and predictable", "Behaviour is probabilistic; quality is measured, not assumed"],
        ["Done means the requirements are met", "Done means quality thresholds are met on an evaluation set"],
        ["Risk is mostly scope, time and budget", "Plus quality risk, data risk, model change and misuse"],
        ["After launch, mainly bug fixes", "After launch, ongoing monitoring, evaluation and tuning"],
        ["Cost mostly fixed (build, hosting)", "Running cost grows with usage (tokens, calls)"],
      ],
    },
    {
      type: "callout",
      tone: "analogy",
      title: "More like drug trials than building a bridge",
      text: "A bridge is designed, built and inspected against known rules. A new treatment goes through stages, and at each stage the evidence decides whether to continue. AI projects work best the same way: small, cheap stages first, with bigger investment only when the evidence is good.",
    },

    { type: "h2", id: "stages", text: "The five stages" },
    { type: "diagram", id: "ai-project-stages", caption: "Each stage ends with a gate. The evidence needed grows, and so does the investment, but only after the previous gate is passed." },
    {
      type: "table",
      headers: ["Stage", "Goal", "Typical length", "Exit evidence"],
      rows: [
        ["1. Discovery", "Is this a real problem worth solving with AI?", "1–3 weeks", "Problem statement, users, baseline numbers, data available, success metric"],
        ["2. Proof of concept", "Can AI do the core task well enough?", "2–6 weeks", "Results on a small evaluation set vs a target"],
        ["3. Pilot", "Does it work for real users in real conditions?", "1–3 months", "Quality, adoption, feedback and cost from a limited group"],
        ["4. Production", "Run it reliably for everyone", "Ongoing", "Monitoring, support, runbooks, approvals in place"],
        ["5. Operate and improve", "Keep value high as things change", "Ongoing", "Regular quality, cost and value reviews"],
      ],
    },

    { type: "h2", id: "gates", text: "Go/no-go gates" },
    {
      type: "p",
      text: "Agree the gate criteria **before** each stage starts, with numbers. Otherwise every result looks \"promising\" and projects drift on without a decision. A gate can say go, stop, or change direction (pivot), and stopping a project early is a success when the evidence says it won't work.",
    },
    {
      type: "example",
      title: "Gate criteria for a proof of concept",
      input: "Use case: draft replies to customer emails about deliveries\nGo if: ≥ 80% of drafts rated \"usable with light edits\" on 150 real past emails, zero drafts with wrong refund amounts, cost per draft < $0.02\nPivot if: 60–80% usable → narrow scope to the 3 most common email types\nStop if: < 60% usable, or the order data needed isn't accessible",
      output: "Everyone knows in advance what success looks like and what happens next.",
    },

    { type: "h2", id: "pilot-purgatory", text: "Why AI projects stall" },
    {
      type: "p",
      text: "Many AI projects produce an impressive demo and then never reach production. This is sometimes called **pilot purgatory**. The usual causes are predictable, so you can plan against them.",
    },
    {
      type: "table",
      headers: ["Cause", "Prevention"],
      rows: [
        ["No clear business owner or success metric", "Name an owner and a measurable outcome in discovery"],
        ["Demo built on a handful of hand-picked examples", "Measure on a realistic evaluation set from the start"],
        ["Data access, quality or permissions blocked late", "Check data access and approvals in discovery"],
        ["Security, legal or risk review starts at the end", "Involve them at the first gate, scaled to risk"],
        ["No plan for integration, support and monitoring", "Plan production work from the pilot stage"],
        ["Users don't change how they work", "Involve users early; plan training and workflow change"],
        ["Running cost unknown until scale", "Estimate cost per use in the proof of concept"],
      ],
    },

    { type: "h2", id: "team", text: "The people you need" },
    {
      type: "list",
      items: [
        "**Business owner**: owns the problem, the success metric and the go/no-go decisions.",
        "**Domain experts**: define good answers, label evaluation data and review outputs.",
        "**AI engineers and developers**: build, integrate and tune.",
        "**Evaluation engineer or QA**: builds the evaluation set and measures quality.",
        "**Architect**: platform, security and integration choices.",
        "**Risk, security, legal and privacy**: approvals proportional to risk.",
        "**Change and training**: help users adopt the new way of working.",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Domain experts' time is the hidden constraint",
      text: "Evaluation sets, labelling and review all need experts who already have day jobs. Secure their time in writing at the start, or the project will stall waiting for them.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build the proof of concept to answer the gate question cheaply. Don't over-engineer it, but measure it honestly on realistic data.",
        qa: "Create the evaluation set during discovery or early in the proof of concept; gates depend on it.",
        ba: "Own the problem statement, baseline numbers and the success metric in discovery, and keep them visible at every gate.",
        lead: "Flag architecture, data access and security blockers in discovery, and design the pilot so it can grow into production.",
        pm: "Run the project in stages with agreed gate criteria, report evidence rather than optimism, and treat an early stop as a valid outcome.",
        sm: "Help the team work in short experiment cycles within each stage, and make the gate criteria part of the team's shared definition of done.",
      },
    },
    {
      type: "try",
      title: "Try it: write gate criteria",
      steps: [
        "Pick an AI idea in your organisation that is at idea or demo stage.",
        "Write go, pivot and stop criteria for its proof of concept, with numbers for quality, safety and cost.",
        "List the three biggest reasons it could stall later, and one action to prevent each now.",
      ],
    },
  ],
  takeaways: [
    "AI quality is uncertain until measured, so AI projects run in stages with evidence-based gates.",
    "The five stages: discovery, proof of concept, pilot, production, operate and improve.",
    "Agree go, pivot and stop criteria with numbers before each stage starts; stopping early is a valid outcome.",
    "Prevent pilot purgatory with an owner, a metric, realistic data, early approvals, production planning and user adoption.",
  ],
  glossary: [
    { term: "Proof of concept (PoC)", definition: "A small, quick test of whether the core idea can work at all." },
    { term: "Pilot", definition: "A limited real-world rollout to a small group of users to test value and practicality." },
    { term: "Go/no-go gate", definition: "A decision point where evidence decides whether to continue, change direction or stop." },
    { term: "Pilot purgatory", definition: "When AI projects get stuck after a promising pilot and never reach production." },
  ],
  quiz: [
    q("aic-28-1", "What is the biggest difference between AI projects and traditional software projects?", ["AI quality is uncertain until measured with real data", "AI projects never need testing", "AI projects have no requirements", "AI projects are always cheaper"], "A", "You can build everything correctly and still find quality isn't good enough.", "lifecycle", "easy"),
    q("aic-28-2", "When should go/no-go criteria for a stage be agreed?", ["Before the stage starts, with numbers", "After seeing the results", "Only at production launch", "Never; decide by feel"], "A", "Criteria set in advance prevent drifting on \"promising\" results.", "gates", "easy"),
    q("aic-28-3", "A proof of concept looked great on 10 hand-picked examples. What is the risk?", ["Real-world quality may be much lower; measure on a realistic evaluation set", "None; 10 examples are enough", "It will be too cheap", "Users will like it too much"], "A", "Hand-picked demos hide real performance.", "pilot purgatory", "medium"),
    q("aic-28-4", "When should security, legal and risk teams be involved?", ["From the first gate, scaled to the risk level", "Only after launch", "Only if something goes wrong", "Never for internal tools"], "A", "Late reviews are a leading cause of stalled AI projects.", "pilot purgatory", "easy"),
    q("aic-28-5", "The proof of concept clearly misses its targets. What is a good outcome?", ["Stop or pivot early, having spent little", "Continue to production anyway", "Hide the results", "Double the team size"], "A", "Stopping early on evidence is a success of the staged approach.", "gates", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/path/project-manager", label: "Project / Delivery Manager path" },
    { href: "/ai-skills-course/evaluation-strategy", label: "Lesson 19: Evaluation strategy" },
  ],
};
