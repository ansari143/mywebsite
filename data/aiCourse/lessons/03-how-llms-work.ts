import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const howLlmsWork: Lesson = {
  slug: "how-llms-work",
  title: "How large language models work",
  summary:
    "Tokens, next-token prediction, training and fine-tuning, the context window, temperature and knowledge cut-offs: the few ideas that explain almost everything ChatGPT, Claude and Gemini do.",
  minutes: 15,
  objectives: [
    "Explain what a token is and why it matters for cost and limits",
    "Describe how an LLM writes text one token at a time",
    "Use the ideas of context window, temperature and knowledge cut-off to predict how a model will behave",
  ],
  blocks: [
    { type: "h2", id: "big-idea", text: "The big idea: predicting the next word" },
    {
      type: "p",
      text: "A large language model (LLM) is a deep learning model trained on a very large amount of text. At its heart it does one thing: given some text, it predicts what comes next. It writes a whole answer by predicting one small piece, adding it to the text, and predicting again.",
    },
    {
      type: "p",
      text: "That sounds too simple to explain an AI that writes code and essays. The surprise of the last few years is that, when a model is large enough and has learned from enough text, getting good at \"what comes next\" requires picking up grammar, facts, reasoning patterns and writing styles along the way.",
    },
    { type: "diagram", id: "next-token", caption: "The model scores every possible next token and picks one. The numbers are illustrative. It then adds that token and repeats." },

    { type: "h2", id: "tokens", text: "Tokens: how models read" },
    {
      type: "p",
      text: "Models do not read letters or whole words. They read **tokens**: common chunks of text. A short common word is often one token; a long or rare word is split into several. In English, a token is very roughly three-quarters of a word on average, so 1,000 words is about 1,300 tokens.",
    },
    {
      type: "example",
      title: "How text might be split into tokens",
      input: "Unbelievable results!",
      output: "Un | believ | able | results | !",
      note: "The exact split depends on the model. Other languages and code often use more tokens per word.",
    },
    {
      type: "callout",
      tone: "tip",
      title: "Why tokens matter at work",
      text: "Tokens are the unit for both limits and cost. AI services charge per token of input and output, and every model has a maximum number of tokens it can handle at once. Long documents and long chats cost more and can hit the limit.",
    },

    { type: "h2", id: "training", text: "How an LLM is trained" },
    {
      type: "list",
      ordered: true,
      items: [
        "**Pre-training**: the model learns to predict the next token across a huge collection of text, such as books, websites and code. This gives it broad knowledge of language and the world, and it is the expensive part.",
        "**Fine-tuning**: the model is trained further on examples of helpful conversations, so it follows instructions instead of just continuing text.",
        "**Learning from feedback**: people (and sometimes other models) rate answers, and the model is tuned to prefer the better ones: helpful, honest and safe. This is often called reinforcement learning from human feedback (RLHF).",
      ],
    },

    { type: "h2", id: "context-window", text: "The context window: the model's working memory" },
    {
      type: "p",
      text: "Everything the model can consider for one answer must fit into its **context window**: instructions, the conversation so far, any documents you paste in, and the answer it is writing. Context windows have grown a lot, but they are still a limit, and very long inputs cost more and can make the model miss details.",
    },
    { type: "diagram", id: "context-window", caption: "Instructions, chat history, documents and your question all share one context window with the answer." },
    {
      type: "callout",
      tone: "idea",
      title: "Models do not remember between conversations by default",
      text: "A chat feels like the model remembers you, but the application is actually sending the conversation so far back to the model with every message. Start a new chat and, unless the product has a separate memory feature, the model knows nothing about the previous one.",
    },

    { type: "h2", id: "temperature", text: "Temperature: predictable or creative" },
    {
      type: "p",
      text: "When choosing the next token, the model can always pick the most likely one, or sometimes pick a less likely one. A setting called **temperature** controls this. Low temperature gives focused, repeatable answers, which is good for extracting data or classifying. Higher temperature gives more varied, creative answers, which is good for brainstorming. This is also why the same question can give different answers each time.",
    },

    { type: "h2", id: "knowledge-cutoff", text: "Knowledge cut-off" },
    {
      type: "p",
      text: "A model learns from text collected up to a certain date, its **knowledge cut-off**. It does not know about events after that unless the application gives it fresh information, for example through web search or your own documents. Lesson 9 shows how teams do this with retrieval-augmented generation (RAG).",
    },

    {
      type: "table",
      headers: ["Behaviour you notice", "Explained by"],
      rows: [
        ["Different answer to the same question", "Temperature and sampling"],
        ["Forgets the start of a very long chat", "Context window limits"],
        ["Doesn't know last month's news", "Knowledge cut-off"],
        ["Costs more for long documents", "Pricing per token"],
        ["Sounds confident but is wrong", "It predicts plausible text, not verified facts (Lesson 4)"],
      ],
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "Count tokens, set temperature on purpose (low for structured tasks), and send only the context the model needs. These three choices drive quality, speed and cost in every AI feature you build.",
        qa: "Because output varies, run the same test several times and judge quality across runs. Test long inputs near the context limit and questions about recent events after the cut-off.",
        ba: "Write requirements that say what context the AI needs, such as which documents or data it may use, and what should happen when it does not know the answer.",
        lead: "Context size, model choice and token usage are architecture decisions with direct cost impact. Estimate tokens per request early.",
        pm: "AI costs scale with usage, measured in tokens. Ask for a cost-per-request estimate and expected volume before committing to a launch plan.",
        sm: "Help the team agree conventions, such as when to start a fresh chat, how to share good prompts, and which tool to use for which kind of task.",
      },
    },
    {
      type: "try",
      title: "Try it: see these ideas in action",
      steps: [
        "Ask any AI assistant the same creative question three times in new chats, for example \"Suggest a name for a team newsletter\". Notice the variation.",
        "Ask it about a very recent event, then ask what its knowledge cut-off is.",
        "Paste a long document and ask about a detail near the start. Then ask the same in a fresh chat with only the relevant paragraph. Compare the answers.",
      ],
    },
  ],
  takeaways: [
    "An LLM writes by predicting the next token again and again.",
    "Tokens are the unit of limits and cost: roughly three-quarters of an English word each.",
    "Everything for one answer must fit in the context window; models do not remember between chats by default.",
    "Temperature controls variety, and the knowledge cut-off limits what the model knows by itself.",
  ],
  glossary: [
    { term: "LLM", definition: "Large language model: a deep learning model trained on large amounts of text to predict the next token." },
    { term: "Token", definition: "A chunk of text that a model reads and writes; the unit for limits and pricing." },
    { term: "Context window", definition: "The maximum amount of text (in tokens) a model can consider at once, including its answer." },
    { term: "Temperature", definition: "A setting that controls how varied or predictable the model's choices are." },
    { term: "Knowledge cut-off", definition: "The date after which a model has no training data." },
  ],
  quiz: [
    q("aic-3-1", "How does an LLM produce a long answer?", ["By predicting one token at a time and adding it to the text", "By looking up the full answer in a database", "By copying a matching web page", "By asking a human operator"], "A", "LLMs generate text token by token, each time predicting what comes next.", "basics", "easy"),
    q("aic-3-2", "Roughly how many tokens is 1,000 English words?", ["About 1,300", "About 100", "Exactly 1,000", "About 10,000"], "A", "A token is roughly three-quarters of an English word on average, so 1,000 words is about 1,300 tokens.", "tokens", "medium"),
    q("aic-3-3", "You need the model to extract invoice numbers the same way every time. Which temperature suits this?", ["Low", "High", "It makes no difference", "The maximum allowed"], "A", "Low temperature gives focused, repeatable output, which suits extraction and classification.", "temperature", "medium"),
    q("aic-3-4", "Why does a chatbot forget a previous conversation in a new chat?", ["Each request only includes what the application sends in the context window", "The model deletes its training data", "Tokens expire after one hour", "Temperature resets memory"], "A", "Models don't remember between conversations; the app re-sends history within one chat only.", "context", "medium"),
    q("aic-3-5", "A model doesn't know about an event from last month. What is the most likely reason?", ["The event is after its knowledge cut-off", "The question used too few tokens", "Temperature is too low", "The model is overfitting"], "A", "Models only know what was in their training data up to their cut-off unless given new information.", "cut-off", "easy"),
  ],
  related: [
    { href: "/practice-tests/ai-skills", label: "AI Skills practice tests (LLMs, prompting, RAG, agents)" },
    { href: "/ai-interview-questions", label: "AI interview questions on LLMs" },
  ],
};
