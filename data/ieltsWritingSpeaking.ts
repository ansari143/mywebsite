// Original IELTS Writing and Speaking practice tasks in the official format, with
// model answers and self-check lists based on the public IELTS assessment criteria.
// Not taken from any IELTS or Cambridge material.
import type { ExamChart, ExamGroup, ExamQuestion, ExamSection, ExamTest, ExamVoice } from "@/lib/exam";

const TASK1_ACADEMIC_CHECKLIST = [
  "I wrote an overview that sums up the main trends or features.",
  "I reported the key figures accurately and compared them, rather than listing every number.",
  "I grouped the information logically into paragraphs.",
  "I did not give my opinion or explain causes that the chart does not show.",
  "I used a range of comparison language (rose sharply, roughly half, overtook).",
  "I wrote at least 150 words.",
];

const TASK1_LETTER_CHECKLIST = [
  "I covered all three bullet points in the task.",
  "My tone suits the reader (formal for a manager, friendlier for a neighbour).",
  "I opened and closed the letter appropriately.",
  "Each paragraph has a clear purpose.",
  "I checked spelling, grammar and punctuation.",
  "I wrote at least 150 words.",
];

const TASK2_CHECKLIST = [
  "I answered every part of the question.",
  "My position is clear from the introduction to the conclusion.",
  "Each body paragraph has one main idea, explained and supported with an example.",
  "I used linking words naturally, not in every sentence.",
  "I used a range of vocabulary and sentence structures accurately.",
  "I wrote at least 250 words.",
];

const writeSection = (id: string, title: string, questionId: string, prompt: string, task: Omit<NonNullable<ExamQuestion["task"]>, "checklist"> & { checklist: string[] }): ExamSection => ({
  id,
  title,
  groups: [
    {
      type: "write",
      instructions: title === "Task 1" ? "You should spend about 20 minutes on this task." : "You should spend about 40 minutes on this task.",
      questions: [{ id: questionId, prompt, answer: "", explanation: "", task }],
    },
  ],
});

// ─── Writing ────────────────────────────────────────────────────────────────

const techChart: ExamChart = {
  kind: "bar",
  title: "Households owning each type of device (%)",
  unit: "% of households",
  categories: ["2005", "2012", "2020"],
  series: [
    { name: "Desktop computer", values: [62, 55, 31] },
    { name: "Laptop", values: [18, 47, 68] },
    { name: "Smartphone", values: [8, 52, 89] },
    { name: "Tablet", values: [0, 21, 44] },
  ],
};

const waterChart: ExamChart = {
  kind: "line",
  title: "Average water use per person per day (litres)",
  unit: "litres",
  categories: ["1990", "2000", "2010", "2020"],
  series: [
    { name: "City A", values: [320, 290, 250, 210] },
    { name: "City B", values: [180, 195, 205, 200] },
    { name: "City C", values: [140, 170, 210, 240] },
  ],
};

const academicWriting1: ExamTest = {
  durationMinutes: 60,
  scoring: "percent",
  sections: [
    writeSection(
      "task-1",
      "Task 1",
      "aw1-1",
      "The chart below shows the percentage of households in one country that owned four types of digital device in 2005, 2012 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      {
        minWords: 150,
        suggestedMinutes: 20,
        chart: techChart,
        checklist: TASK1_ACADEMIC_CHECKLIST,
        modelAnswer: [
          "The bar chart compares the proportion of households in one country that owned four types of digital device in 2005, 2012 and 2020.",
          "Overall, ownership of portable devices rose dramatically over the period, while desktop computers became less common. By 2020, smartphones were by far the most widely owned device.",
          "In 2005, desktop computers were the most common device, found in 62% of households, compared with just 18% for laptops and 8% for smartphones. No households owned a tablet at that time. By 2012, laptop and smartphone ownership had risen sharply to 47% and 52% respectively, almost catching up with desktops, which had fallen slightly to 55%. Tablets had also appeared, in just over a fifth of homes.",
          "These trends continued over the following eight years. Smartphone ownership climbed to 89%, and laptops reached 68% of households, while tablet ownership roughly doubled to 44%. In contrast, the share of homes with a desktop computer dropped to 31%, around half of its 2005 level.",
        ],
      },
    ),
    writeSection(
      "task-2",
      "Task 2",
      "aw1-2",
      "Write about the following topic:\n\nSome people believe that university education should be free for everyone, while others think students should pay for their own studies.\n\nDiscuss both views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      {
        minWords: 250,
        suggestedMinutes: 40,
        checklist: TASK2_CHECKLIST,
        modelAnswer: [
          "In many countries, the cost of higher education has become a major political issue. Some argue that university should be free for all students, while others believe that those who benefit from a degree should pay for it. In my view, university education should be largely funded by the state, although students who can afford to contribute should do so.",
          "Those who support free university education point out that talent is spread evenly across society, but money is not. When fees are high, many capable young people from low-income families decide not to apply, which is a loss both to them and to the wider economy. Furthermore, society as a whole benefits from a well-educated population: graduates become the doctors, engineers and teachers that every country needs, and they usually pay more tax over their working lives.",
          "On the other hand, there are strong arguments for students paying at least part of the cost. Graduates tend to earn considerably more than non-graduates, so it seems fair that they should contribute to an investment that mainly benefits them. In addition, free tuition must be paid for through taxes, including those paid by people who never attended university.",
          "Having considered both views, I believe the best approach is a mixed system. Tuition should be free or very low for students from lower-income households, while others could repay part of the cost through a loan that is only recovered once they earn above a certain salary. This would keep university open to everyone while sharing the cost fairly.",
          "In conclusion, although graduates gain personally from their degrees, education is too important to be limited by family income, and governments should make sure that money is never the reason a capable student does not go to university.",
        ],
      },
    ),
  ],
};

