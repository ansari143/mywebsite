// Original TOEFL iBT Writing and Speaking practice in the January 2026 format.
// Build a Sentence is scored automatically; the other tasks have model answers and
// self-check lists. Not taken from any ETS material.
import type { ExamGroup, ExamQuestion, ExamSection, ExamTest, ExamVoice } from "@/lib/exam";

// Build a Sentence: the response is written in order; tiles are shown in a fixed
// shuffled order derived from the id so the page renders the same on server and client.
function build(id: string, speaker: string, context: string, answer: string, alternatives: string[] = [], endPunctuation = "."): ExamQuestion {
  const words = answer.split(" ");
  const keyed = words.map((text, index) => ({ text, key: [...`${id}${text}${index}`].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7) }));
  let shuffled = [...keyed].sort((a, b) => a.key - b.key).map((item) => item.text);
  if (shuffled.join(" ") === answer) shuffled = [...shuffled.slice(1), shuffled[0]];
  return {
    id,
    prompt: `${speaker}: "${context}"`,
    answer: [answer, ...alternatives],
    explanation: `A correct response is: "${answer}${endPunctuation}"`,
    options: shuffled.map((text, index) => ({ id: `t${index + 1}`, text })),
    task: { endPunctuation, modelAnswer: [], checklist: [] },
  };
}

const buildSection = (id: string, items: ExamQuestion[]): ExamSection => ({
  id,
  title: "Build a Sentence",
  groups: [
    {
      type: "build",
      instructions: "Put the words in the correct order to make a sentence that responds to the speaker. Tap a word to add it; tap it again in your sentence to remove it.",
      questions: items,
    },
  ],
});

const EMAIL_CHECKLIST = [
  "I did everything the task asked for (all three points).",
  "My tone is polite and suits the reader.",
  "I included a greeting and a closing.",
  "My ideas are organised and easy to follow.",
  "I used a range of vocabulary and accurate grammar.",
  "I wrote about 100 words or more.",
];

const DISCUSSION_CHECKLIST = [
  "I stated my opinion clearly at the start.",
  "I gave at least one reason with a specific example.",
  "I responded to the other students' ideas, not only the professor's question.",
  "I added something new rather than repeating their points.",
  "I used accurate grammar and varied vocabulary.",
  "I wrote at least 100 words.",
];

const writingSection = (id: string, title: string, instructions: string, question: ExamQuestion): ExamSection => ({
  id,
  title,
  groups: [{ type: "write", instructions, questions: [question] }],
});

