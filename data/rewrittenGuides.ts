// Full rewrites (October 2026) of five posts that used the short template.
// Test facts were checked against ielts.org; visa facts against USCIS.
import type { BlogContentTemplate } from "@/data/blogs";

export const aiEngineerUSAContent: BlogContentTemplate = {
  introduction: [
    "An AI engineer builds products on top of AI models: chat assistants, search over company documents, AI agents, recommendation features and the systems that keep them reliable. Most of the job is software engineering, with a solid understanding of how models behave.",
    "This guide explains what the role involves, the skills employers look for, a realistic learning path, and what international students should know about studying and working in the USA.",
  ],
  whoThisGuideIsFor: [
    "Students choosing a degree or first job in tech",
    "Software developers who want to move into AI work",
    "International students planning to study and work in the USA",
  ],
  whoShouldAvoid: [],
  mainExplanation: [
    {
      heading: "What an AI engineer actually does",
      paragraphs: [
        "Most AI engineers do not train large models from scratch. They choose a model, connect it to data and tools, design prompts and workflows, and measure whether the result is good enough to ship. Typical projects include retrieval-augmented generation (RAG) over company documents, AI agents that complete multi-step tasks, and features such as summarising, classifying or extracting information.",
        "A large part of the work is quality and reliability: building test sets, measuring accuracy, handling failures, controlling cost and latency, and adding safety checks. Employers value people who can show that an AI feature works, not just that it demos well.",
      ],
    },
    {
      heading: "AI engineer vs ML engineer vs data scientist",
      paragraphs: [
        "A machine learning engineer usually trains, tunes and deploys models, and needs deeper statistics and ML theory. A data scientist focuses on analysis, experiments and insight for business decisions. An AI engineer sits closer to product engineering: building applications on top of existing models.",
        "Job titles overlap a lot, so read the responsibilities in each job post rather than relying on the title.",
      ],
    },
    {
      heading: "The skills employers ask for",
      paragraphs: [
        "Programming comes first, usually Python, plus the basics of APIs, databases, Git and testing. Then the AI layer: how large language models work, prompting, embeddings and vector search, RAG, tool calling and agents, and evaluation. Cloud basics (deploying a service, managing secrets and costs) and clear written communication complete the picture.",
        "Most of all, employers look for evidence. Two or three finished projects with a short write-up of what you measured and improved are worth more than a long list of course certificates.",
      ],
    },
    {
      heading: "Studying and working in the USA as an international student",
      paragraphs: [
        "Many international students enter the field through a US bachelor's or master's degree in computer science, data science or a related area. On an F-1 student visa, Optional Practical Training (OPT) allows up to 12 months of work related to your field after graduation.",
        "According to USCIS, students with an eligible STEM degree can apply for a 24-month extension of OPT, so many computer science and data science graduates can work for up to three years in total before needing another visa. Longer-term work usually requires employer sponsorship, such as an H-1B visa, which has an annual cap and lottery. Rules change, so always check the official USCIS pages and your university's international student office.",
      ],
    },
  ],
  stepByStepGuidance: [
    { title: "Get solid at Python and software basics", detail: "Functions, classes, packages, virtual environments, Git, writing tests and calling REST APIs. This is the foundation everything else rests on." },
    { title: "Learn how language models work", detail: "Tokens, context windows, temperature, embeddings and why models make things up. Practise prompting until you can get consistent, structured output." },
    { title: "Build a RAG project", detail: "Let users ask questions about a set of documents, with answers that cite their sources. Measure how often answers are correct." },
    { title: "Build an AI agent", detail: "Give a model two or three tools and a clear goal, with step limits and human approval for risky actions. Log every step." },
    { title: "Add evaluation and deploy", detail: "Create a test set, track accuracy, cost and response time, and deploy your project so others can try it." },
    { title: "Write it up and apply", detail: "Publish short case studies of your projects, practise interview questions, and apply to AI engineer, ML engineer and AI-focused software roles." },
  ],
  comparisonTable: {
    title: "AI engineer, ML engineer and data scientist",
    headers: ["", "AI engineer", "ML engineer", "Data scientist"],
    rows: [
      ["Main focus", "Products built on existing models", "Training and deploying models", "Analysis and experiments"],
      ["Core skills", "Python, APIs, LLMs, RAG, agents, evaluation", "Python, ML theory, training pipelines", "Statistics, SQL, Python, visualisation"],
      ["Typical output", "AI features and assistants", "Models in production", "Insights and decisions"],
    ],
  },
  commonMistakes: [
    "Collecting certificates without building and finishing projects",
    "Skipping software engineering basics and jumping straight to AI frameworks",
    "Building demos with no measurement of quality",
    "Relying only on job titles when choosing roles to apply for",
    "Leaving visa planning until after graduation",
  ],
  finalTips: [
    "Build three small projects well rather than ten unfinished ones.",
    "Show numbers: accuracy before and after, cost per request, response time.",
    "Practise explaining your projects out loud in two minutes.",
  ],
  faqs: [
    { question: "Do I need a master's degree to become an AI engineer?", answer: "No. Many AI engineers have a bachelor's degree or come from software engineering. A master's can help international students with US study and work routes, and with research-heavy roles." },
    { question: "Which programming language should I learn first?", answer: "Python. It is the most common language for AI work, and most model libraries and examples use it." },
    { question: "How long does it take to become an AI engineer?", answer: "For someone who already programs, 6–12 months of focused learning and projects is realistic. Starting from zero usually takes longer, because software basics come first." },
    { question: "How long can international students work in the USA after graduating?", answer: "OPT allows up to 12 months of work after graduation, and USCIS allows eligible STEM graduates to apply for a 24-month extension. Check the official USCIS pages for current rules." },
  ],
};