const academicWriting2: ExamTest = {
  durationMinutes: 60,
  scoring: "percent",
  sections: [
    writeSection(
      "task-1",
      "Task 1",
      "aw2-1",
      "The graph below shows the average amount of water used per person per day in three cities between 1990 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      {
        minWords: 150,
        suggestedMinutes: 20,
        chart: waterChart,
        checklist: TASK1_ACADEMIC_CHECKLIST,
        modelAnswer: [
          "The line graph shows the average amount of water used per person each day in three cities between 1990 and 2020.",
          "Overall, water use fell considerably in City A but rose steadily in City C, while it remained fairly stable in City B. By the end of the period, City C had overtaken City A as the highest user.",
          "In 1990, residents of City A used by far the most water, at 320 litres per person per day, compared with 180 litres in City B and 140 litres in City C. Over the next thirty years, consumption in City A declined continuously, reaching 210 litres in 2020, a fall of around a third.",
          "City C followed the opposite trend. Its water use increased by 30 to 40 litres each decade, from 140 litres in 1990 to 240 litres in 2020, overtaking City B in 2010 and City A by the end of the period. Meanwhile, consumption in City B rose slightly to a peak of 205 litres in 2010 before dipping to 200 litres in the final year.",
        ],
      },
    ),
    writeSection(
      "task-2",
      "Task 2",
      "aw2-2",
      "Write about the following topic:\n\nIn many countries, people are working from home more often than in the past.\n\nDo the advantages of this development outweigh the disadvantages?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      {
        minWords: 250,
        suggestedMinutes: 40,
        checklist: TASK2_CHECKLIST,
        modelAnswer: [
          "Over the past few years, working from home has changed from an unusual arrangement into a normal part of life for millions of employees. While this trend has some drawbacks, I believe its advantages clearly outweigh them.",
          "The most obvious benefit is the time and money saved on commuting. An employee who previously spent an hour travelling each way gains ten hours a week, which can be used for rest, exercise or family. Fewer commuters also means less traffic and lower pollution in cities. Moreover, many people find they can concentrate better at home, away from the noise and interruptions of a busy office.",
          "There are, however, genuine disadvantages. Some workers feel isolated without daily contact with colleagues, and this can affect both their wellbeing and their career development, since it is harder to learn informally from more experienced staff. In addition, the boundary between work and home life can become blurred, leading some people to work longer hours than before. Not everyone has a quiet space at home, either.",
          "Nevertheless, most of these problems can be reduced with sensible policies rather than by abandoning remote work. Many companies now use a hybrid model, in which staff spend two or three days in the office for meetings and teamwork and work from home on the remaining days. Employers can also set clear expectations about working hours.",
          "In conclusion, although working from home brings challenges such as isolation and longer hours, the benefits for individuals, employers and the environment are greater, especially when it is combined with regular time in the office.",
        ],
      },
    ),
  ],
};

