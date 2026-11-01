import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiCareerPlan: Lesson = {
  slug: "ai-career-plan",
  title: "Your AI career plan",
  summary:
    "Turn what you've learned into your next role: mapping your current skills to AI roles, building a small portfolio, writing AI experience into your CV and profile honestly, preparing for AI interview questions, and a practical 90-day plan to keep learning as AI keeps changing.",
  minutes: 16,
  objectives: [
    "Map your current experience to a target AI role and find the gaps",
    "Present AI skills credibly in a portfolio, CV and interviews",
    "Follow a 90-day plan and build a lasting habit of learning",
  ],
  blocks: [
    { type: "h2", id: "advantage", text: "Your existing experience is an advantage" },
    {
      type: "p",
      text: "Most AI roles inside organisations aren't filled by AI researchers. They're filled by developers, testers, analysts, architects and managers who **add AI skills to their existing expertise**. Your knowledge of how software is built, tested, specified, delivered or run is exactly what AI projects lack. You aren't starting again; you're adding a layer.",
    },
    { type: "diagram", id: "career-bridge", caption: "Your current role plus targeted AI skills and evidence takes you to your next AI role." },

    { type: "h2", id: "skills-map", text: "Map your skills to a target role" },
    {
      type: "table",
      headers: ["Target role", "Skills you probably already have", "AI skills to show"],
      rows: [
        ["AI Engineer", "Coding, APIs, testing, deployment", "LLM APIs, RAG, agents, guardrails, evaluation, monitoring"],
        ["AI Evaluation Engineer", "Test design, edge cases, automation, CI", "Eval datasets, metrics, LLM judges, red teaming, eval gates"],
        ["AI Technical Architect", "System design, NFRs, security, ADRs", "AI patterns, platform blocks, model selection, governance, LLMOps"],
        ["AI Delivery Manager", "Planning, risk, stakeholders, budgets", "Staged delivery, gate criteria, AI risk, value measurement"],
        ["AI BA / Product Owner", "Discovery, requirements, prioritisation", "Use case scoring, AI requirements, data readiness"],
        ["AI-ready Agile Coach", "Facilitation, team practices, coaching", "Experiment-driven work, AI DoD, safe adoption in teams"],
      ],
    },

    { type: "h2", id: "portfolio", text: "Build a small, strong portfolio" },
    {
      type: "list",
      items: [
        "**One or two good projects** beat ten small demos. Start with your capstone (Lesson 37).",
        "**Show your thinking**: problem, decisions, measurements and limitations, not just a final screenshot.",
        "**Make it easy to review**: a one-page summary first, details and code behind it.",
        "**Contribute at work**: an internal AI pilot, an evaluation set or a team playbook is often the best evidence of all.",
        "**Share what you learn**: a short post or internal talk about one lesson learned builds credibility.",
      ],
    },

    { type: "h2", id: "cv", text: "Writing AI experience into your CV" },
    {
      type: "table",
      headers: ["Vague", "Specific and credible"],
      rows: [
        ["Experienced with AI and ChatGPT", "Built a RAG assistant over 400 policy documents; 86% correct on a 120-case evaluation set with citations"],
        ["Tested AI features", "Created a 250-case evaluation set and LLM judge (91% agreement with experts) used as a release gate"],
        ["Managed AI projects", "Ran a staged AI pilot with gate criteria; cut email handling time by 20% against a control group"],
        ["Knowledge of AI governance", "Wrote the AI risk register and system cards for 3 internal AI tools"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Never overstate",
      text: "Claim only what you actually did and can explain in detail. Interviewers ask follow-up questions, and overstated AI experience is easy to spot. Honest, specific and smaller beats impressive and vague.",
    },

    { type: "h2", id: "interviews", text: "Preparing for AI interview questions" },
    {
      type: "list",
      items: [
        "\"How do you know the AI is good enough?\": talk about evaluation sets, thresholds, slices and production monitoring.",
        "\"What can go wrong, and how do you handle it?\": hallucination, prompt injection, data leaks, cost; and your controls.",
        "\"When would you not use AI?\": clear rules, unacceptable unchecked errors, high-stakes decisions without oversight.",
        "\"Tell me about a time AI didn't work\": a specific failure, what you measured and what you changed.",
        "\"How would you explain this to a non-technical stakeholder?\": use plain language and analogies from Level 1.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "Use the STAR structure with numbers",
      text: "Situation, Task, Action, Result, and put a number in the result: \"The judge reached 91% agreement with experts, so we used it as a release gate.\"",
    },

    { type: "h2", id: "ninety-days", text: "Your 90-day plan" },
    {
      type: "example",
      title: "A realistic 90-day plan alongside a full-time job",
      input: "Days 1–30: finish your track and its quizzes; start your capstone; ask for one small AI task at work\nDays 31–60: complete and write up the capstone; get feedback from a colleague; update your CV and profile with specific results\nDays 61–90: present your capstone internally or publicly; apply for AI-related work or roles; pick your next learning topic\nEvery week: 2–3 hours of practice, and one thing shared with your team",
      output: "Small, steady steps, with evidence at each stage.",
    },

    { type: "h2", id: "keep-learning", text: "Keep learning as AI changes" },
    {
      type: "list",
      items: [
        "**Fundamentals last**: evaluation, data quality, safety, clear requirements and good delivery practice stay valuable as tools change.",
        "**Follow a few trusted sources**: official provider documentation and release notes, not every headline.",
        "**Try new tools on your evaluation set**, not on impressions.",
        "**Revisit this course**: come back to the lessons for your role as your work changes, and take the quizzes again.",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Lead with a working, evaluated project and be ready to discuss retrieval quality, guardrails and cost trade-offs in depth.",
        qa: "Position evaluation as your specialism: datasets, judges and release gates are in short supply and high demand.",
        ba: "Show how you turned vague AI ideas into scored, specified and measurable use cases.",
        lead: "Show architecture decisions with reasons, alternatives and costs, plus governance thinking.",
        pm: "Show delivered outcomes with numbers, and how you managed uncertainty and risk.",
        sm: "Show how you helped a team adopt AI safely and effectively, with what changed and what you learned.",
      },
    },
    {
      type: "try",
      title: "Try it: write your plan",
      steps: [
        "Choose your target AI role and list three skills you already have and three gaps.",
        "Rewrite one line of your CV or profile to be specific and measurable about AI work you've actually done.",
        "Fill in your own 90-day plan with dates, and share it with someone who will ask you about it.",
      ],
    },
  ],
  takeaways: [
    "Your current role is an advantage; AI roles in organisations need your existing expertise plus AI skills.",
    "Build a small portfolio of one or two strong, honest, measured projects.",
    "Write specific, credible AI experience into your CV and prepare interview stories with numbers.",
    "Follow a 90-day plan and keep learning fundamentals that outlast tools.",
  ],
  glossary: [
    { term: "Transferable skills", definition: "Skills from one role that are valuable in another." },
    { term: "STAR method", definition: "Answering interview questions with Situation, Task, Action and Result." },
    { term: "Skills gap", definition: "The difference between the skills you have and those your target role needs." },
  ],
  quiz: [
    q("aic-38-1", "Which CV line is most credible?", ["Built a RAG assistant over 400 policy documents; 86% correct on a 120-case evaluation set", "Experienced with AI", "Expert in all AI tools", "Used ChatGPT a lot"], "A", "Specific, measured claims are credible.", "cv", "easy"),
    q("aic-38-2", "What makes a strong AI portfolio?", ["One or two well-documented projects with measurements and limitations", "Dozens of unfinished demos", "Screenshots only", "Copies of tutorials"], "A", "Depth and honesty beat quantity.", "portfolio", "easy"),
    q("aic-38-3", "An interviewer asks how you know an AI feature is good enough. What is a strong answer?", ["Evaluation sets with thresholds, results by slice and production monitoring", "It felt right in the demo", "The model is popular", "Users didn't complain"], "A", "Measured quality is the core of credible AI work.", "interviews", "easy"),
    q("aic-38-4", "Which skills are most likely to stay valuable as AI tools change?", ["Evaluation, data quality, safety, clear requirements and delivery practice", "Memorising one tool's menu options", "Knowing this month's top model", "Writing very long prompts"], "A", "Fundamentals outlast specific tools.", "keep learning", "medium"),
    q("aic-38-5", "Why is your current role experience an advantage for AI roles?", ["AI projects need people who understand how software is built, tested, specified and delivered", "It isn't; you must start over", "Only researchers get AI roles", "AI replaces all existing skills"], "A", "Most organisational AI roles combine existing expertise with AI skills.", "advantage", "easy"),
  ],
  related: [
    { href: "/skills", label: "AI skills roadmaps" },
    { href: "/ai-skills-course/capstone-projects", label: "Lesson 37: Capstone projects by role" },
  ],
};