export const aiCareersWithoutCodingContent: BlogContentTemplate = {
  introduction: [
    "You do not have to be a programmer to work in AI. As more companies add AI to their products and processes, they need people who understand both the technology and the business: people who can decide what to build, check that it works, explain it, and make sure it is used responsibly.",
    "This guide covers the main non-coding AI roles, the skills each one needs, and how to move into one from your current job.",
  ],
  whoThisGuideIsFor: [
    "Professionals in business, project management, design, writing or operations",
    "Students from non-technical degrees interested in AI",
    "Anyone who wants to work with AI without becoming a software engineer",
  ],
  whoShouldAvoid: [],
  mainExplanation: [
    {
      heading: "The main roles",
      paragraphs: [
        "AI product manager: decides which AI features to build, defines what \"good\" looks like, and works with engineers and users. Strong product sense and understanding of AI limits matter more than code.",
        "AI business analyst: finds processes where AI can save time or improve quality, writes clear requirements, and measures results after launch.",
        "AI project or program manager: plans and delivers AI projects, managing data, risks, testing and rollout. Understanding evaluation and model risk is what sets this apart from general project management.",
        "AI governance and risk specialist: makes sure AI is used safely, fairly and legally, writing policies, reviewing use cases and working with legal and security teams.",
        "AI trainer and evaluator: writes examples, reviews model answers and scores quality. Subject experts in areas such as law, medicine, finance or languages are in particular demand.",
        "Content, prompt and documentation roles: designing prompts and workflows for teams, writing help content for AI products, and training colleagues to use AI tools well.",
      ],
    },
    {
      heading: "Skills that matter in every non-coding AI role",
      paragraphs: [
        "Understand how language models work and fail: why they make things up, how context and instructions change their output, and why they need testing. Be able to write clear prompts and judge the quality of answers. Know the basics of data privacy and responsible AI. And bring the domain knowledge you already have, which is often your biggest advantage.",
      ],
    },
    {
      heading: "How to show you can do the job",
      paragraphs: [
        "Without code samples, your evidence is written work. Write a one-page proposal for an AI feature at your current company, with the problem, the users, how you would measure success and the risks. Build a small evaluation: 20 test questions, the answers a model gives, and your scoring. Document a workflow you improved with AI and how much time it saved. These show judgment, which is what hiring managers look for in these roles.",
      ],
    },
  ],
  stepByStepGuidance: [
    { title: "Pick one target role", detail: "Choose the role closest to your experience: product, analysis, project management, governance, evaluation or content." },
    { title: "Learn the AI fundamentals", detail: "How models work, prompting, RAG and agents at a conceptual level, and common risks. No code needed." },
    { title: "Use AI in your current job", detail: "Apply AI to a real task, measure the result, and write down what worked and what did not." },
    { title: "Create two or three work samples", detail: "An AI feature proposal, an evaluation, or a process improvement write-up, depending on your target role." },
    { title: "Move internally if you can", detail: "Volunteer for AI projects at your current employer. Internal moves are often easier than starting fresh." },
    { title: "Prepare for interviews", detail: "Expect questions about AI limits, measuring quality, and how you would handle a model giving wrong answers." },
  ],
  comparisonTable: {
    title: "Non-coding AI roles at a glance",
    headers: ["Role", "Good fit if you come from", "Key skill to add"],
    rows: [
      ["AI product manager", "Product, design, business", "Defining and measuring AI quality"],
      ["AI business analyst", "Business analysis, operations", "Spotting good AI use cases"],
      ["AI project manager", "Project or program management", "Evaluation and model risk"],
      ["AI governance specialist", "Legal, compliance, risk", "AI regulation and risk frameworks"],
      ["AI trainer / evaluator", "Any subject expertise", "Consistent quality judgments"],
    ],
  },
  commonMistakes: [
    "Learning to code because you think you must, instead of building on your existing strengths",
    "Listing AI tools on a CV without showing results",
    "Ignoring risks and limits, which interviewers always ask about",
    "Applying everywhere instead of targeting one role",
  ],
  finalTips: [
    "Your domain knowledge is an advantage; lead with it.",
    "Show judgment with written work samples.",
    "Start using AI in your current job this week.",
  ],
  faqs: [
    { question: "Can I get an AI job without coding?", answer: "Yes. Product, analysis, project management, governance, evaluation and content roles all work with AI without writing code, though understanding how AI works is essential." },
    { question: "Should I still learn some coding?", answer: "It helps but is not required. Basic data skills, such as spreadsheets or simple SQL, are often more useful for non-coding roles." },
    { question: "Which non-coding AI role is easiest to start in?", answer: "The one closest to your current experience. A project manager can move into AI project management faster than into governance, for example." },
  ],
};

