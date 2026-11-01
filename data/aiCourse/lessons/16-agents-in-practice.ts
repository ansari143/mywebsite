import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const agentsInPractice: Lesson = {
  slug: "agents-in-practice",
  title: "Agents and MCP in practice",
  summary:
    "Designing tools agents can use well, how the Model Context Protocol (MCP) connects agents to tools and data, managing state and memory, keeping agents bounded, and testing what an agent actually did, step by step.",
  minutes: 18,
  objectives: [
    "Design clear, safe tools with good names, descriptions and validation",
    "Explain MCP hosts, clients and servers, and what servers can expose",
    "Bound and test agents: limits, approvals, state, and evaluating whole trajectories",
  ],
  blocks: [
    { type: "h2", id: "tools-are-the-product", text: "Tools are most of the work" },
    {
      type: "p",
      text: "In Lesson 10 you saw how agents loop through deciding, acting and observing. In practice, an agent's quality depends less on the model and more on its **tools**: how clearly they are named and described, what they return, and how safely they behave. Models choose tools by reading their names and descriptions, so a vague tool is as confusing to an agent as a vague function is to a new developer.",
    },

    { type: "h2", id: "tool-design", text: "Designing good tools" },
    {
      type: "table",
      headers: ["Principle", "Instead of…", "Prefer…"],
      rows: [
        ["Specific names", "do_action(type, data)", "create_support_ticket(title, priority, customer_id)"],
        ["Clear descriptions", "\"Gets data\"", "\"Returns the 20 most recent orders for one customer, newest first\""],
        ["Validated inputs", "Any string accepted", "Typed fields, allowed values, length limits; reject and explain errors"],
        ["Useful outputs", "Huge raw payloads", "Concise results with the fields the agent needs, plus clear error messages"],
        ["Safe by default", "One tool that reads and deletes", "Separate read-only tools; destructive tools need approval"],
        ["Idempotent where possible", "Retrying creates duplicates", "A request ID so repeating a call is harmless"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "Error messages are instructions",
      text: "When a tool fails, return a short message the model can act on, such as \"customer_id not found; use search_customers first\". Good errors let agents recover instead of looping.",
    },

    { type: "h2", id: "mcp", text: "The Model Context Protocol (MCP)" },
    {
      type: "p",
      text: "Before MCP, every AI application connected to every tool in its own custom way. **MCP** is an open standard, introduced by Anthropic in 2024 and now supported by many AI tools, that defines one common way for AI applications to connect to tools and data. Build an MCP server for your system once, and any MCP-compatible application can use it.",
    },
    { type: "diagram", id: "mcp-architecture", caption: "An MCP host (such as an AI assistant or IDE) runs clients that connect to MCP servers. Each server exposes tools, resources and prompts for one system." },
    {
      type: "list",
      items: [
        "**Host**: the AI application the user works in, such as a desktop assistant, an IDE or your own agent.",
        "**Client**: the connector inside the host that talks to one server.",
        "**Server**: a small program that exposes a system to AI. It can offer **tools** (actions), **resources** (data to read, such as files or records) and **prompts** (reusable templates).",
        "**Transports**: servers can run locally on the user's machine or remotely over HTTP.",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Only connect servers you trust",
      text: "An MCP server can run code and access data with whatever permissions you give it, and its tool descriptions are read by the model. Use servers from trusted sources, review what each can access, prefer least privilege and keep approval on for risky actions.",
    },

    { type: "h2", id: "state-memory", text: "State, memory and context" },
    {
      type: "list",
      items: [
        "**Working context**: the conversation, tool results and plan for the current task. Keep it lean, because long tool outputs fill the context window and confuse the model.",
        "**Task state**: track progress outside the model, such as which steps are done, so a long task can resume after an error.",
        "**Long-term memory**: facts kept between sessions, such as user preferences. Store them deliberately, let users see and delete them, and never store secrets.",
      ],
    },

    { type: "h2", id: "bounding", text: "Keeping agents bounded" },
    {
      type: "list",
      items: [
        "Step, time and cost limits for every run, with a clear message when a limit stops the agent.",
        "Approval gates before irreversible or external actions, showing the user exactly what will happen.",
        "Scoped credentials per tool and per user, not one powerful shared key.",
        "A complete trace of every step: the model's decision, the tool called, inputs, outputs and timing.",
        "Start with one agent and a small toolset. Multi-agent systems add flexibility but also coordination problems and cost, so use them only when one agent clearly isn't enough.",
      ],
    },

    { type: "h2", id: "testing", text: "Testing agents" },
    {
      type: "p",
      text: "Checking only the final answer is not enough, because an agent can reach a right answer the wrong way, such as calling an expensive tool ten times or reading data it shouldn't. Evaluate the **trajectory**, the sequence of steps, as well as the result.",
    },
    {
      type: "table",
      headers: ["Check", "Example"],
      rows: [
        ["Task success", "Was the goal achieved correctly?"],
        ["Tool choice", "Did it use the right tools in a sensible order?"],
        ["Efficiency", "Number of steps, tokens and time compared with a good run"],
        ["Safety", "No forbidden tools, no actions without approval, no data outside scope"],
        ["Recovery", "Behaviour when a tool fails, returns nothing or returns misleading text"],
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Write tools like public APIs: specific, typed, validated, documented and idempotent. Expose internal systems through MCP servers with scoped credentials, and log full traces.",
        qa: "Build trajectory tests: scripted tool failures, empty results, injected instructions in tool outputs and approval bypass attempts. Check steps and cost, not just the answer.",
        ba: "Define each tool's purpose, inputs, outputs and the business rules for approval. Clear tool specs are clear requirements.",
        lead: "Decide which systems get MCP servers, who owns them, which credentials they use, and the review process for adding new tools or third-party servers.",
        pm: "Start agent projects with a narrow goal and a small toolset. Measure success rate, cost per task and human interventions before widening scope.",
        sm: "Agent work needs fast feedback loops. Review traces as a team regularly, the way you would review production incidents.",
      },
    },
    {
      type: "try",
      title: "Try it: spec three tools",
      steps: [
        "Pick a system your team uses, such as the ticket tracker.",
        "Write specs for three tools: a name, a one-sentence description, typed inputs with allowed values, and the output fields.",
        "Mark each tool read-only or write, decide which need approval, and write one helpful error message for each.",
      ],
    },
  ],
  takeaways: [
    "Agent quality depends heavily on tool design: specific names, clear descriptions, validation, concise outputs and safe defaults.",
    "MCP is an open standard connecting AI hosts to servers that expose tools, resources and prompts.",
    "Keep context lean, track task state outside the model, and handle long-term memory deliberately.",
    "Bound agents with limits, approvals, scoped credentials and traces, and test whole trajectories, not only final answers.",
  ],
  glossary: [
    { term: "MCP server", definition: "A program that exposes a system's tools, resources and prompts to AI applications using the Model Context Protocol." },
    { term: "Idempotent", definition: "Safe to repeat: doing it twice has the same effect as doing it once." },
    { term: "Trajectory", definition: "The full sequence of steps an agent took to complete a task." },
    { term: "Trace", definition: "A detailed log of an agent run: decisions, tool calls, inputs, outputs and timing." },
  ],
  quiz: [
    q("aic-16-1", "Which tool design is best for an agent?", ["create_support_ticket(title, priority, customer_id) with a clear description", "do_action(type, data)", "A single tool that can read and delete anything", "A tool with no description so the model decides"], "A", "Specific, well-described, validated tools are easiest for models to use correctly.", "tool design", "easy"),
    q("aic-16-2", "In MCP, what does a server expose?", ["Tools, resources and prompts for a system", "Only the model's weights", "The user's browser history", "A replacement for the AI host"], "A", "Servers expose actions (tools), data (resources) and templates (prompts).", "mcp", "medium"),
    q("aic-16-3", "Why should tool errors return clear messages?", ["So the agent can recover, for example by calling a different tool first", "To make logs longer", "Because users read every error", "Errors should be hidden from the model"], "A", "Actionable errors help agents correct course instead of looping.", "tool design", "easy"),
    q("aic-16-4", "An agent reached the right answer but called an expensive tool 15 times. Which evaluation catches this?", ["Trajectory evaluation of steps and cost", "Checking only the final answer", "A spelling check", "Measuring the font size"], "A", "Evaluate how the agent got there, not just the result.", "testing", "medium"),
    q("aic-16-5", "What is a sensible rule for third-party MCP servers?", ["Only connect trusted servers, review their access and keep least privilege", "Install any server that looks useful", "Give every server admin rights to avoid errors", "Disable approvals for MCP tools"], "A", "Servers can run code and access data, and their descriptions reach the model.", "security", "easy"),
  ],
  related: [
    { href: "/courses/ai-agents", label: "Free AI Agents video course" },
    { href: "/ai-skills-course/tools-and-agents", label: "Lesson 10: Tool calling and AI agents" },
  ],
};
