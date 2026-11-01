import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const whyAiGetsItWrong: Lesson = {
  slug: "why-ai-gets-it-wrong",
  title: "Why AI gets things wrong: hallucinations, bias and limits",
  summary:
    "Why fluent answers can be false, where bias comes from, the common failure patterns of language models, and a simple routine for checking AI output before you rely on it.",
  minutes: 13,
  objectives: [
    "Explain why language models hallucinate",
    "Recognise the most common failure patterns in AI output",
    "Apply a verification routine matched to how risky the task is",
  ],
  blocks: [
    { type: "h2", id: "fluent-not-true", text: "Fluent is not the same as true" },
    {
      type: "p",
      text: "In Lesson 3 you saw that a language model predicts plausible next tokens. Plausible usually lines up with true, because most of the text it learned from is accurate. But the model has no built-in fact checker. When it does not know something, it does not stay silent by default: it produces the most plausible-sounding continuation, which can be completely made up.",
    },
    {
      type: "p",
      text: "This is called a **hallucination**: output that sounds confident and specific but is false or unsupported. Hallucinations are not a bug in one product; they come from how these models work, and every team using generative AI has to plan for them.",
    },
    {
      type: "example",
      title: "A typical hallucination",
      input: "Give me three academic papers about AI in airport baggage handling, with authors and years.",
      output: "The model may return three neat references with realistic titles, author names and years, some or all of which do not exist.",
      note: "Specific details such as citations, statistics, quotes, URLs, version numbers and legal or medical facts are where hallucinations do the most damage.",
    },

    { type: "h2", id: "failure-patterns", text: "Common failure patterns" },
    {
      type: "table",
      headers: ["Pattern", "What it looks like", "Typical cause"],
      rows: [
        ["Made-up facts", "Invented sources, numbers or features", "No reliable knowledge, still produces plausible text"],
        ["Outdated answers", "Old prices, policies or versions", "Knowledge cut-off"],
        ["Missed details", "Ignores part of a long document", "Very long context, unclear instructions"],
        ["Maths and counting slips", "Wrong totals or dates", "Text prediction is not calculation"],
        ["Agreeing too easily", "Changes a correct answer when you push back", "Trained to be helpful and agreeable"],
        ["Following hidden instructions", "Obeys text inside a pasted document", "Cannot reliably tell instructions from data (Lesson 6)"],
      ],
    },

    { type: "h2", id: "bias", text: "Bias: learning our patterns, good and bad" },
    {
      type: "p",
      text: "Models learn from human-written text and human decisions, so they can repeat human biases, for example assumptions about gender in certain jobs, or giving poorer answers in some languages and dialects. Model providers work to reduce this, but it never goes away completely. Bias matters most when AI influences decisions about people, such as hiring, lending, grading or support priority.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "High-stakes decisions need extra care",
      text: "Do not let AI make or quietly shape decisions about people's jobs, money, health, education or legal rights without strong human review, testing across different groups, and clear accountability. Many organisations and some laws require this.",
    },

    { type: "h2", id: "reducing-errors", text: "How teams reduce errors" },
    {
      type: "list",
      items: [
        "**Give the model the facts**: paste the source document or connect it to trusted data, and ask it to answer only from that (this is the idea behind RAG, Lesson 9).",
        "**Allow \"I don't know\"**: tell the model it is fine to say it cannot find the answer.",
        "**Ask for sources and quotes**: then check that the quotes really exist in the source.",
        "**Use tools for calculation**: let a calculator or code do maths instead of text prediction.",
        "**Keep a human in the loop** for anything important, and test the AI feature on many examples before trusting it (Lesson 11).",
      ],
    },

    { type: "h2", id: "verify", text: "A verification routine you can use today" },
    { type: "diagram", id: "verify-loop", caption: "Match checking effort to risk: low-risk drafts need a quick read; high-risk content needs source checks and a second person." },
    {
      type: "list",
      ordered: true,
      items: [
        "**Classify the risk**: Who is affected if this is wrong, and how badly?",
        "**Check the specifics**: every name, number, date, quote, link and claim that matters.",
        "**Check against the source**, not against another AI answer.",
        "**For high-risk work**, have a second person review, and keep a record of what you checked.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "You stay accountable",
      text: "\"The AI said so\" is never an acceptable reason for a mistake in a report, a release or a customer reply. Use AI to go faster, and keep your judgement switched on.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "AI-written code can call functions that don't exist, use outdated APIs or contain security holes. Read it, run it, test it, and never paste secrets into prompts.",
        qa: "Hallucination testing is a new core skill: ask questions with no answer in the source, mix in misleading context, and check whether the system admits uncertainty.",
        ba: "Define what \"correct\" means for each AI feature and what must happen when the AI is unsure, for example hand over to a person or say it doesn't know.",
        lead: "Design for failure: grounding in trusted data, output validation, human review for risky actions, and logging so problems can be investigated.",
        pm: "Put a risk rating on each AI use case. High-risk uses need review steps, sign-off and more testing time in the plan.",
        sm: "Encourage people to share AI mistakes openly in retrospectives. A team that talks about failures learns safe habits faster.",
      },
    },
    {
      type: "try",
      title: "Try it: catch a hallucination",
      steps: [
        "Ask an AI assistant for five statistics with sources on a topic you know well.",
        "Check two of them against the original source. Note anything invented or misquoted.",
        "Ask again, this time adding: \"If you are not sure, say so, and only give sources you are confident exist.\" Compare the answers.",
      ],
    },
  ],
  takeaways: [
    "Language models produce plausible text, not verified facts, so they can hallucinate confidently.",
    "Specific details such as citations, numbers, dates and legal or medical facts need checking.",
    "Bias comes from training data; take extra care when AI affects decisions about people.",
    "Give the model sources, allow it to say \"I don't know\", match checking to risk, and keep humans accountable.",
  ],
  glossary: [
    { term: "Hallucination", definition: "Confident, specific AI output that is false or not supported by any source." },
    { term: "Bias", definition: "Systematic unfairness or skew in outputs, often learned from training data." },
    { term: "Human in the loop", definition: "A design where a person reviews or approves AI output before it has an effect." },
  ],
  quiz: [
    q("aic-4-1", "Why do language models hallucinate?", ["They generate plausible text and have no built-in fact checker", "They are connected to unreliable websites", "Someone programmed them to lie", "They run out of tokens"], "A", "LLMs predict plausible continuations; when they lack knowledge, plausible can be false.", "hallucination", "easy"),
    q("aic-4-2", "Which AI output most needs checking before use?", ["A summary that includes specific statistics and citations", "Five brainstormed names for a team event", "A rewrite of your own paragraph for tone", "A list of synonyms"], "A", "Specific facts such as numbers and citations are where hallucinations cause the most harm.", "verification", "medium"),
    q("aic-4-3", "Where does bias in AI models mainly come from?", ["Patterns in the human-written data and decisions they learned from", "The colour scheme of the app", "Using too few tokens", "Low temperature settings"], "A", "Models learn from human data, including its biases.", "bias", "easy"),
    q("aic-4-4", "Which technique most directly reduces made-up answers about your company's policies?", ["Giving the model the policy documents and asking it to answer only from them", "Raising the temperature", "Asking the same question many times", "Using shorter questions"], "A", "Grounding the model in trusted sources reduces hallucination; this is the idea behind RAG.", "mitigation", "medium"),
    q("aic-4-5", "An AI drafted a customer reply containing a wrong refund amount. Who is accountable?", ["The person or team who sent it", "The AI model", "The model provider only", "No one, because AI made it"], "A", "People remain accountable for what they publish or send, even when AI drafted it.", "accountability", "easy"),
  ],
  related: [{ href: "/ai-interview-questions", label: "AI interview questions: evaluation and safety" }],
};