export const promptEngineeringCareerContent: BlogContentTemplate = {
  introduction: [
    "Prompt engineering means designing the instructions, examples and context that get a language model to do a task reliably. It is one of the most useful AI skills to learn, because it applies to almost every job that uses AI.",
    "This guide gives an honest picture of prompt engineering as a career: what the work involves, where the jobs are, the skills you need and how to show them.",
  ],
  whoThisGuideIsFor: [
    "Writers, analysts, developers and subject experts interested in AI",
    "Students who want a practical AI skill",
    "Anyone considering a prompt engineering job",
  ],
  whoShouldAvoid: [],
  mainExplanation: [
    {
      heading: "Skill or job title?",
      paragraphs: [
        "Jobs with \"prompt engineer\" in the title exist, but they are a small share of AI hiring. Far more often, prompt engineering is part of a broader role: AI engineer, AI product manager, conversation designer, content specialist, AI trainer or evaluator.",
        "So the best way to think about it is as a core skill that makes you stronger in many roles, rather than a single job to aim for.",
      ],
    },
    {
      heading: "What the work involves",
      paragraphs: [
        "Good prompt work is closer to testing than to writing clever sentences. You define the task and what a good answer looks like, write clear instructions, add examples, ask for structured output when another system will use it, and give the model the right context.",
        "Then you test: run the prompt on many inputs, including hard and unusual ones, score the results, change one thing at a time, and keep the version that performs best. You also protect against misuse, such as prompt injection, where text from a user or document tries to override your instructions.",
      ],
    },
    {
      heading: "Skills you need",
      paragraphs: [
        "Clear writing and logical thinking come first. Then: understanding how models behave, techniques such as few-shot examples and step-by-step instructions, structured output, and evaluation. Basic Python helps a lot, because it lets you test prompts on hundreds of examples instead of a handful. Domain knowledge makes you much more valuable, because you can judge whether answers are actually right.",
      ],
    },
  ],
  stepByStepGuidance: [
    { title: "Learn the core techniques", detail: "Clear instructions, roles, examples, step-by-step reasoning, structured output and giving context." },
    { title: "Practise on real tasks", detail: "Pick tasks from your work or studies: summarising, classifying, extracting data or drafting replies." },
    { title: "Build a small test set", detail: "Write 20–50 inputs with expected results and score your prompt against them." },
    { title: "Improve one change at a time", detail: "Change one thing, rerun the test set, and keep a log of what helped." },
    { title: "Learn basic Python", detail: "Enough to call a model API and run your test set automatically." },
    { title: "Show your work", detail: "Write up two or three case studies: the task, your prompt versions, and how the scores improved." },
  ],
  comparisonTable: {
    title: "Where prompt engineering skills are used",
    headers: ["Role", "How prompting is used"],
    rows: [
      ["AI engineer", "Prompts inside products, RAG and agents"],
      ["AI product manager", "Defining behaviour and quality standards"],
      ["Conversation designer", "Assistant personality, flows and replies"],
      ["AI trainer / evaluator", "Writing examples and scoring answers"],
      ["Content and operations roles", "Automating writing, summaries and reports"],
    ],
  },
  commonMistakes: [
    "Collecting \"magic prompts\" instead of learning why prompts work",
    "Testing on two or three examples and assuming it works everywhere",
    "Ignoring structured output when another system needs the result",
    "Not planning for prompt injection",
    "Aiming only for jobs titled \"prompt engineer\"",
  ],
  finalTips: [
    "Treat every prompt like code: test it, version it, measure it.",
    "Combine prompting with a domain you know well.",
    "Learn enough Python to test at scale.",
  ],
  faqs: [
    { question: "Is prompt engineering a real job?", answer: "Some companies hire for it directly, but it is more often part of roles such as AI engineer, AI product manager or conversation designer." },
    { question: "Do prompt engineers need to code?", answer: "Not always, but basic Python makes testing much faster and opens up more roles." },
    { question: "How do I prove prompt engineering skills?", answer: "Show case studies with a test set, the prompt versions you tried, and how the measured results improved." },
  ],
};

