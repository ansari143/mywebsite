import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const aiInfrastructureTools: Lesson = {
  slug: "ai-infrastructure-tools",
  title: "Vector databases, evaluation, observability and serving tools",
  summary:
    "The supporting tools every real AI application needs: vector databases to search your documents (Chroma, pgvector, Pinecone, Qdrant, Weaviate), evaluation tools to test quality (promptfoo, Ragas, DeepEval), observability to see what's happening (Langfuse, LangSmith), and ways to run models yourself (Ollama, vLLM) or through cloud platforms.",
  minutes: 20,
  objectives: [
    "Choose a vector database for a prototype and for production",
    "Use evaluation and observability tools to test and monitor AI quality",
    "Know when to run models locally or self-hosted, and the tools for each",
  ],
  blocks: [
    { type: "h2", id: "vector-databases", text: "Vector databases: search by meaning" },
    { type: "diagram", id: "rag-production-stack", caption: "A production RAG stack: documents become vectors in a vector database, the LLM answers with sources, and evaluation and tracing watch every step." },
    {
      type: "p",
      text: "RAG (Lesson 9) needs somewhere to store the **embeddings** of your document chunks and find the closest ones to a question. That is a **vector database**. Some are simple libraries for prototypes, some are features of databases you already use, and some are managed cloud services.",
    },
    {
      type: "table",
      headers: ["Tool", "What it is", "Best for"],
      rows: [
        ["Chroma", "Open-source, runs inside your app or as a server", "Prototypes, learning, small projects"],
        ["pgvector", "An extension that adds vector search to PostgreSQL", "Teams already using Postgres; keeps data in one place"],
        ["Pinecone", "Fully managed cloud vector database", "Production without running infrastructure"],
        ["Qdrant, Weaviate, Milvus", "Open-source vector databases, self-hosted or cloud", "Large collections, filtering, control over hosting"],
        ["Elasticsearch, OpenSearch", "Search engines with keyword and vector search", "Hybrid search on existing search infrastructure"],
      ],
    },
    {
      type: "example",
      title: "Chroma in five lines",
      input:
        'import chromadb\n\nclient = chromadb.Client()\npolicies = client.create_collection("policies")\npolicies.add(ids=["p1", "p2"], documents=["New staff get 25 days of annual leave.", "Refunds take 5 working days."])\nprint(policies.query(query_texts=["How much holiday do I get?"], n_results=1)["documents"])\n# [[\'New staff get 25 days of annual leave.\']]  ← found by meaning, not by the word "holiday"',
      output: "Chroma creates the embeddings for you with a small default model, which makes it ideal for learning.",
    },
    {
      type: "example",
      title: "pgvector: vector search in the database you already have",
      input:
        "CREATE EXTENSION vector;\nCREATE TABLE chunks (id bigserial PRIMARY KEY, content text, embedding vector(1536));\n\n-- Find the 5 chunks closest in meaning to a question's embedding\nSELECT content FROM chunks ORDER BY embedding <=> '[...question embedding...]' LIMIT 5;",
      note: "The number 1536 must match the size of the embeddings your embedding model produces.",
    },

    { type: "h2", id: "evaluation", text: "Evaluation tools: test quality like code" },
    {
      type: "p",
      text: "Evaluation tools run your test cases (Lessons 19–23) automatically, so every prompt or model change is checked before release.",
    },
    {
      type: "list",
      items: [
        "**promptfoo**: define prompts, models and test cases in a simple config file; run in your terminal or CI; compare models side by side; also includes red-team testing.",
        "**Ragas**: ready-made metrics for RAG, such as faithfulness to sources and how relevant the retrieved chunks are.",
        "**DeepEval**: write AI tests in Python like normal unit tests, with many built-in metrics.",
      ],
    },
    {
      type: "example",
      title: "A promptfoo test file comparing two models",
      input:
        'prompts:\n  - "Summarise this complaint in 3 bullets: {{email}}"\nproviders:\n  - anthropic:messages:claude-...\n  - openai:gpt-...\ntests:\n  - vars:\n      email: "Order 4471 arrived broken. I want a replacement, not a refund."\n    assert:\n      - type: contains\n        value: "replacement"\n      - type: llm-rubric\n        value: "At most 3 bullet points and no made-up details"\n\n# Run with:  npx promptfoo eval',
      output: "Both models answer every test case, and you see a table of passes and failures, which is evidence for choosing a model.",
    },

    { type: "h2", id: "observability", text: "Observability: see every step" },
    {
      type: "p",
      text: "**Observability** tools record each request as a **trace**: the prompt, retrieved chunks, tool calls, model answer, time taken, tokens and cost. When a user reports a bad answer, you can see exactly why.",
    },
    {
      type: "table",
      headers: ["Tool", "Notes"],
      rows: [
        ["Langfuse", "Open source; tracing, prompt management, evaluations and cost tracking; self-host or cloud"],
        ["LangSmith", "From the LangChain team; tracing and evaluation, works with or without LangChain"],
        ["Arize Phoenix", "Open-source tracing and evaluation, strong for RAG analysis"],
        ["OpenTelemetry", "The open standard for traces; its generative AI conventions let you send AI traces to many monitoring tools"],
      ],
    },

    { type: "h2", id: "serving", text: "Running models: cloud, local or self-hosted" },
    {
      type: "list",
      items: [
        "**Provider APIs**: the simplest option; the provider runs everything.",
        "**Cloud AI platforms**: **Amazon Bedrock**, **Microsoft Foundry** (formerly Azure AI Foundry) and **Google Vertex AI** offer many models inside your existing cloud account, security and billing.",
        "**Ollama**: runs open models on your own laptop or server with one command, which is great for learning, privacy and offline use.",
        "**llama.cpp**: the engine behind many local tools; runs models efficiently even without a big GPU.",
        "**vLLM**: high-speed serving of open models on GPU servers, with an OpenAI-compatible API, for production self-hosting.",
      ],
    },
    {
      type: "example",
      title: "Run an open model on your own computer with Ollama",
      input:
        '# 1. Install Ollama from ollama.com, then:\nollama pull llama3.2                       # download a small open model (a few GB)\nollama run llama3.2 "Explain RAG in one sentence"\n\n# For production GPU serving, vLLM starts an OpenAI-compatible server:\nvllm serve <hugging-face-model-id>          # then call http://localhost:8000/v1 with any OpenAI SDK',
      output: "Nothing leaves your computer. Small local models are less capable than the largest hosted models, so test them on your own tasks.",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Why many tools speak the 'OpenAI-compatible' API",
      text: "Ollama, vLLM and many providers accept requests in the same format as OpenAI's API. That means you can often switch between a hosted model and your own server by changing one URL in your code.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Prototype with Chroma and a local model in Ollama; move to pgvector or a managed vector database and add tracing before production.",
        qa: "Put promptfoo or DeepEval tests in CI so every prompt or model change is checked against your evaluation set.",
        ba: "Ask early whether data may leave the company. That decides between provider APIs, cloud platforms in your account, or self-hosting.",
        lead: "Choose the vector store, evaluation tool and tracing tool once for the platform (Lesson 24), and make tracing mandatory for production AI.",
        pm: "Self-hosting saves per-token costs but adds GPU, operations and people costs; compare total cost of ownership (Lesson 25).",
        sm: "Make evaluation results and trace reviews part of the team's regular rhythm, such as a quick look at failures in each review.",
      },
    },
    {
      type: "try",
      title: "Try it: your own private AI in 10 minutes",
      steps: [
        "Install Ollama and run a small open model with a question about your field.",
        "Install Chroma (pip install chromadb) and add three sentences from a document you know.",
        "Ask a question in different words and check whether Chroma finds the right sentence by meaning.",
      ],
    },
  ],
  takeaways: [
    "Vector databases range from Chroma for prototypes, to pgvector inside Postgres, to managed services like Pinecone and open-source Qdrant, Weaviate and Milvus.",
    "Evaluation tools such as promptfoo, Ragas and DeepEval turn quality checks into automated tests.",
    "Observability tools such as Langfuse and LangSmith trace every step, token and cost.",
    "Run models through provider APIs, cloud platforms (Bedrock, Microsoft Foundry, Vertex AI), locally with Ollama, or self-hosted with vLLM.",
  ],
  glossary: [
    { term: "Vector database", definition: "A database that stores embeddings and finds the items closest in meaning to a query." },
    { term: "Trace", definition: "A record of every step in one AI request: prompts, retrieval, tool calls, answer, time and cost." },
    { term: "Self-hosting", definition: "Running models on your own servers or cloud account instead of a provider's API." },
    { term: "OpenAI-compatible API", definition: "An API that accepts the same request format as OpenAI's, so the same code works with many servers." },
  ],
  quiz: [
    q("aic-43-1", "Your team already runs PostgreSQL and wants vector search with the least new infrastructure. What fits?", ["pgvector", "A new GPU cluster", "Keras", "CrewAI"], "A", "pgvector adds vector search to Postgres.", "vector-databases", "easy"),
    q("aic-43-2", "What does an observability tool such as Langfuse record?", ["Traces of each request: prompts, retrieval, tool calls, answers, time and cost", "Only page views", "Model training data", "Website colours"], "A", "Traces make bad answers explainable.", "observability", "easy"),
    q("aic-43-3", "Which tool lets you run open models on your own laptop with one command?", ["Ollama", "Pinecone", "promptfoo", "LangSmith"], "A", "Ollama downloads and runs models locally.", "serving", "easy"),
    q("aic-43-4", "What is promptfoo mainly used for?", ["Running prompt and model test cases, including in CI", "Storing embeddings", "Training CNNs", "Designing logos"], "A", "promptfoo automates evaluation and comparisons.", "evaluation", "easy"),
    q("aic-43-5", "Why does an 'OpenAI-compatible' API matter?", ["You can switch between providers or your own server by changing the URL", "It makes models more accurate", "It is required by law", "It removes the need for API keys everywhere"], "A", "A shared request format keeps your code portable.", "serving", "medium"),
  ],
  related: [
    { href: "/ai-skills-course/evals-in-ci", label: "Lesson 23: Evals in CI" },
    { href: "/ai-skills-course/scaling-and-llmops", label: "Lesson 27: Scaling and LLMOps" },
  ],
};