const generalWriting1: ExamTest = {
  durationMinutes: 60,
  scoring: "percent",
  sections: [
    writeSection(
      "task-1",
      "Task 1",
      "gw1-1",
      "You recently stayed at a hotel and left a personal item in your room.\n\nWrite a letter to the hotel manager. In your letter:\n\n• describe the item\n\n• explain when and where you think you left it\n\n• say how you would like it to be returned to you\n\nBegin your letter as follows: Dear Sir or Madam,",
      {
        minWords: 150,
        suggestedMinutes: 20,
        checklist: TASK1_LETTER_CHECKLIST,
        modelAnswer: [
          "Dear Sir or Madam,",
          "I stayed at your hotel from 12 to 15 March in room 214, and I am writing because I believe I left a personal item behind when I checked out.",
          "The item is a small black leather wallet containing my driving licence, some foreign coins and a photograph of my family. The wallet itself is not particularly valuable, but the photograph and the licence are very important to me.",
          "I think I left it in the drawer of the bedside table, as I remember putting it there on my last evening. It is also possible that it fell behind the bed. I checked out early on the morning of 15 March in a hurry to catch my train, which is probably why I forgot it.",
          "If the wallet has been found, I would be very grateful if you could send it to my home address by registered post. I am of course happy to pay the postage; please let me know the amount and how I can pay.",
          "Thank you very much for your help. I look forward to hearing from you.",
          "Yours faithfully,",
          "Maria Lopez",
        ],
      },
    ),
    writeSection(
      "task-2",
      "Task 2",
      "gw1-2",
      "Write about the following topic:\n\nSome people think children should start learning a foreign language at primary school, while others believe it is better to start at secondary school.\n\nDiscuss both views and give your own opinion.\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      {
        minWords: 250,
        suggestedMinutes: 40,
        checklist: TASK2_CHECKLIST,
        modelAnswer: [
          "Learning a foreign language is now seen as an essential skill, but there is disagreement about when children should begin. Some people believe that lessons should start in primary school, while others think it is better to wait until secondary school. In my opinion, starting early is the better choice, provided it is done well.",
          "Those who prefer a later start argue that young children need to build a strong foundation in their own language first, especially in reading and writing. They also point out that teaching a foreign language well requires qualified teachers, and many primary schools do not have them; poor teaching at an early age could put children off the language for years. Furthermore, older students can learn grammar more quickly because they think more analytically.",
          "On the other hand, there are good reasons to begin in primary school. Young children are usually less self-conscious about making mistakes, so they are more willing to speak and imitate sounds, which helps them develop good pronunciation. Starting early also gives learners more years of study in total, and regular short lessons over a long period are often more effective than intensive study later on.",
          "On balance, I believe children should start learning a foreign language at primary school, as long as lessons focus on speaking, listening and enjoyment rather than formal grammar, and are taught by trained teachers. Grammar and writing can then be developed more fully at secondary school.",
          "In conclusion, while concerns about teacher quality are valid, an early, well-planned start gives children the best chance of becoming confident users of another language.",
        ],
      },
    ),
  ],
};