const writing1: ExamTest = {
  durationMinutes: 23,
  scoring: "toefl",
  sections: [
    buildSection("build", [
      build("tw1-1", "Woman", "Have you finished the reading for tomorrow?", "I still have two chapters left"),
      build("tw1-2", "Man", "Where did you study for the exam?", "I studied at the library with Jenny", ["I studied with Jenny at the library"]),
      build("tw1-3", "Woman", "Why are you leaving early today?", "I have a dentist appointment at four"),
      build("tw1-4", "Man", "Can you help me with my presentation?", "When would you like to meet", [], "?"),
      build("tw1-5", "Woman", "Did you enjoy the concert last night?", "It was even better than I expected"),
      build("tw1-6", "Man", "Is the cafeteria open on Sundays?", "I think it closes at noon on weekends", ["I think on weekends it closes at noon"]),
      build("tw1-7", "Woman", "What did the professor say about the deadline?", "She said we could submit it next week"),
      build("tw1-8", "Man", "Do you know where the bus stop is?", "It is right across from the bookstore"),
      build("tw1-9", "Woman", "How was your first day at the new job?", "Everyone was very friendly and helpful", ["Everyone was very helpful and friendly"]),
      build("tw1-10", "Man", "Should we take a taxi to the station?", "Let's walk because it is not far"),
    ]),
    writingSection("email", "Write an Email", "You have about 7 minutes to write an email.", {
      id: "tw1-email",
      prompt: "You recently joined a campus hiking club. The club leader, Ms Rivera, has emailed members asking for ideas for next month's trip.\n\nWrite an email to Ms Rivera. In your email:\n\n• suggest a place for the trip\n\n• explain why it would be a good choice\n\n• ask a question about the arrangements",
      answer: "",
      explanation: "",
      task: {
        minWords: 80,
        suggestedMinutes: 7,
        checklist: EMAIL_CHECKLIST,
        modelAnswer: [
          "Dear Ms Rivera,",
          "Thank you for asking members for ideas for next month's trip. I'd like to suggest the Pine Ridge Trail in Cedar Valley State Park.",
          "I think it would be a great choice because it suits different fitness levels. The main trail is about eight kilometres long, but there is a shorter loop for anyone who wants an easier walk. The views from the ridge are beautiful at this time of year, and the park is only an hour away by car, so we wouldn't need to leave very early.",
          "Could you let me know how we would travel there? If the club is planning to rent a minibus, I would be happy to help organise it.",
          "Best regards,",
          "Sam",
        ],
      },
    }),
    writingSection("discussion", "Academic Discussion", "You have about 10 minutes to write a response for an online class discussion.", {
      id: "tw1-discussion",
      prompt: "Your professor is teaching a class on education. Write a post responding to the professor's question. In your response, express and support your opinion, and make a contribution to the discussion.\n\nProfessor Hall: This week we're discussing technology in education. Some universities now record every lecture and put it online. Do recordings help students learn, or do they make students less likely to attend and take part in class? Why?\n\nAna: I think recordings are really helpful. If I miss something because the professor speaks quickly, I can watch that part again. They're also great for revising before exams.\n\nJames: I'm less sure. When every lecture is recorded, many students stop coming to class. They miss the chance to ask questions and discuss ideas with others, which is an important part of learning.",
      answer: "",
      explanation: "",
      task: {
        minWords: 100,
        suggestedMinutes: 10,
        checklist: DISCUSSION_CHECKLIST,
        modelAnswer: [
          "I can see both sides, but I agree more with Ana that recording lectures helps students learn. James is right that some students might stop attending, but I don't think that's a reason to remove a useful tool. For example, in my statistics course last semester, the professor explained some formulas very quickly. Being able to replay those parts at home helped me understand them properly, and I still went to every class, because that's where the professor answered questions and gave extra examples. Universities could also encourage attendance with in-class activities or participation grades. That way, recordings support learning without replacing the classroom experience.",
        ],
      },
    }),
  ],
};

const writing2: ExamTest = {
  durationMinutes: 23,
  scoring: "toefl",
  sections: [
    buildSection("build", [
      build("tw2-1", "Man", "Are you going to the career fair this afternoon?", "I am planning to go after my class"),
      build("tw2-2", "Woman", "How did you get here so quickly?", "My roommate gave me a ride"),
      build("tw2-3", "Man", "What time does the library close tonight?", "It stays open until midnight during exams"),
      build("tw2-4", "Woman", "Have you chosen a topic for your essay?", "I am going to write about renewable energy"),
      build("tw2-5", "Man", "Why is the room so cold?", "Someone left the window open all night"),
      build("tw2-6", "Woman", "Did you like the new science building?", "The labs are much bigger than before"),
      build("tw2-7", "Man", "Can I borrow your charger?", "You can use it until the end of class"),
      build("tw2-8", "Woman", "When is the next team meeting?", "It has been moved to Thursday afternoon"),
      build("tw2-9", "Man", "What did you think of the guest speaker?", "Her talk was interesting but too long"),
      build("tw2-10", "Woman", "Where should I put these books?", "Please put them on the top shelf"),
    ]),
    writingSection("email", "Write an Email", "You have about 7 minutes to write an email.", {
      id: "tw2-email",
      prompt: "Your professor, Dr Chen, has announced that the midterm exam will be on the same day as an important family event that you must attend.\n\nWrite an email to Dr Chen. In your email:\n\n• explain the situation\n\n• ask whether you can take the exam on another day\n\n• offer a possible solution",
      answer: "",
      explanation: "",
      task: {
        minWords: 80,
        suggestedMinutes: 7,
        checklist: EMAIL_CHECKLIST,
        modelAnswer: [
          "Dear Dr Chen,",
          "I am writing about the midterm exam on October 18. Unfortunately, that is the same day as my sister's wedding, which is taking place in another city, and I need to travel there the day before.",
          "I am very sorry for the inconvenience. Would it be possible for me to take the exam on a different day? I would be happy to take it earlier, for example on October 16 or 17, so there would be no chance of hearing about the questions from other students. I can also bring a copy of the wedding invitation if you need it.",
          "Thank you for considering my request.",
          "Kind regards,",
          "Alex Morgan",
        ],
      },
    }),
    writingSection("discussion", "Academic Discussion", "You have about 10 minutes to write a response for an online class discussion.", {
      id: "tw2-discussion",
      prompt: "Your professor is teaching a class on urban studies. Write a post responding to the professor's question. In your response, express and support your opinion, and make a contribution to the discussion.\n\nProfessor Okafor: Many cities are considering banning cars from their downtown areas to reduce pollution and traffic. Is this a good idea? Explain your view.\n\nLiam: I think it's a great idea. Without cars, the air would be cleaner, and streets would be much safer and more pleasant for walking and cycling.\n\nMei: I'm worried about the effects. Shops might lose customers who usually drive, and older or disabled people could find it much harder to reach the city centre.",
      answer: "",
      explanation: "",
      task: {
        minWords: 100,
        suggestedMinutes: 10,
        checklist: DISCUSSION_CHECKLIST,
        modelAnswer: [
          "I think banning cars from downtown areas is a good idea in principle, but I agree with Mei that it has to be done carefully. Liam makes a strong point about cleaner air, and streets without cars are much more pleasant for walking and outdoor cafés. However, a complete ban could make it hard for older or disabled people to reach shops and doctors. A better approach might be to ban private cars while still allowing buses, taxis and delivery vehicles at certain times. My city did something similar a few years ago, and after some initial complaints, local businesses actually reported more customers, because people enjoyed spending time in the area.",
        ],
      },
    }),
  ],
};

