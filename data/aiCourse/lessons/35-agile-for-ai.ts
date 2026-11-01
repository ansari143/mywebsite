import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const agileForAi: Lesson = {
  slug: "agile-for-ai",
  title: "Agile for AI work",
  summary:
    "Adapting agile practices to AI features: hypothesis-driven backlog items and time-boxed spikes, sprint goals based on evaluation results, a definition of done for AI, making quality visible, handling work that doesn't fit a sprint neatly, and building a team that learns AI together.",
  minutes: 16,
  objectives: [
    "Write AI backlog items as hypotheses and use time-boxed spikes for uncertain work",
    "Apply an AI-specific definition of done and make quality trends visible",
    "Help teams learn AI skills together and adopt AI tools with good working agreements",
  ],
  blocks: [
    { type: "h2", id: "good-fit", text: "Why agile suits AI, with adjustments" },
    {
      type: "p",
      text: "Agile was designed for uncertainty: short cycles, frequent feedback and changing plans based on what you learn. AI work is even more uncertain than usual software, because you often don't know whether something will work until you try it on real data. The principles fit well, but a few practices need adjusting.",
    },
    {
      type: "table",
      headers: ["Usual practice", "Adjustment for AI work"],
      rows: [
        ["Stories describe features to build", "Many items are experiments with a hypothesis and a measure"],
        ["Estimates in points for known work", "Time-boxes for uncertain work; estimate building only after the spike"],
        ["Done = code complete and tested", "Done includes evaluation thresholds, failure paths and monitoring"],
        ["Velocity shows progress", "Quality trends on the evaluation set show progress too"],
        ["Demo shows working features", "Demo shows typical and failure cases plus the evaluation results"],
      ],
    },

    { type: "h2", id: "hypotheses", text: "Hypotheses and spikes" },
    { type: "diagram", id: "experiment-cycle", caption: "AI work moves in short experiment cycles: state a hypothesis, try a change, measure on the evaluation set, and decide to keep, change or drop it." },
    {
      type: "example",
      title: "A hypothesis-driven backlog item",
      input: "We believe that adding the product manual section to the prompt context\nwill raise the \"answer correct\" score from 72% to at least 80%\non the 150-case support evaluation set.\nTime-box: 3 days. If < 76%, drop it and try reranking instead.",
      output: "Clear hypothesis, a measure, a time-box and a decision rule. The team can't \"fail\"; it can only learn.",
    },
    {
      type: "list",
      items: [
        "**Spike**: a time-boxed investigation that answers a question, such as \"Can the model extract invoice fields from scanned PDFs with ≥ 90% accuracy?\"",
        "Plan spikes before committing to the build stories that depend on them.",
        "Make the spike's output a decision and evidence, not production code.",
      ],
    },

    { type: "h2", id: "definition-of-done", text: "A definition of done for AI" },
    {
      type: "list",
      items: [
        "Evaluation set run; results meet the agreed thresholds with no slice regressions.",
        "Zero-tolerance checks pass (personal data, unsafe actions, harmful content).",
        "Failure paths tested: low confidence, nothing found, AI service down.",
        "Prompt, model and configuration versions recorded.",
        "Cost per request measured and within budget.",
        "Monitoring and feedback capture in place.",
        "Users know it's AI and can edit, reject or report outputs.",
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Make the evaluation dashboard a team habit",
      text: "Show the quality trend at every review: \"answer correct: 72 → 78 → 83%\". It turns invisible AI progress into something the whole team and stakeholders can follow.",
    },

    { type: "h2", id: "sprint-goals", text: "Sprint goals and planning" },
    {
      type: "list",
      items: [
        "Set sprint goals as outcomes: \"Reach 80% correct on billing questions\" rather than \"Improve prompts\".",
        "Expect to change the plan mid-sprint when an experiment fails; that's the process working.",
        "Balance experiments with delivery work so the team ships something usable regularly.",
        "Account for waiting time: expert labelling, approvals and data access often sit outside the team's control.",
      ],
    },

    { type: "h2", id: "team-learning", text: "Building a team that learns AI" },
    {
      type: "list",
      items: [
        "**Learning time**: protect a small amount of time each sprint for AI skills, such as this course.",
        "**Show and tell**: short sessions where people share a prompt, a tool or a failure they learned from.",
        "**Pairing**: pair people with AI experience with those without, across roles.",
        "**Shared prompt library**: keep useful, tested prompts where the team can find and improve them.",
        "**Working agreements**: agree how the team uses AI tools (next section).",
      ],
    },

    { type: "h2", id: "working-agreements", text: "Working agreements for AI tools" },
    {
      type: "example",
      title: "A team's AI working agreement",
      input: "1. We use only company-approved AI tools and never paste restricted data.\n2. We review all AI-generated code and tests as if a new colleague wrote them.\n3. The author is responsible for anything they commit or send, AI-assisted or not.\n4. We mention significant AI help in pull requests so reviewers know where to look harder.\n5. We share useful prompts in the team library and failures in show-and-tell.\n6. We review this agreement every quarter.",
      output: "Clear, short and owned by the team, not imposed from outside.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "Watch for uneven adoption",
      text: "Some people race ahead with AI tools while others feel left behind or worried about their jobs. Talk about it openly, make learning safe, and focus on how AI changes the work rather than who is \"faster\".",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Write experiments with hypotheses and time-boxes, and share quality results at every review, including what didn't work.",
        qa: "Own the evaluation dashboard the team reviews each sprint, and keep the AI definition of done honest.",
        ba: "Write backlog items with hypotheses and measures, and keep acceptance criteria tied to evaluation thresholds.",
        lead: "Help the team break uncertain AI work into spikes and decide when evidence is strong enough to build.",
        pm: "Report progress as quality trends and evidence, and expect plans to change as experiments succeed or fail.",
        sm: "Coach the team on hypotheses, spikes, the AI definition of done, learning time and working agreements, and make AI adoption safe for everyone.",
      },
    },
    {
      type: "try",
      title: "Try it: adapt your team's practices",
      steps: [
        "Rewrite one AI backlog item as a hypothesis with a measure, a time-box and a decision rule.",
        "Draft three additions to your team's definition of done for AI features.",
        "Draft a five-line AI working agreement and bring it to your next retrospective.",
      ],
    },
  ],
  takeaways: [
    "Agile principles fit AI well; adjust backlog items, estimates, done criteria and demos for uncertainty.",
    "Write AI work as hypotheses with measures, time-boxes and decision rules, and use spikes before committing to builds.",
    "Use an AI definition of done and show quality trends at every review.",
    "Build team learning and clear working agreements, and make AI adoption safe and fair for everyone.",
  ],
  glossary: [
    { term: "Spike", definition: "A time-boxed investigation to answer a question or reduce uncertainty before committing to build." },
    { term: "Hypothesis-driven development", definition: "Framing work as a testable belief with a measure and a decision rule." },
    { term: "Definition of done", definition: "The shared checklist a piece of work must meet to be considered complete." },
    { term: "Working agreement", definition: "Rules a team agrees for how it works together, including how it uses tools." },
  ],
  quiz: [
    q("aic-35-1", "Which is a well-formed AI backlog item?", ["Adding manual context will raise correct answers from 72% to ≥ 80% on the eval set; 3-day time-box", "Improve the prompts", "Make the AI better", "Try some things with the model"], "A", "A hypothesis with a measure, time-box and decision rule.", "hypotheses", "easy"),
    q("aic-35-2", "What should a spike produce?", ["A decision with evidence", "Production-ready code", "A long document with no conclusion", "Nothing; it's free time"], "A", "Spikes reduce uncertainty so the team can decide.", "spikes", "easy"),
    q("aic-35-3", "Which item belongs in an AI definition of done?", ["Evaluation thresholds met with no slice regressions", "The prompt is longer than last sprint", "The model is the newest available", "A developer says it looks fine"], "A", "AI done includes measured quality.", "definition of done", "easy"),
    q("aic-35-4", "An experiment fails mid-sprint. What is the right response?", ["Record what was learned and adjust the plan; that's the process working", "Hide it until the end of the sprint", "Keep going regardless", "Blame the person who proposed it"], "A", "Failed experiments are learning, not failure.", "sprint goals", "medium"),
    q("aic-35-5", "Who is responsible for AI-assisted code that someone commits?", ["The author who commits it", "The AI tool", "Nobody", "The tool vendor"], "A", "People remain accountable for what they ship.", "working agreements", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/path/scrum-master", label: "Scrum Master / Agile path" },
    { href: "/ai-skills-course/ai-across-the-sdlc", label: "Lesson 13: AI across the SDLC" },
  ],
};
