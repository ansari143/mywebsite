import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiRiskManagement: Lesson = {
  slug: "ai-risk-management",
  title: "Managing AI risk and responsible AI",
  summary:
    "The risks specific to AI projects and how to manage them: an AI risk register, scoring likelihood and impact, responsible AI principles (fairness, transparency, accountability, privacy, safety), approvals proportional to risk, and incident response when AI goes wrong.",
  minutes: 17,
  objectives: [
    "Identify the main categories of AI risk and add them to a risk register",
    "Apply responsible AI principles in day-to-day delivery decisions",
    "Prepare for AI incidents with clear response steps",
  ],
  blocks: [
    { type: "h2", id: "ai-risks", text: "The risks AI adds" },
    {
      type: "p",
      text: "AI projects carry the usual risks of scope, schedule and budget, plus some new ones. A delivery manager doesn't need to solve them all personally, but must make sure each is **identified, owned and managed**.",
    },
    {
      type: "table",
      headers: ["Risk category", "Example"],
      rows: [
        ["Quality", "Confident wrong answers mislead customers or staff"],
        ["Fairness and bias", "Worse results for some languages, regions or groups"],
        ["Privacy and data", "Personal data sent to the wrong place or kept too long"],
        ["Security", "Prompt injection causes data leaks or unwanted actions"],
        ["Legal and compliance", "Use falls under regulation without required controls"],
        ["Dependency", "Provider outage, price change or model retirement"],
        ["Cost", "Usage grows faster than budget"],
        ["Adoption and people", "Users over-trust or ignore the AI; roles change without support"],
        ["Reputation", "A harmful output becomes public"],
      ],
    },

    { type: "h2", id: "register", text: "An AI risk register" },
    { type: "diagram", id: "ai-risk-matrix", caption: "Score each risk by likelihood and impact. High-impact risks need strong controls even when they seem unlikely." },
    {
      type: "example",
      title: "Risk register entries",
      input: "R1 · Quality · Assistant gives wrong refund amounts · Likelihood: medium · Impact: high\n  Controls: amounts come from the order system, not the model; evaluation case set for refunds; human approval for refunds > $100\n  Owner: Product owner · Review: every release\n\nR2 · Dependency · Primary model retired with 6 months' notice · Likelihood: high · Impact: medium\n  Controls: gateway with fallback model; evaluation set ready for migration; deprecation notices monitored\n  Owner: Tech lead · Review: quarterly",
      output: "Each risk has a cause, a score, specific controls, an owner and a review date.",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Controls should be testable",
      text: "\"Be careful with refunds\" isn't a control. \"Refund amounts come from the order system and refunds above $100 need human approval\" can be designed, tested and audited.",
    },

    { type: "h2", id: "responsible-ai", text: "Responsible AI in practice" },
    {
      type: "table",
      headers: ["Principle", "What it means for delivery"],
      rows: [
        ["Fairness", "Evaluate quality per group, language and region; fix gaps before launch"],
        ["Transparency", "Tell users when AI is involved and what its limits are"],
        ["Accountability", "A named person owns each AI system and its decisions"],
        ["Privacy", "Minimise data, respect retention, honour user rights"],
        ["Safety and security", "Red team, guardrails, limits on actions, human approval where needed"],
        ["Human oversight", "People can review, override and appeal AI-influenced decisions"],
      ],
    },

    { type: "h2", id: "approvals", text: "Approvals proportional to risk" },
    {
      type: "list",
      items: [
        "**Low risk** (internal drafting, summarising public content): standard checks, approved tools, light documentation.",
        "**Medium risk** (customer-facing answers, internal decisions support): evaluation evidence, guardrails, security and privacy review, monitoring plan.",
        "**High risk** (affects people's jobs, credit, health, safety or rights): full risk assessment, fairness testing, human oversight, legal review, formal sign-off and regular audits.",
      ],
    },

    { type: "h2", id: "incidents", text: "When AI goes wrong: incident response" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Detect**: monitoring alerts, user reports, the \"report a problem\" button.",
        "**Contain**: switch off the feature, roll back the prompt or model, or tighten guardrails. Have this \"kill switch\" ready before launch.",
        "**Assess**: who was affected, what data or decisions were involved, and whether legal or regulatory notification is needed.",
        "**Fix**: root cause, add the failure to the evaluation set, verify the fix.",
        "**Learn**: blameless review, update the risk register and controls.",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Know your rollback before you need it",
      text: "If the only way to stop a misbehaving AI feature is an emergency code release, the response will be slow. Feature flags and versioned prompts make containment take minutes.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Build kill switches, feature flags, versioned prompts and action limits so risks can be controlled and incidents contained quickly.",
        qa: "Turn each risk into tests: fairness slices, adversarial cases and checks that controls such as approvals actually work.",
        ba: "Identify affected people and decisions for each AI feature; that sets the risk level and required oversight.",
        lead: "Design technical controls for each major risk and make sure they are testable and monitored.",
        pm: "Own the AI risk register, get each risk an owner and review date, scale approvals to risk, and make sure an incident plan exists before launch.",
        sm: "Run blameless incident reviews and help the team bring risk items into normal backlog work rather than a separate checklist.",
      },
    },
    {
      type: "try",
      title: "Try it: start an AI risk register",
      steps: [
        "Pick an AI feature and list one risk for at least five categories from the table.",
        "Score each for likelihood and impact, and write one testable control and an owner for each.",
        "Write the three steps you would take in the first hour if it produced a harmful output.",
      ],
    },
  ],
  takeaways: [
    "AI adds quality, fairness, privacy, security, compliance, dependency, cost, adoption and reputation risks.",
    "Keep an AI risk register with scores, testable controls, owners and review dates.",
    "Apply responsible AI principles as concrete delivery practices, and scale approvals to risk.",
    "Prepare incident response, including a kill switch and rollback, before launch.",
  ],
  glossary: [
    { term: "Risk register", definition: "A list of risks with likelihood, impact, controls, owner and review date." },
    { term: "Responsible AI", definition: "Developing and using AI in ways that are fair, transparent, accountable, private, safe and overseen by people." },
    { term: "Kill switch", definition: "A quick way to turn off or roll back an AI feature when it misbehaves." },
    { term: "Blameless review", definition: "An incident review focused on improving systems rather than blaming individuals." },
  ],
  quiz: [
    q("aic-30-1", "Which is a testable risk control?", ["Refund amounts come from the order system and refunds above $100 need human approval", "Be careful with refunds", "Hope the model is accurate", "Use a better prompt"], "A", "Controls must be specific enough to design, test and audit.", "register", "easy"),
    q("aic-30-2", "An AI feature affects who gets shortlisted for jobs. What level of approval does it need?", ["High: full risk assessment, fairness testing, human oversight and formal sign-off", "None", "Low: approved tools only", "Only a developer review"], "A", "Uses affecting people's jobs are high risk.", "approvals", "easy"),
    q("aic-30-3", "What is the first priority when an AI feature starts producing harmful outputs?", ["Contain it: switch off or roll back quickly", "Write a long report", "Wait for more examples", "Blame the model provider"], "A", "Containment limits harm before root-cause work.", "incidents", "easy"),
    q("aic-30-4", "How do you check fairness before launch?", ["Evaluate quality separately per group, language and region", "Look at the overall average", "Ask the model if it is fair", "Skip it for internal tools"], "A", "Averages can hide much worse results for some groups.", "responsible ai", "medium"),
    q("aic-30-5", "Why add the failing case to the evaluation set after an incident?", ["So the same failure is caught automatically in future", "To make the dataset bigger", "Because regulators require larger datasets", "To slow down releases"], "A", "Incidents become regression tests.", "incidents", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/security-privacy-governance", label: "Lesson 26: Security, privacy and governance" },
    { href: "/ai-skills-course/red-teaming", label: "Lesson 22: Red teaming" },
  ],
};
