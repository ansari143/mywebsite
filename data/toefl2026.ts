// Original TOEFL iBT practice tests in the format used from January 2026:
// Reading (Complete the Words, Read in Daily Life, Read an Academic Passage) and
// Listening (Listen and Choose a Response, Conversation, Announcement, Academic Talk).
// The real Reading and Listening sections are adaptive; these use two fixed modules.
// Not taken from any ETS material.
import type { ExamAudioLine, ExamGroup, ExamQuestion, ExamSection, ExamTest, ExamVoice } from "@/lib/exam";

// Options are written with the correct one anywhere; it is then moved to a position
// derived from the question id, so correct answers spread evenly across A–D.
function four(id: string, prompt: string, options: [string, string, string, string], answer: "A" | "B" | "C" | "D", explanation: string): ExamQuestion {
  const correct = options["ABCD".indexOf(answer)];
  const others = options.filter((option) => option !== correct);
  const target = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 4;
  const ordered = [...others.slice(0, target), correct, ...others.slice(target)];
  return {
    id,
    prompt,
    answer: "ABCD"[target],
    explanation,
    options: ordered.map((text, index) => ({ id: "ABCD"[index], text })),
  };
}

const choose = (questions: ExamQuestion[], instructions = "Choose the best answer."): ExamGroup => ({
  type: "mcq",
  instructions,
  questions,
});

// Complete the Words: write gaps as {shown|missing}, e.g. "{dist|ances}".
function completeTheWords(idPrefix: string, text: string): ExamGroup {
  const questions: ExamQuestion[] = [];
  const marked = text.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, shown: string, missing: string) => {
    const id = `${idPrefix}-${questions.length + 1}`;
    questions.push({
      id,
      prompt: `${shown}${"_".repeat(missing.length)}`,
      answer: [missing, shown + missing],
      explanation: `The complete word is "${shown + missing}".`,
    });
    return `{{${id}}}`;
  });
  return {
    type: "words",
    instructions: "Fill in the missing letters in the paragraph.",
    text: marked,
    questions,
  };
}

const passage = (id: string, title: string, label: string, paragraphs: string[], groups: ExamGroup[]): ExamSection => ({
  id,
  title,
  passage: { title: label, paragraphs: paragraphs.map((text) => ({ text })) },
  groups,
});

// ─── Reading ────────────────────────────────────────────────────────────────

const reading1: ExamTest = {
  durationMinutes: 30,
  scoring: "toefl",
  sections: [
    {
      id: "m1-words",
      title: "M1 · Complete the Words",
      groups: [
        completeTheWords(
          "r1a",
          "Paper money was first used in China more than a thousand years ago. Merchants {wh|o} traded over long {dist|ances} found that carrying {hea|vy} coins was {diff|icult} and {dang|erous}. Instead, {th|ey} began to {le|ave} their coins with a {tru|sted} agent {a|nd} receive a paper {no|te} in return. Later, the government took control of printing these notes.",
        ),
      ],
    },
    passage("m1-daily-1", "M1 · Daily Life 1", "Notice: Hartley Hall laundry room", [
      "The laundry room on the ground floor of Hartley Hall will be closed on Tuesday and Wednesday next week while new washing machines are installed. During this time, residents may use the laundry room in Brook Hall, which is open from 7 a.m. to 11 p.m. Please bring your student card, as the door is locked.",
      "The new machines will accept payment by card or through the campus app. Coins will no longer be accepted.",
    ], [
      choose([
        four("r1-d1-1", "What is the main purpose of the notice?", ["To announce new laundry opening hours", "To tell residents about a temporary closure and an alternative", "To ask residents to pay for repairs", "To explain how to use the campus app"], "B", "The notice explains that the laundry room will close for two days and that Brook Hall can be used instead."),
        four("r1-d1-2", "What do residents need to use the Brook Hall laundry room?", ["Coins", "Their student card", "Permission from staff", "The campus app"], "B", "'Please bring your student card, as the door is locked.'"),
        four("r1-d1-3", "What is true about the new machines?", ["They will be installed in Brook Hall.", "They will be free to use.", "They will not accept coins.", "They will be available 24 hours a day."], "C", "'Coins will no longer be accepted.'"),
      ]),
    ]),
    passage("m1-daily-2", "M1 · Daily Life 2", "Message from Jordan", [
      "Hi Sam, thanks for agreeing to cover my shift at the library on Saturday. It starts at 10, not 9 as I said earlier. Sorry! You'll mostly be at the front desk checking books in and out. If anyone asks about printing, the printer on the second floor is broken, so send them to the computer lab. I'll do your Thursday evening shift in return. Jordan",
    ], [
      choose([
        four("r1-d2-1", "What is Jordan correcting?", ["The location of the shift", "The start time of the shift", "The day of the shift", "The tasks during the shift"], "B", "'It starts at 10, not 9 as I said earlier.'"),
        four("r1-d2-2", "What will Jordan do for Sam?", ["Fix the printer", "Work Sam's Thursday evening shift", "Pay Sam for the shift", "Show Sam the computer lab"], "B", "'I'll do your Thursday evening shift in return.'"),
      ]),
    ]),
    passage("m1-academic", "M1 · Academic Passage", "Why Some Birds Migrate at Night", [
      "Many songbirds that fly thousands of kilometres each year make their journeys at night. Scientists have proposed several explanations for this behaviour. One is that the air is generally cooler and calmer after sunset, which helps birds avoid overheating and saves energy during long flights. Another is that flying at night reduces the risk of being caught by hawks and other predators that hunt by day.",
      "Night travel may also free up the daylight hours for feeding. Migrating birds need to refuel frequently, and by flying in darkness and landing at dawn, they can spend the whole day searching for insects and seeds.",
      "Navigation at night presents its own challenges. Research suggests that many species use the stars, learning the pattern of the night sky around the North Star when they are young. Birds also appear to sense the Earth's magnetic field, which provides directional information even when clouds hide the stars. However, artificial light from cities can confuse migrating birds, drawing them off course and into collisions with buildings. Some cities now ask owners of tall buildings to switch off unnecessary lights during peak migration periods.",
    ], [
      choose([
        four("r1-a1-1", "The word \"refuel\" in the passage is closest in meaning to", ["rest", "eat again", "change direction", "fly higher"], "B", "Birds 'need to refuel frequently' by 'searching for insects and seeds', so refuel means eat again to restore energy."),
        four("r1-a1-2", "According to the passage, why might flying at night save energy?", ["The stars guide the birds.", "The air is cooler and calmer.", "Fewer birds are flying.", "Birds fly in larger groups."], "B", "'the air is generally cooler and calmer after sunset, which helps birds avoid overheating and saves energy'."),
        four("r1-a1-3", "What is one advantage of landing at dawn?", ["Birds avoid cold mornings.", "Birds can feed throughout the day.", "Predators are asleep.", "Birds can see the stars."], "B", "Landing at dawn means 'they can spend the whole day searching for insects and seeds'."),
        four("r1-a1-4", "What can birds use for direction when clouds cover the stars?", ["City lights", "The Earth's magnetic field", "The position of the moon", "The shape of the coastline"], "B", "The magnetic field 'provides directional information even when clouds hide the stars'."),
        four("r1-a1-5", "Why do some cities ask building owners to switch off lights?", ["To save electricity", "To help birds stay on course and avoid collisions", "To make the stars visible to people", "Because of new building laws"], "B", "Artificial light draws birds 'off course and into collisions with buildings'."),
      ]),
    ]),
    {
      id: "m2-words",
      title: "M2 · Complete the Words",
      groups: [
        completeTheWords(
          "r1b",
          "Glaciers are large masses of ice that move slowly across the land. They {fo|rm} where more snow {fa|lls} in winter {th|an} melts during {sum|mer}. Over many {ye|ars}, the snow is {pres|sed} into dense {i|ce}, which {beg|ins} to flow {down|hill} under its own {wei|ght}. Today, many glaciers are shrinking as global temperatures rise.",
        ),
      ],
    },
    passage("m2-daily-1", "M2 · Daily Life 1", "Email: Registration for spring courses", [
      "From: Student Services. Registration for spring courses opens on November 3 at 9 a.m. for final-year students and on November 5 for all other students. Popular courses fill quickly, so we recommend choosing two backup options before registration opens.",
      "If a course you need for graduation is full, contact your academic adviser rather than the course instructor; advisers can request a place for you. Students with unpaid library fines will not be able to register until the fines have been paid.",
    ], [
      choose([
        four("r1-d3-1", "When can a second-year student begin to register?", ["November 3 at 9 a.m.", "November 5", "November 3 in the afternoon", "At any time"], "B", "November 3 is for final-year students; 'November 5 for all other students'."),
        four("r1-d3-2", "What should a student do if a course needed for graduation is full?", ["Email the course instructor", "Contact their academic adviser", "Choose a backup option", "Wait until November 5"], "B", "'contact your academic adviser rather than the course instructor'."),
        four("r1-d3-3", "What could prevent a student from registering?", ["An unpaid library fine", "Choosing too many courses", "Missing a class", "Not choosing backup options"], "A", "'Students with unpaid library fines will not be able to register.'"),
      ]),
    ]),
    passage("m2-daily-2", "M2 · Daily Life 2", "Sign: Campus Café", [
      "Starting Monday, the Campus Café will give a 10% discount to customers who bring their own reusable cup. Hot drinks ordered through the café app before 9 a.m. can be collected from the side counter without queueing. The café will be closed on the public holiday on the 14th.",
    ], [
      choose([
        four("r1-d4-1", "How can customers get a discount?", ["By ordering through the app", "By bringing a reusable cup", "By buying before 9 a.m.", "By visiting on Monday"], "B", "'a 10% discount to customers who bring their own reusable cup'."),
        four("r1-d4-2", "What is the advantage of ordering through the app before 9 a.m.?", ["Lower prices", "A free drink", "Not having to queue", "A free reusable cup"], "C", "Drinks 'can be collected from the side counter without queueing'."),
      ]),
    ]),
    passage("m2-academic", "M2 · Academic Passage", "The Origins of Agriculture", [
      "For most of human history, people obtained food by hunting animals and gathering wild plants. Around 11,000 years ago, however, communities in a region of the Middle East known as the Fertile Crescent began to cultivate crops such as wheat and barley. Agriculture later developed independently in several other places, including China, where rice was domesticated, and Central America, where maize was grown.",
      "Why did people begin farming? One long-standing theory holds that a warming climate at the end of the last ice age made wild cereals more abundant, encouraging people to settle near them. Over generations, they selected plants with larger seeds that stayed on the stalk rather than scattering, gradually changing the plants' genetics.",
      "Farming had mixed consequences. It supported larger, permanent settlements and eventually cities. Yet skeletons from early farming communities often show signs of poorer health than those of hunter-gatherers, including shorter height and more tooth decay, probably because their diets depended on a small number of starchy crops. Living close together, and near domestic animals, also made it easier for diseases to spread.",
    ], [
      choose([
        four("r1-a2-1", "The word \"abundant\" in the passage is closest in meaning to", ["plentiful", "valuable", "dangerous", "small"], "A", "A warmer climate made wild cereals more abundant, that is, more plentiful, encouraging people to settle near them."),
        four("r1-a2-2", "According to the passage, where was rice domesticated?", ["The Fertile Crescent", "China", "Central America", "Europe"], "B", "'China, where rice was domesticated'."),
        four("r1-a2-3", "What does the passage say about the seeds early farmers selected?", ["They were smaller.", "They scattered easily.", "They stayed on the plant instead of falling.", "They grew only in cold climates."], "C", "Farmers chose plants 'with larger seeds that stayed on the stalk rather than scattering'."),
        four("r1-a2-4", "Why did early farmers often have poorer health than hunter-gatherers?", ["They worked longer hours.", "Their diets relied on a few starchy crops.", "They lived in colder places.", "They ate too much meat."], "B", "'probably because their diets depended on a small number of starchy crops'."),
        four("r1-a2-5", "Which statement would the author most likely agree with?", ["Farming improved life in every way.", "Farming brought both benefits and problems.", "Hunter-gatherers lived in cities.", "Agriculture began in only one place."], "B", "'Farming had mixed consequences': larger settlements, but poorer health and more disease."),
      ]),
    ]),
  ],
};