export const aiToolsForStudentsContent: BlogContentTemplate = {
  introduction: [
    "AI tools can make you a faster, better learner, or they can stop you learning at all. The difference is how you use them. Used well, they explain hard topics, quiz you, give feedback on your writing and help you plan. Used badly, they do the work for you and leave you unprepared for exams.",
    "This guide covers the main types of AI tools for students, what each is good for, and how to use them honestly.",
  ],
  whoThisGuideIsFor: [
    "School and university students",
    "Students preparing for IELTS, TOEFL or other exams",
    "Parents and teachers who want practical guidance",
  ],
  whoShouldAvoid: [],
  mainExplanation: [
    {
      heading: "First: check your school's rules",
      paragraphs: [
        "Schools and universities have different policies on AI. Some allow it for brainstorming and feedback but not for writing submitted work; others ban it for certain assignments. Always check your course rules, and if you use AI, be open about it when asked. Submitting AI-written work as your own can count as academic misconduct.",
      ],
    },
    {
      heading: "AI assistants for explaining and quizzing",
      paragraphs: [
        "General assistants such as ChatGPT, Claude, Gemini and Microsoft Copilot can explain a topic in simpler words, give examples, and quiz you. The most useful prompt for studying is: \"Ask me questions on this topic one at a time, and tell me what I got wrong.\" This turns the AI into a tutor instead of an answer machine.",
        "Remember that assistants can be confidently wrong. Check important facts against your textbook, lecture notes or a reliable source.",
      ],
    },
    {
      heading: "Research tools that show sources",
      paragraphs: [
        "Tools such as Perplexity show the web sources behind each answer, and Google Scholar searches academic papers. Use them to find sources, then read the sources yourself. Never cite something you have not opened.",
        "Google's NotebookLM works with documents you upload, such as lecture notes or readings, and answers questions based on them, which reduces made-up answers.",
      ],
    },
    {
      heading: "Writing and language feedback",
      paragraphs: [
        "Grammar tools such as Grammarly point out errors and unclear sentences. For exam writing practice, write your answer first, then ask an AI assistant to point out mistakes and explain them, without rewriting your answer. You learn from fixing the errors yourself.",
        "For speaking practice, voice modes in AI assistants let you hold a conversation and ask for feedback on grammar and vocabulary. They are useful for fluency, but they are not official examiners, so do not treat their band scores as accurate.",
      ],
    },
  ],
  stepByStepGuidance: [
    { title: "Check the rules for each course", detail: "Know what is allowed before you start using AI on assignments." },
    { title: "Learn first, then use AI to test yourself", detail: "Read or watch the material, then ask an AI to quiz you on it." },
    { title: "Use AI for feedback, not answers", detail: "Write your own work, then ask for comments on mistakes and clarity." },
    { title: "Verify facts", detail: "Check anything important against your notes or a reliable source." },
    { title: "Keep your own notes", detail: "Summarise what you learned in your own words. That is what you will remember in the exam." },
  ],
  comparisonTable: {
    title: "AI tools by task",
    headers: ["Task", "Tool type", "Examples", "Watch out for"],
    rows: [
      ["Understanding a topic", "AI assistant", "ChatGPT, Claude, Gemini, Copilot", "Confident mistakes"],
      ["Finding sources", "Search with citations", "Perplexity, Google Scholar", "Citing sources you have not read"],
      ["Studying your own notes", "Document-based assistant", "NotebookLM", "Missing context in your notes"],
      ["Grammar and clarity", "Writing feedback", "Grammarly", "Accepting every suggestion blindly"],
      ["Speaking practice", "Voice conversation", "Assistant voice modes", "Unofficial scores"],
    ],
  },
  commonMistakes: [
    "Asking AI to write assignments instead of helping you learn",
    "Trusting answers without checking them",
    "Citing sources you never opened",
    "Using AI before trying the problem yourself",
    "Ignoring your school's AI policy",
  ],
  finalTips: [
    "Make AI your tutor: ask it to quiz you, not to answer for you.",
    "Write first, then ask for feedback.",
    "Verify anything you will submit or rely on in an exam.",
  ],
  faqs: [
    { question: "Is it cheating to use AI for homework?", answer: "It depends on your school's rules and how you use it. Getting explanations or feedback is often allowed; submitting AI-written work as your own usually is not. Check your course policy." },
    { question: "Which AI tool is best for students?", answer: "A general assistant covers most needs. Add a source-based research tool for assignments, and a grammar tool for writing." },
    { question: "Can AI help with IELTS or TOEFL preparation?", answer: "Yes, for explanations, vocabulary and feedback on practice writing. Use real practice tests for timing and question types, and treat AI band estimates as rough." },
  ],
};

