import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const agentFrameworks: Lesson = {
  slug: "agent-frameworks",
  title: "Agent frameworks and MCP",
  summary:
    "The frameworks for building AI agents that plan, use tools and work in steps: LangGraph, CrewAI, the Microsoft Agent Framework, the OpenAI Agents SDK, the Claude Agent SDK and Google's Agent Development Kit, plus the Model Context Protocol (MCP) for connecting tools. What each is best at, with simple examples.",
  minutes: 22,
  objectives: [
    "Explain what agent frameworks add beyond a simple model call",
    "Compare the main agent frameworks and when to use each",
    "Build a simple MCP tool server conceptually and know why MCP matters",
  ],
  blocks: [
    { type: "h2", id: "what-they-add", text: "What do agent frameworks add?" },
    {
      type: "p",
      text: "An agent (Lesson 10) is a model that works in a loop: decide, use a tool, look at the result, decide again. Writing that loop yourself is possible, but agent frameworks add the parts that are hard to get right:",
    },
    {
      type: "list",
      items: [
        "**Tool calling**: describing tools to the model and running the ones it chooses.",
        "**State and memory**: keeping track of what has happened across many steps.",
        "**Control**: limits on steps, retries, branching and timeouts.",
        "**Human approval**: pausing before risky actions until a person agrees.",
        "**Multi-agent**: several specialised agents handing work to each other.",
        "**Tracing**: a record of every step, so you can debug and evaluate (Lesson 23).",
      ],
    },

    { type: "h2", id: "langgraph", text: "LangGraph: controlled workflows" },
    {
      type: "p",
      text: "**LangGraph** (from the LangChain team) builds agents as a **graph**: boxes for steps and arrows for what happens next, with a shared state. It is popular for production because you decide exactly which steps can happen, can save progress, and can pause for human approval.",
    },
    {
      type: "example",
      title: "A support workflow as a graph",
      input:
        'from typing import TypedDict\nfrom langgraph.graph import StateGraph, START, END\n\nclass State(TypedDict):\n    ticket: str\n    category: str\n    reply: str\n\ndef classify(state: State):\n    return {"category": "refund"}             # call a model here to classify the ticket\n\ndef draft(state: State):\n    return {"reply": "Draft reply ..."}       # call a model here to draft the reply\n\ngraph = StateGraph(State)\ngraph.add_node("classify", classify)\ngraph.add_node("draft", draft)\ngraph.add_edge(START, "classify")\ngraph.add_edge("classify", "draft")\ngraph.add_edge("draft", END)\napp = graph.compile()\nprint(app.invoke({"ticket": "My parcel never arrived"}))',
      output: "Best for: business workflows that must be predictable, auditable and able to pause for approval.",
    },

    { type: "h2", id: "crewai", text: "CrewAI: teams of role-based agents" },
    {
      type: "p",
      text: "**CrewAI** lets you describe a **crew** of agents with roles, goals and tasks, like a small team. It is quick to learn and good for research, content and analysis tasks split between specialists.",
    },
    {
      type: "example",
      title: "A researcher and a writer working together",
      input:
        'from crewai import Agent, Task, Crew\n\nresearcher = Agent(role="Researcher", goal="Find reliable facts about the topic", backstory="A careful analyst")\nwriter = Agent(role="Writer", goal="Write a clear one-page brief", backstory="A plain-English writer")\n\nresearch = Task(description="Research {topic}", expected_output="Key facts with sources", agent=researcher)\nbrief = Task(description="Write a one-page brief from the research", expected_output="A one-page brief", agent=writer)\n\ncrew = Crew(agents=[researcher, writer], tasks=[research, brief])\nprint(crew.kickoff(inputs={"topic": "home solar batteries"}))',
      output: "Best for: quick multi-agent prototypes and tasks that split naturally into roles.",
    },

    { type: "h2", id: "vendor-sdks", text: "Agent SDKs from the big providers" },
    {
      type: "list",
      items: [
        "**OpenAI Agents SDK** (Python and TypeScript): a lightweight way to build agents with tools, **handoffs** between agents, guardrails and built-in tracing.",
        "**Claude Agent SDK** (Python and TypeScript, from Anthropic): gives you the same agent loop that powers Claude Code, including tools for files, search and commands, so you can build agents that do real work on a computer or codebase.",
        "**Google Agent Development Kit (ADK)**: Google's open-source framework for single and multi-agent systems, designed for Gemini but able to use other models, with deployment to Google Cloud.",
        "**Microsoft Agent Framework**: Microsoft's framework for .NET and Python (version 1.0 released in 2026). It is the direct successor to **AutoGen** (multi-agent conversations) and **Semantic Kernel** (enterprise integration), combining both with graph-based workflows.",
      ],
    },
    {
      type: "example",
      title: "A tool-using agent with the OpenAI Agents SDK",
      input:
        'from agents import Agent, Runner, function_tool\n\n@function_tool\ndef order_status(order_id: str) -> str:\n    """Look up the delivery status of an order."""\n    return "Shipped on 2 November"          # look this up in your real system\n\nagent = Agent(name="Support", instructions="Help customers with their orders.", tools=[order_status])\nresult = Runner.run_sync(agent, "Where is order 4471?")\nprint(result.final_output)',
      output: "The model reads the tool description, decides to call order_status with \"4471\", and uses the result in its answer.",
    },

    { type: "h2", id: "mcp", text: "MCP: one standard way to connect tools" },
    {
      type: "p",
      text: "The **Model Context Protocol (MCP)**, introduced by Anthropic and now widely supported, is an open standard for connecting AI applications to tools and data (Lesson 16). Write a tool once as an **MCP server**, and any MCP-compatible app or agent framework can use it, much like a USB-C port for AI.",
    },
    {
      type: "example",
      title: "A tiny MCP server in Python",
      input:
        'from mcp.server.fastmcp import FastMCP\n\nmcp = FastMCP("orders")\n\n@mcp.tool()\ndef order_status(order_id: str) -> str:\n    """Return the delivery status of an order."""\n    return "Shipped on 2 November"     # look this up in your real system\n\nif __name__ == "__main__":\n    mcp.run()',
      output: "Now Claude, ChatGPT, IDE assistants and agent frameworks that support MCP can all use the same order-status tool.",
    },

    { type: "h2", id: "choose", text: "Which agent framework should you choose?" },
    { type: "diagram", id: "agent-framework-map", caption: "Agent frameworks range from tightly controlled workflows to autonomous teams. MCP servers give all of them the same tools." },
    {
      type: "table",
      headers: ["Situation", "Good choice"],
      rows: [
        ["Predictable business workflow with approvals and audit", "LangGraph"],
        ["Quick multi-agent prototype with clear roles", "CrewAI"],
        ["Mostly using OpenAI models, want simple agents with handoffs", "OpenAI Agents SDK"],
        ["Agents that work with files, code and commands", "Claude Agent SDK"],
        ["Built on Google Cloud and Gemini", "Google ADK"],
        ["Enterprise .NET or Azure environment", "Microsoft Agent Framework"],
        ["Tools that many apps and agents should share", "Expose them as MCP servers"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Simple beats clever",
      text: "Many problems need a fixed workflow, not an autonomous agent (Lesson 16). Start with the fewest steps and tools that work, add human approval for risky actions, and evaluate trajectories before adding more agents.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Prototype the agent loop by hand once, then pick a framework. Put tools behind MCP servers so they're reusable and testable on their own.",
        qa: "Test agents on trajectories, not just final answers: right tools, right order, safe failure, approval before risky actions.",
        ba: "Describe workflows as clear steps with decision points and approval needs; that maps directly onto graph-style frameworks.",
        lead: "Standardise one agent framework and MCP for tools; enforce least-privilege credentials and step limits in the platform.",
        pm: "Agents need more evaluation and safety work than simple features; plan for it and start with narrow scopes.",
        sm: "Encourage small, observable agent experiments with clear success metrics before the team commits to a bigger multi-agent design.",
      },
    },
    {
      type: "try",
      title: "Try it: design before you code",
      steps: [
        "Pick a task an agent could do at work, such as answering order questions.",
        "Draw it as boxes and arrows: steps, tools, decision points and where a human approves.",
        "Decide: is this a fixed workflow (LangGraph-style) or a flexible agent? Which tools would you expose through MCP?",
      ],
    },
  ],
  takeaways: [
    "Agent frameworks add tool calling, state, control, human approval, multi-agent handoffs and tracing.",
    "LangGraph suits controlled production workflows; CrewAI suits quick role-based teams.",
    "The OpenAI Agents SDK, Claude Agent SDK, Google ADK and Microsoft Agent Framework each fit their ecosystems.",
    "MCP is the open standard for connecting tools once and using them from many apps and agents.",
  ],
  glossary: [
    { term: "Agent framework", definition: "Code that runs the agent loop and adds tools, state, control and tracing." },
    { term: "Handoff", definition: "One agent passing a task to another, more specialised agent." },
    { term: "MCP server", definition: "A program that exposes tools or data to AI apps using the Model Context Protocol." },
    { term: "Trajectory", definition: "The sequence of steps and tool calls an agent took to reach its answer." },
  ],
  quiz: [
    q("aic-42-1", "You need a refund workflow with fixed steps and a human approval before money is sent. Which framework fits best?", ["LangGraph", "CrewAI for an open-ended crew", "scikit-learn", "Chroma"], "A", "Graph workflows give control and approval points.", "langgraph", "medium"),
    q("aic-42-2", "What is MCP?", ["An open standard for connecting AI apps to tools and data", "A neural network architecture", "A vector database", "A model from Google"], "A", "MCP lets tools be built once and used by many AI apps.", "mcp", "easy"),
    q("aic-42-3", "What does CrewAI organise agents around?", ["Roles, goals and tasks, like a small team", "SQL tables", "Image pixels", "Spreadsheets only"], "A", "CrewAI models agents as team members with roles.", "crewai", "easy"),
    q("aic-42-4", "Which Microsoft framework brings together ideas from AutoGen and Semantic Kernel?", ["Microsoft Agent Framework", "Keras", "LlamaIndex", "Haystack"], "A", "Microsoft unified its agent tooling in the Agent Framework.", "vendor-sdks", "medium"),
    q("aic-42-5", "Before building a multi-agent system, what should you check first?", ["Whether a simpler fixed workflow would do the job", "How many agents you can add", "Which model is newest", "Nothing; more agents are always better"], "A", "Simple workflows are cheaper, faster and easier to test.", "choose", "easy"),
  ],
  related: [
    { href: "/ai-skills-course/agents-in-practice", label: "Lesson 16: Agents in practice" },
    { href: "/courses/ai-agents", label: "AI Agents video course" },
  ],
};