const reading2: ExamTest = {
  durationMinutes: 30,
  scoring: "toefl",
  sections: [
    {
      id: "m1-words",
      title: "M1 · Complete the Words",
      groups: [
        completeTheWords(
          "r2a",
          "Coffee is one of the most widely traded agricultural products in the world. The coffee {pla|nt} {gr|ows} best in {trop|ical} regions with {stea|dy} rainfall and {mi|ld} temperatures. After the {ber|ries} are picked, the {see|ds} inside are {dri|ed}, roasted {a|nd} {gro|und}. Brazil produces more coffee than any other country.",
        ),
      ],
    },
    passage("m1-daily-1", "M1 · Daily Life 1", "Volunteers needed: Family Science Day", [
      "The Riverside Science Museum is looking for volunteers to help at its Family Science Day on Saturday, May 18, from 10 a.m. to 4 p.m. Volunteers will welcome visitors, guide families to activities and help at the hands-on experiment tables.",
      "No science background is needed, but volunteers must be at least 16 years old and attend a one-hour training session on May 15. Lunch and a free museum pass are provided. To sign up, complete the form on our website by May 10.",
    ], [
      choose([
        four("r2-d1-1", "What is the main purpose of the announcement?", ["To advertise a paid job", "To recruit volunteers for an event", "To announce that the museum is closing", "To describe a new exhibition"], "B", "The museum 'is looking for volunteers to help at its Family Science Day'."),
        four("r2-d1-2", "What must volunteers do before the event?", ["Study science", "Attend a training session", "Buy a museum pass", "Bring their own lunch"], "B", "Volunteers 'must ... attend a one-hour training session on May 15'."),
        four("r2-d1-3", "What is the deadline to sign up?", ["May 10", "May 15", "May 18", "There is no deadline."], "A", "'complete the form on our website by May 10'."),
      ]),
    ]),
    passage("m1-daily-2", "M1 · Daily Life 2", "Email from Professor Lin", [
      "Dear students, our class on Thursday will meet in Room 204 of the Anderson Building instead of our usual room, which is being used for exams. Please also note that the deadline for the lab report has been extended by one week, to October 24. Office hours this week are cancelled, but you can email me questions at any time. Professor Lin",
    ], [
      choose([
        four("r2-d2-1", "Why is the class meeting in a different room?", ["The usual room is being repaired.", "The usual room is needed for exams.", "More students have joined the class.", "The professor is away."], "B", "The usual room 'is being used for exams'."),
        four("r2-d2-2", "What has changed about the lab report?", ["Its length", "Its topic", "Its deadline", "How it is submitted"], "C", "'the deadline for the lab report has been extended by one week'."),
      ]),
    ]),
    passage("m1-academic", "M1 · Academic Passage", "How Octopuses Change Colour", [
      "Octopuses are famous for their ability to change colour in less than a second. This is possible because their skin contains thousands of special cells called chromatophores. Each chromatophore is a small sac of pigment surrounded by muscles. When the muscles contract, the sac is stretched open and the colour becomes visible; when they relax, the sac shrinks and the colour almost disappears.",
      "Octopuses use this ability for several purposes. Most obviously, it allows them to blend in with their surroundings and hide from predators such as sharks and seals. Colour changes are also used to communicate: some species flash dark patterns when threatened, which may startle an attacker long enough for the octopus to escape.",
      "Remarkably, octopuses appear to match their background accurately even though, according to most research, their eyes cannot distinguish colours in the way human eyes do. Scientists are still investigating how they achieve this. One hypothesis is that light-sensitive proteins in the skin itself allow octopuses to detect light directly, without relying only on their eyes.",
    ], [
      choose([
        four("r2-a1-1", "How does the passage describe chromatophores?", ["As muscles", "As sacs of pigment surrounded by muscles", "As light-sensitive proteins", "As cells in the eyes"], "B", "'Each chromatophore is a small sac of pigment surrounded by muscles.'"),
        four("r2-a1-2", "What happens when the muscles around a chromatophore contract?", ["The colour becomes visible.", "The octopus moves faster.", "The sac shrinks.", "The colour disappears."], "A", "'When the muscles contract, the sac is stretched open and the colour becomes visible.'"),
        four("r2-a1-3", "The word \"startle\" in the passage is closest in meaning to", ["surprise", "injure", "attract", "follow"], "A", "A sudden dark pattern may startle, or surprise, an attacker long enough for the octopus to escape."),
        four("r2-a1-4", "What is surprising about octopus camouflage?", ["It takes several minutes.", "Octopuses seem unable to see colour as humans do.", "It is only used at night.", "It does not work against sharks."], "B", "They match backgrounds 'even though ... their eyes cannot distinguish colours in the way human eyes do'."),
        four("r2-a1-5", "Which hypothesis does the passage mention?", ["Octopuses learn colours from each other.", "The skin itself may detect light.", "Octopuses see colour better than humans.", "Chromatophores produce their own light."], "B", "'light-sensitive proteins in the skin itself allow octopuses to detect light directly'."),
      ]),
    ]),
    {
      id: "m2-words",
      title: "M2 · Complete the Words",
      groups: [
        completeTheWords(
          "r2b",
          "The printing press changed the way information spread in Europe. Before it was {inven|ted}, books {we|re} copied by {ha|nd}, which was {sl|ow} and {expe|nsive}. Johannes Gutenberg's {pre|ss}, developed {aro|und} 1440, used {met|al} letters that {co|uld} be {rear|ranged} for each new page. Within fifty years, millions of books had been printed.",
        ),
      ],
    },
    passage("m2-daily-1", "M2 · Daily Life 1", "Room for rent", [
      "Room for rent in a shared apartment, 10 minutes' walk from the university. The room is furnished and available from January 1. Rent is $650 per month, including water and internet; electricity is shared between the three tenants.",
      "Non-smokers only. Pets are not allowed because of the building's rules. Please send a short message introducing yourself to Maria at the email address below. Viewings are available on weekday evenings.",
    ], [
      choose([
        four("r2-d3-1", "What is included in the rent?", ["Electricity", "Water and internet", "Parking", "Meals"], "B", "Rent is $650 'including water and internet'; electricity is shared separately."),
        four("r2-d3-2", "Why are pets not allowed?", ["The other tenants have allergies.", "The building has rules against them.", "The room is too small.", "The owner dislikes animals."], "B", "'Pets are not allowed because of the building's rules.'"),
        four("r2-d3-3", "How should someone interested in the room first contact Maria?", ["By phone", "By visiting on a weekday evening", "By sending a short introductory message", "By completing an online form"], "C", "'send a short message introducing yourself to Maria'. Viewings come later."),
      ]),
    ]),
    passage("m2-daily-2", "M2 · Daily Life 2", "Library notice: new online system", [
      "From Monday, the library's online catalogue will move to a new system. Your existing loans and reservations will transfer automatically, but saved reading lists will not, so please export any lists you want to keep before Friday. The new system will also let you renew books by text message.",
    ], [
      choose([
        four("r2-d4-1", "What must users do before Friday?", ["Renew their books", "Export saved reading lists", "Cancel their reservations", "Create a new account"], "B", "Reading lists will not transfer, 'so please export any lists you want to keep before Friday'."),
        four("r2-d4-2", "What new feature will the system offer?", ["Longer loan periods", "Renewing books by text message", "Free printing", "A new mobile app"], "B", "'The new system will also let you renew books by text message.'"),
      ]),
    ]),
    passage("m2-academic", "M2 · Academic Passage", "The Urban Heat Island Effect", [
      "Cities are often several degrees warmer than the surrounding countryside, a phenomenon known as the urban heat island effect. The difference is usually greatest at night. During the day, materials such as asphalt and concrete absorb large amounts of heat from the sun; after sunset, they slowly release this stored heat, keeping city air warm.",
      "Several other factors contribute. Cities have fewer trees and less vegetation, which normally cool the air by releasing water vapour. Tall buildings can trap heat and block wind that might otherwise carry it away. In addition, cars, air conditioners and factories produce heat directly.",
      "The effect has serious consequences. Higher temperatures increase demand for air conditioning, which raises energy use and, in turn, produces more heat outdoors. During heat waves, warmer nights prevent the human body from recovering, increasing health risks, particularly for older people.",
      "Cities are experimenting with solutions. Planting trees and creating parks provides shade and cooling. Some cities paint roofs white or use light-coloured paving, which reflects sunlight rather than absorbing it. These measures cannot remove the effect entirely, but studies suggest they can lower local temperatures noticeably.",
    ], [
      choose([
        four("r2-a2-1", "When is the temperature difference usually greatest?", ["At midday", "At night", "In winter", "In the early morning"], "B", "'The difference is usually greatest at night.'"),
        four("r2-a2-2", "According to paragraph 2, how do trees cool the air?", ["By blocking wind", "By releasing water vapour", "By reflecting sunlight", "By absorbing heat at night"], "B", "Vegetation 'cool[s] the air by releasing water vapour'."),
        four("r2-a2-3", "What does the passage suggest about air conditioning?", ["It solves the problem.", "It can make outdoor heat worse.", "It is rarely used in cities.", "It reduces energy use."], "B", "More air conditioning 'raises energy use and, in turn, produces more heat outdoors'."),
        four("r2-a2-4", "The word \"noticeably\" in the passage is closest in meaning to", ["slightly", "clearly", "rarely", "quickly"], "B", "Lowering temperatures noticeably means by a clear, measurable amount."),
        four("r2-a2-5", "What is the author's view of the solutions described?", ["They remove the effect completely.", "They are too expensive.", "They help but cannot remove the effect entirely.", "They have never been tested."], "C", "'These measures cannot remove the effect entirely, but ... can lower local temperatures noticeably.'"),
      ]),
    ]),
  ],
};

