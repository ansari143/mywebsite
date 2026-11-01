import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const toolsAndAgents: Lesson = {
  slug: "tools-and-agents",
  title: "Tool calling and AI agents",
  summary:
    "How a model asks software to take actions, how an agent loops through planning, acting and checking, when an agent is worth it versus a simple workflow, and how to keep agents safe.",
  minutes: 16,
  objectives: [
    "Explain tool calling: the model requests an action and the application performs it",
    "Describe the agent loop and the difference between a workflow and an agent",
    "Apply guardrails: limited tools, step limits, human approval and logging",
  ],
  blocks: [
    { type: "h2", id: "beyond-text", text: "From answering to doing" },
    {
      type: "p",
      text: "Everything so far has been about models producing text. Many useful tasks need actions: look up an order, check a calendar, run a database query, create a ticket or send an email. Language models cannot do these things by themselves. **Tool calling** (also called function calling) is how they ask your software to do them.",
    },

    { type: "h2", id: "tool-calling", text: "How tool calling works" },
    {
      type: "list",
      ordered: true,
      items: [
        "The application tells the model which **tools** exist, with a name, a description and the inputs each needs, for example `get_order_status(order_id)`.",
        "When the user asks something that needs a tool, the model replies with a structured request instead of an answer: \"call get_order_status with order_id 78213\".",
        "The **application**, not the model, checks the request and runs the tool, then sends the result back to the model.",
        "The model uses the result to write its answer, or asks for another tool.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "The model never touches your systems directly",
      text: "The model only suggests calls. Your application decides whether to run them, with what permissions, and what to send back. That is where safety controls live.",
    },
    {
      type: "example",
      title: "One question, one tool",
      input: "User: Where is my order 78213?\nModel → tool request: get_order_status(order_id: \"78213\")\nApplication → result: {\"status\": \"shipped\", \"carrier\": \"DHL\", \"eta\": \"Thursday\"}",
      output: "Model → user: Your order 78213 has shipped with DHL and should arrive on Thursday.",
    },

    { type: "h2", id: "agents", text: "Agents: tools in a loop" },
    {
      type: "p",
      text: "An **AI agent** is a system where the model works towards a goal over several steps, choosing which tool to use next based on what it has learned so far. It plans, acts, observes the result and decides again, until the goal is reached or it needs a person.",
    },
    { type: "diagram", id: "agent-loop", caption: "The agent loop: the model decides the next step, the application runs a tool, the result comes back, and the loop repeats until the task is done, a limit is reached or a human must approve." },
    {
      type: "example",
      title: "A multi-step task",
      input: "Goal: \"Find all customer tickets about failed payments this week, group them by cause, and draft a summary for the payments team.\"",
      output: "1. search_tickets(query: \"payment failed\", since: Monday) → 42 tickets\n2. read_ticket × 42 → extracts error details\n3. Groups into: expired cards (19), 3-D Secure timeouts (15), bank declines (8)\n4. draft_document(…) → summary with counts and example ticket links\n5. Stops and asks a human to review before sending",
    },

    { type: "h2", id: "workflow-or-agent", text: "Workflow or agent?" },
    {
      type: "p",
      text: "Not every AI feature should be an agent. In a **workflow**, your code fixes the steps and the model fills in parts, such as classify, then summarise. In an **agent**, the model chooses the steps. Workflows are more predictable, cheaper and easier to test; agents are more flexible.",
    },
    {
      type: "table",
      headers: ["Use a workflow when…", "Consider an agent when…"],
      rows: [
        ["The steps are known and always the same", "The steps depend on what is found along the way"],
        ["Predictability and audit matter most", "Flexibility matters and mistakes are cheap to catch"],
        ["Volume is high and cost must be low", "Tasks are complex but less frequent"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Start simple",
      text: "A good rule: start with a single prompt, then a workflow, and only build an agent when the simpler approach cannot handle the task.",
    },

    { type: "h2", id: "safety", text: "Keeping agents safe" },
    {
      type: "list",
      items: [
        "**Least privilege**: give only the tools and permissions needed. Read-only tools where possible.",
        "**Human approval** for anything irreversible or costly, such as payments, deletions or emails to customers.",
        "**Step and cost limits** so a confused agent cannot loop forever.",
        "**Treat tool results as data, not orders**: content an agent reads can contain prompt injection (Lesson 6).",
        "**Log every step** so you can see what the agent did and why.",
      ],
    },
    {
      type: "p",
      text: "To connect agents to tools and data in a standard way, many products support the **Model Context Protocol (MCP)**, an open standard introduced by Anthropic in 2024. The AI Engineer track covers it in practice.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Design small, well-described tools with strict input validation. Enforce permissions in your code, not in the prompt, and add step limits, timeouts and full logging.",
        qa: "Test the paths, not just the final answer: wrong tool chosen, bad tool results, loops, prompt injection in retrieved content, and whether approval steps can be skipped.",
        ba: "Map which actions an agent may take, which need approval and who approves. Write these as explicit rules in the requirements.",
        lead: "Prefer workflows for core processes; use agents where flexibility pays off. Own the security model: identities, scopes and audit trails for every tool.",
        pm: "Agents raise both value and risk. Plan a pilot with a narrow goal, a human checkpoint, clear success measures and a way to switch it off.",
        sm: "Help the team agree where agents can act on their own and where a person must approve, and revisit this as trust grows.",
      },
    },
    {
      type: "try",
      title: "Try it: design an agent on paper",
      steps: [
        "Pick a repetitive multi-step task from your work, such as preparing a weekly status update.",
        "List the tools an agent would need, and mark each read-only or able to change things.",
        "Mark the step where a human must approve, and write the step limit. Then decide: does this really need an agent, or would a fixed workflow do?",
      ],
    },
  ],
  takeaways: [
    "Tool calling lets a model request actions; your application decides and executes them.",
    "An agent loops through deciding, acting and observing until the goal is met or a limit is reached.",
    "Use workflows when steps are known; use agents when steps depend on what is found.",
    "Keep agents safe with least privilege, human approval, limits, logging and suspicion of injected content.",
  ],
  glossary: [
    { term: "Tool calling", definition: "A model producing a structured request for the application to run a function or API." },
    { term: "AI agent", definition: "A system where a model works towards a goal over several steps, choosing tools as it goes." },
    { term: "Workflow", definition: "A fixed sequence of steps defined in code, where a model handles some steps." },
    { term: "MCP", definition: "Model Context Protocol: an open standard for connecting AI applications to tools and data." },
  ],
  quiz: [
    q("aic-10-1", "In tool calling, who actually runs the tool?", ["The application", "The language model itself", "The user's browser automatically", "The model provider's staff"], "A", "The model requests a call; the application decides whether to run it and executes it.", "tool calling", "easy"),
    q("aic-10-2", "What makes a system an agent rather than a single tool call?", ["The model chooses its next steps in a loop towards a goal", "It uses a larger model", "It answers in JSON", "It has a friendly name"], "A", "Agents repeatedly decide, act and observe until the goal is reached.", "agents", "easy"),
    q("aic-10-3", "Your process always follows the same three steps at high volume. What fits best?", ["A workflow with fixed steps", "A fully autonomous agent", "Fine-tuning", "No automation is possible"], "A", "Known, repeated steps suit a predictable, cheaper workflow.", "design", "medium"),
    q("aic-10-4", "Which action should normally require human approval in an agent?", ["Issuing a customer refund", "Reading a public help article", "Counting tickets", "Summarising a meeting transcript"], "A", "Irreversible or costly actions need a human checkpoint.", "safety", "easy"),
    q("aic-10-5", "Why add a step limit to an agent?", ["So a confused agent cannot loop forever or run up costs", "To make answers more creative", "Because models can only read five messages", "To improve embeddings"], "A", "Limits contain runaway loops and spending.", "safety", "medium"),
  ],
  related: [
    { href: "/courses/ai-agents", label: "Free AI Agents video course" },
    { href: "/blog/how-ai-agents-work-beginners-guide", label: "How AI agents work: a beginner's guide" },
    { href: "/practice-tests/ai-skills", label: "AI Skills practice tests: agents and tool use" },
  ],
};
