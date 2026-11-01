import { createQuestion as q } from "@/data/questionHelpers";
import type { Lesson } from "@/data/aiCourse/types";

export const whatIsAi: Lesson = {
  slug: "what-is-ai",
  title: "What AI really is (and what it isn't)",
  summary:
    "Clear definitions of AI, machine learning, deep learning and generative AI, how they fit together, and what today's AI can and cannot do.",
  minutes: 12,
  objectives: [
    "Explain AI, machine learning, deep learning and generative AI in one sentence each",
    "Tell the difference between traditional software and software that learns",
    "Recognise what today's AI is good at, and where it needs a human",
  ],
  blocks: [
    { type: "h2", id: "why-this-matters", text: "Why this matters for everyone" },
    {
      type: "p",
      text: "AI is now part of almost every software team's work. Developers use coding assistants, testers generate test ideas, analysts summarise interviews, and managers draft plans and reports. You do not need to become a data scientist, but you do need a clear, accurate picture of what AI is, so you can use it well, explain it to others and spot when it is being oversold.",
    },
    {
      type: "p",
      text: "This first lesson gives you that picture without maths or code. Everything later in the course builds on these ideas.",
    },

    { type: "h2", id: "definitions", text: "The four terms everyone mixes up" },
    {
      type: "p",
      text: "People use \"AI\", \"machine learning\" and \"generative AI\" as if they mean the same thing. They are related, but each one is a smaller part of the one before it.",
    },
    { type: "diagram", id: "ai-family", caption: "Each term is a subset of the one around it: all generative AI is deep learning, all deep learning is machine learning, and all machine learning is AI." },
    {
      type: "list",
      items: [
        "**Artificial intelligence (AI)**: any technique that makes a computer do something we would normally call intelligent, such as recognising speech, recommending a film or playing chess. It is the broad goal, not one technology.",
        "**Machine learning (ML)**: a way of building AI where the computer learns patterns from examples instead of following rules a person wrote by hand.",
        "**Deep learning**: machine learning using large neural networks with many layers. It powers modern image recognition, speech recognition and translation.",
        "**Generative AI (GenAI)**: deep learning models that create new content, such as text, images, code or audio, rather than only sorting or predicting. ChatGPT, Claude and Gemini are generative AI.",
      ],
    },
    {
      type: "callout",
      tone: "analogy",
      title: "An analogy: vehicles",
      text: "AI is like \"vehicles\". Machine learning is \"cars\", one way to build vehicles. Deep learning is \"electric cars\", a powerful kind of car. Generative AI is \"electric cars that can also build things\". Every generative AI system is AI, but not every AI system is generative.",
    },

    { type: "h2", id: "rules-vs-learning", text: "Traditional software versus software that learns" },
    {
      type: "p",
      text: "In traditional software, a person writes the rules. For example: if the order total is over 100, apply free shipping. You give the program data, it applies your rules, and you get answers. This works brilliantly when the rules are clear.",
    },
    {
      type: "p",
      text: "Some problems have rules that are too complicated to write down. Try writing rules that recognise a cat in any photo, or decide whether a customer email is angry. Machine learning flips the approach: you give the computer lots of examples together with the right answers, and it works out the patterns, which we call a **model**.",
    },
    { type: "diagram", id: "rules-vs-learning", caption: "Traditional programming turns rules and data into answers. Machine learning turns data and answers into a model, which can then answer new cases." },
    {
      type: "example",
      title: "Spam filtering, two ways",
      input: "Rules approach: block emails containing \"FREE MONEY\", \"WINNER\" or more than five exclamation marks.\nLearning approach: show the model 100,000 emails already labelled spam or not spam.",
      output: "Rules are easy to understand but spammers quickly change their wording.\nThe learned model picks up thousands of subtle signals and adapts when it is retrained on new examples.",
    },

    { type: "h2", id: "what-ai-is-good-at", text: "What today's AI is good at" },
    {
      type: "table",
      headers: ["Strong at", "Examples at work"],
      rows: [
        ["Language tasks", "Summarising, drafting, rewriting, translating, explaining"],
        ["Finding patterns", "Classifying tickets, spotting anomalies, recommending items"],
        ["First drafts", "Code, test cases, user stories, emails, reports"],
        ["Working with lots of text quickly", "Searching documents, comparing versions, extracting fields"],
      ],
    },
    { type: "h2", id: "where-ai-struggles", text: "Where AI still needs a human" },
    {
      type: "list",
      items: [
        "**Being reliably correct.** Generative AI can sound confident while being wrong. We cover why in Lesson 4.",
        "**Knowing your context.** It does not know your company, your customers or yesterday's decision unless you tell it.",
        "**Judgement and accountability.** It can suggest, but people are responsible for decisions that affect customers, money, safety or careers.",
        "**Tasks with no good examples.** Learning needs data. Rare or brand-new situations are hard.",
      ],
    },
    {
      type: "callout",
      tone: "idea",
      title: "The right mental model",
      text: "Treat today's AI as a fast, well-read assistant that never gets tired but sometimes makes things up. It is excellent at first drafts and options, and you remain the editor and the decision-maker.",
    },

    { type: "h2", id: "for-your-role", text: "What this means for your role" },
    {
      type: "roles",
      notes: {
        dev: "You will use AI as a pair programmer and may build features on top of AI models. Knowing that models learn patterns, rather than follow your rules, explains why you test AI features differently from normal code.",
        qa: "AI features do not always give the same output for the same input. Your job shifts from checking exact outputs to checking quality, safety and consistency across many examples.",
        ba: "Your skill in describing problems and acceptance criteria matters more, not less. Good AI features start with a clearly defined task and examples of good and bad results.",
        lead: "You will be asked whether something should use AI at all. Often a simple rule is cheaper, faster and more reliable. Reach for machine learning when the rules are too complex to write.",
        pm: "AI work has more uncertainty than normal features: you learn whether something works by trying it. Plan for experiments and checkpoints, not only a fixed scope.",
        sm: "Teams adopting AI need space to experiment and share what works. Short learning spikes and retrospectives on AI use help the whole team improve together.",
      },
    },

    {
      type: "try",
      title: "Try it: sort five tasks",
      steps: [
        "Write down five tasks from your own week, for example \"write release notes\" or \"triage bug reports\".",
        "For each task, decide whether it is best done by a fixed rule, by AI with a human checking, or by a human alone.",
        "For one AI task, write one sentence describing what a good result looks like. You will use this skill in every later lesson.",
      ],
    },
  ],
  takeaways: [
    "AI is the broad goal; machine learning, deep learning and generative AI are progressively narrower parts of it.",
    "Traditional software follows rules people write; machine learning learns patterns from examples.",
    "Generative AI is excellent at drafts, summaries and language tasks, but can be confidently wrong.",
    "People stay responsible for decisions, so treat AI as an assistant, not an authority.",
  ],
  glossary: [
    { term: "Model", definition: "What a machine learning system produces after learning from data: a function that takes an input and gives a prediction or output." },
    { term: "Generative AI", definition: "AI that creates new content such as text, images or code." },
    { term: "Deep learning", definition: "Machine learning using neural networks with many layers." },
  ],
  quiz: [
    q("aic-1-1", "Which statement best describes machine learning?", ["Computers learn patterns from examples instead of following hand-written rules", "Any computer program that is very fast", "Robots that move by themselves", "Software written entirely by AI"], "A", "Machine learning means the system learns patterns, a model, from example data, rather than a person writing every rule.", "definitions", "easy"),
    q("aic-1-2", "How do AI, machine learning, deep learning and generative AI relate?", ["Each is a subset of the one before it", "They are four unrelated technologies", "Generative AI is the broadest term", "Machine learning includes all AI"], "A", "AI contains machine learning, which contains deep learning, which contains generative AI.", "definitions", "easy"),
    q("aic-1-3", "When is a simple rule usually better than machine learning?", ["When the rules are clear and easy to write down", "When there are millions of examples", "When the task involves understanding photos", "When the problem keeps changing"], "A", "If you can write the rule clearly, it is cheaper, faster and more predictable than training a model.", "judgement", "medium"),
    q("aic-1-4", "Which task is today's generative AI weakest at without human checking?", ["Guaranteeing a factually correct answer", "Drafting a first version of an email", "Summarising a long document", "Suggesting test ideas"], "A", "Generative AI can produce fluent but wrong answers, so important facts need checking.", "limits", "medium"),
    q("aic-1-5", "What is a model in machine learning?", ["The learned function that turns inputs into predictions", "A person who labels data", "The computer the program runs on", "A document describing the requirements"], "A", "Training produces a model, which is then used to make predictions on new inputs.", "definitions", "easy"),
  ],
  related: [
    { href: "/practice-tests/ai-skills/ai-ml-fundamentals-practice-test", label: "AI and ML fundamentals practice test" },
    { href: "/blog/how-ai-agents-work-beginners-guide", label: "How AI agents work: a beginner's guide" },
  ],
};