// ─── Listening ──────────────────────────────────────────────────────────────

const NARRATOR: ExamVoice = { gender: "male", accent: "en-US" };
const say = (speaker: string, text: string): ExamAudioLine => ({ speaker, text });
const wait = (pause: number): ExamAudioLine => ({ pause });

type ResponseItem = {
  speaker: string;
  line: string;
  options: [string, string, string, string];
  answer: "A" | "B" | "C" | "D";
  why: string;
};

// Listen and Choose a Response: each item is one spoken line, then time to answer.
function responsesSection(id: string, title: string, idPrefix: string, firstNumber: number, voices: Record<string, ExamVoice>, items: ResponseItem[]): ExamSection {
  const script: ExamAudioLine[] = [say("Narrator", "Listen and choose the best response.")];
  items.forEach((item, index) => {
    script.push(say("Narrator", `Number ${firstNumber + index}.`), say(item.speaker, item.line), wait(8));
  });
  return {
    id,
    title,
    audio: { voices: { Narrator: NARRATOR, ...voices }, script },
    groups: [
      {
        type: "mcq",
        instructions: "You will hear a person speak. Choose the best response. The spoken lines appear in the transcript after you submit.",
        questions: items.map((item, index) =>
          four(`${idPrefix}-${index + 1}`, "Choose the best response.", item.options, item.answer, `The speaker said: "${item.line}" ${item.why}`),
        ),
      },
    ],
  };
}

// Conversations, announcements and talks: the questions appear after the recording.
const listeningSection = (id: string, title: string, voices: Record<string, ExamVoice>, script: ExamAudioLine[], questions: ExamQuestion[]): ExamSection => ({
  id,
  title,
  questionsAfterAudio: true,
  audio: { voices: { Narrator: NARRATOR, ...voices }, script },
  groups: [choose(questions)],
});

const W_US: ExamVoice = { gender: "female", accent: "en-US" };
const M_US: ExamVoice = { gender: "male", accent: "en-US" };
const W_GB: ExamVoice = { gender: "female", accent: "en-GB" };
const M_GB: ExamVoice = { gender: "male", accent: "en-GB" };
const W_AU: ExamVoice = { gender: "female", accent: "en-AU" };
const M_AU: ExamVoice = { gender: "male", accent: "en-AU" };

