// Guides added October 2026. Facts about the tests were checked against the official
// ETS (TOEFL) and ielts.org pages listed in each post's `sources` on 2026-10-23.
import type { BlogPost } from "@/data/blogs";

const author = "Nishaglobal Education Editorial Team";

const ETS_CONTENT = "https://www.ets.org/toefl/test-takers/ibt/about/content.html";
const ETS_SCORES = "https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html";
const IELTS_TYPES = "https://ielts.org/take-a-test/test-types";
const IELTS_ACADEMIC = "https://ielts.org/take-a-test/test-types/ielts-academic-test";
const IELTS_SCORING = "https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail";
const IELTS_RETAKE = "https://ielts.org/take-a-test/booking-your-test/one-skill-retake";
const IELTS_DELIVERY = "https://ielts.org/news-and-insights/updates-to-ielts-test-delivery";
const IELTS_RESULTS = "https://ielts.org/take-a-test/your-results/fast-test-results-and-sharing";

export const guides2026: BlogPost[] = [
  {
    title: "TOEFL iBT 2026: What Changed and How to Prepare",
    slug: "toefl-ibt-2026-changes-and-how-to-prepare",
    category: "Entrance Exams",
    description:
      "The TOEFL iBT changed on January 21, 2026: new task types, a shorter test, adaptive Reading and Listening, and a 1–6 score scale. Here is what each section looks like now and how to prepare.",
    keywords: ["TOEFL 2026", "new TOEFL format", "TOEFL iBT changes", "TOEFL 1-6 score scale", "TOEFL preparation"],
    readingTime: "9 min read",
    date: "2026-10-23",
    featured: false,
    popularUSA: false,
    author,
    updatedAt: "2026-11-04",
    coverImage: "/logo.png",
    nextStep: { href: "/practice-tests/toefl", label: "Try a free TOEFL practice test in the 2026 format" },
    sources: [
      { label: "ETS: TOEFL iBT test content and structure", href: ETS_CONTENT },
      { label: "ETS: Understanding your TOEFL iBT scores", href: ETS_SCORES },
    ],
    relatedSlugs: ["ielts-vs-toefl-2026-which-test-should-you-take"],
    content: {
      introduction: [
        "On January 21, 2026, ETS introduced a redesigned TOEFL iBT. If you studied with older books or videos, much of what you learned about the test format no longer applies: the long reading passages and lectures are shorter, there are new task types in every section, and scores are reported on a new 1–6 scale.",
        "This guide explains what the test looks like now, how the new scores work, and a simple plan to prepare. Every format detail below comes from ETS's own pages, linked at the end.",
      ],
      whoThisGuideIsFor: [
        "Students taking the TOEFL iBT in 2026 or later",
        "Anyone who prepared for the old TOEFL and wants to know what is different",
        "Applicants deciding between TOEFL and IELTS",
      ],
      whoShouldAvoid: [],
      mainExplanation: [
        {
          heading: "The new test at a glance",
          paragraphs: [
            "The TOEFL iBT still has four sections: Reading, Listening, Writing and Speaking. ETS lists an approximate base time of 30 minutes for Reading, 29 for Listening, 23 for Writing and 8 for Speaking, which adds up to about 90 minutes. Directions are not included in those times, and ETS advises allowing approximately two hours in total.",
            "Reading and Listening now adapt to you. ETS notes that as the test adapts, test time and the number of items may vary, so two people can see slightly different tests. Writing and Speaking are the same length for everyone.",
            "There are no scheduled breaks, and you can take notes: test centers provide scratch paper and pencils, and at home you use a small whiteboard or a sheet of paper in a transparent sheet protector. You must answer at least one question in every section, or none of your sections will be scored.",
          ],
        },
        {
          heading: "Reading: three task types",
          paragraphs: [
            "Complete the Words gives you a short academic paragraph where some words are missing their second half, and you type the missing letters. It tests vocabulary and grammar together, so spelling matters.",
            "Read in Daily Life uses short everyday texts such as notices, emails, menus and social media posts, followed by questions about details, purpose and inference.",
            "Read an Academic Passage is the closest to the old TOEFL, but the passages are shorter. Expect questions on main ideas, details, vocabulary in context and what the author implies.",
          ],
        },
        {
          heading: "Listening: four task types",
          paragraphs: [
            "Listen and Choose a Response plays one short line, such as a question or comment, and you pick the most natural reply. It rewards everyday spoken English rather than long-term memory.",
            "Listen to a Conversation, Listen to an Announcement and Listen to an Academic Talk use longer recordings from campus and daily life, each followed by questions. The academic talks are much shorter than the old lectures.",
          ],
        },
        {
          heading: "Writing and Speaking",
          paragraphs: [
            "Writing has three task types. Build a Sentence asks you to put words in the right order to answer a question in a conversation. Write an Email asks for a short practical message, such as a request or complaint. Write for an Academic Discussion asks you to add your opinion to an online class discussion, with reasons and an example.",
            "Speaking has two task types. In Listen and Repeat you hear a sentence and repeat it exactly, which tests pronunciation and accuracy. In Take an Interview you answer a series of questions from an interviewer on screen, giving short, natural answers with examples.",
          ],
        },
        {
          heading: "How the new 1–6 scores work",
          paragraphs: [
            "Each section is scored from 1 to 6 in half-point steps, and your overall score is the average of the four sections rounded to the nearest half band. ETS says the new scale is designed to line up more clearly with the CEFR levels that many universities and employers already use.",
            "For a two-year transition period after January 2026, your score report also shows a comparable overall score on the old 0–120 scale, so institutions that still use 0–120 requirements can read it. Check each university's current requirement before you book.",
            "Official scores typically appear in your ETS account 4–8 days after the test (the exact date is shown when you finish) and are valid for 2 years. If you took the TOEFL before, the MyBest section of a new score report converts your older 0–120 scores to the 1–6 scale.",
          ],
        },
      ],
      stepByStepGuidance: [
        { title: "Take the free official sample test", detail: "ETS offers a free, 40-minute, self-paced sample with questions from all four sections. Use it to see the new screens and task types before you study anything else." },
        { title: "Learn each new task type untimed", detail: "Spend your first week on the tasks that are new: Complete the Words, Read in Daily Life, Listen and Choose a Response, Build a Sentence, Write an Email, Listen and Repeat and Take an Interview." },
        { title: "Take a full practice test under time", detail: "Sit a complete test in one go, with no breaks, so you get used to about 90 minutes of focus." },
        { title: "Review by task type, not by total score", detail: "Write down which task types cost you the most points. Spend the next week only on those." },
        { title: "Practise speaking out loud every day", detail: "Repeat short sentences exactly and answer interview-style questions in 45 seconds or less. Record yourself and listen back." },
        { title: "Retest and book", detail: "Take a second full test a week later. When your practice scores are steady at or above your target, book the real test." },
      ],
      comparisonTable: {
        title: "TOEFL iBT sections from January 2026",
        headers: ["Section", "Task types", "Items", "Approx. time"],
        rows: [
          ["Reading", "Complete the Words, Read in Daily Life, Read an Academic Passage", "50", "30 min"],
          ["Listening", "Listen and Choose a Response, Conversation, Announcement, Academic Talk", "47", "29 min"],
          ["Writing", "Build a Sentence, Write an Email, Write for an Academic Discussion", "12", "23 min"],
          ["Speaking", "Listen and Repeat, Take an Interview", "11", "8 min"],
        ],
      },
      commonMistakes: [
        "Preparing with books written for the old test, which have none of the new task types",
        "Ignoring spelling, which costs points in Complete the Words and Build a Sentence",
        "Giving long, memorised answers in Take an Interview instead of short, natural ones",
        "Not practising a full test without a break",
        "Assuming a university's old 0–120 requirement converts exactly; always check what they accept now",
      ],
      finalTips: [
        "Start with the free ETS sample test so nothing on test day surprises you.",
        "Short daily practice beats one long weekend session, especially for speaking.",
        "Track your score by task type and fix the weakest one first.",
      ],
      faqs: [
        { question: "When did the new TOEFL iBT start?", answer: "ETS introduced the redesigned TOEFL iBT, with the new 1–6 score scale, on January 21, 2026." },
        { question: "How long is the new TOEFL?", answer: "ETS lists about 90 minutes of base test time (Reading 30, Listening 29, Writing 23, Speaking 8) and advises allowing approximately two hours including directions." },
        { question: "Is the new TOEFL adaptive?", answer: "Yes. Reading and Listening adapt as you go, so test time and the number of items can vary slightly." },
        { question: "Can I still see a 0–120 score?", answer: "Yes, for a two-year transition period after January 2026 your score report also includes a comparable overall score on the 0–120 scale." },
        { question: "Can I take notes in the new TOEFL?", answer: "Yes. Test centers give you scratch paper and pencils; at home you use a small whiteboard or paper in a transparent sheet protector." },
        { question: "How long are TOEFL scores valid?", answer: "TOEFL iBT scores are valid for 2 years from the test date." },
      ],
    },
  },
  {
    title: "How AI Agents Work: A Beginner's Guide",
    slug: "how-ai-agents-work-beginners-guide",
    category: "AI & Tech Careers",
    description:
      "A plain-English guide to AI agents: how they differ from chatbots, the loop they run, and the parts they are built from (an LLM, tools, memory and guardrails), with examples and common pitfalls.",
    keywords: ["AI agents", "how AI agents work", "agentic AI", "LLM tools", "AI agents for beginners", "RAG"],
    readingTime: "8 min read",
    date: "2026-10-22",
    featured: false,
    popularUSA: false,
    author,
    updatedAt: "2026-10-22",
    coverImage: "/logo.png",
    nextStep: { href: "/courses/ai-agents", label: "Watch the free AI Agents course" },
    relatedSlugs: ["best-ai-skills-to-learn-in-2026", "how-to-become-an-ai-engineer-in-usa"],
    content: {
      introduction: [
        "\"AI agent\" is one of the most used phrases in tech right now, and also one of the most confusing. In short, an AI agent is software that uses a language model to work towards a goal over several steps: it decides what to do, uses tools to do it, checks the result, and keeps going until the task is done.",
        "This guide explains how that works without any code, so you understand what you are building or using before you pick a framework.",
      ],
      whoThisGuideIsFor: [
        "Beginners who keep hearing about AI agents and want a clear explanation",
        "Developers, testers and analysts moving into AI work",
        "Students preparing for AI engineer interviews",
      ],
      whoShouldAvoid: [],
      mainExplanation: [
        {
          heading: "Chatbot vs agent",
          paragraphs: [
            "A chatbot answers one message at a time. You ask, it replies, and it is up to you to act on the answer.",
            "An agent is given a goal, such as \"find three flights under $500 and put them in a spreadsheet\", and works out the steps itself. It might search, read the results, compare prices, write to a file and then report back. The key difference is that the agent takes actions and decides what to do next based on what happened.",
          ],
        },
        {
          heading: "The agent loop",
          paragraphs: [
            "Almost every agent runs the same loop. First it looks at the goal and everything it knows so far. Then the language model decides on the next step, which is often to call a tool. The application runs the tool and passes the result back to the model. The model looks at the result and decides again: call another tool, try a different approach, ask the user, or finish.",
            "This loop is why agents can handle tasks that need several steps, and also why they can go wrong: a mistake early in the loop can carry through every later step.",
          ],
        },
        {
          heading: "The four building blocks",
          paragraphs: [
            "The model (an LLM) is the reasoning engine. It reads the goal and the history and decides what to do next. It does not run anything itself.",
            "Tools are functions the application lets the model use, such as web search, a database query, sending an email or running code. The model asks for a tool by name with arguments, and the application runs it. This is usually called tool calling or function calling. The Model Context Protocol (MCP), an open standard introduced by Anthropic in 2024, is one common way to connect agents to tools and data.",
            "Memory keeps track of what has happened. Short-term memory is the conversation and tool results inside the current task. Long-term memory stores facts between sessions, often in a database. Retrieval-augmented generation (RAG) is a related idea: before answering, the agent looks up relevant documents and adds them to what the model sees, so answers are based on your data rather than only on what the model learned in training.",
            "Guardrails keep the agent safe: limits on which tools it can use, checks on inputs and outputs, a maximum number of steps, and human approval before anything risky, like spending money or deleting data.",
          ],
        },
        {
          heading: "Where agents are useful, and where they are not",
          paragraphs: [
            "Agents work well for tasks with clear goals and tools to check progress: researching and summarising sources, triaging support tickets, writing and testing code, or filling in reports from several systems.",
            "They are a poor fit when one wrong step is very costly, when the task is simple enough for one prompt, or when there is no way to check the result. Agents are also slower and more expensive than a single model call, because they make many calls in a loop.",
          ],
        },
        {
          heading: "Common risks",
          paragraphs: [
            "Errors add up across steps, so an agent that is right 95% of the time per step can still fail a long task. Agents can also be misled by text they read: a web page or document can contain instructions meant to hijack the agent, which is called prompt injection. Good agents treat tool results as data, not as orders, and ask a human before high-risk actions.",
          ],
        },
      ],
      stepByStepGuidance: [
        { title: "Understand LLMs and prompting first", detail: "Learn what a language model can and cannot do, and how clear instructions change the output." },
        { title: "Learn tool calling", detail: "Build a tiny program where the model can call one tool, such as a calculator or weather lookup, and see the loop in action." },
        { title: "Add retrieval", detail: "Let the agent search a small set of your own documents (RAG) and cite what it used." },
        { title: "Add guardrails and limits", detail: "Cap the number of steps, restrict tools, and require approval for risky actions." },
        { title: "Then pick a framework", detail: "Once you understand the loop, frameworks such as LangGraph make larger agents easier to build and debug." },
        { title: "Measure it", detail: "Write test tasks with known answers and track how often the agent succeeds, how long it takes and what it costs." },
      ],
      comparisonTable: {
        title: "Chatbot vs AI agent",
        headers: ["", "Chatbot", "AI agent"],
        rows: [
          ["Works on", "One message at a time", "A goal, over many steps"],
          ["Takes actions", "No, it only replies", "Yes, through tools"],
          ["Decides next step", "The user does", "The agent does, then checks the result"],
          ["Speed and cost", "One model call", "Many model and tool calls"],
          ["Main risk", "A wrong answer", "Wrong actions, and errors adding up across steps"],
        ],
      },
      commonMistakes: [
        "Building an agent when one well-written prompt would do",
        "Giving the agent too many tools at once",
        "No step limit, so a confused agent loops for a long time",
        "Trusting text from web pages or documents as instructions",
        "Not testing on real tasks before showing it to users",
      ],
      finalTips: [
        "Start small: one goal, one or two tools, and a human checking the result.",
        "Log every step so you can see why the agent did what it did.",
        "Treat guardrails as part of the design, not something to add later.",
      ],
      faqs: [
        { question: "What is an AI agent in simple words?", answer: "Software that uses a language model to reach a goal over several steps: it plans, uses tools, checks the results and keeps going until the task is done." },
        { question: "Is ChatGPT an AI agent?", answer: "A plain chat that only replies is not an agent. When an assistant can use tools such as web search or code execution over several steps to complete a task, it is behaving like an agent." },
        { question: "Do I need to code to build an AI agent?", answer: "No-code tools exist for simple agents, but building reliable agents for real work usually needs some programming, most often in Python." },
        { question: "What is the difference between RAG and an agent?", answer: "RAG looks up relevant documents and adds them to the model's context before it answers. An agent can use RAG as one of its tools, alongside others, while it works through a task." },
      ],
    },
  },
  {
    title: "IELTS vs TOEFL in 2026: Which Test Should You Take?",
    slug: "ielts-vs-toefl-2026-which-test-should-you-take",
    category: "Entrance Exams",
    description:
      "IELTS and TOEFL both changed recently. Compare the 2026 formats, test length, speaking style, scores, results and retakes, and find out which test suits your goal.",
    keywords: ["IELTS vs TOEFL", "IELTS or TOEFL 2026", "which English test", "TOEFL 2026", "IELTS computer", "study abroad English test"],
    readingTime: "8 min read",
    date: "2026-10-21",
    featured: false,
    popularUSA: false,
    author,
    updatedAt: "2026-11-04",
    coverImage: "/logo.png",
    nextStep: { href: "/practice-tests", label: "Try a free IELTS or TOEFL practice test" },
    sources: [
      { label: "IELTS: Test types (Academic and General Training)", href: IELTS_TYPES },
      { label: "IELTS: Academic test format", href: IELTS_ACADEMIC },
      { label: "IELTS: Scoring in detail", href: IELTS_SCORING },
      { label: "IELTS: One Skill Retake", href: IELTS_RETAKE },
      { label: "IELTS: Fast test results", href: IELTS_RESULTS },
      { label: "IELTS: Updates to test delivery (March 2026)", href: IELTS_DELIVERY },
      { label: "ETS: TOEFL iBT test content and structure", href: ETS_CONTENT },
      { label: "ETS: Understanding your TOEFL iBT scores", href: ETS_SCORES },
    ],
    relatedSlugs: ["toefl-ibt-2026-changes-and-how-to-prepare", "ielts-preparation-guide-for-beginners"],
    content: {
      introduction: [
        "IELTS and TOEFL are the two English tests most universities ask for, and both have changed recently. TOEFL moved to a shorter, adaptive format with a new 1–6 score scale in January 2026. IELTS announced that from mid-2026 it will no longer offer a paper-based test, so IELTS is now taken on a computer.",
        "There is no \"easier\" test for everyone. The right choice depends on what your university or visa accepts, how you like to speak, and which format you perform best in. This guide compares them side by side.",
      ],
      whoThisGuideIsFor: [
        "Students applying to universities abroad",
        "Professionals who need English proof for work or registration",
        "Anyone planning to migrate who needs an English test",
      ],
      whoShouldAvoid: [],
      mainExplanation: [
        {
          heading: "Step one: check what is accepted",
          paragraphs: [
            "Before comparing formats, check the exact requirements of every university, employer or visa you are applying to. Many universities accept both tests, but some list only one, and visa and migration rules can be strict about which tests count.",
            "For UK visas, you need a Secure English Language Test (SELT) from the UK government's approved list. IELTS says its SELT for UK Visas and Immigration is only available in the fully digital format.",
          ],
        },
        {
          heading: "Academic or General Training?",
          paragraphs: [
            "IELTS has two versions. IELTS Academic is for university and higher education, and for professional registration. IELTS General Training is for people migrating to an English-speaking country such as Australia, Canada, New Zealand or the UK, and for training or study below degree level. Listening and Speaking are the same in both; Reading and Writing differ.",
            "TOEFL iBT has one version, focused on academic and campus English, so it is mainly used for university admissions.",
          ],
        },
        {
          heading: "Length and format",
          paragraphs: [
            "IELTS takes 2 hours and 45 minutes: Listening about 30 minutes, Reading 60, Writing 60 and Speaking 11–14 minutes. Listening, Reading and Writing each have fixed lengths, and Listening and Reading have 40 questions each.",
            "The new TOEFL is shorter, with about 90 minutes of base test time (ETS advises allowing about two hours including directions). Reading and Listening adapt to your level, and there are no scheduled breaks. TOEFL can be taken at a test center or at home with the TOEFL iBT Home Edition.",
          ],
        },
        {
          heading: "Speaking: person or computer?",
          paragraphs: [
            "This is often the deciding factor. IELTS Speaking is a face-to-face conversation with an examiner, which many people find more natural.",
            "TOEFL Speaking is recorded on the computer: you repeat sentences and answer interview questions on screen. Some people prefer this because there is no one watching; others find speaking to a screen harder.",
          ],
        },
        {
          heading: "Scores, results and retakes",
          paragraphs: [
            "IELTS reports bands from 0 to 9 in whole and half bands. Your overall band is the average of the four sections rounded to the nearest half band. IELTS on computer results usually arrive within 1–2 days. If you take IELTS on computer and miss your target in one section, IELTS One Skill Retake lets you retake just that section within 60 days, once per full test.",
            "TOEFL reports each section from 1 to 6 in half points, with an overall score that is the average of the four rounded to the nearest half band. For a two-year transition period after January 2026, reports also show a comparable 0–120 score. Scores typically reach your ETS account 4–8 days after the test, and the MyBest section of a new report converts older 0–120 scores to the 1–6 scale.",
            "Both organisations recommend treating results as valid for two years, although some institutions accept older results.",
          ],
        },
      ],
      stepByStepGuidance: [
        { title: "List what each target accepts", detail: "Write down every university, employer or visa you are applying to, which tests they accept, and the minimum score for each section." },
        { title: "Choose IELTS Academic, General Training or TOEFL", detail: "Use the requirements first. Only if more than one test is accepted, choose based on format." },
        { title: "Try both formats", detail: "Take one free practice test of each. Notice which speaking style and which reading and listening tasks feel more comfortable." },
        { title: "Compare dates and cost locally", detail: "Fees and test dates vary by country, so check the official booking sites for your city." },
        { title: "Commit and prepare", detail: "Pick one test and practise its exact task types until your practice scores are steady at or above the target." },
      ],
      comparisonTable: {
        title: "IELTS vs TOEFL iBT in 2026",
        headers: ["", "IELTS", "TOEFL iBT"],
        rows: [
          ["Versions", "Academic and General Training", "One academic version"],
          ["How you take it", "On computer at a test centre (paper ending from mid-2026)", "Computer at a test center, or Home Edition"],
          ["Total time", "2 hours 45 minutes", "About 90 minutes of test time (allow about 2 hours)"],
          ["Speaking", "Face to face with an examiner", "Recorded on the computer"],
          ["Results", "Usually within 1–2 days (on computer)", "In your ETS account, typically 4–8 days after the test"],
          ["Score scale", "Bands 0–9, in half bands", "1–6 in half points, plus a comparable 0–120 during the transition"],
          ["Retake one section", "One Skill Retake (computer tests, within 60 days)", "Retake the full test; MyBest scores show your best section scores"],
          ["Validity", "Recommended 2 years", "2 years"],
        ],
      },
      commonMistakes: [
        "Choosing a test before checking what your university or visa accepts",
        "Taking IELTS Academic when you need General Training, or the other way round",
        "Picking the test a friend found easy instead of trying both formats yourself",
        "Practising with old TOEFL materials that do not match the 2026 format",
      ],
      finalTips: [
        "Requirements first, format second.",
        "Try one practice test of each before deciding.",
        "Once you choose, practise only that test's task types.",
      ],
      faqs: [
        { question: "Is IELTS or TOEFL easier?", answer: "Neither is easier for everyone. People who like talking to a person often prefer IELTS Speaking; people who prefer a shorter test on screen often prefer TOEFL. Try a practice test of each." },
        { question: "Is paper-based IELTS still available?", answer: "IELTS announced in March 2026 that from mid-2026 it will no longer offer a paper-based test, with timelines varying by country. In selected countries you can choose to handwrite the Writing section on paper while taking the rest on computer." },
        { question: "Which test is better for immigration?", answer: "It depends on the country. IELTS General Training is designed for migration to countries such as Australia, Canada, New Zealand and the UK. Always check the immigration authority's own list of accepted tests." },
        { question: "How long are IELTS and TOEFL results valid?", answer: "Both recommend treating results as valid for two years from the test date. Some institutions accept older results, so check with them." },
      ],
    },
  },
];
