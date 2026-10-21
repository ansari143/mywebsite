export type InterviewQuestion = {
  question: string;
  answer: string[];
  tip?: string;
};

export type InterviewTopic = {
  slug: string;
  title: string;
  summary: string;
  questions: InterviewQuestion[];
};

export const aiInterviewTopics: InterviewTopic[] = [
  {
    slug: "ai-ml-fundamentals",
    title: "AI and Machine Learning Fundamentals",
    summary: "The basics nearly every AI interview opens with.",
    questions: [
      {
        question: "What is the difference between AI, machine learning and deep learning?",
        answer: [
          "AI is the broad goal of making machines perform tasks that normally need human intelligence. Machine learning is one way to get there: instead of writing every rule by hand, the system learns patterns from data.",
          "Deep learning is a subset of machine learning that uses neural networks with many layers. It powers modern image recognition, speech and large language models.",
        ],
        tip: "Draw three nested circles: AI contains ML, and ML contains deep learning.",
      },
      {
        question: "Explain supervised, unsupervised and reinforcement learning.",
        answer: [
          "Supervised learning trains on labelled examples, such as emails marked spam or not spam, and learns to predict the label for new inputs.",
          "Unsupervised learning finds structure in unlabelled data, for example clustering customers into segments.",
          "Reinforcement learning trains an agent by trial and error: it takes actions in an environment and learns from rewards and penalties.",
        ],
      },
      {
        question: "What is overfitting, and how do you prevent it?",
        answer: [
          "Overfitting happens when a model memorises the training data, including its noise, so it scores well in training but poorly on new data.",
          "You prevent it with more or better data, regularisation (such as L2 or dropout), simpler models, early stopping, and by always checking performance on a separate validation set.",
        ],
        tip: "Mention the signal you would look for: training accuracy keeps rising while validation accuracy flattens or drops.",
      },
      {
        question: "What is the bias-variance trade-off?",
        answer: [
          "Bias is error from overly simple assumptions, which leads to underfitting. Variance is error from being too sensitive to the training data, which leads to overfitting.",
          "Making a model more complex usually lowers bias but raises variance. The goal is the balance that gives the lowest error on unseen data.",
        ],
      },
      {
        question: "When would you use precision, recall or F1 score instead of accuracy?",
        answer: [
          "Accuracy is misleading when classes are imbalanced. If 1% of transactions are fraud, a model that always says 'not fraud' is 99% accurate and useless.",
          "Use precision when false positives are costly, such as flagging legitimate payments. Use recall when false negatives are costly, such as missing a disease. F1 is the harmonic mean of the two and is useful when you need a balance.",
        ],
      },
      {
        question: "Why do we split data into training, validation and test sets?",
        answer: [
          "The training set fits the model. The validation set is used to tune choices such as hyperparameters and prompts. The test set is kept untouched until the end to give an honest estimate of real-world performance.",
          "If you tune on the test set, its score stops being a fair measure because you have indirectly fitted to it.",
        ],
      },
    ],
  },
  {
    slug: "llms-and-prompting",
    title: "Large Language Models and Prompt Engineering",
    summary: "How LLMs work and how to get reliable output from them.",
    questions: [
      {
        question: "How does a large language model generate text?",
        answer: [
          "An LLM is a transformer trained on huge amounts of text to predict the next token. At generation time it repeatedly predicts a probability distribution over the next token, picks one, appends it and repeats.",
          "Settings such as temperature control how the next token is chosen: low temperature picks the most likely tokens, higher temperature allows more variety.",
        ],
      },
      {
        question: "What are tokens and the context window, and why do they matter?",
        answer: [
          "Tokens are the chunks of text a model reads and writes, often parts of words. The context window is the maximum number of tokens the model can handle in one request, counting both the input and the output.",
          "They matter for cost (APIs bill per token), latency, and design: long documents may not fit, so you need retrieval, summarisation or chunking.",
        ],
      },
      {
        question: "What is self-attention in a transformer?",
        answer: [
          "Self-attention lets every token look at every other token in the sequence and decide how much each one matters for its own meaning. For example, in 'the trophy didn't fit in the suitcase because it was too big', attention helps link 'it' to 'trophy'.",
          "Because attention is computed in parallel rather than word by word, transformers train efficiently on very large datasets.",
        ],
      },
      {
        question: "What prompt engineering techniques do you use most?",
        answer: [
          "Clear, specific instructions with context about the goal and audience; a defined output format; few-shot examples when the pattern is hard to describe; delimiters such as XML tags to separate instructions from data; and asking the model to reason step by step on complex problems.",
          "For production, I keep prompts in version control and test changes against a fixed set of example inputs rather than judging from a single try.",
        ],
        tip: "Interviewers like hearing that you evaluate prompts, not just write them.",
      },
      {
        question: "What are hallucinations, and how do you reduce them?",
        answer: [
          "A hallucination is when the model states something false or unsupported with confidence.",
          "To reduce them: ground the model in source documents (RAG), tell it to answer only from the provided context and to say when it doesn't know, ask for citations, lower the temperature for factual tasks, and add automated checks or human review for high-stakes output.",
        ],
      },
      {
        question: "When would you fine-tune a model instead of using prompting or RAG?",
        answer: [
          "Start with prompting because it is cheapest and fastest to change. Add RAG when the model needs knowledge it lacks, especially private or frequently changing information.",
          "Fine-tune when you need consistent behaviour that prompting can't reliably achieve, such as a strict output style, a specialised classification task at scale, or a smaller, cheaper model that matches a larger one on a narrow task.",
        ],
      },
    ],
  },
  {
    slug: "rag",
    title: "RAG and Vector Search",
    summary: "Retrieval-augmented generation is the most common pattern in AI engineering roles.",
    questions: [
      {
        question: "What is retrieval-augmented generation (RAG)?",
        answer: [
          "RAG retrieves relevant pieces of your own documents and adds them to the prompt so the model answers from that context.",
          "It lets the model use private or up-to-date knowledge without retraining, and makes answers easier to verify because you can cite the sources.",
        ],
      },
      {
        question: "Walk me through the components of a RAG pipeline.",
        answer: [
          "Ingestion: load documents, clean them, split them into chunks, create embeddings and store them in a vector database with metadata.",
          "Query time: embed the user's question, retrieve the most similar chunks (often with hybrid keyword and vector search plus a reranker), build a prompt with those chunks and generate the answer, ideally with citations.",
        ],
        tip: "Sketching the two phases, ingestion and query, on a whiteboard makes this answer much stronger.",
      },
      {
        question: "How do you choose a chunk size?",
        answer: [
          "Chunks that are too small lose the context needed to answer; chunks that are too large dilute relevance and waste the context window. A few hundred tokens with a small overlap is a common starting point.",
          "The right answer comes from testing: build a set of real questions, try different chunk sizes and splitting strategies (by headings or paragraphs instead of fixed length), and measure retrieval quality.",
        ],
      },
      {
        question: "What is hybrid search, and why use a reranker?",
        answer: [
          "Hybrid search combines keyword search such as BM25, which is good at exact terms like product codes and names, with vector search, which is good at meaning. Results are merged, for example with reciprocal rank fusion.",
          "A reranker is a slower but more accurate model that re-scores the top candidates against the query, so the best chunks reach the prompt.",
        ],
      },
      {
        question: "How do you evaluate a RAG system?",
        answer: [
          "Evaluate retrieval and generation separately. For retrieval, measure whether the right chunks appear in the top results (recall@k, MRR). For generation, check faithfulness (is the answer supported by the retrieved context?), relevance and correctness.",
          "Use a test set of real questions with expected answers or sources, and combine automated LLM-as-judge scoring with human spot checks.",
        ],
      },
      {
        question: "Your RAG chatbot gives wrong answers. How do you debug it?",
        answer: [
          "First look at what was retrieved for the failing questions. If the right information was never retrieved, fix ingestion and retrieval: parsing, chunking, embeddings, filters or search settings.",
          "If the right chunks were retrieved but the answer is still wrong, fix the generation step: the prompt, the order and amount of context, or the model choice.",
        ],
        tip: "Saying 'retrieval first, then generation' shows a structured debugging approach.",
      },
    ],
  },
  {
    slug: "ai-agents",
    title: "AI Agents and Tool Use",
    summary: "Agentic AI questions are increasingly common for AI engineer roles.",
    questions: [
      {
        question: "What is an AI agent, and how is it different from a chatbot?",
        answer: [
          "A chatbot answers in one turn. An agent works toward a goal over several steps: the model decides which tool to call, the application runs it, the result goes back to the model, and the loop continues until the task is done.",
          "Agents can search, read files, call APIs or write code, which makes them more capable but also harder to control and test.",
        ],
      },
      {
        question: "How does tool calling (function calling) work?",
        answer: [
          "You describe each tool to the model with a name, a description and a JSON schema for its parameters. When the model wants to use one, it returns a structured tool call with arguments.",
          "Your application validates the arguments, runs the function and sends the result back to the model. The model never executes anything itself, which is where you add permission checks and logging.",
        ],
      },
      {
        question: "When should you not use an agent?",
        answer: [
          "When the steps are known in advance. A fixed workflow, such as extract then summarise then classify, is cheaper, faster, easier to test and more predictable than letting a model decide each step.",
          "Use an agent when the path genuinely depends on what the model discovers along the way, such as open-ended research or multi-step troubleshooting.",
        ],
        tip: "This question tests judgement. Showing you would pick the simplest option that works is the right answer.",
      },
      {
        question: "How do agents handle memory?",
        answer: [
          "Short-term memory is the conversation and tool results in the current context window. Long-term memory is information saved to an external store, such as a database or vector index, and retrieved when relevant.",
          "Long runs also need context management, such as summarising or dropping old tool output, so the context window doesn't fill up.",
        ],
      },
      {
        question: "How would you make an agent safe to run in production?",
        answer: [
          "Give tools the least privilege they need, validate every tool argument, require human approval for irreversible or high-impact actions such as payments or sending email, and set limits on steps, time and cost.",
          "Treat content from web pages, emails and documents as untrusted data to defend against prompt injection, and trace every step so failures can be investigated.",
        ],
      },
      {
        question: "What frameworks and protocols have you used for building agents?",
        answer: [
          "Common choices are LangChain for building blocks, LangGraph for stateful agent workflows modelled as graphs, and provider SDKs that support tool calling directly. The Model Context Protocol (MCP) is an open standard for connecting AI applications to tools and data sources.",
          "Be ready to explain why you picked one: for example, LangGraph when you need explicit control over loops, branching and human-in-the-loop checkpoints.",
        ],
        tip: "Answer with a real project: what you built, which framework, and one problem you hit.",
      },
    ],
  },
  {
    slug: "production-and-evaluation",
    title: "Production, Evaluation and Responsible AI",
    summary: "Questions that separate demo builders from engineers who ship.",
    questions: [
      {
        question: "How do you evaluate an LLM application?",
        answer: [
          "Build an evaluation set of realistic inputs with expected outputs or grading criteria. Score outputs with code-based checks where possible (format, exact match), an LLM-as-judge with a clear rubric for open-ended answers, and regular human review.",
          "Run the evaluation on every prompt or model change so you catch regressions before users do.",
        ],
      },
      {
        question: "How do you reduce latency and cost in an LLM app?",
        answer: [
          "Use the smallest model that meets the quality bar, route easy requests to cheaper models, shorten prompts, use prompt caching for repeated context, cache full responses where appropriate, and stream output so users see text sooner.",
          "Batch non-urgent work, and measure token usage per feature so you know where the money goes.",
        ],
      },
      {
        question: "What is prompt injection, and how do you defend against it?",
        answer: [
          "Prompt injection is when untrusted text, such as a web page, email or user input, contains instructions that try to override your application's instructions.",
          "Defences include clearly separating instructions from data, never giving the model more permissions than the task needs, requiring confirmation for sensitive actions, filtering inputs and outputs, and monitoring for unusual behaviour. No single defence is complete, so layer them.",
        ],
      },
      {
        question: "What do you monitor once an AI feature is live?",
        answer: [
          "Latency, error rates, token usage and cost; quality signals such as user feedback, thumbs up or down, and sampled human review; and safety signals such as refusals and flagged content.",
          "Tracing tools such as LangSmith or Langfuse record each step and tool call, which makes it possible to debug individual bad answers.",
        ],
      },
      {
        question: "How do you handle bias and fairness in AI systems?",
        answer: [
          "Check training and evaluation data for gaps in who and what is represented, test outputs across different user groups, and measure whether error rates differ between them.",
          "Keep humans in the loop for decisions that affect people's lives, document known limitations, and give users a way to report problems.",
        ],
      },
    ],
  },
  {
    slug: "behavioural-and-projects",
    title: "Project and Behavioural Questions",
    summary: "How to talk about your own work with confidence.",
    questions: [
      {
        question: "Tell me about an AI project you built.",
        answer: [
          "Use a clear structure: the problem and who it was for, your approach and why you chose it, the technical challenges, how you measured success, and what you would do differently.",
          "Give numbers where you can, for example 'retrieval recall went from 60% to 85% after switching to heading-based chunking and adding a reranker'.",
        ],
        tip: "Prepare two projects in depth. A smaller project you can explain fully beats a big one you only partly understand.",
      },
      {
        question: "How do you keep up with fast-moving AI developments?",
        answer: [
          "Name specific habits: following model release notes and documentation from major providers, reading a few trusted newsletters or papers, and, most importantly, building small experiments with new techniques.",
          "Interviewers want to hear that you test new ideas yourself rather than only reading headlines.",
        ],
      },
      {
        question: "Describe a time an AI model or feature did not work as expected.",
        answer: [
          "Pick a real example and use the STAR format: situation, task, action, result. Focus on how you diagnosed the issue, for example by looking at traces or building a small evaluation set, and what you changed.",
          "End with what you learned and how you now prevent similar problems.",
        ],
      },
      {
        question: "How would you explain a technical AI concept to a non-technical stakeholder?",
        answer: [
          "Start from the business outcome, use a simple analogy (RAG is like giving the model an open-book exam with the right pages bookmarked), avoid jargon, and be honest about limitations and risks.",
          "Offer to show a short demo, because seeing the system work is often clearer than any explanation.",
        ],
      },
    ],
  },
];

export const aiInterviewQuestionCount = aiInterviewTopics.reduce((sum, topic) => sum + topic.questions.length, 0);
