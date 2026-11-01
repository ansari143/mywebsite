import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const ragExplained: Lesson = {
  slug: "rag-explained",
  title: "Retrieval-augmented generation (RAG)",
  summary:
    "How to make AI answer from your own documents, with sources: the two halves of a RAG system, what makes it good or bad, how it compares with fine-tuning, and the questions to ask before building one.",
  minutes: 17,
  objectives: [
    "Describe the RAG pipeline: prepare documents, retrieve, augment the prompt and generate",
    "Explain why RAG reduces hallucinations and keeps answers up to date",
    "Diagnose the common reasons a RAG assistant gives poor answers",
  ],
  blocks: [
    { type: "h2", id: "why-rag", text: "Why RAG exists" },
    {
      type: "p",
      text: "A language model on its own has three problems for business use. It does not know your private information, such as policies, product docs or past tickets. Its knowledge stops at its training cut-off. And when it does not know, it may invent a plausible answer. **Retrieval-augmented generation (RAG)** tackles all three by finding relevant passages from your own documents and giving them to the model as part of the prompt, with an instruction to answer only from them.",
    },
    {
      type: "callout",
      tone: "analogy",
      title: "Open-book exam",
      text: "Asking a plain model is like a closed-book exam: it answers from memory. RAG is an open-book exam: before answering, it looks up the right pages in your own books and answers from them, ideally quoting the page.",
    },

    { type: "h2", id: "pipeline", text: "The RAG pipeline" },
    { type: "diagram", id: "rag-pipeline", caption: "Preparation happens once (and whenever documents change). Every question then retrieves relevant passages, adds them to the prompt, and the model answers with sources." },
    {
      type: "p",
      text: "A RAG system has two halves. **Preparation** happens ahead of time: documents are collected, split into passages (called **chunks**), turned into embeddings (Lesson 8) and stored. **Answering** happens for every question:",
    },
    {
      type: "list",
      ordered: true,
      items: [
        "**Retrieve**: create an embedding for the question and fetch the few most relevant chunks, often with hybrid search.",
        "**Augment**: put those chunks into the prompt with clear instructions, for example \"Answer only from the sources below. If the answer is not there, say you don't know. Cite the source for each fact.\"",
        "**Generate**: the model writes an answer grounded in the retrieved text, with citations the user can click to check.",
      ],
    },
    {
      type: "example",
      title: "An HR policy assistant",
      input: "Question: How many days can I carry over to next year?\nRetrieved: Leave Policy v4, section 3.2: \"Employees may carry over up to five unused days, to be used by 31 March.\"",
      output: "You can carry over up to five unused days, and they must be used by 31 March. [Source: Leave Policy v4, section 3.2]",
      note: "Without RAG, a model might confidently state a typical number from the internet that is wrong for your company.",
    },

    { type: "h2", id: "quality", text: "What makes RAG good or bad" },
    {
      type: "p",
      text: "Most RAG problems are retrieval problems: if the right passage is not retrieved, even the best model cannot answer correctly. Teams check each stage separately.",
    },
    {
      type: "table",
      headers: ["Symptom", "Likely cause", "Typical fix"],
      rows: [
        ["Says \"I don't know\" but the answer exists", "Right chunk not retrieved", "Better chunking, hybrid search, more results, rewriting the question"],
        ["Answer mixes up two policies", "Chunks lack context such as document name or version", "Add titles and metadata to each chunk; filter by version"],
        ["Quotes an out-of-date rule", "Old documents still indexed", "Remove or flag old versions; refresh on change"],
        ["Answer adds facts not in the sources", "Weak instructions or long, noisy context", "Stricter instructions, fewer but better chunks, check citations"],
        ["Shows a document the user shouldn't see", "Retrieval ignores permissions", "Filter results by the user's access rights before generating"],
      ],
    },
    {
      type: "callout",
      tone: "warning",
      title: "Permissions are not optional",
      text: "If a RAG assistant can search everything, it can reveal everything, such as salaries or confidential plans, to anyone who asks the right question. Retrieval must respect each user's access rights.",
    },

    { type: "h2", id: "rag-vs-finetuning", text: "RAG or fine-tuning?" },
    {
      type: "table",
      headers: ["", "RAG", "Fine-tuning"],
      rows: [
        ["What it changes", "What the model can look up for each question", "The model's behaviour, style or skills"],
        ["Best for", "Facts that change: policies, docs, products, tickets", "Consistent format, tone or a specialised task"],
        ["Updating knowledge", "Update the documents, done", "Retrain with new examples"],
        ["Shows sources", "Yes, naturally", "No"],
      ],
    },
    {
      type: "p",
      text: "For \"answer questions about our information\", RAG is almost always the right first step. Fine-tuning is for teaching behaviour, and the two can be combined.",
    },

    { type: "h2", id: "before-building", text: "Questions to ask before building a RAG assistant" },
    {
      type: "list",
      items: [
        "Which documents are in scope, who owns them, and are they accurate and current?",
        "Who may see which documents, and how will the system enforce that?",
        "What are 30 to 50 real questions users ask, with the correct answers and sources? This becomes the test set (Lesson 11).",
        "What should happen when the answer is not in the documents?",
        "How will documents be kept up to date in the system?",
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Most of your effort goes into ingestion and retrieval: chunking, metadata, hybrid search, permission filters and refresh jobs. Log which chunks were used for every answer so problems can be traced.",
        qa: "Test retrieval and generation separately: for each test question, was the right source retrieved, and was the answer faithful to it? Include questions with no answer in the documents.",
        ba: "Define scope, sources of truth, document owners and the expected behaviour when no answer exists. Collect the real questions and correct answers early.",
        lead: "Design for permissions, freshness and traceability from day one. Plan how documents flow in, how they are versioned and how they are removed.",
        pm: "Content clean-up is often the biggest hidden task. Budget time for owners to fix, retire and tag documents before launch.",
        sm: "A team knowledge assistant over your own wiki is a great first RAG pilot. Track the questions it fails on as backlog items to improve the docs.",
      },
    },
    {
      type: "try",
      title: "Try it: a mini RAG by hand",
      steps: [
        "Choose a public policy or product document of two to three pages.",
        "Paste it into an AI assistant between <document> tags with the instruction: \"Answer only from the document. Quote the sentence you used. If it isn't there, say so.\"",
        "Ask three questions: one clearly answered, one partly answered and one not covered. Check whether the quotes are real and whether it admits what it doesn't know.",
      ],
    },
  ],
  takeaways: [
    "RAG retrieves relevant passages from your documents and makes the model answer from them, with sources.",
    "It reduces hallucinations, adds private knowledge and stays current when documents are updated.",
    "Most RAG failures are retrieval failures: chunking, search, metadata and freshness matter most.",
    "Respect permissions, plan for \"no answer\" cases, and choose RAG for knowledge and fine-tuning for behaviour.",
  ],
  glossary: [
    { term: "RAG", definition: "Retrieval-augmented generation: answering with a model after retrieving relevant passages from your own data." },
    { term: "Chunk", definition: "A passage of a document stored and retrieved as one unit." },
    { term: "Grounding", definition: "Making a model base its answer on provided sources rather than memory." },
    { term: "Fine-tuning", definition: "Further training a model on examples to change its behaviour or skills." },
  ],
  quiz: [
    q("aic-9-1", "What does RAG add to a language model?", ["Relevant passages from your own documents, retrieved for each question", "More parameters", "A higher temperature", "A new training run every day"], "A", "RAG retrieves passages and adds them to the prompt so the model can answer from them.", "basics", "easy"),
    q("aic-9-2", "A RAG assistant says \"I don't know\" although the answer is in the documents. What is the most likely cause?", ["The relevant chunk was not retrieved", "The model is too creative", "The documents are too accurate", "The user typed too fast"], "A", "Most RAG failures happen at retrieval: if the right passage isn't found, the model can't use it.", "diagnosis", "medium"),
    q("aic-9-3", "Your company wants an assistant that answers questions about policies that change monthly. What is the best first approach?", ["RAG over the current policy documents", "Fine-tune a model every month", "Use a model with a later cut-off", "Paste all policies into every chat by hand"], "A", "RAG handles changing knowledge by updating documents, not retraining.", "rag vs fine-tuning", "medium"),
    q("aic-9-4", "Why must retrieval respect user permissions?", ["Otherwise the assistant can reveal confidential documents to anyone", "It makes answers longer", "Permissions improve embeddings", "It is only needed for images"], "A", "An assistant that can search everything can disclose everything.", "security", "easy"),
    q("aic-9-5", "Which instruction best reduces made-up answers in RAG?", ["Answer only from the sources; cite them; say you don't know if the answer isn't there", "Be as detailed as possible", "Use your general knowledge to fill gaps", "Answer in under five words"], "A", "Strict grounding instructions plus citations and an escape route reduce hallucination.", "prompting", "easy"),
  ],
  related: [
    { href: "/practice-tests/ai-skills", label: "AI Skills practice tests: RAG" },
    { href: "/ai-interview-questions", label: "AI interview questions: RAG" },
  ],
};