const generalWriting2: ExamTest = {
  durationMinutes: 60,
  scoring: "percent",
  sections: [
    writeSection(
      "task-1",
      "Task 1",
      "gw2-1",
      "Your neighbour has been making a lot of noise late at night.\n\nWrite a letter to your neighbour. In your letter:\n\n• introduce yourself\n\n• explain the problem\n\n• suggest a solution\n\nYou do not need to write any addresses. Begin your letter as follows: Dear ...,",
      {
        minWords: 150,
        suggestedMinutes: 20,
        checklist: TASK1_LETTER_CHECKLIST,
        modelAnswer: [
          "Dear neighbour,",
          "My name is Daniel and I live in flat 3B, directly below yours. We have not had a chance to meet properly yet, but I have lived in the building since last summer.",
          "I am writing because, over the past few weeks, there has been quite a lot of noise from your flat late at night, usually music and people talking loudly after midnight. I am sure you do not realise how clearly sound travels through the floors in this building, but it has been keeping me awake, and as I start work at seven, I am finding it difficult to get enough sleep.",
          "I would really appreciate it if you could keep the volume down after about 11 pm on weeknights. Weekends are less of a problem for me, so I do not mind the occasional party then, especially if you let me know in advance. Perhaps we could also exchange phone numbers so that we can sort out any similar issues quickly in the future.",
          "Thank you for understanding. Please feel free to knock on my door if you would like to talk about it.",
          "Best wishes,",
          "Daniel",
        ],
      },
    ),
    writeSection(
      "task-2",
      "Task 2",
      "gw2-2",
      "Write about the following topic:\n\nMany people now shop online rather than in physical shops.\n\nWhat are the reasons for this? Is it a positive or negative development?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
      {
        minWords: 250,
        suggestedMinutes: 40,
        checklist: TASK2_CHECKLIST,
        modelAnswer: [
          "In recent years, a growing share of shopping has moved from high streets and shopping centres to the internet. This essay will examine why this has happened and argue that, although it has some negative effects, it is largely a positive development.",
          "There are several reasons for the popularity of online shopping. The first is convenience: customers can browse and buy at any time of day without travelling or queueing, and goods are delivered to their door. Secondly, the internet makes it easy to compare prices across many sellers in minutes, so shoppers often pay less. Online stores also offer a far wider range of products than any physical shop could stock, and customer reviews help people make informed decisions.",
          "For consumers, these changes are clearly beneficial. People with little time, those living in rural areas and those who find it difficult to travel, such as elderly or disabled people, now have access to the same products as everyone else.",
          "However, the shift is not without costs. Many local shops have closed, which can leave town centres empty and reduce jobs in some communities. The large number of deliveries also adds to traffic and packaging waste. Even so, these problems can be addressed: town centres can offer experiences the internet cannot, such as cafés, services and events, and delivery companies are increasingly using electric vans and recyclable packaging.",
          "In conclusion, people shop online mainly because it is convenient, cheaper and offers more choice. While the decline of local shops is a real concern, the overall impact of online shopping is positive.",
        ],
      },
    ),
  ],
};

// ─── Speaking ───────────────────────────────────────────────────────────────

const EXAMINER: ExamVoice = { gender: "female", accent: "en-GB" };

const PART1_CHECKLIST = [
  "I answered the question directly, then added a reason or example.",
  "I spoke for about 20–30 seconds without long pauses.",
  "I used natural, everyday vocabulary.",
  "My pronunciation was clear when I played the recording back.",
];

const PART2_CHECKLIST = [
  "I covered every point on the cue card.",
  "I kept speaking for close to two minutes.",
  "My talk had a clear order: introduction, details and a closing comment.",
  "I used a range of tenses and descriptive vocabulary.",
  "I sounded fluent, with few long hesitations.",
];

const PART3_CHECKLIST = [
  "I gave an opinion and supported it with reasons.",
  "I considered more than one side or gave an example.",
  "I used language for comparing and speculating (compared with, it might be that).",
  "My answer was organised and easy to follow.",
];

const question = (id: string, text: string, seconds: number, checklist: string[], modelAnswer: string): ExamQuestion => ({
  id,
  prompt: text,
  answer: "",
  explanation: "",
  task: { speakSeconds: seconds, spoken: { speaker: "Examiner", voice: EXAMINER, text }, checklist, modelAnswer: [modelAnswer] },
});

const speakGroup = (instructions: string, questions: ExamQuestion[]): ExamGroup => ({ type: "speak", instructions, questions });

function speakingTest(
  prefix: string,
  part1Topic: string,
  part1: [string, string][],
  cue: { topic: string; points: string[]; model: string[] },
  part3Topic: string,
  part3: [string, string][],
): ExamTest {
  return {
    durationMinutes: 15,
    scoring: "percent",
    sections: [
      {
        id: "part-1",
        title: "Part 1",
        groups: [
          speakGroup(
            `The examiner asks you questions about familiar topics: ${part1Topic}. Press Start to hear each question, then answer.`,
            part1.map(([text, model], i) => question(`${prefix}-p1-${i + 1}`, text, 30, PART1_CHECKLIST, model)),
          ),
        ],
      },
      {
        id: "part-2",
        title: "Part 2",
        groups: [
          speakGroup("You have one minute to prepare, then speak for up to two minutes. You can make notes while you prepare.", [
            {
              id: `${prefix}-p2`,
              prompt: cue.topic,
              answer: "",
              explanation: "",
              task: {
                prepSeconds: 60,
                speakSeconds: 120,
                cueCard: cue.points,
                spoken: {
                  speaker: "Examiner",
                  voice: EXAMINER,
                  text: `Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to think about what you're going to say. ${cue.topic}`,
                },
                checklist: PART2_CHECKLIST,
                modelAnswer: cue.model,
              },
            },
          ]),
        ],
      },
      {
        id: "part-3",
        title: "Part 3",
        groups: [
          speakGroup(
            `The examiner asks more general questions connected to Part 2: ${part3Topic}. Give longer answers with reasons and examples.`,
            part3.map(([text, model], i) => question(`${prefix}-p3-${i + 1}`, text, 60, PART3_CHECKLIST, model)),
          ),
        ],
      },
    ],
  };
}