const listening1: ExamTest = {
  durationMinutes: 30,
  scoring: "toefl",
  audioFlow: "per-section",
  sections: [
    responsesSection("m1-responses", "M1 · Responses", "l1r", 1, { Woman: W_US, Man: M_GB }, [
      { speaker: "Woman", line: "Do you know if the bookstore sells graph paper?", options: ["Yes, I bought some there last week.", "The paper is due on Friday.", "It's a fifteen-minute walk.", "I prefer reading online."], answer: "A", why: "It answers whether the bookstore sells it." },
      { speaker: "Man", line: "Why don't we study together before the exam?", options: ["Because it was cancelled.", "That's a great idea. How about Tuesday?", "I studied biology last year.", "The exam room is on the third floor."], answer: "B", why: "'Why don't we...' is a suggestion, so the natural reply accepts it." },
      { speaker: "Woman", line: "I can't find my student ID anywhere.", options: ["Have you checked your coat pocket?", "Your ID number is on the form.", "I found it very interesting.", "The office opens at nine."], answer: "A", why: "The reply helps her look for the lost card." },
      { speaker: "Man", line: "Would you mind closing the window? It's getting cold.", options: ["No, I didn't open it.", "Not at all.", "It's colder outside.", "The window was broken last week."], answer: "B", why: "'Would you mind...?' is answered 'Not at all' to mean 'Yes, I'll do it'." },
      { speaker: "Woman", line: "How was the lecture on climate history?", options: ["It's in Hall B.", "Longer than I expected, but really interesting.", "I'll lecture next week.", "The climate is changing quickly."], answer: "B", why: "'How was...?' asks for an opinion." },
      { speaker: "Man", line: "Has the professor posted our grades yet?", options: ["Not yet. Maybe tomorrow.", "She posted the letter yesterday.", "My grades are usually good.", "Yes, she's a professor."], answer: "A", why: "It answers whether the grades are available." },
      { speaker: "Woman", line: "I'm thinking of dropping my chemistry class.", options: ["Be careful, it might break.", "Really? Have you talked to your adviser first?", "Chemistry is on Mondays.", "I dropped my phone too."], answer: "B", why: "'Dropping a class' means leaving it; the reply responds to that decision." },
      { speaker: "Man", line: "Where should I put these boxes?", options: ["Just leave them by the door, thanks.", "They're very heavy boxes.", "I put them there yesterday.", "About twenty minutes."], answer: "A", why: "It answers 'where'." },
    ]),
    listeningSection("m1-conversation-1", "M1 · Conversation 1", { Student: W_US, Officer: M_GB }, [
      say("Narrator", "Listen to a conversation between a student and an officer at the campus housing office."),
      say("Officer", "Hi, how can I help?"),
      say("Student", "Hi. I'm in Maple Hall, and the heating in my room hasn't worked for three days. I reported it online on Monday, but nobody's come."),
      say("Officer", "I'm sorry about that. Let me check. I can see your request. It looks like it was sent to the wrong building's maintenance team. I'll send it to the right team now and mark it urgent."),
      say("Student", "Thanks. Is there anything I can do in the meantime? It's really cold at night."),
      say("Officer", "We can lend you a portable heater. You can pick one up here at the front desk today. You just need to sign for it."),
      say("Student", "That would be great."),
    ], [
      four("l1-c1-1", "Why did the student come to the housing office?", ["To request a room change", "To follow up on a heating problem", "To pay a housing fee", "To report a noisy neighbour"], "B", "She reported the heating problem on Monday and nobody has come."),
      four("l1-c1-2", "What will the student do today?", ["Move to another building", "Collect a portable heater", "Fill in the online form again", "Call the maintenance team"], "B", "'You can pick one up here at the front desk today.'"),
    ]),
    listeningSection("m1-conversation-2", "M1 · Conversation 2", { Man: M_AU, Woman: W_US }, [
      say("Narrator", "Listen to a conversation between two students."),
      say("Man", "Hey, did you see the email about our history presentation? It's been moved to next Wednesday."),
      say("Woman", "Oh, good, that gives us more time. I still haven't finished my slides on the trade routes."),
      say("Man", "Same here. I was thinking we could meet on Monday afternoon to practise the whole thing."),
      say("Woman", "Monday's hard for me. I work until five. Could we do Tuesday morning instead? We'd still have a full day to make changes."),
      say("Man", "Tuesday morning works. Let's book a study room in the library."),
    ], [
      four("l1-c2-1", "What change has been made to the presentation?", ["Its topic", "Its date", "Its length", "Its location"], "B", "'It's been moved to next Wednesday.'"),
      four("l1-c2-2", "Why does the woman suggest meeting on Tuesday?", ["The library is closed on Monday.", "She works on Monday afternoon.", "The professor is free on Tuesday.", "The presentation is on Tuesday."], "B", "'Monday's hard for me. I work until five.'"),
    ]),
    listeningSection("m1-announcement", "M1 · Announcement", { Announcer: W_GB }, [
      say("Narrator", "Listen to an announcement on campus."),
      say("Announcer", "Attention, students. The north entrance to the science building will be closed from Monday for two weeks while the steps are repaired. Please use the east entrance, next to the café. Students who need step-free access should use the ramp on the west side, which will remain open. Also, the building's opening hours will be extended until 10 p.m. during the exam period, starting next Friday."),
    ], [
      four("l1-n1-1", "What is the main purpose of the announcement?", ["To announce a new café", "To inform students about entrance changes", "To advertise exam support", "To cancel classes"], "B", "It explains which entrances to use while the north entrance is closed."),
      four("l1-n1-2", "What will happen starting next Friday?", ["The north entrance will reopen.", "The building will stay open later.", "The ramp will close.", "Exams will be held in the building."], "B", "'opening hours will be extended until 10 p.m. during the exam period, starting next Friday'."),
    ]),
    listeningSection("m1-talk", "M1 · Academic Talk", { Professor: M_US }, [
      say("Narrator", "Listen to part of a talk in a psychology class."),
      say("Professor", "Today let's look at something everyone does but scientists still argue about: yawning. For a long time, the popular explanation was that we yawn because our blood needs more oxygen. But when researchers tested this, giving people air with extra oxygen or extra carbon dioxide, it didn't change how often they yawned. So that idea has largely been abandoned."),
      say("Professor", "A more recent theory is that yawning helps cool the brain. When you yawn, you take in a large breath of air and stretch your jaw, which increases blood flow to the head. Supporting this, studies have found that people yawn more when the air is moderately warm than when it's very hot or very cold. When the air is hotter than the body, breathing it in wouldn't cool anything."),
      say("Professor", "Then there's contagious yawning: seeing someone else yawn makes you yawn. Interestingly, this seems linked to social connection. People are more likely to catch a yawn from family members and friends than from strangers. And children don't usually show contagious yawning until about age four or five, around the time they develop a better understanding of other people's feelings."),
    ], [
      four("l1-t1-1", "What is the talk mainly about?", ["How to stop yawning", "Theories about why people yawn", "The effect of sleep on the brain", "How animals communicate"], "B", "The talk compares the oxygen theory, the cooling theory and contagious yawning."),
      four("l1-t1-2", "What happened when researchers changed the amount of oxygen in the air?", ["People yawned more.", "People yawned less.", "The rate of yawning did not change.", "People fell asleep."], "C", "'it didn't change how often they yawned'."),
      four("l1-t1-3", "According to the cooling theory, why do people yawn less when the air is very hot?", ["Hot air makes people tired.", "Breathing in hot air would not cool the brain.", "People breathe less in the heat.", "The jaw cannot stretch."], "B", "'When the air is hotter than the body, breathing it in wouldn't cool anything.'"),
      four("l1-t1-4", "What does the professor suggest about contagious yawning?", ["It is strongest among strangers.", "It is connected to social bonds.", "It begins in early infancy.", "It has been fully explained."], "B", "'this seems linked to social connection'."),
    ]),
    responsesSection("m2-responses", "M2 · Responses", "l1s", 19, { Woman: W_AU, Man: M_US }, [
      { speaker: "Man", line: "Are you going to the career fair this afternoon?", options: ["I'd like to, but I have a lab until four.", "The fair was very fair.", "My career is in engineering.", "It's in the afternoon newspaper."], answer: "A", why: "It answers whether she is going." },
      { speaker: "Woman", line: "This printer keeps jamming.", options: ["I'll print it later.", "Try the one in the computer lab instead.", "Jam is in the kitchen.", "It printed forty pages."], answer: "B", why: "The reply offers a solution to the problem." },
      { speaker: "Man", line: "Didn't you say you'd already finished the reading?", options: ["I thought I had, but I missed a chapter.", "Reading is my favourite hobby.", "Yes, I'll say it again.", "The book is on the shelf."], answer: "A", why: "The question shows surprise; the reply explains." },
      { speaker: "Woman", line: "Could you remind me what time the seminar starts?", options: ["Half past two, in the usual room.", "I'll remind myself.", "It was a great seminar.", "About an hour long."], answer: "A", why: "It gives the start time." },
      { speaker: "Man", line: "I heard the parking fees are going up again.", options: ["I parked near the library.", "Again? That's the second time this year.", "The fees were paid on time.", "It's going up the hill."], answer: "B", why: "The reply reacts to the news." },
      { speaker: "Woman", line: "Should I bring anything to the study group?", options: ["Just your notes from last week.", "The study group studied.", "I brought it yesterday.", "Yes, it's very far."], answer: "A", why: "It says what to bring." },
      { speaker: "Man", line: "You look tired. Late night?", options: ["The night was dark.", "Yes, I was finishing an essay until two.", "I'm tired of this book.", "It's too late to start."], answer: "B", why: "It confirms and explains the late night." },
      { speaker: "Woman", line: "Do you want me to save you a seat?", options: ["Thanks, I'll be there in five minutes.", "I've saved some money.", "The seats are blue.", "No, I didn't sit there."], answer: "A", why: "It accepts the offer." },
    ]),
    listeningSection("m2-conversation-1", "M2 · Conversation 1", { Professor: W_GB, Marcus: M_US }, [
      say("Narrator", "Listen to a conversation between a student and a professor."),
      say("Professor", "Come in, Marcus. What can I do for you?"),
      say("Marcus", "Hi, Professor Allen. I wanted to ask about the research paper. I'd like to write about renewable energy policy, but I'm finding too many sources, and I don't know how to narrow it down."),
      say("Professor", "That's a common problem. Rather than covering all renewable energy, why not focus on one country and one type, say, wind power in Denmark? That would make your research much more manageable."),
      say("Marcus", "That makes sense. Should I still include a comparison with other countries?"),
      say("Professor", "A short comparison in the conclusion would be fine, but keep the main focus narrow."),
    ], [
      four("l1-c3-1", "What is Marcus's problem?", ["He can't find any sources.", "His topic is too broad.", "He missed the deadline.", "He doesn't understand the assignment."], "B", "He is 'finding too many sources' and doesn't know how to narrow the topic down."),
      four("l1-c3-2", "What does the professor say about comparing countries?", ["It should be the main focus.", "It should be avoided completely.", "A short comparison in the conclusion is acceptable.", "It needs special permission."], "C", "'A short comparison in the conclusion would be fine.'"),
    ]),
    listeningSection("m2-conversation-2", "M2 · Conversation 2", { Lena: W_AU, Sam: M_US }, [
      say("Narrator", "Listen to a conversation between two students."),
      say("Lena", "I finally got that job at the campus bookshop!"),
      say("Sam", "Congratulations! How many hours?"),
      say("Lena", "Twelve a week, mostly weekends. That's actually why I chose it over the café job. The café wanted me on weekday mornings, and that's when I have most of my classes."),
      say("Sam", "Makes sense. Do you get a discount?"),
      say("Lena", "Twenty percent off textbooks, which will save me a lot next semester."),
    ], [
      four("l1-c4-1", "Why did Lena choose the bookshop job?", ["It pays more.", "The hours fit around her classes.", "It is closer to home.", "Her friend works there."], "B", "The café wanted weekday mornings, 'when I have most of my classes'."),
      four("l1-c4-2", "What benefit does the job offer?", ["Free coffee", "A discount on textbooks", "Extra holidays", "Free parking"], "B", "'Twenty percent off textbooks.'"),
    ]),
    listeningSection("m2-announcement", "M2 · Announcement", { Announcer: M_US }, [
      say("Narrator", "Listen to an announcement in the library."),
      say("Announcer", "Good afternoon. This is a reminder that the library will close early today, at six o'clock, for staff training. The twenty-four-hour study room on the ground floor will remain open as usual, and you can still return books using the drop box outside the main entrance. Normal opening hours resume tomorrow. Thank you."),
    ], [
      four("l1-n2-1", "Why is the library closing early?", ["For repairs", "For staff training", "For a public holiday", "For an exam"], "B", "'the library will close early today ... for staff training'."),
      four("l1-n2-2", "What can students still do this evening?", ["Borrow books at the desk", "Use the 24-hour study room", "Speak to a librarian", "Print documents"], "B", "'The twenty-four-hour study room ... will remain open as usual.'"),
    ]),
    listeningSection("m2-talk", "M2 · Academic Talk", { Professor: W_GB }, [
      say("Narrator", "Listen to part of a talk in an earth science class."),
      say("Professor", "Scientists who want to know what Earth's climate was like hundreds of thousands of years ago often turn to an unusual source: ice. In Antarctica and Greenland, snow has fallen and been compressed into ice, layer by layer, for a very long time. By drilling deep into these ice sheets, researchers extract long cylinders called ice cores."),
      say("Professor", "Each layer of an ice core represents a period of time, a bit like the rings of a tree. Near the surface, individual years can often be counted. Deeper down, the layers are squeezed together, and scientists use other methods to estimate their age."),
      say("Professor", "What makes ice cores so valuable is the air trapped inside. As snow turns to ice, tiny bubbles of the atmosphere are sealed in. By analysing these bubbles, researchers can measure the levels of gases such as carbon dioxide at the time the ice formed. The oldest continuous ice core record, from Antarctica, goes back about 800,000 years, and it shows that carbon dioxide levels and temperatures have risen and fallen together throughout that time."),
    ], [
      four("l1-t2-1", "What is the talk mainly about?", ["How glaciers move", "How ice cores reveal information about past climates", "How to drill in Antarctica", "Why Greenland's ice is melting"], "B", "The talk explains what ice cores are and what they show about past climate."),
      four("l1-t2-2", "Why does the professor mention tree rings?", ["To show that trees are older than ice", "To explain how layers represent periods of time", "To describe how cores are drilled", "To compare temperatures"], "B", "Each layer 'represents a period of time, a bit like the rings of a tree'."),
      four("l1-t2-3", "What can scientists measure using air bubbles in the ice?", ["The age of nearby trees", "Past levels of gases such as carbon dioxide", "The thickness of fresh snow", "Past wind speeds"], "B", "'researchers can measure the levels of gases such as carbon dioxide at the time the ice formed'."),
      four("l1-t2-4", "What does the oldest ice core record show?", ["Temperatures stayed the same.", "Carbon dioxide and temperature changed together.", "Carbon dioxide has never been higher.", "The ice melted 800,000 years ago."], "B", "'carbon dioxide levels and temperatures have risen and fallen together'."),
    ]),
  ],
};