// ─── Speaking ───────────────────────────────────────────────────────────────

const GUIDE: ExamVoice = { gender: "female", accent: "en-US" };
const INTERVIEWER: ExamVoice = { gender: "male", accent: "en-US" };

const REPEAT_CHECKLIST = [
  "I said every word in the right order.",
  "I didn't add or leave out any words.",
  "My pronunciation was clear.",
  "I copied the speaker's stress and intonation.",
];

const INTERVIEW_CHECKLIST = [
  "I answered the question directly in my first sentence.",
  "I gave a reason and a specific example.",
  "I kept speaking for most of the 45 seconds.",
  "I spoke clearly, without long pauses.",
];

function repeatSection(prefix: string, setting: string, sentences: string[]): ExamSection {
  return {
    id: "repeat",
    title: "Listen and Repeat",
    groups: [
      {
        type: "speak",
        instructions: `You will hear a speaker ${setting}. After each sentence, repeat it exactly as you heard it. The sentences get longer as you go.`,
        questions: sentences.map((text, index) => ({
          id: `${prefix}-r${index + 1}`,
          prompt: text,
          answer: "",
          explanation: "",
          task: {
            speakSeconds: 8 + Math.ceil(text.split(" ").length / 2),
            hidePrompt: true,
            spoken: { speaker: "Guide", voice: GUIDE, text },
            checklist: REPEAT_CHECKLIST,
            modelAnswer: [text],
          },
        })),
      },
    ],
  };
}

function interviewSection(prefix: string, intro: string, items: [string, string][]): ExamSection {
  const groups: ExamGroup[] = [
    {
      type: "speak",
      instructions: `${intro} Answer each question as soon as you hear it. You have 45 seconds for each answer.`,
      questions: items.map(([text, model], index) => ({
        id: `${prefix}-i${index + 1}`,
        prompt: text,
        answer: "",
        explanation: "",
        task: {
          speakSeconds: 45,
          spoken: { speaker: "Interviewer", voice: INTERVIEWER, text },
          checklist: INTERVIEW_CHECKLIST,
          modelAnswer: [model],
        },
      })),
    },
  ];
  return { id: "interview", title: "Take an Interview", groups };
}

const speaking1: ExamTest = {
  durationMinutes: 10,
  scoring: "percent",
  sections: [
    repeatSection("ts1", "giving new students a tour of the student centre", [
      "Welcome to the student centre.",
      "The information desk is on your right.",
      "You can pick up your student card here.",
      "The bookstore is open until six on weekdays.",
      "Study rooms can be reserved online up to a week in advance.",
      "Please remember that food is not allowed in the computer lab.",
      "If you have any questions, the staff at the front desk will be happy to help.",
    ]),
    interviewSection("ts1", "A researcher is interviewing students about their study habits.", [
      ["Do you prefer to study in the morning or at night? Why?", "I definitely prefer studying in the morning. My mind is much clearer after a good night's sleep, so I can focus on difficult material like maths problems. At night I'm usually tired, and I find myself reading the same page several times. During my last exam period, I got up at seven every day and studied until lunch, and I felt much better prepared than when I used to stay up late."],
      ["How do you usually prepare for an important exam?", "I usually start about two weeks before. First, I list all the topics and decide which ones I find hardest. Then I review my notes and do practice questions, because testing myself shows me what I really know. The night before, I just do a light review and make sure I sleep well, because being tired on exam day hurts my performance more than missing an hour of study."],
      ["Some people say studying in groups is more effective than studying alone. What do you think?", "I think group study works well, as long as it's organised. When I explain an idea to someone else, I understand it better myself, and other students often notice things I missed. But groups can easily turn into social time, so they work best when everyone has prepared beforehand and there's a clear plan for the session."],
      ["If your university offered a free course on study skills, would you take it? Why or why not?", "Yes, I'd definitely take it. Even though my study habits are fairly good, there's always room to improve, especially with time management and note-taking. And since it's free, there's no real downside. I'd especially like to learn better ways to plan big assignments, because I often leave them until the last week."],
    ]),
  ],
};