const speaking1 = speakingTest(
  "s1",
  "where you live",
  [
    ["Let's talk about where you live. Do you live in a house or an apartment?", "I live in an apartment on the fourth floor of a building near the city centre. It's not very big, but it has a balcony with a lovely view of the park, so I really like it."],
    ["What do you like most about the area where you live?", "What I like most is that everything is within walking distance. There's a supermarket, a gym and a couple of good cafés just around the corner, so I hardly ever need to use the car."],
    ["Is there anything you would like to change about your neighbourhood?", "I'd say it could do with more green space. The park nearby is lovely, but it gets very crowded at weekends, so a few more trees and benches along the main streets would make a big difference."],
    ["How often do you spend time with your neighbours?", "Not as often as I'd like, to be honest. We say hello in the lift and chat now and then, but everyone's quite busy. We did have a small party on the roof last summer, which was fun."],
  ],
  {
    topic: "Describe a skill you learned that you think is useful.",
    points: ["what the skill is", "when and how you learned it", "how often you use it", "and explain why you think it is useful."],
    model: [
      "I'd like to talk about cooking, which I think is one of the most useful skills I have. I learned it when I moved away from home to go to university, about five years ago. Before that, my parents did all the cooking, and I could barely boil an egg. In my first few weeks I was living on instant noodles and takeaways, which was expensive and not very healthy, so I decided to do something about it.",
      "At first I learned mainly from online videos, starting with very simple dishes like pasta and omelettes and gradually trying more complicated recipes. My flatmate was a really good cook, so she gave me lots of tips, for example how to season food properly and how to plan meals for the whole week.",
      "Nowadays I cook almost every day, and at weekends I sometimes cook for friends. I think it's useful for several reasons. It saves a lot of money, I eat much more healthily because I know exactly what's in my food, and it's a great way to bring people together. Inviting friends round for a meal is one of my favourite ways to relax.",
    ],
  },
  "learning skills",
  [
    ["What skills do you think young people should learn at school?", "I think schools should focus more on practical life skills, like managing money, cooking and basic first aid. Academic subjects are important, of course, but many young people leave school without knowing how to make a budget or understand a contract, and those skills affect everyday life."],
    ["Is it better to learn a new skill from a teacher or by yourself online?", "It depends on the skill. For a language or a musical instrument, I think a teacher is better, because they can spot your mistakes and keep you motivated. But for many practical or technical skills, online courses can be just as effective, and they're cheaper and more flexible. A combination is probably ideal."],
    ["Why do some adults find it difficult to learn new skills?", "There are a few reasons. Adults usually have less free time because of work and family, so it's hard to practise regularly. They may also be more afraid of making mistakes than children are, and some had bad experiences at school, which makes them less confident."],
    ["How might the skills people need for work change in the future?", "Technical skills will probably change very quickly, especially as artificial intelligence takes over routine tasks. So the ability to keep learning will become more important than any single skill. Communication, problem-solving and creativity will probably matter more too, because they're harder to automate."],
  ],
);