const listening2: ExamTest = {
  durationMinutes: 30,
  scoring: "toefl",
  audioFlow: "per-section",
  sections: [
    responsesSection("m1-responses", "M1 · Responses", "l2r", 1, { Woman: W_GB, Man: M_US }, [
      { speaker: "Woman", line: "Excuse me, is this seat taken?", options: ["No, go ahead.", "I took the bus.", "It's a comfortable seat.", "Yes, I'll take it."], answer: "A", why: "It tells her she can sit there." },
      { speaker: "Man", line: "When is the essay due?", options: ["Next Monday, by noon.", "It's about history.", "I'm due to leave.", "About two thousand words."], answer: "A", why: "It answers 'when'." },
      { speaker: "Woman", line: "Can you help me move this table?", options: ["Sure. Which end should I take?", "The table is wooden.", "I moved house last year.", "It's on the table."], answer: "A", why: "It agrees to help." },
      { speaker: "Man", line: "I didn't see you at the meeting yesterday.", options: ["I had a doctor's appointment.", "The meeting room is upstairs.", "I'll see you there.", "It was yesterday afternoon."], answer: "A", why: "It explains the absence." },
      { speaker: "Woman", line: "Which bus goes to the stadium?", options: ["The number twelve, from the stop outside.", "The stadium is very large.", "I prefer trains.", "It went yesterday."], answer: "A", why: "It names the bus." },
      { speaker: "Man", line: "Why is the cafeteria so crowded today?", options: ["There's a free lunch for new students.", "The cafeteria serves pasta.", "I'm not hungry.", "It's on the first floor."], answer: "A", why: "It gives a reason." },
      { speaker: "Woman", line: "Have you decided on your major yet?", options: ["I'm still choosing between economics and history.", "Major roads are busy.", "Yes, I decided to go home.", "It was a major decision."], answer: "A", why: "It answers about choosing a subject." },
      { speaker: "Man", line: "Let me know if you need a ride to the airport.", options: ["Thanks. My flight is at six on Friday.", "The airport is new.", "I rode my bike.", "I need a new suitcase."], answer: "A", why: "It accepts the offer and gives useful detail." },
    ]),
    listeningSection("m1-conversation-1", "M1 · Conversation 1", { Officer: W_US, Student: M_GB }, [
      say("Narrator", "Listen to a conversation between a student and an officer at the financial aid office."),
      say("Officer", "Financial aid office, how can I help?"),
      say("Student", "Hi. I applied for a travel grant to attend a conference in March, but I haven't heard anything back."),
      say("Officer", "Let me look. Your application is here, but it's missing a letter from your supervisor. We can't review it without that."),
      say("Student", "Oh, I didn't know that was required. When's the deadline?"),
      say("Officer", "Applications close this Friday, so if you upload the letter by then, it will be considered."),
    ], [
      four("l2-c1-1", "Why hasn't the student's application been reviewed?", ["He applied too late.", "A letter from his supervisor is missing.", "The conference was cancelled.", "All the grants have been given out."], "B", "'it's missing a letter from your supervisor. We can't review it without that.'"),
      four("l2-c1-2", "What must the student do by Friday?", ["Submit a new application", "Upload his supervisor's letter", "Register for the conference", "Meet the officer"], "B", "'if you upload the letter by then, it will be considered'."),
    ]),
    listeningSection("m1-conversation-2", "M1 · Conversation 2", { Ana: W_AU, Ben: M_US }, [
      say("Narrator", "Listen to a conversation between two students."),
      say("Ana", "Are you joining the photography club this year?"),
      say("Ben", "I want to, but the membership fee went up to forty dollars."),
      say("Ana", "True, but it includes free use of the club's cameras and lenses, so you won't need to buy your own lens."),
      say("Ben", "Oh, I didn't know that. That actually makes it cheaper for me."),
    ], [
      four("l2-c2-1", "What is Ben's concern?", ["The meeting times", "The cost of membership", "His photography skills", "The club's location"], "B", "'the membership fee went up to forty dollars'."),
      four("l2-c2-2", "What changes Ben's mind?", ["A student discount", "Members can use the club's equipment", "His friend is joining", "The fee was reduced"], "B", "Membership 'includes free use of the club's cameras and lenses'."),
    ]),
    listeningSection("m1-announcement", "M1 · Announcement", { Announcer: M_GB }, [
      say("Narrator", "Listen to an announcement on campus."),
      say("Announcer", "Attention, all students. Because of road works on College Avenue, the campus shuttle bus will not stop outside the student union from Monday to Wednesday next week. The temporary stop will be on Park Street, opposite the sports centre. Buses will run every fifteen minutes instead of every ten, so please allow extra time."),
    ], [
      four("l2-n1-1", "Where will the temporary bus stop be?", ["Outside the student union", "On Park Street", "At the sports centre entrance", "On College Avenue"], "B", "'The temporary stop will be on Park Street, opposite the sports centre.'"),
      four("l2-n1-2", "What change will students notice?", ["Free tickets", "Buses running less often", "A new route to town", "A late-night service"], "B", "'every fifteen minutes instead of every ten'."),
    ]),
    listeningSection("m1-talk", "M1 · Academic Talk", { Professor: M_US }, [
      say("Narrator", "Listen to part of a talk in an urban planning class."),
      say("Professor", "Many cities around the world have streets laid out in a regular grid. This idea is very old. Archaeologists have found grid plans in cities in the Indus Valley that are more than four thousand years old, and the ancient Greek planner Hippodamus is often credited with promoting grids in the fifth century BCE."),
      say("Professor", "Grids have practical advantages. They make it easy to divide land into equal plots for sale, and they make navigation simple: if you know the street numbers, you can find your way. That's one reason grids were popular in fast-growing North American cities in the nineteenth century."),
      say("Professor", "But grids aren't perfect. A strict grid ignores the natural landscape, so streets can run straight up steep hills, as they famously do in San Francisco. Some planners also argue that long, straight streets encourage drivers to go faster, making them less safe for pedestrians."),
    ], [
      four("l2-t1-1", "What is the talk mainly about?", ["The history and the strengths and weaknesses of grid street plans", "How to design safe roads", "The archaeology of the Indus Valley", "Why San Francisco is hilly"], "A", "It covers where grids come from, their advantages and their problems."),
      four("l2-t1-2", "Why does the professor mention the Indus Valley?", ["To show that grid plans are a very old idea", "To describe a modern city", "To discuss river transport", "To compare climates"], "A", "Grid plans there are 'more than four thousand years old'."),
      four("l2-t1-3", "What is one advantage of a grid?", ["It makes land easy to divide into equal plots.", "It avoids steep hills.", "It reduces traffic.", "It makes buildings cheaper."], "A", "'They make it easy to divide land into equal plots for sale.'"),
      four("l2-t1-4", "Why does the professor mention San Francisco?", ["As an example of a grid that ignores the landscape", "As a city without a grid", "As a city that is safe for pedestrians", "As the first city to use a grid"], "A", "Streets there 'run straight up steep hills'."),
    ]),
    responsesSection("m2-responses", "M2 · Responses", "l2s", 19, { Woman: W_US, Man: M_AU }, [
      { speaker: "Woman", line: "Are you still using the stapler?", options: ["No, you can take it.", "I stapled my report.", "It's a red stapler.", "Yes, I still live here."], answer: "A", why: "It answers whether she can have it." },
      { speaker: "Man", line: "How did your interview go?", options: ["Better than I expected, I think.", "It was at three o'clock.", "I'll interview you next.", "I went by train."], answer: "A", why: "'How did it go?' asks about the result." },
      { speaker: "Woman", line: "Did you remember to book the study room?", options: ["Oh no, I completely forgot.", "The room has six chairs.", "I'll remember you.", "I booked a flight."], answer: "A", why: "It answers whether he booked it." },
      { speaker: "Man", line: "Wasn't the deadline extended?", options: ["Only for students in the evening class.", "The line was very long.", "Yes, it's dead.", "I extended my visa."], answer: "A", why: "It clarifies who the extension applies to." },
      { speaker: "Woman", line: "I think I left my umbrella in the lecture hall.", options: ["Let's check the lost and found.", "It's raining hard.", "The lecture was long.", "I left early too."], answer: "A", why: "It helps solve the problem." },
      { speaker: "Man", line: "Do you mind if I record the lecture?", options: ["Go ahead, as long as it's for your own use.", "The record is broken.", "I don't mind the lecture.", "It lasts an hour."], answer: "A", why: "It gives permission." },
      { speaker: "Woman", line: "How long have you been learning Spanish?", options: ["About two years now.", "Since it's long.", "In Spain.", "For my trip next month."], answer: "A", why: "'How long' asks about a period of time." },
      { speaker: "Man", line: "The vending machine took my money again.", options: ["You should report it at the front desk.", "I'd like a snack.", "It's a new machine.", "Money is tight."], answer: "A", why: "It suggests what to do." },
    ]),
    listeningSection("m2-conversation-1", "M2 · Conversation 1", { Librarian: W_GB, Student: M_AU }, [
      say("Narrator", "Listen to a conversation between a student and a librarian."),
      say("Librarian", "Can I help you find something?"),
      say("Student", "Yes, I need a book for my sociology class, but the catalogue says all three copies are checked out."),
      say("Librarian", "Let's see. There's an electronic version available. You can read it online with your student login, though you can't download it."),
      say("Student", "That's fine. Can I print pages from it?"),
      say("Librarian", "Up to twenty pages, yes."),
    ], [
      four("l2-c3-1", "What is the student's problem?", ["He has lost a library book.", "All printed copies of a book are on loan.", "He forgot his student login.", "The library is closing."], "B", "'all three copies are checked out'."),
      four("l2-c3-2", "What is true about the electronic version?", ["It can be downloaded.", "It can be read online but not downloaded.", "It costs money.", "It can only be read in the library."], "B", "'You can read it online ... though you can't download it.'"),
    ]),
    listeningSection("m2-conversation-2", "M2 · Conversation 2", { Kim: W_US, Raj: M_GB }, [
      say("Narrator", "Listen to a conversation between two students."),
      say("Kim", "Are you going on the geology field trip on Saturday?"),
      say("Raj", "Yes, but I'm worried about the weather. The forecast says rain."),
      say("Kim", "The professor said it'll go ahead unless there's a storm warning. Just bring waterproof boots and a jacket."),
      say("Raj", "Good to know. What time does the bus leave?"),
      say("Kim", "Seven thirty, from the main gate."),
    ], [
      four("l2-c4-1", "What is Raj worried about?", ["The cost of the trip", "The weather", "Missing the bus", "His geology grade"], "B", "'I'm worried about the weather. The forecast says rain.'"),
      four("l2-c4-2", "When would the trip be cancelled?", ["If it rains", "If there is a storm warning", "If fewer than ten students go", "If the bus is late"], "B", "'it'll go ahead unless there's a storm warning'."),
    ]),
    listeningSection("m2-announcement", "M2 · Announcement", { Announcer: W_AU }, [
      say("Narrator", "Listen to an announcement about the Writing Centre."),
      say("Announcer", "Hello, everyone. The Writing Centre is now offering online appointments in addition to in-person sessions. Appointments last thirty minutes, and you can book up to two per week through the student portal. Please upload your draft at least one day before your appointment, so the tutor can read it in advance."),
    ], [
      four("l2-n2-1", "What is new at the Writing Centre?", ["Longer appointments", "Online appointments", "Weekend opening", "Group workshops"], "B", "'now offering online appointments in addition to in-person sessions'."),
      four("l2-n2-2", "What should students do before an appointment?", ["Pay a booking fee", "Upload their draft at least a day before", "Email the tutor", "Print their essay"], "B", "'upload your draft at least one day before your appointment'."),
    ]),
    listeningSection("m2-talk", "M2 · Academic Talk", { Professor: W_US }, [
      say("Narrator", "Listen to part of a talk in a biology class."),
      say("Professor", "Every autumn, the leaves of many trees turn yellow, orange and red. To understand why, we need to start with chlorophyll, the green pigment that plants use to capture energy from sunlight. During the growing season, leaves produce so much chlorophyll that its green colour hides the other pigments."),
      say("Professor", "As days get shorter and cooler, trees stop producing chlorophyll, and what's left breaks down. The yellow and orange pigments, called carotenoids, were there all along. They simply become visible once the green fades."),
      say("Professor", "Red is different. Red pigments, called anthocyanins, are actually produced in autumn. Scientists think they may protect leaves from sunlight damage while the tree recovers nutrients from them before they fall. Sunny days and cool nights tend to produce the brightest reds, which is why the colours vary from year to year."),
    ], [
      four("l2-t2-1", "What is the talk mainly about?", ["How trees grow new leaves", "Why leaves change colour in autumn", "How plants capture sunlight", "Why some trees keep their leaves"], "B", "The talk explains the pigments behind autumn colours."),
      four("l2-t2-2", "What happens to the yellow and orange pigments in autumn?", ["They are produced for the first time.", "They become visible when the green fades.", "They break down quickly.", "They turn red."], "B", "They 'were there all along. They simply become visible once the green fades.'"),
      four("l2-t2-3", "What is different about red pigments?", ["They are produced in autumn.", "They are present all year.", "They capture sunlight for energy.", "They appear only in evergreen trees."], "A", "'Red pigments ... are actually produced in autumn.'"),
      four("l2-t2-4", "Why do autumn colours vary from year to year?", ["Because of the weather, such as sunny days and cool nights", "Because trees get older", "Because of differences in soil", "Because of the amount of rain in spring"], "A", "'Sunny days and cool nights tend to produce the brightest reds.'"),
    ]),
  ],
};