const speaking2: ExamTest = {
  durationMinutes: 10,
  scoring: "percent",
  sections: [
    repeatSection("ts2", "welcoming students to a library orientation", [
      "Good morning, and thank you for coming.",
      "The library has four floors.",
      "Quiet study areas are on the third floor.",
      "You can borrow up to ten books at a time.",
      "Laptops are available to borrow from the help desk.",
      "Please return all books before the end of the semester.",
      "Our librarians can help you find reliable sources for your research projects.",
    ]),
    interviewSection("ts2", "A researcher is interviewing students about technology in daily life.", [
      ["How much time do you spend on your phone each day, and what do you mostly use it for?", "I probably spend about three hours a day on my phone. I mostly use it for messaging friends and family, checking my university email and listening to podcasts on the bus. I also use a language-learning app for about fifteen minutes every day. I'd like to cut down on social media, though, because it often takes more time than I realise."],
      ["Do you think social media helps people stay connected, or does it make them feel more isolated?", "I think it does both. It makes it easy to stay in touch with people who live far away; I talk to my cousins abroad almost every week. But when people only see others' highlights online, they can feel left out. So it helps when it supports real relationships, and hurts when it replaces them."],
      ["What is one piece of technology you could not live without? Why?", "I couldn't live without my laptop. I use it for almost everything related to my studies: writing essays, attending online classes and doing research. It also lets me work from anywhere, like the library or a café. If I lost it, I'd fall behind very quickly, which is why I always back up my files."],
      ["Should schools limit students' use of phones during the day? Why or why not?", "I think schools should limit phones during lessons, but not ban them completely. Phones are very distracting in class, and students learn better when they're focused. However, they're useful in emergencies and sometimes for learning activities, so students should be able to use them during breaks or when a teacher allows it."],
    ]),
  ],
};

export type ToeflProductiveTest = {
  skill: "writing" | "speaking";
  number: number;
  title: string;
  description: string;
  topics: string[];
  test: ExamTest;
};

export const toeflProductiveTests: ToeflProductiveTest[] = [
  {
    skill: "writing",
    number: 1,
    title: "TOEFL Writing Practice Test 1 (2026 Format)",
    description: "TOEFL iBT Writing in the January 2026 format: 10 Build a Sentence items (scored), Write an Email and Write for an Academic Discussion, with model answers.",
    topics: ["build a sentence", "email to a club leader", "recorded lectures discussion"],
    test: writing1,
  },
  {
    skill: "writing",
    number: 2,
    title: "TOEFL Writing Practice Test 2 (2026 Format)",
    description: "TOEFL iBT Writing in the January 2026 format: 10 Build a Sentence items (scored), Write an Email and Write for an Academic Discussion, with model answers.",
    topics: ["build a sentence", "email to a professor", "car-free city centres discussion"],
    test: writing2,
  },
  {
    skill: "speaking",
    number: 1,
    title: "TOEFL Speaking Practice Test 1 (2026 Format)",
    description: "TOEFL iBT Speaking in the January 2026 format: Listen and Repeat (7 sentences) and Take an Interview (4 questions). Record your answers and compare them with model answers.",
    topics: ["student centre tour", "study habits interview"],
    test: speaking1,
  },
  {
    skill: "speaking",
    number: 2,
    title: "TOEFL Speaking Practice Test 2 (2026 Format)",
    description: "TOEFL iBT Speaking in the January 2026 format: Listen and Repeat (7 sentences) and Take an Interview (4 questions). Record your answers and compare them with model answers.",
    topics: ["library orientation", "technology interview"],
    test: speaking2,
  },
];