export const ieltsBeginnerGuideContent: BlogContentTemplate = {
  introduction: [
    "If you are taking IELTS for the first time, the hardest part is often knowing where to start. This guide explains how the test works in 2026, how it is scored, and an 8-week plan to prepare, even if you are starting from scratch.",
    "All the test details below come from ielts.org, linked at the end.",
  ],
  whoThisGuideIsFor: [
    "First-time IELTS test takers",
    "Students applying to universities abroad",
    "People who need IELTS for work or migration",
  ],
  whoShouldAvoid: [],
  mainExplanation: [
    {
      heading: "Academic or General Training?",
      paragraphs: [
        "IELTS Academic is for university and higher education, and for professional registration. IELTS General Training is for migration to countries such as Australia, Canada, New Zealand and the UK, and for training or study below degree level. Listening and Speaking are the same in both; Reading and Writing differ. Check which version your university, employer or visa requires before you book.",
      ],
    },
    {
      heading: "How the test works",
      paragraphs: [
        "The test takes 2 hours and 45 minutes. Listening takes about 30 minutes and has 40 questions on four recordings. Reading takes 60 minutes and has 40 questions. Writing takes 60 minutes and has two tasks, and Task 2 carries more weight than Task 1. Speaking is a conversation with an examiner lasting 11–14 minutes.",
        "From mid-2026, IELTS is moving to computer-delivered tests everywhere, with timelines varying by country. In some countries you can choose to handwrite the Writing section on paper.",
      ],
    },
    {
      heading: "How scoring works",
      paragraphs: [
        "Each section gets a band from 0 to 9, in whole and half bands. Your overall band is the average of the four sections, rounded to the nearest half band: an average ending in .25 rounds up to the next half band, and one ending in .75 rounds up to the next whole band.",
        "IELTS on computer results usually arrive within 1–2 days. If one section lets you down, IELTS One Skill Retake lets you retake just that section within 60 days of a computer test, once per full test.",
      ],
    },
    {
      heading: "What each section rewards",
      paragraphs: [
        "Listening and Reading reward accuracy: spelling, word limits and reading the question carefully matter as much as understanding. Writing rewards answering the exact question, clear organisation, a range of vocabulary and grammar, and accuracy. Speaking rewards fluency, vocabulary, grammar and pronunciation equally, so speaking naturally at length matters more than using rare words.",
      ],
    },
  ],
  stepByStepGuidance: [
    { title: "Week 1: Take a diagnostic test", detail: "Do one full practice test under time to find your starting band in each section. Choose your target band from your university or visa requirement." },
    { title: "Weeks 2–3: Learn the question types", detail: "Work through each Listening and Reading question type untimed. Learn the Writing task formats and the three Speaking parts." },
    { title: "Weeks 4–5: Focus on your weakest section", detail: "Spend half your time on the lowest-scoring section. Write one Task 2 essay every two days and compare it with model answers." },
    { title: "Week 6: Timed section practice", detail: "Do Listening and Reading tests under real timing. Track errors by type: spelling, word limit, misreading or vocabulary." },
    { title: "Week 7: Full mock tests", detail: "Take two full tests in one sitting each. Record your Speaking answers and listen back." },
    { title: "Week 8: Review and rest", detail: "Review your error log, revise vocabulary for common topics, and do lighter practice the day before the test." },
  ],
  comparisonTable: {
    title: "IELTS at a glance",
    headers: ["Section", "Time", "What you do"],
    rows: [
      ["Listening", "About 30 minutes", "40 questions on four recordings"],
      ["Reading", "60 minutes", "40 questions (Academic and General Training texts differ)"],
      ["Writing", "60 minutes", "Two tasks; Task 2 carries more weight"],
      ["Speaking", "11–14 minutes", "Conversation with an examiner in three parts"],
    ],
  },
  commonMistakes: [
    "Booking the wrong version (Academic or General Training)",
    "Ignoring word limits and spelling in Listening and Reading",
    "Writing about the topic instead of answering the exact question",
    "Memorising Speaking answers, which examiners notice",
    "Only practising untimed",
  ],
  finalTips: [
    "Keep an error log and review it every week.",
    "Practise Writing Task 2 most, because it carries more weight.",
    "Speak English out loud every day, even for 10 minutes.",
  ],
  faqs: [
    { question: "How long does IELTS preparation take?", answer: "Many beginners need 6–12 weeks of regular practice, depending on their starting level and target band." },
    { question: "How is the IELTS overall band calculated?", answer: "It is the average of the four section bands, rounded to the nearest half band. Averages ending in .25 round up to the next half band, and .75 rounds up to the next whole band." },
    { question: "Can I retake just one section of IELTS?", answer: "Yes, with IELTS One Skill Retake, if you took IELTS on computer. You must take it within 60 days, and only once per full test." },
    { question: "How long are IELTS results valid?", answer: "IELTS recommends that organisations treat results as valid for two years, though some accept older results." },
  ],
};