// ─── Test 3 ─────────────────────────────────────────────────────────────────

const reading3: ExamTest = {
  durationMinutes: 30,
  scoring: "toefl",
  sections: [
    {
      id: "m1-words",
      title: "M1 · Complete the Words",
      groups: [
        completeTheWords(
          "r3a",
          "Volcanoes form where molten rock reaches the surface of the Earth. Most {vol|canoes} are found {al|ong} the edges of {tecto|nic} plates, {wh|ere} the Earth's {cr|ust} is {wea|kest}. When {press|ure} builds {u|p}, gas and {mag|ma} can {esc|ape} violently. Scientists monitor active volcanoes to warn nearby communities.",
        ),
      ],
    },
    passage("m1-daily-1", "M1 · Daily Life 1", "Campus Gym: New Booking System", [
      "From September 1, all gym sessions must be booked through the university app, up to 48 hours in advance. Each session lasts 90 minutes.",
      "Students who book a session but do not attend three times in one month will not be able to make bookings for two weeks. Walk-in visits are still possible between 6 and 8 a.m., when the gym is usually quiet.",
    ], [
      choose([
        four("r3-d1-1", "How far in advance can gym sessions be booked?", ["Up to 48 hours", "Up to one week", "Up to 90 minutes", "Only on the same day"], "A", "Sessions 'must be booked through the university app, up to 48 hours in advance'."),
        four("r3-d1-2", "What happens to students who miss three booked sessions in a month?", ["They pay a fine.", "They cannot make bookings for two weeks.", "They lose their membership.", "They must attend a training session."], "B", "They 'will not be able to make bookings for two weeks'."),
        four("r3-d1-3", "When can students use the gym without booking?", ["Between 6 and 8 a.m.", "At weekends only", "After 8 p.m.", "Never"], "A", "'Walk-in visits are still possible between 6 and 8 a.m.'"),
      ]),
    ]),
    passage("m1-daily-2", "M1 · Daily Life 2", "Message from Maya", [
      "Hi Priya, the landlord emailed to say a plumber is coming on Wednesday between 1 and 3 to fix the kitchen tap. One of us needs to be home to let him in. I have a lab then. Could you be there? If not, I'll ask the landlord to change the time. Also, the electricity bill came: it's $84, so $42 each. Maya",
    ], [
      choose([
        four("r3-d2-1", "Why is Maya writing to Priya?", ["To ask her to be home for the plumber", "To complain about the landlord", "To invite her to a lab", "To ask her to fix the tap"], "A", "'One of us needs to be home to let him in ... Could you be there?'"),
        four("r3-d2-2", "How much does Priya owe for electricity?", ["$42", "$84", "$21", "Nothing"], "A", "'it's $84, so $42 each'."),
      ]),
    ]),
    passage("m1-academic", "M1 · Academic Passage", "Measuring Time", [
      "For most of history, people measured time using the sun. Sundials, which use the shadow cast by a pointer, were used in ancient Egypt more than 3,000 years ago. Their obvious weakness was that they did not work at night or on cloudy days, so people also used water clocks, which measured time by the steady flow of water from one container to another.",
      "Mechanical clocks appeared in European towns in the late thirteenth century. Early versions were inaccurate, often gaining or losing fifteen minutes a day, and many had no minute hand at all. Accuracy improved dramatically in 1656, when the Dutch scientist Christiaan Huygens built the first pendulum clock, which kept time to within about a minute a day.",
      "Precise timekeeping became essential for navigation at sea. To calculate their longitude, sailors needed to know the exact time at their home port while far from land. In the eighteenth century, the English clockmaker John Harrison built a series of marine clocks accurate enough to solve this problem, despite the movement of ships and changes in temperature.",
    ], [
      choose([
        four("r3-a1-1", "What was the main weakness of sundials?", ["They were too expensive.", "They did not work at night or on cloudy days.", "They had no minute hand.", "They needed water."], "B", "'they did not work at night or on cloudy days'."),
        four("r3-a1-2", "How did water clocks measure time?", ["By the flow of water from one container to another", "By the position of the stars", "By a swinging pendulum", "By the sun's shadow"], "A", "They 'measured time by the steady flow of water from one container to another'."),
        four("r3-a1-3", "What did Huygens's pendulum clock improve?", ["Its size", "Its accuracy", "Its price", "Its appearance"], "B", "'Accuracy improved dramatically ... within about a minute a day.'"),
        four("r3-a1-4", "Why did sailors need accurate clocks?", ["To calculate their longitude", "To know when to eat", "To measure the depth of the sea", "To predict the weather"], "A", "'To calculate their longitude, sailors needed to know the exact time at their home port.'"),
        four("r3-a1-5", "The word \"essential\" in the passage is closest in meaning to", ["necessary", "expensive", "popular", "difficult"], "A", "Precise timekeeping became essential, that is necessary, because navigation depended on it."),
      ]),
    ]),
    {
      id: "m2-words",
      title: "M2 · Complete the Words",
      groups: [
        completeTheWords(
          "r3b",
          "Honey never really spoils if it is stored correctly. Archaeologists {ha|ve} found pots of {hon|ey} in ancient {Egyp|tian} tombs that {we|re} still {ed|ible}. Honey {cont|ains} very {lit|tle} water, {a|nd} it is {sli|ghtly} acidic, {wh|ich} prevents bacteria from growing. This is why honey has been used to preserve food for centuries.",
        ),
      ],
    },
    passage("m2-daily-1", "M2 · Daily Life 1", "Notice: Water Shut-Off in Block C", [
      "Water to all apartments in Block C will be turned off on Thursday from 9 a.m. to 1 p.m. while pipes are replaced. Please store some water for drinking and cooking beforehand. Bottled water will be available free of charge at the building office.",
      "If the work finishes early, the water will be turned back on and residents will be notified by text message. Questions should be directed to the maintenance office, not the front desk.",
    ], [
      choose([
        four("r3-d3-1", "Why will the water be turned off?", ["Pipes are being replaced.", "The building is being painted.", "There is a water shortage.", "The tanks are being cleaned."], "A", "'while pipes are replaced'."),
        four("r3-d3-2", "What will residents be offered?", ["A reduction in rent", "Free bottled water", "A hotel room", "Free meals"], "B", "'Bottled water will be available free of charge at the building office.'"),
        four("r3-d3-3", "Who should residents contact with questions?", ["The front desk", "The maintenance office", "Their neighbours", "The water company"], "B", "'Questions should be directed to the maintenance office, not the front desk.'"),
      ]),
    ]),
    passage("m2-daily-2", "M2 · Daily Life 2", "Campus Film Night", [
      "This Friday at 7 p.m. in the Student Union, we're showing an award-winning documentary about ocean exploration. Entry is free for students with ID; guests pay $5. Seats are limited to 120, so arrive early. Popcorn will be sold at the door, and all money raised goes to the marine conservation club.",
    ], [
      choose([
        four("r3-d4-1", "How much do guests who are not students pay?", ["$5", "Nothing", "$12", "$120"], "A", "'Entry is free for students with ID; guests pay $5.'"),
        four("r3-d4-2", "Where does the money from popcorn sales go?", ["The Student Union", "The marine conservation club", "The film makers", "A local cinema"], "B", "'all money raised goes to the marine conservation club'."),
      ]),
    ]),
    passage("m2-academic", "M2 · Academic Passage", "Why Languages Disappear", [
      "Linguists estimate that around 7,000 languages are spoken in the world today, but many are in danger. Roughly 40 per cent have fewer than 1,000 speakers, and some experts predict that half of the world's languages could disappear by the end of this century.",
      "Languages rarely vanish suddenly. More often, a community gradually shifts to a more widely spoken, dominant language, usually because it offers better access to education, jobs and government services. Parents may choose to speak the dominant language with their children, hoping to give them more opportunities, and within a few generations no young people speak the original language fluently.",
      "Revival is possible but difficult. One well-known example is Hebrew, which was used mainly for religious and written purposes for centuries before becoming an everyday spoken language again in the nineteenth and twentieth centuries. More recently, communities have used immersion schools, in which children are taught entirely in the endangered language, and have recorded elderly speakers to create dictionaries and online courses.",
    ], [
      choose([
        four("r3-a2-1", "About what share of the world's languages have fewer than 1,000 speakers?", ["10 per cent", "40 per cent", "50 per cent", "70 per cent"], "B", "'Roughly 40 per cent have fewer than 1,000 speakers.'"),
        four("r3-a2-2", "Why do communities usually shift to another language?", ["It is easier to learn.", "It offers better access to education, jobs and services.", "Governments ban the original language.", "The original language has no written form."], "B", "'because it offers better access to education, jobs and government services'."),
        four("r3-a2-3", "The word \"dominant\" in the passage is closest in meaning to", ["most widely used and powerful", "oldest", "most beautiful", "hardest to learn"], "A", "The dominant language is the more widely spoken, more powerful one in the community."),
        four("r3-a2-4", "Why does the author mention Hebrew?", ["As an example of a language that disappeared", "As an example of a successful revival", "To show that religious languages are endangered", "To compare it with English"], "B", "Hebrew became 'an everyday spoken language again'."),
        four("r3-a2-5", "What happens in an immersion school?", ["Children learn several languages at once.", "Children are taught entirely in the endangered language.", "Adults record dictionaries.", "Lessons are given online only."], "B", "'children are taught entirely in the endangered language'."),
      ]),
    ]),
  ],
};

