import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const llmAppFrameworks: Lesson = {
  slug: "llm-app-frameworks",
  title: "LLM app frameworks: SDKs, LangChain, LlamaIndex and more",
  summary:
    "How to build applications with large language models: calling models with the official SDKs from OpenAI, Anthropic and Google, then the popular frameworks: LangChain, LlamaIndex, Haystack, Semantic Kernel, DSPy and the Vercel AI SDK. Simple examples and a guide to which to use for which job.",
  minutes: 22,
  objectives: [
    "Call a model with a provider SDK and understand each line",
    "Explain what LangChain, LlamaIndex, Haystack, Semantic Kernel, DSPy and the Vercel AI SDK are for",
    "Choose the right framework for a given application",
  ],
  blocks: [
    { type: "h2", id: "sdks", text: "Step 1: the provider SDKs" },
    {
      type: "p",
      text: "Every model provider has an official SDK. You create a client with your **API key** (a secret password for the service), send a message and read the answer. The three below are the most common; the pattern is almost the same in each.",
    },
    {
      type: "example",
      title: "Anthropic (Claude) in Python",
      input:
        'import anthropic\n\nclient = anthropic.Anthropic()          # reads the ANTHROPIC_API_KEY environment variable\nmessage = client.messages.create(\n    model="claude-...",                 # choose a current model from Anthropic\'s model list\n    max_tokens=500,                     # the longest answer you allow\n    messages=[{"role": "user", "content": "Summarise this complaint in 3 bullets: ..."}],\n)\nprint(message.content[0].text)',
      note: "Model names change as new versions are released, so the examples use placeholders. See our AI model releases page for current models.",
    },
    {
      type: "example",
      title: "OpenAI and Google Gemini in Python",
      input:
        '# OpenAI\nfrom openai import OpenAI\nclient = OpenAI()                                  # reads OPENAI_API_KEY\nresponse = client.responses.create(model="gpt-...", input="Summarise this complaint: ...")\nprint(response.output_text)\n\n# Google Gemini\nfrom google import genai\nclient = genai.Client()                            # reads GEMINI_API_KEY\nresponse = client.models.generate_content(model="gemini-...", contents="Summarise this complaint: ...")\nprint(response.text)',
      output: "Three providers, the same idea: client, request, answer. Keep your API key out of your code, for example in an environment variable or a secrets manager.",
    },

    { type: "h2", id: "langchain", text: "LangChain: the big toolbox" },
    {
      type: "p",
      text: "**LangChain** (Python and JavaScript) is the most widely used LLM framework. It gives you one standard way to talk to almost any model provider, reusable prompt templates, and hundreds of **integrations** with databases, document loaders and tools. Its agent and workflow features build on **LangGraph** (Lesson 42).",
    },
    {
      type: "example",
      title: "A provider-neutral prompt with LangChain",
      input:
        'from langchain.chat_models import init_chat_model\nfrom langchain_core.prompts import ChatPromptTemplate\n\nmodel = init_chat_model("anthropic:claude-...")   # change to "openai:gpt-..." with no other code changes\nprompt = ChatPromptTemplate.from_messages([\n    ("system", "You summarise customer emails in 3 bullet points."),\n    ("user", "{email}"),\n])\nchain = prompt | model                            # the | joins steps into a chain\nprint(chain.invoke({"email": "My parcel arrived broken..."}).content)',
      output: "Best for: projects that need many integrations or easy switching between providers.",
    },

    { type: "h2", id: "llamaindex", text: "LlamaIndex: your documents, answered" },
    {
      type: "p",
      text: "**LlamaIndex** specialises in connecting LLMs to your own data. It loads documents from files and many sources, splits them into chunks, creates embeddings, stores them and answers questions with sources: the whole RAG pipeline from Lessons 9 and 15, in a few lines.",
    },
    {
      type: "example",
      title: "Questions over a folder of policy documents",
      input:
        'from llama_index.core import SimpleDirectoryReader, VectorStoreIndex\n\ndocuments = SimpleDirectoryReader("policies/").load_data()   # read PDFs, Word files, text...\nindex = VectorStoreIndex.from_documents(documents)            # chunk, embed and store them\nquery_engine = index.as_query_engine()\nprint(query_engine.query("How many days of annual leave do new staff get?"))',
      output: "Best for: document question answering, knowledge assistants and anything RAG-heavy.",
      note: "By default LlamaIndex uses OpenAI models; you can configure Anthropic, Google, local models and other vector databases.",
    },

    { type: "h2", id: "others", text: "Haystack, Semantic Kernel, DSPy and the Vercel AI SDK" },
    {
      type: "list",
      items: [
        "**Haystack** (by deepset): builds search and RAG systems as clear pipelines of components. Strong for production search applications.",
        "**Semantic Kernel** (by Microsoft): connects LLMs to C#, Python and Java applications with plugins. Microsoft's **Agent Framework** reached version 1.0 in 2026 and is the direct successor to Semantic Kernel and AutoGen (Lesson 42), with migration guides for existing projects, so start new Microsoft projects there.",
        "**DSPy** (from Stanford): instead of hand-writing long prompts, you describe what goes in and out, and DSPy can automatically improve the prompts using your examples and a metric.",
        "**Vercel AI SDK** (TypeScript): the most popular choice for AI features in web apps built with Next.js, React and other JavaScript frameworks, with streaming chat interfaces built in.",
      ],
    },
    {
      type: "example",
      title: "DSPy and the Vercel AI SDK, side by side",
      input:
        '# DSPy (Python): describe the task, not the prompt\nimport dspy\ndspy.configure(lm=dspy.LM("openai/gpt-..."))\nclassify = dspy.Predict("email -> category")\nprint(classify(email="My parcel never arrived").category)\n\n// Vercel AI SDK (TypeScript) in a web app\nimport { generateText } from "ai";\nimport { anthropic } from "@ai-sdk/anthropic";\nconst { text } = await generateText({\n  model: anthropic("claude-..."),\n  prompt: "Write a friendly reply to this customer: ...",\n});',
    },

    { type: "h2", id: "choose", text: "Which framework for which job?" },
    { type: "diagram", id: "framework-chooser", caption: "Start from what you are building. Most projects need only one of these, and simple features need none." },
    {
      type: "table",
      headers: ["You are building…", "Good choice", "Why"],
      rows: [
        ["One or two model calls in a feature", "Provider SDK", "Least code, full control, no extra dependency"],
        ["Q&A over your documents", "LlamaIndex (or LangChain)", "Built for loading, chunking, indexing and retrieval"],
        ["An app using many tools and data sources", "LangChain", "Hundreds of ready-made integrations"],
        ["A chat or AI feature in a JavaScript web app", "Vercel AI SDK", "Streaming UI, React hooks, many providers"],
        ["AI inside a Microsoft / .NET application", "Microsoft Agent Framework (successor to Semantic Kernel)", "First-class C# support and Azure integration"],
        ["Production search over large collections", "Haystack", "Clear, testable pipelines for search and RAG"],
        ["Prompts you want to optimise with data", "DSPy", "Improves prompts automatically against a metric"],
        ["Multi-step agents with tools", "An agent framework (Lesson 42)", "Control over loops, state and approvals"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Frameworks hide what's happening",
      text: "A framework can send prompts and make calls you don't see. Turn on tracing (Lesson 43) so you can inspect every prompt, model call and cost, especially when debugging bad answers.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Write your first feature with the provider SDK, then rebuild it with the framework your team is considering. You'll see exactly what the framework adds.",
        qa: "Frameworks change between versions; pin versions and re-run your evaluation set when upgrading, as default prompts and behaviour can change.",
        ba: "Knowing the main options helps you estimate effort: document Q&A with LlamaIndex is a well-trodden path; a novel multi-agent system is not.",
        lead: "Choose a small number of frameworks for the organisation, wrap them behind your own interfaces, and track their release notes.",
        pm: "Framework upgrades are recurring work; plan for them like other dependency updates.",
        sm: "Use spikes to compare frameworks on a real task with agreed criteria such as code size, quality and debuggability.",
      },
    },
    {
      type: "try",
      title: "Try it: one task, two ways",
      steps: [
        "Get a free or trial API key from one provider and run its SDK example with your own prompt.",
        "Install LangChain and run the same prompt through `init_chat_model`.",
        "Compare: lines of code, what you can see happening, and how easy it would be to switch providers.",
      ],
    },
  ],
  takeaways: [
    "Provider SDKs (OpenAI, Anthropic, Google) are the simplest way to call a model: client, request, answer.",
    "LangChain offers integrations and provider-neutral code; LlamaIndex specialises in RAG over your documents.",
    "Haystack suits production search pipelines, the Microsoft Agent Framework (successor to Semantic Kernel) suits .NET shops, DSPy optimises prompts, and the Vercel AI SDK suits JavaScript web apps.",
    "Pick by the job you're building, start simple, and turn on tracing to see what frameworks do.",
  ],
  glossary: [
    { term: "API key", definition: "A secret code that identifies your account when calling a service. Never put it in public code." },
    { term: "Integration", definition: "Ready-made code that connects a framework to another service, such as a database or file store." },
    { term: "Chain", definition: "A sequence of steps, such as prompt then model then output parser, joined together." },
    { term: "Streaming", definition: "Sending the answer to the user word by word as it is generated." },
  ],
  quiz: [
    q("aic-41-1", "You want users to ask questions about 300 internal PDF policies. Which framework is built for this?", ["LlamaIndex", "scikit-learn", "Keras", "Ollama"], "A", "LlamaIndex specialises in RAG over your documents.", "llamaindex", "easy"),
    q("aic-41-2", "What does LangChain's init_chat_model help with?", ["Switching between model providers with minimal code changes", "Training neural networks", "Storing embeddings", "Running models on phones"], "A", "It provides one standard interface for many providers.", "langchain", "medium"),
    q("aic-41-3", "Which tool is most popular for AI chat features in a Next.js web app?", ["Vercel AI SDK", "PyTorch", "Haystack", "pgvector"], "A", "The AI SDK is built for TypeScript web apps with streaming UI.", "others", "easy"),
    q("aic-41-4", "Where should your API key live?", ["In an environment variable or secrets manager, never in public code", "In the prompt", "In a public GitHub repository", "In the web page source"], "A", "Leaked keys can be abused and run up bills.", "sdks", "easy"),
    q("aic-41-5", "What makes DSPy different?", ["You describe inputs and outputs, and it can optimise prompts using examples and a metric", "It is a vector database", "It only works with images", "It replaces evaluation"], "A", "DSPy treats prompts as something to optimise, not hand-write.", "others", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/rag-in-practice", label: "Lesson 15: RAG in practice" },
    { href: "/ai-models", label: "Latest AI model releases (updated daily)" },
  ],
};
