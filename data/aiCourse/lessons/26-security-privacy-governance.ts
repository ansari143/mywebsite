import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const securityPrivacyGovernance: Lesson = {
  slug: "security-privacy-governance",
  title: "Security, privacy and governance by design",
  summary:
    "Designing AI systems that protect data and stand up to scrutiny: mapping data flows, identity and access, retention and residency, vendor assessment, an AI system inventory, risk classification, human oversight, documentation, and frameworks such as the NIST AI RMF and ISO/IEC 42001.",
  minutes: 18,
  objectives: [
    "Map an AI system's data flows and apply privacy and security controls to each",
    "Set up practical AI governance: inventory, risk classification, oversight and documentation",
    "Know the main frameworks and regulations that shape responsible AI",
  ],
  blocks: [
    { type: "h2", id: "by-design", text: "Why \"by design\" matters" },
    {
      type: "p",
      text: "Security, privacy and governance are cheap to build in and expensive to add later. An assistant that already sends every document to an external model without permission checks, logs personal data forever and has no owner is hard to fix once people depend on it. Architects make these choices at the start, so teams can move fast safely.",
    },

    { type: "h2", id: "data-flows", text: "Map the data flows" },
    {
      type: "p",
      text: "For each AI feature, draw where data goes: from users, documents and databases, into prompts, to which model provider and region, into logs, traces, caches and evaluation datasets, and back to users. Then classify the data at each step (Lesson 6) and apply controls.",
    },
    {
      type: "table",
      headers: ["Control", "What it means in practice"],
      rows: [
        ["Minimisation", "Send only the data the task needs; mask or drop personal fields where possible"],
        ["Identity and access", "The AI acts with the user's permissions, not a super-user account; retrieval and tools are filtered per user"],
        ["Residency", "Data is processed and stored in approved regions"],
        ["Retention", "Prompts, outputs, logs and memory are kept only as long as needed, then deleted"],
        ["Encryption", "In transit and at rest, including vector stores, caches and logs"],
        ["Audit", "Who asked what, which data was used and what the AI did, available for investigation"],
        ["Vendor terms", "Contracts cover data use for training, retention, sub-processors and security standards"],
      ],
    },

    { type: "h2", id: "governance", text: "Practical AI governance" },
    { type: "diagram", id: "governance-controls", caption: "A lightweight governance loop: know your AI systems, classify their risk, apply proportionate controls, monitor them and review regularly." },
    {
      type: "list",
      ordered: true,
      items: [
        "**Inventory**: keep a register of every AI system and use, including vendor tools, with an owner, purpose, data used, model and users.",
        "**Risk classification**: rate each use. Uses affecting people's rights, safety, jobs, credit or health are high risk and need the strongest controls.",
        "**Proportionate controls**: low-risk uses get light checks; high-risk uses need evaluation evidence, human oversight, documentation and formal approval.",
        "**Human oversight**: decide where people review, approve or can override AI outputs, and make sure they have time and authority to do so.",
        "**Transparency**: tell people when they are interacting with AI or receiving AI-generated content where it matters.",
        "**Monitoring and review**: re-check high-risk systems regularly and when models, data or purpose change.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "Governance should speed teams up",
      text: "Clear rules, such as approved tools, a simple risk questionnaire and fast-track approval for low-risk uses, let teams move quickly with confidence. Unclear rules make people either stop or work around them.",
    },

    { type: "h2", id: "documentation", text: "Documentation that helps" },
    {
      type: "list",
      items: [
        "**System card**: purpose, users, model and version, data sources, known limitations, evaluation results and owners.",
        "**Risk assessment**: what could go wrong, for whom, and the controls in place.",
        "**Decision log**: key design choices and approvals (ADRs from Lesson 24).",
        "**User-facing notice**: plain-language explanation of what the AI does and its limits.",
      ],
    },

    { type: "h2", id: "frameworks", text: "Frameworks and regulations to know" },
    {
      type: "table",
      headers: ["Name", "What it is"],
      rows: [
        ["NIST AI Risk Management Framework", "A voluntary US framework organised around four functions: Govern, Map, Measure and Manage"],
        ["ISO/IEC 42001", "An international standard for an AI management system, which organisations can be certified against"],
        ["EU AI Act", "EU law taking a risk-based approach, with the strictest obligations for high-risk uses and some uses prohibited; obligations apply in phases"],
        ["Data protection laws (e.g. GDPR)", "Rules on personal data that apply to AI systems just like any other processing"],
        ["OWASP Top 10 for LLM Applications", "Community list of the main security risks for LLM apps (Lesson 17)"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Involve legal and compliance early",
      text: "Which laws apply depends on where you operate, who your users are and what the AI does. Architects should design for these requirements, and legal and compliance teams should confirm them, especially for high-risk uses.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Implement user-scoped access, data minimisation, retention jobs and audit logging as standard platform features, not per-feature extras.",
        qa: "Test the controls: permission filtering, data masking, retention deletion and audit completeness, alongside quality.",
        ba: "Capture data use, purpose, affected people and oversight requirements as part of every AI feature's requirements.",
        lead: "Own the data-flow maps, control set and system cards, and make the AI inventory and risk classification part of the architecture review.",
        pm: "Plan time for risk assessment, documentation and approvals, scaled to the risk level, and keep the AI inventory up to date.",
        sm: "Make governance steps visible in the workflow, such as a risk check before build and a review before launch, so they don't become last-minute blockers.",
      },
    },
    {
      type: "try",
      title: "Try it: write a one-page system card",
      steps: [
        "Pick an AI feature or tool your team uses.",
        "Write its purpose, users, model, data sources and where data is processed and stored.",
        "Add its risk level, known limitations, evaluation evidence, human oversight points and owner. Note anything you couldn't answer, as those are your governance gaps.",
      ],
    },
  ],
  takeaways: [
    "Design security, privacy and governance in from the start; retrofitting is expensive.",
    "Map data flows and apply minimisation, user-scoped access, residency, retention, encryption, audit and vendor controls.",
    "Practical governance: inventory, risk classification, proportionate controls, human oversight, transparency and regular review.",
    "Know frameworks such as NIST AI RMF, ISO/IEC 42001 and the EU AI Act, and involve legal and compliance early.",
  ],
  glossary: [
    { term: "Data minimisation", definition: "Using only the personal or sensitive data that a task actually needs." },
    { term: "Data residency", definition: "Requirements about the countries or regions where data is processed and stored." },
    { term: "AI inventory", definition: "A register of an organisation's AI systems and uses, with owners and risk levels." },
    { term: "System card", definition: "A document describing an AI system's purpose, data, model, limits, evaluation and ownership." },
  ],
  quiz: [
    q("aic-26-1", "With whose permissions should an AI assistant retrieve documents?", ["The current user's", "A super-user account so it never misses anything", "The model provider's", "No permissions are needed for internal data"], "A", "The AI must never see or act on more than the user could.", "access", "easy"),
    q("aic-26-2", "What is the first step in practical AI governance?", ["An inventory of AI systems and uses with owners", "Banning all AI", "Buying the most expensive model", "Writing a press release"], "A", "You can't govern what you don't know exists.", "governance", "easy"),
    q("aic-26-3", "Which AI use should usually be classified as high risk?", ["Screening job applicants", "Suggesting names for a team event", "Rewording an internal email", "Summarising a public article"], "A", "Uses affecting people's jobs, rights or safety need the strongest controls.", "risk", "easy"),
    q("aic-26-4", "The NIST AI Risk Management Framework is organised around which four functions?", ["Govern, Map, Measure, Manage", "Plan, Do, Check, Act", "Build, Test, Release, Monitor", "Identify, Protect, Detect, Respond"], "A", "NIST AI RMF uses Govern, Map, Measure and Manage.", "frameworks", "hard"),
    q("aic-26-5", "Why should governance offer a fast track for low-risk uses?", ["So teams move quickly with confidence instead of stopping or working around rules", "To avoid all documentation", "Because low-risk uses never fail", "To reduce model costs"], "A", "Proportionate controls keep governance helpful rather than obstructive.", "governance", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/using-ai-safely-at-work", label: "Lesson 6: Using AI safely at work" },
    { href: "/ai-skills-course/guardrails-and-security", label: "Lesson 17: Guardrails and security" },
  ],
};