const listening3: ExamTest = {
  durationMinutes: 30,
  scoring: "toefl",
  audioFlow: "per-section",
  sections: [
    responsesSection("m1-responses", "M1 · Responses", "l3r", 1, { Woman: W_US, Man: M_AU }, [
      { speaker: "Woman", line: "Could you lend me your notes from Monday's lecture?", options: ["Sure, I'll email them to you tonight.", "The lecture is on Monday.", "I lent my car to my brother.", "They're very long notes."], answer: "A", why: "It agrees to the request." },
      { speaker: "Man", line: "How long does it take to get to the airport from here?", options: ["About forty minutes by train.", "It's a long airport.", "I've been there before.", "The flight leaves at noon."], answer: "A", why: "'How long' asks about time taken." },
      { speaker: "Woman", line: "I'm not sure whether to take Spanish or French next term.", options: ["Which one fits your schedule better?", "The term starts in September.", "I'm sure it's in French.", "They speak Spanish in Mexico."], answer: "A", why: "It helps her decide." },
      { speaker: "Man", line: "Has anyone seen my blue jacket?", options: ["I think you left it in the library.", "Blue is my favourite colour.", "I've seen that film.", "The jacket was expensive."], answer: "A", why: "It tells him where the jacket is." },
      { speaker: "Woman", line: "The dining hall is serving pizza tonight.", options: ["Great, I'll meet you there at six.", "I served on the committee.", "Pizza comes from Italy.", "The hall is very large."], answer: "A", why: "It responds to the news with a plan." },
      { speaker: "Man", line: "Why weren't you in class this morning?", options: ["My bus broke down on the way.", "The class is in the morning.", "I wasn't in the photo.", "Because it's Thursday."], answer: "A", why: "It gives a reason for missing class." },
      { speaker: "Woman", line: "Do you think it will rain this afternoon?", options: ["The forecast says it should stay dry.", "I think it rained yesterday.", "The afternoon class is cancelled.", "I don't have a raincoat to sell."], answer: "A", why: "It answers the question about the weather." },
      { speaker: "Man", line: "Would you like to join our study group?", options: ["I'd love to. When do you meet?", "I joined the gym last week.", "Studying is hard.", "The group was large."], answer: "A", why: "It accepts the invitation." },
    ]),
    listeningSection("m1-conversation-1", "M1 · Conversation 1", { Student: M_US, Technician: W_GB }, [
      say("Narrator", "Listen to a conversation between a student and a technician at the IT help desk."),
      say("Student", "Hi. I can't log in to my university email. It says my password has expired."),
      say("Technician", "That happens every six months. You can reset it yourself on the IT portal, but you'll need the code we send to your phone."),
      say("Student", "The problem is, I changed my phone number last month."),
      say("Technician", "Then I'll update your number here. Can I see your student ID? Thanks. Done. Try the reset again now. The code should arrive in a minute."),
    ], [
      four("l3-c1-1", "What is the student's problem?", ["His password has expired.", "He lost his student ID.", "His phone is broken.", "He forgot his email address."], "A", "'It says my password has expired.'"),
      four("l3-c1-2", "Why couldn't the student reset his password himself?", ["The IT portal was down.", "The code would go to his old phone number.", "He didn't know his student number.", "He needed a manager's permission."], "B", "He changed his phone number, and the reset code is sent to the phone on record."),
    ]),
    listeningSection("m1-conversation-2", "M1 · Conversation 2", { Woman: W_AU, Man: M_US }, [
      say("Narrator", "Listen to a conversation between two students."),
      say("Woman", "Did you get tickets for the jazz concert on Saturday?"),
      say("Man", "No, they sold out in an hour. But the band is doing an extra afternoon show on Sunday. Tickets go on sale tomorrow at ten."),
      say("Woman", "Sunday afternoon is fine for me. Can you try to get two? I'll pay you back."),
      say("Man", "Sure. I'll set an alarm."),
    ], [
      four("l3-c2-1", "Why didn't the man get tickets for Saturday?", ["They were too expensive.", "They sold out very quickly.", "He forgot to buy them.", "The concert was cancelled."], "B", "'they sold out in an hour'."),
      four("l3-c2-2", "What will the man do tomorrow?", ["Go to the Saturday concert", "Try to buy tickets for the Sunday show", "Ask for a refund", "Pay the woman back"], "B", "Sunday tickets 'go on sale tomorrow at ten', and he agrees to try to get two."),
    ]),
    listeningSection("m1-announcement", "M1 · Announcement", { Announcer: M_AU }, [
      say("Narrator", "Listen to an announcement on campus."),
      say("Announcer", "Attention, students. The library's annual book sale begins next Monday and runs for one week. All books cost one dollar, and paperback novels are three for two dollars. Payment is by card only. Any books not sold by Friday will be donated to local schools."),
    ], [
      four("l3-n1-1", "How much does a single book cost?", ["One dollar", "Two dollars", "Three dollars", "Nothing"], "A", "'All books cost one dollar.'"),
      four("l3-n1-2", "What will happen to books that are not sold?", ["They will be thrown away.", "They will be donated to local schools.", "They will go back on the library shelves.", "They will be sold online."], "B", "'Any books not sold by Friday will be donated to local schools.'"),
    ]),
    listeningSection("m1-talk", "M1 · Academic Talk", { Professor: W_US }, [
      say("Narrator", "Listen to part of a talk in a biology class."),
      say("Professor", "Some animals have found remarkable ways to sleep. Dolphins, for example, must come to the surface regularly to breathe, so they cannot fall completely unconscious the way we do. Instead, they rest one half of the brain at a time while the other half stays alert. This is called unihemispheric sleep. The eye connected to the awake half often stays open, helping the dolphin watch for predators and stay in contact with its group."),
      say("Professor", "Some birds do the same thing. Ducks sleeping at the edge of a group tend to keep one eye open, facing outward, while ducks in the middle are more likely to sleep with both eyes closed. In other words, they adjust how deeply they sleep according to how exposed they are to danger."),
      say("Professor", "Researchers have even recorded frigatebirds sleeping while they fly. During flights lasting several days over the ocean, these birds slept for only about forty minutes a day in total, mostly in bursts of a few seconds, and often with one half of the brain at a time."),
    ], [
      four("l3-t1-1", "What is the talk mainly about?", ["Unusual ways some animals sleep", "How dolphins communicate", "Why birds migrate", "How much sleep humans need"], "A", "The talk describes dolphins, ducks and frigatebirds sleeping with half the brain."),
      four("l3-t1-2", "Why can't dolphins sleep completely?", ["They must stay with their group.", "They need to come to the surface to breathe.", "Their eyes cannot close.", "The water is too cold."], "B", "'Dolphins ... must come to the surface regularly to breathe.'"),
      four("l3-t1-3", "What do ducks at the edge of a group do?", ["Sleep with both eyes closed", "Keep one eye open, facing outward", "Stay awake all night", "Move to the middle"], "B", "They 'keep one eye open, facing outward'."),
      four("l3-t1-4", "What did researchers find about frigatebirds?", ["They do not sleep at all.", "They sleep very little while flying.", "They sleep only on land.", "They sleep for hours at a time."], "B", "They 'slept for only about forty minutes a day in total' during flights."),
    ]),
    responsesSection("m2-responses", "M2 · Responses", "l3s", 19, { Woman: W_GB, Man: M_US }, [
      { speaker: "Man", line: "I can't believe how expensive textbooks are this year.", options: ["Have you checked the library for copies?", "The book is about economics.", "This year is almost over.", "I believe you."], answer: "A", why: "It offers a helpful suggestion." },
      { speaker: "Woman", line: "Which room is the chemistry exam in?", options: ["It's in the main hall, not the lab.", "Chemistry is difficult.", "The exam lasts two hours.", "I'm in room twelve at home."], answer: "A", why: "It answers 'which room'." },
      { speaker: "Man", line: "Would you rather walk or take the bus?", options: ["Let's walk. It's a nice day.", "I walked yesterday too.", "The bus is blue.", "Rather than what?"], answer: "A", why: "It chooses between the two options." },
      { speaker: "Woman", line: "You've finished the whole report already?", options: ["Yes, I worked on it all weekend.", "The report is about climate.", "Already is a useful word.", "The report has five pages."], answer: "A", why: "It confirms and explains." },
      { speaker: "Man", line: "Is the professor's office hour still on Wednesday?", options: ["It moved to Thursday this week.", "The professor teaches history.", "It lasts one hour.", "Wednesday is a busy day."], answer: "A", why: "It answers whether the day has changed." },
      { speaker: "Woman", line: "I think I'm getting a cold.", options: ["You should rest and drink plenty of water.", "It's cold outside.", "I got it yesterday.", "The window is open."], answer: "A", why: "It responds with sensible advice." },
      { speaker: "Man", line: "Did you hear back from the internship you applied for?", options: ["Not yet, but they said they'd reply by Friday.", "I applied some cream.", "My back hurts.", "The internship is in Boston."], answer: "A", why: "It answers whether there has been a reply." },
      { speaker: "Woman", line: "Can I borrow your calculator for the test?", options: ["Sure, but I need it back after class.", "The test is tomorrow.", "I calculated the total.", "It's a scientific calculator."], answer: "A", why: "It agrees to lend it." },
    ]),
    listeningSection("m2-conversation-1", "M2 · Conversation 1", { Adviser: W_GB, Student: M_AU }, [
      say("Narrator", "Listen to a conversation between a student and a career adviser."),
      say("Adviser", "So, you're interested in summer internships?"),
      say("Student", "Yes, in marketing. But most applications ask for a portfolio, and I don't have one."),
      say("Adviser", "A portfolio doesn't have to be work for a company. You could include projects from your courses, or the social media posts you made for the drama club."),
      say("Student", "Oh, I hadn't thought of that."),
      say("Adviser", "And there's a portfolio workshop here next Tuesday. I'd recommend signing up."),
    ], [
      four("l3-c3-1", "What is the student worried about?", ["He doesn't have a portfolio.", "He missed the application deadline.", "He doesn't like marketing.", "He has no time for an internship."], "A", "'most applications ask for a portfolio, and I don't have one'."),
      four("l3-c3-2", "What does the adviser recommend?", ["Applying for a different job", "Attending a portfolio workshop", "Joining the drama club", "Paying for a design course"], "B", "'there's a portfolio workshop here next Tuesday. I'd recommend signing up.'"),
    ]),
    listeningSection("m2-conversation-2", "M2 · Conversation 2", { Man: M_GB, Woman: W_US }, [
      say("Narrator", "Listen to a conversation between two students."),
      say("Man", "I'm moving out of the dorm next month, into an apartment with two friends."),
      say("Woman", "Nice! Is it far from campus?"),
      say("Man", "About twenty minutes by bike. And it's cheaper than the dorm, even after paying for electricity."),
      say("Woman", "What about furniture?"),
      say("Man", "It's furnished, except for the beds, so we each have to buy one."),
    ], [
      four("l3-c4-1", "Why is the man moving?", ["The apartment is closer to campus.", "The apartment is cheaper than the dorm.", "His friends asked him to.", "The dorm is closing."], "B", "'it's cheaper than the dorm, even after paying for electricity'."),
      four("l3-c4-2", "What does the man need to buy?", ["A bicycle", "A bed", "A desk", "Kitchen equipment"], "B", "'It's furnished, except for the beds, so we each have to buy one.'"),
    ]),
    listeningSection("m2-announcement", "M2 · Announcement", { Announcer: W_GB }, [
      say("Narrator", "Listen to an announcement in a student residence."),
      say("Announcer", "This is an announcement for all residents of North Hall. The fire alarm system will be tested tomorrow between ten and eleven a.m. You do not need to leave the building during the test. However, if the alarm sounds at any other time, please leave the building immediately. Also, the laundry room will reopen on Thursday after repairs."),
    ], [
      four("l3-n2-1", "What should residents do during the alarm test?", ["Stay in the building", "Leave the building immediately", "Go to the laundry room", "Call the fire service"], "A", "'You do not need to leave the building during the test.'"),
      four("l3-n2-2", "What will happen on Thursday?", ["The alarm will be tested again.", "The laundry room will reopen.", "Residents must move out.", "Repairs will begin."], "B", "'the laundry room will reopen on Thursday after repairs'."),
    ]),
    listeningSection("m2-talk", "M2 · Academic Talk", { Professor: M_GB }, [
      say("Narrator", "Listen to part of a talk in an economics class."),
      say("Professor", "In the 1950s, loading a cargo ship was slow and expensive. Goods were packed in sacks, barrels and crates of different sizes, and teams of dock workers loaded them one by one. A ship could spend a week or more in port being loaded and unloaded."),
      say("Professor", "In 1956, an American trucking businessman, Malcolm McLean, sent a ship carrying fifty-eight standard metal containers from New Jersey to Texas. The idea was simple: goods were packed into containers at the factory, and the same containers could be moved between trucks, trains and ships by crane without ever being opened."),
      say("Professor", "The effects were dramatic. Loading costs fell by more than ninety per cent, and ships could be turned around in hours rather than days. Theft also fell, because goods stayed sealed inside the containers. Over the following decades, standard container sizes were agreed internationally, which meant any port in the world could handle containers from any other."),
      say("Professor", "Many economists argue that the container did as much to drive globalisation as trade agreements did, because it made shipping goods around the world so cheap."),
    ], [
      four("l3-t2-1", "What is the talk mainly about?", ["How the shipping container changed world trade", "The history of trade agreements", "Working conditions for dock workers", "The building of new ports"], "A", "The talk explains the container's invention and its effects on trade."),
      four("l3-t2-2", "What was the problem with shipping before containers?", ["Ships were too small.", "Loading was slow and expensive.", "There were no cranes.", "Goods could not be sent abroad."], "B", "'loading a cargo ship was slow and expensive'."),
      four("l3-t2-3", "Why did theft fall?", ["Ports hired more guards.", "Goods stayed sealed inside containers.", "Ships spent longer at sea.", "Containers were made of metal."], "B", "'Theft also fell, because goods stayed sealed inside the containers.'"),
      four("l3-t2-4", "Why were international size standards important?", ["They made containers cheaper to build.", "Any port could handle containers from any other.", "They allowed bigger ships.", "They reduced the number of dock workers."], "B", "'any port in the world could handle containers from any other'."),
    ]),
  ],
};