const speaking2 = speakingTest(
  "s2",
  "free time and the weather",
  [
    ["What do you usually do in your free time?", "In my free time I usually go running or meet friends for coffee. At weekends I also like reading, mostly novels, because it helps me switch off after a busy week."],
    ["Do you prefer spending your free time alone or with other people?", "It depends on my mood, but generally I prefer being with other people, because I enjoy chatting and sharing activities. That said, I do need some time alone now and then, especially when I'm tired."],
    ["What kind of weather do you like most?", "I like warm, sunny weather, but not when it's too hot. Spring is my favourite season, because it's comfortable enough to spend the whole day outside."],
    ["Does the weather ever change your plans?", "Yes, quite often. If it's raining heavily, I usually skip my run and go to the gym instead. Once we had to postpone a family picnic three times because of the weather!"],
  ],
  {
    topic: "Describe a journey you remember well.",
    points: ["where you went", "how you travelled", "who you were with", "and explain why you remember this journey."],
    model: [
      "I'm going to talk about a train journey through the mountains in the north of my country, about three years ago. I went with my two closest friends after we finished our final exams. We'd been studying very hard for months, so we wanted to do something special, and instead of flying we took the train, which took about nine hours.",
      "For the first few hours the scenery was mostly flat farmland, but in the afternoon the train began climbing into the mountains, and the views were absolutely breathtaking: deep valleys, waterfalls and tiny villages on the hillsides. At one point the train stopped for nearly an hour because a tree had fallen on the track. At first we were annoyed, but it turned out to be one of the best parts of the trip, because we got out, walked around and chatted with an elderly couple who told us about the history of the region.",
      "I remember the journey so well partly because of the scenery, but mainly because of the feeling of freedom after our exams. It was the first time we had travelled together without our families, and it made me realise that sometimes the journey is more memorable than the destination.",
    ],
  },
  "travel and transport",
  [
    ["Why do you think people enjoy travelling to other countries?", "Mainly to experience something different, such as new food, languages and ways of life. It's also a break from routine. And for many young people, travelling is a way to become more independent and confident."],
    ["What are the advantages and disadvantages of tourism for local communities?", "On the positive side, tourism creates jobs and brings money into local businesses like hotels, restaurants and shops. But in very popular places, house prices can rise because properties are rented to tourists, and local people may feel their towns become overcrowded. So it needs to be managed carefully."],
    ["How has transport in your country changed in recent years?", "It has changed quite a lot. In my city there's now a modern metro system and many more cycle lanes than ten years ago, and ride-sharing apps have become very common. On the other hand, traffic is still a big problem at rush hour."],
    ["Should governments spend more on public transport or on roads?", "Personally, I think public transport should be the priority. Building more roads tends to attract more cars, so traffic soon returns, whereas good public transport reduces pollution and helps people who can't afford a car. That said, some investment in roads is still necessary, especially in rural areas."],
  ],
);

export type IeltsProductiveTest = {
  skill: "writing" | "speaking";
  slug: string;
  title: string;
  description: string;
  topics: string[];
  test: ExamTest;
};

export const ieltsProductiveTests: IeltsProductiveTest[] = [
  {
    skill: "writing",
    slug: "ielts-academic-writing-practice-test-1",
    title: "IELTS Academic Writing Practice Test 1",
    description: "Academic Writing in the official format: Task 1 describes a bar chart of household technology, and Task 2 is an essay on free university education. 60 minutes, with model answers.",
    topics: ["bar chart", "university fees essay"],
    test: academicWriting1,
  },
  {
    skill: "writing",
    slug: "ielts-academic-writing-practice-test-2",
    title: "IELTS Academic Writing Practice Test 2",
    description: "Academic Writing in the official format: Task 1 describes a line graph of water use, and Task 2 is an essay on working from home. 60 minutes, with model answers.",
    topics: ["line graph", "working from home essay"],
    test: academicWriting2,
  },
  {
    skill: "writing",
    slug: "ielts-general-training-writing-practice-test-1",
    title: "IELTS General Training Writing Practice Test 1",
    description: "General Training Writing in the official format: a letter to a hotel about a lost item, and an essay on when children should start learning a language. 60 minutes, with model answers.",
    topics: ["formal letter", "language learning essay"],
    test: generalWriting1,
  },
  {
    skill: "writing",
    slug: "ielts-general-training-writing-practice-test-2",
    title: "IELTS General Training Writing Practice Test 2",
    description: "General Training Writing in the official format: a letter to a noisy neighbour, and an essay on online shopping. 60 minutes, with model answers.",
    topics: ["semi-formal letter", "online shopping essay"],
    test: generalWriting2,
  },
  {
    skill: "speaking",
    slug: "ielts-speaking-practice-test-1",
    title: "IELTS Speaking Practice Test 1",
    description: "All three parts of the IELTS Speaking test: questions about where you live, a cue card about a useful skill, and a discussion about learning. Record your answers and compare them with model answers.",
    topics: ["home and neighbourhood", "a useful skill", "learning"],
    test: speaking1,
  },
  {
    skill: "speaking",
    slug: "ielts-speaking-practice-test-2",
    title: "IELTS Speaking Practice Test 2",
    description: "All three parts of the IELTS Speaking test: questions about free time and weather, a cue card about a memorable journey, and a discussion about travel. Record your answers and compare them with model answers.",
    topics: ["free time", "a memorable journey", "travel and transport"],
    test: speaking2,
  },
];