export type ToeflTest = {
  section: "reading" | "listening";
  number: number;
  title: string;
  description: string;
  topics: string[];
  test: ExamTest;
};

export const toeflTests: ToeflTest[] = [
  {
    section: "reading",
    number: 1,
    title: "TOEFL Reading Practice Test 1 (2026 Format)",
    description: "TOEFL iBT Reading in the January 2026 format: Complete the Words, Read in Daily Life and Read an Academic Passage, in two modules. 40 questions.",
    topics: ["paper money", "migrating birds", "origins of agriculture"],
    test: reading1,
  },
  {
    section: "reading",
    number: 2,
    title: "TOEFL Reading Practice Test 2 (2026 Format)",
    description: "TOEFL iBT Reading in the January 2026 format: Complete the Words, Read in Daily Life and Read an Academic Passage, in two modules. 40 questions.",
    topics: ["coffee", "octopus camouflage", "urban heat islands"],
    test: reading2,
  },
  {
    section: "listening",
    number: 1,
    title: "TOEFL Listening Practice Test 1 (2026 Format)",
    description: "TOEFL iBT Listening in the January 2026 format, with audio: Listen and Choose a Response, conversations, announcements and academic talks, in two modules. 36 questions.",
    topics: ["campus conversations", "yawning", "ice cores"],
    test: listening1,
  },
  {
    section: "listening",
    number: 2,
    title: "TOEFL Listening Practice Test 2 (2026 Format)",
    description: "TOEFL iBT Listening in the January 2026 format, with audio: Listen and Choose a Response, conversations, announcements and academic talks, in two modules. 36 questions.",
    topics: ["campus services", "grid cities", "autumn leaves"],
    test: listening2,
  },
  {
    section: "reading",
    number: 3,
    title: "TOEFL Reading Practice Test 3 (2026 Format)",
    description: "TOEFL iBT Reading in the January 2026 format: Complete the Words, Read in Daily Life and Read an Academic Passage, in two modules. 40 questions.",
    topics: ["volcanoes", "history of timekeeping", "endangered languages"],
    test: reading3,
  },
  {
    section: "listening",
    number: 3,
    title: "TOEFL Listening Practice Test 3 (2026 Format)",
    description: "TOEFL iBT Listening in the January 2026 format, with audio: Listen and Choose a Response, conversations, announcements and academic talks, in two modules. 36 questions.",
    topics: ["campus life", "animal sleep", "shipping containers"],
    test: listening3,
  },
];
