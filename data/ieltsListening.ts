// Original IELTS Listening practice tests in the official format: four parts,
// ten questions each. Recordings are read aloud by the browser from these scripts.
// Not taken from any IELTS or Cambridge material.
import type { ExamAudioLine, ExamGroup, ExamMap, ExamQuestion, ExamTest, ExamVoice } from "@/lib/exam";

const q = (id: string, prompt: string, answer: string | string[], explanation: string): ExamQuestion => ({
  id,
  prompt,
  answer,
  explanation,
});

const abc = (id: string, prompt: string, options: [string, string, string], answer: "A" | "B" | "C", explanation: string): ExamQuestion => ({
  id,
  prompt,
  answer,
  explanation,
  options: options.map((text, index) => ({ id: "ABC"[index], text })),
});

const choose = (questions: ExamQuestion[]): ExamGroup => ({
  type: "mcq",
  instructions: "Choose the correct letter, A, B or C.",
  questions,
});

const notes = (title: string, questions: ExamQuestion[], oneWord = false): ExamGroup => ({
  type: "completion",
  instructions: oneWord ? "Complete the notes below." : "Complete the form below.",
  title,
  wordLimit: oneWord ? 1 : 2,
  limitText: oneWord ? "ONE WORD ONLY" : "NO MORE THAN TWO WORDS AND/OR A NUMBER",
  questions,
});

const NARRATOR: ExamVoice = { gender: "male", accent: "en-GB" };

// Script helpers: `say("Name", "...")` and `wait(seconds)`.
const say = (speaker: string, text: string): ExamAudioLine => ({ speaker, text });
const wait = (pause: number): ExamAudioLine => ({ pause });
const intro = (part: number, text: string, from: number, to: number): ExamAudioLine[] => [
  say("Narrator", `Part ${part}. ${text} First, you have some time to look at questions ${from} to ${to}.`),
  wait(30),
  say("Narrator", `Now listen carefully and answer questions ${from} to ${to}.`),
];
const outro = (part: number): ExamAudioLine[] => [
  say("Narrator", `That is the end of Part ${part}. You now have some time to check your answers.`),
  wait(30),
];

// ─── Test 1 ─────────────────────────────────────────────────────────────────

const farmMap: ExamMap = {
  width: 420,
  height: 330,
  compass: true,
  features: [
    { label: "", x: 195, y: 40, w: 30, h: 255, shape: "path" },
    { label: "Duck pond", x: 160, y: 135, w: 100, h: 60, shape: "ellipse" },
    { label: "Main entrance", x: 160, y: 295, w: 100, h: 26 },
  ],
  spots: [
    { id: "C", x: 115, y: 255 },
    { id: "F", x: 305, y: 255 },
    { id: "A", x: 100, y: 165 },
    { id: "G", x: 320, y: 165 },
    { id: "B", x: 80, y: 62 },
    { id: "E", x: 210, y: 28 },
    { id: "D", x: 340, y: 62 },
  ],
};

const test1: ExamTest = {
  durationMinutes: 30,
  scoring: "ielts-listening",
  sections: [
    {
      id: "part-1",
      title: "Part 1",
      audio: {
        voices: {
          Narrator: NARRATOR,
          Receptionist: { gender: "female", accent: "en-GB" },
          Daniel: { gender: "male", accent: "en-GB" },
        },
        script: [
          ...intro(1, "You will hear a telephone conversation between a receptionist at a sports club and a man who is interested in joining.", 1, 10),
          say("Receptionist", "Good morning, Harbourside Sports Club, Emma speaking. How can I help?"),
          say("Daniel", "Hi. I'm thinking of joining the club, and I wondered if you could tell me about membership."),
          say("Receptionist", "Of course. I can take a few details and send you some information as well. Can I have your name, please?"),
          say("Daniel", "Yes, it's Daniel Kowalski."),
          say("Receptionist", "Could you spell your surname for me?"),
          say("Daniel", "Sure. K, O, W, A, L, S, K, I."),
          say("Receptionist", "Thank you. And your address?"),
          say("Daniel", "It's 18 Mill Lane. That's in Eastbridge."),
          say("Receptionist", "18 Mill Lane. And the postcode?"),
          say("Daniel", "E, B, 4, 7, R, T."),
          say("Receptionist", "Lovely. Now, we have three types of membership. Full membership gives you access to everything at any time, and that's 45 pounds a month."),
          say("Daniel", "Right."),
          say("Receptionist", "Then there's off-peak membership, which is the same, but only before 4 pm on weekdays and all day at weekends. That's 32 pounds a month. And finally there's a swim-only option at 20 pounds."),
          say("Daniel", "I work from home, so I could come during the day. I think I'll go for the off-peak one."),
          say("Receptionist", "That's a popular choice. So that's 32 pounds a month. Which facilities are you most interested in?"),
          say("Daniel", "Mainly the swimming pool. I used to play squash, but I've hurt my wrist, so I'll leave that for now. I'd like to try the tennis courts, though."),
          say("Receptionist", "Great. Off-peak members can book the tennis courts up to a week in advance. We also run classes. Is there anything you'd like to join?"),
          say("Daniel", "My sister recommended pilates, but I think I'd prefer yoga."),
          say("Receptionist", "We have yoga on Wednesday mornings and Thursday evenings."),
          say("Daniel", "Wednesday doesn't work for me, so Thursday, please."),
          say("Receptionist", "When you come in for the first time, you'll need to bring some photo ID and a recent photograph for your membership card."),
          say("Daniel", "Is a driving licence OK for the ID?"),
          say("Receptionist", "Yes, that's fine. All new members also have an induction, where a trainer shows you how to use the equipment safely. The next ones are on Friday afternoon or Saturday morning."),
          say("Daniel", "Saturday would be better."),
          say("Receptionist", "I'll put you down for Saturday. And finally, can I ask how you heard about us?"),
          say("Daniel", "A colleague of mine is a member. She's always talking about the pool."),
          say("Receptionist", "That's nice to hear. I'll email you the forms today."),
          ...outro(1),
        ],
      },
      groups: [
        notes("Harbourside Sports Club: membership enquiry", [
          q("l1-1", "Name: Daniel ______", ["Kowalski"], "He spells it: K, O, W, A, L, S, K, I."),
          q("l1-2", "Address: ______ Mill Lane, Eastbridge", ["18", "eighteen"], "'It's 18 Mill Lane.'"),
          q("l1-3", "Postcode: ______", ["EB4 7RT", "EB47RT"], "He spells the postcode: E, B, 4, 7, R, T."),
          q("l1-4", "Type of membership: ______", ["off-peak", "off peak", "offpeak"], "He chooses off-peak because he works from home. Full membership is a distractor."),
          q("l1-5", "Cost per month: £______", ["32", "thirty-two"], "Off-peak is 32 pounds a month (full is 45, swim-only is 20)."),
          q("l1-6", "Wants to use: swimming pool and ______ courts", ["tennis"], "He wants to try the tennis courts; squash is ruled out because of his wrist."),
          q("l1-7", "Class: ______ on Thursday evenings", ["yoga"], "His sister recommended pilates, but he prefers yoga."),
          q("l1-8", "Must bring: photo ID and a ______", ["photograph", "photo"], "'photo ID and a recent photograph for your membership card'."),
          q("l1-9", "Induction day: ______ morning", ["Saturday"], "He chooses Saturday rather than Friday afternoon."),
          q("l1-10", "Heard about the club from a ______", ["colleague"], "'A colleague of mine is a member.'"),
        ]),
      ],
    },
    {
      id: "part-2",
      title: "Part 2",
      audio: {
        voices: { Narrator: NARRATOR, Guide: { gender: "female", accent: "en-AU" } },
        script: [
          ...intro(2, "You will hear a guide giving information to visitors at a farm park.", 11, 14),
          say("Guide", "Good morning, everyone, and welcome to Greenfield Farm Park. My name's Lucy, and before you head off, I'd like to give you some information about the park and show you where everything is on the map."),
          say("Guide", "First, opening times. In the summer months we open at nine o'clock, but from October to March, which of course is now, we open at half past nine and close at four."),
          say("Guide", "Tickets for children under three are free, and the ticket you've bought today also lets you come back for a second visit at no charge any time in the next twelve months, as long as you register it online."),
          say("Guide", "We've got lots of new things this year. Many of you will have seen photos of our new indoor play barn. I'm afraid that won't be ready until next spring. But our tractor ride, which takes you right around the farm, started last month, and it leaves every hour from the main yard."),
          say("Guide", "Now, a few rules. You're welcome to feed the animals, but only with the food bags you can buy at the gift shop, as other food can make them ill. Dogs aren't allowed, apart from assistance dogs. And most importantly, please wash your hands at the sinks after touching any of the animals."),
          say("Narrator", "Now look at the map. You have some time to look at questions 15 to 20."),
          wait(30),
          say("Guide", "Right, let's look at the map. You're standing here at the main entrance, at the bottom of the map. As you come in, the café is immediately on your left, so that's the first building you'll pass. Opposite the café, on your right, is the gift shop, where you can buy animal food, as I said, and souvenirs."),
          say("Guide", "If you follow the main path straight ahead, you'll come to the duck pond in the centre of the park. The picnic area is on the left-hand side of the pond, so the west side, and there are plenty of tables there. On the other side of the pond, to the right, you'll find the toilets, and there are baby-changing facilities there too."),
          say("Guide", "Carry on along the main path past the pond, and right at the far end, at the top of the map, is the paddock where the pony rides take place. Children need to be at least four years old for those."),
          say("Guide", "Now, you may notice the old barn in the top left-hand corner. That's closed for repairs at the moment, so please don't go in there. And finally, the adventure playground is in the top right-hand corner, in the far corner of the park. It's very popular, so it's best to go early."),
          ...outro(2),
        ],
      },
      groups: [
        choose([
          abc("l1-11", "At this time of year, the park opens at", ["9.00 am.", "9.30 am.", "10.00 am."], "B", "'from October to March, which of course is now, we open at half past nine'. Nine o'clock is for summer."),
          abc("l1-12", "To come back for a free second visit, visitors must", ["show their receipt.", "register their ticket online.", "buy a membership card."], "B", "The free return visit applies 'as long as you register it online'."),
          abc("l1-13", "Which new attraction is open now?", ["the indoor play barn", "the tractor ride", "the farm shop"], "B", "The play barn won't be ready until spring; the tractor ride 'started last month'."),
          abc("l1-14", "Visitors are asked to", ["bring their own food for the animals.", "wash their hands after touching the animals.", "keep their dogs on a lead."], "B", "'most importantly, please wash your hands'. Only shop food is allowed, and dogs are not allowed at all."),
        ]),
        {
          type: "matching",
          instructions: "Label the map below. Choose the correct letter, A–G.",
          title: "Greenfield Farm Park",
          map: farmMap,
          options: "ABCDEFG".split("").map((id) => ({ id, text: `Location ${id}` })),
          questions: [
            q("l1-15", "Café", "C", "'As you come in, the café is immediately on your left.'"),
            q("l1-16", "Gift shop", "F", "'Opposite the café, on your right, is the gift shop.'"),
            q("l1-17", "Picnic area", "A", "'The picnic area is on the left-hand side of the pond.'"),
            q("l1-18", "Toilets", "G", "'On the other side of the pond, to the right, you'll find the toilets.'"),
            q("l1-19", "Pony rides", "E", "'At the far end, at the top of the map, is the paddock where the pony rides take place.' B is the old barn."),
            q("l1-20", "Adventure playground", "D", "'The adventure playground is in the top right-hand corner.'"),
          ],
        },
      ],
    },
    {
      id: "part-3",
      title: "Part 3",
      audio: {
        voices: {
          Narrator: NARRATOR,
          "Dr Harris": { gender: "male", accent: "en-GB" },
          Maya: { gender: "female", accent: "en-GB" },
          Tom: { gender: "male", accent: "en-US" },
        },
        script: [
          ...intro(3, "You will hear two students, Maya and Tom, talking to their tutor about a project on noise in the city.", 21, 25),
          say("Dr Harris", "So, Maya, Tom, how's the project on noise in the city centre going?"),
          say("Maya", "Quite well, I think. We've decided to focus on traffic noise around the new bus station, because that's where most of the complaints to the council have come from."),
          say("Tom", "We did think about noise from bars and restaurants at night, but we'd have to collect data late in the evening, and that seemed difficult."),
          say("Dr Harris", "Sensible. And how are you measuring the noise?"),
          say("Tom", "We were going to borrow the professional sound meter from the department, but it's booked for the whole month. So we're using a free phone app. We tested it against the department's meter last week, and the readings were within two decibels, which seems accurate enough."),
          say("Dr Harris", "That's fine for a student project, as long as you mention it in your limitations section. What about the residents' views?"),
          say("Maya", "We've written a questionnaire. Originally we planned to stop people in the street, but we realised we'd mostly get commuters rather than people who actually live there. So we're going to deliver it to homes instead, with a link to complete it online."),
          say("Dr Harris", "Good. How many responses are you hoping for?"),
          say("Tom", "We're delivering to two hundred homes, and we'd be happy with about fifty replies."),
          say("Dr Harris", "That's realistic. Now, how will you present your findings?"),
          say("Maya", "We'd like to make a noise map of the area, with different colours showing the noise levels at different times of day. Tom's good with mapping software."),
          say("Tom", "Well, I've used it before, but not for anything this detailed. I'll need to practise."),
          say("Narrator", "Before you hear the rest of the conversation, you have some time to look at questions 26 to 30."),
          wait(30),
          say("Dr Harris", "Let's be clear about who's doing what. Who's taking the noise readings?"),
          say("Tom", "I am. I've got free time in the mornings, which is when we need most of the readings."),
          say("Dr Harris", "And delivering the questionnaires?"),
          say("Maya", "We'll both do that. It's two hundred homes, so it's too much for one person."),
          say("Dr Harris", "What about the literature review? There's quite a lot of reading on the health effects of noise."),
          say("Maya", "I've already started on that, so I'll finish it."),
          say("Dr Harris", "And the noise map, I assume, is Tom."),
          say("Tom", "Yes. Maya was going to help with it, but she's got enough to do, so I'll do it all."),
          say("Dr Harris", "And the conclusion?"),
          say("Maya", "We thought we'd write that together, once we've seen all the results."),
          ...outro(3),
        ],
      },
      groups: [
        choose([
          abc("l1-21", "Why did the students choose the area around the bus station?", ["It is close to the university.", "The council has received most complaints about it.", "It is the noisiest area at night."], "B", "'that's where most of the complaints to the council have come from'."),
          abc("l1-22", "What do the students say about the phone app?", ["It was recommended by the department.", "Its readings were close to those of a professional meter.", "It is easier to carry than a meter."], "B", "'the readings were within two decibels' of the department's meter."),
          abc("l1-23", "The students changed how they will collect questionnaire responses because they", ["found people in the street unwilling to help.", "wanted to reach residents rather than commuters.", "decided online forms were cheaper."], "B", "In the street 'we'd mostly get commuters rather than people who actually live there'."),
          abc("l1-24", "How many replies do the students hope to receive?", ["50", "100", "200"], "A", "They deliver to 200 homes and 'we'd be happy with about fifty replies'."),
          abc("l1-25", "What does Tom say about the mapping software?", ["He has never used it.", "He needs more practice with it.", "It is too expensive."], "B", "'I've used it before, but not for anything this detailed. I'll need to practise.'"),
        ]),
        {
          type: "matching",
          instructions: "Who will be responsible for each task? Choose A, B or C. You may use any letter more than once.",
          options: [
            { id: "A", text: "Maya" },
            { id: "B", text: "Tom" },
            { id: "C", text: "both Maya and Tom" },
          ],
          questions: [
            q("l1-26", "taking the noise readings", "B", "Tom: 'I am. I've got free time in the mornings.'"),
            q("l1-27", "delivering the questionnaires", "C", "Maya: 'We'll both do that.'"),
            q("l1-28", "writing the literature review", "A", "Maya: 'I've already started on that, so I'll finish it.'"),
            q("l1-29", "producing the noise map", "B", "Maya was going to help, but Tom says 'I'll do it all.'"),
            q("l1-30", "writing the conclusion", "C", "'We thought we'd write that together.'"),
          ],
        },
      ],
    },
    {
      id: "part-4",
      title: "Part 4",
      audio: {
        voices: { Narrator: NARRATOR, Lecturer: { gender: "female", accent: "en-US" } },
        script: [
          ...intro(4, "You will hear a lecture about the history of the bicycle.", 31, 40),
          say("Lecturer", "Today I'm going to talk about the history of the bicycle, which is a story not just about engineering, but about how a single invention changed society."),
          say("Lecturer", "The earliest ancestor of the bicycle appeared in Germany in 1817. It was invented by Karl von Drais, and it had two wheels but no pedals. Riders sat on it and pushed themselves along with their feet. It was often called the running machine, and for a short time it was fashionable among wealthy young men. However, it was banned from pavements in several cities, because riders kept colliding with pedestrians."),
          say("Lecturer", "Pedals arrived in the 1860s in France, where they were attached directly to the front wheel. These machines had iron tyres and wooden frames, and the ride was so uncomfortable that they were nicknamed boneshakers."),
          say("Lecturer", "To go faster with pedals fixed to the front wheel, makers simply made that wheel bigger. This led to the high-wheeler, often called the penny-farthing, in the 1870s. The front wheel could be as much as one and a half metres across. It was fast, but dangerous: a rider who hit a stone could be thrown over the handlebars, and so it was mostly ridden by athletic young men."),
          say("Lecturer", "The real breakthrough came in the 1880s with the so-called safety bicycle. It had two wheels of the same size and, crucially, a chain that connected the pedals to the rear wheel. This meant the bicycle could be fast without a giant front wheel. Then, in 1888, John Dunlop developed the air-filled, or pneumatic, tyre, originally for his son's tricycle, and riding suddenly became far more comfortable."),
          say("Lecturer", "The social effects were enormous. By the 1890s, bicycles were affordable for many working people, who could now travel to jobs further from home. The bicycle also had a particular impact on women. It gave them a new kind of independence, and it even changed fashion, as women began wearing shorter skirts and looser clothing that made riding possible."),
          say("Lecturer", "In the twentieth century, the bicycle was overtaken by the car in many countries, but today it is having a revival. Cities are building separate cycle lanes, and electric bicycles are allowing older people, and those with longer journeys, to cycle too."),
          ...outro(4),
        ],
      },
      groups: [
        notes(
          "The history of the bicycle",
          [
            q("l1-31", "1817: the first two-wheeled machine was invented in ______.", ["Germany"], "'The earliest ancestor of the bicycle appeared in Germany in 1817.'"),
            q("l1-32", "It had no ______; riders pushed with their feet.", ["pedals"], "'it had two wheels but no pedals'."),
            q("l1-33", "It was banned from ______ in several cities.", ["pavements", "pavement", "sidewalks", "sidewalk"], "'it was banned from pavements in several cities'."),
            q("l1-34", "1860s machines were called boneshakers because they were so ______.", ["uncomfortable"], "'the ride was so uncomfortable that they were nicknamed boneshakers'."),
            q("l1-35", "Penny-farthing riders could be thrown over the ______.", ["handlebars"], "'a rider who hit a stone could be thrown over the handlebars'."),
            q("l1-36", "Safety bicycle: a ______ connected the pedals to the rear wheel.", ["chain"], "'a chain that connected the pedals to the rear wheel'."),
            q("l1-37", "Dunlop's tyre was first made for his son's ______.", ["tricycle"], "'originally for his son's tricycle'."),
            q("l1-38", "1890s: working people could travel to ______ further from home.", ["jobs", "work"], "'who could now travel to jobs further from home'."),
            q("l1-39", "For women, the bicycle even changed ______.", ["fashion", "clothing", "clothes"], "'it even changed fashion'."),
            q("l1-40", "Today, ______ bicycles help older people to cycle.", ["electric"], "'electric bicycles are allowing older people ... to cycle too'."),
          ],
          true,
        ),
      ],
    },
  ],
};

// ─── Test 2 ─────────────────────────────────────────────────────────────────

const test2: ExamTest = {
  durationMinutes: 30,
  scoring: "ielts-listening",
  sections: [
    {
      id: "part-1",
      title: "Part 1",
      audio: {
        voices: {
          Narrator: NARRATOR,
          Agent: { gender: "male", accent: "en-GB" },
          Rachel: { gender: "female", accent: "en-US" },
        },
        script: [
          ...intro(1, "You will hear a woman phoning a holiday company to book a cottage.", 1, 10),
          say("Agent", "Good afternoon, Coastal Cottages. How can I help?"),
          say("Rachel", "Hello. I saw one of your cottages online, and I'd like to check if it's available. It's called Willow Cottage, near the beach."),
          say("Agent", "Willow Cottage, yes, that's one of our most popular. When were you thinking of staying?"),
          say("Rachel", "We'd like to arrive on the 14th of August and stay for a week."),
          say("Agent", "Let me check. I'm afraid it's booked that week. But it's free from the 21st."),
          say("Rachel", "Oh, that would actually work too. The 21st then, for seven nights."),
          say("Agent", "How many people will be staying?"),
          say("Rachel", "Two adults and three children. Is that OK?"),
          say("Agent", "Willow sleeps six, so that's fine."),
          say("Rachel", "And what's the price?"),
          say("Agent", "In August it's 850 pounds a week. There's also a cleaning fee of 60 pounds."),
          say("Rachel", "Is there a deposit?"),
          say("Agent", "Yes, we take a deposit of 200 pounds when you book, and the rest is due four weeks before you arrive."),
          say("Rachel", "Can we bring our dog?"),
          say("Agent", "Willow does allow dogs, yes. There's no extra charge, but dogs mustn't go upstairs."),
          say("Rachel", "Is there parking?"),
          say("Agent", "There's space for one car in front of the cottage. If you have a second car, there's a public car park about two hundred metres away."),
          say("Rachel", "And is there anywhere nearby to buy food?"),
          say("Agent", "The nearest supermarket is in the village, about ten minutes' walk, and there's a very good fish restaurant on the harbour."),
          say("Agent", "Could I take your name?"),
          say("Rachel", "Yes, it's Rachel Okonjo. That's O, K, O, N, J, O."),
          say("Agent", "Thank you. When you arrive, the keys will be in a key box by the front door. We'll send you the code by text the day before."),
          say("Rachel", "Perfect. Thank you."),
          ...outro(1),
        ],
      },
      groups: [
        notes("Coastal Cottages: booking form", [
          q("l2-1", "Cottage: ______ Cottage", ["Willow"], "'It's called Willow Cottage.'"),
          q("l2-2", "Arrival date: ______ August", ["21", "21st", "twenty-first"], "The 14th is booked, so she arrives on the 21st."),
          q("l2-3", "Number of children: ______", ["3", "three"], "'Two adults and three children.'"),
          q("l2-4", "Weekly price: £______", ["850"], "'In August it's 850 pounds a week.' The cleaning fee is 60 pounds."),
          q("l2-5", "Deposit: £______", ["200"], "'we take a deposit of 200 pounds'."),
          q("l2-6", "Dogs are allowed but must not go ______", ["upstairs"], "'dogs mustn't go upstairs'."),
          q("l2-7", "Parking for ______ car at the cottage", ["one", "1"], "'There's space for one car in front of the cottage.'"),
          q("l2-8", "Nearest supermarket: in the ______", ["village"], "'The nearest supermarket is in the village.'"),
          q("l2-9", "Name: Rachel ______", ["Okonjo"], "She spells it: O, K, O, N, J, O."),
          q("l2-10", "Key box code will be sent by ______", ["text", "text message", "SMS"], "'We'll send you the code by text the day before.'"),
        ]),
      ],
    },
    {
      id: "part-2",
      title: "Part 2",
      audio: {
        voices: { Narrator: NARRATOR, Officer: { gender: "male", accent: "en-AU" } },
        script: [
          ...intro(2, "You will hear a council officer talking on local radio about changes to household waste collection.", 11, 15),
          say("Officer", "Thanks for having me. From the first of March, Northfield Council is changing the way household waste is collected. The main reason is that at the moment, almost a third of what people put in their general waste bins could have been recycled. And contrary to what some people think, the change isn't about saving money. In fact, the new scheme will cost slightly more to run."),
          say("Officer", "So what's changing? General waste will now be collected every two weeks, instead of every week. Recycling will still be collected weekly."),
          say("Officer", "Every household will also get a new food caddy for food waste. These are being delivered during February. If yours hasn't arrived by the end of the month, you can order one on the council website. Please don't phone, as our lines are very busy."),
          say("Officer", "On collection day, bins must be out by seven in the morning. Most lorries start at eight, but some routes begin earlier, so seven is the safe time. Lids must be closed, or the bin may not be emptied."),
          say("Officer", "For people who find it difficult to move their bins, for example older or disabled residents, we offer an assisted collection, where the crew collects the bin from beside your house. You just need to fill in a form. You don't need a doctor's letter, and there's no charge."),
          say("Narrator", "Before you hear the rest of the talk, you have some time to look at questions 16 to 20."),
          wait(30),
          say("Officer", "Now, let me go through a few items people often ask about. Glass jars and bottles, once they're rinsed, go in the green bin, together with plastic and cans."),
          say("Officer", "Teabags should go in your food caddy. Some people worry because some teabags contain a little plastic, but our processing plant can deal with that."),
          say("Officer", "Old batteries should never go in any bin, because they can cause fires in the lorries. Please take them to the recycling centre on Station Road."),
          say("Officer", "Newspapers and magazines go in the blue bin, with other paper and card."),
          say("Officer", "And finally, small electrical items, like a hairdryer or a kettle, can't be collected from your home. Again, those need to go to the recycling centre."),
          ...outro(2),
        ],
      },
      groups: [
        choose([
          abc("l2-11", "What is the main reason for the change?", ["to save money", "too much recyclable material is put in general waste", "a new national law"], "B", "'almost a third of what people put in their general waste bins could have been recycled'. It is not about saving money."),
          abc("l2-12", "How often will general waste be collected?", ["every week", "every two weeks", "every three weeks"], "B", "'General waste will now be collected every two weeks.'"),
          abc("l2-13", "If a food caddy has not arrived, residents should", ["phone the council.", "collect one from the library.", "order one online."], "C", "'you can order one on the council website. Please don't phone.'"),
          abc("l2-14", "Bins must be put out by", ["6 am.", "7 am.", "8 am."], "B", "'bins must be out by seven in the morning'. Eight is when most lorries start."),
          abc("l2-15", "To get an assisted collection, residents need to", ["provide a doctor's letter.", "fill in a form.", "pay a small fee."], "B", "'You just need to fill in a form. You don't need a doctor's letter, and there's no charge.'"),
        ]),
        {
          type: "matching",
          instructions: "Where should each item go? Choose the correct letter, A–D. You may use any letter more than once.",
          options: [
            { id: "A", text: "blue bin" },
            { id: "B", text: "green bin" },
            { id: "C", text: "food caddy" },
            { id: "D", text: "recycling centre" },
          ],
          questions: [
            q("l2-16", "glass jars", "B", "'Glass jars and bottles ... go in the green bin.'"),
            q("l2-17", "teabags", "C", "'Teabags should go in your food caddy.'"),
            q("l2-18", "old batteries", "D", "Batteries 'should never go in any bin ... take them to the recycling centre'."),
            q("l2-19", "newspapers", "A", "'Newspapers and magazines go in the blue bin.'"),
            q("l2-20", "small electrical items", "D", "They 'need to go to the recycling centre'."),
          ],
        },
      ],
    },
    {
      id: "part-3",
      title: "Part 3",
      audio: {
        voices: {
          Narrator: NARRATOR,
          "Professor Grant": { gender: "female", accent: "en-AU" },
          Priya: { gender: "female", accent: "en-GB" },
          Lucas: { gender: "male", accent: "en-US" },
        },
        script: [
          ...intro(3, "You will hear two students, Priya and Lucas, discussing their presentation on coral reefs with their tutor.", 21, 26),
          say("Professor Grant", "Come in. So this is about your presentation on coral reefs for the marine biology module."),
          say("Priya", "Yes. We wanted to check a few things with you before we finalise it."),
          say("Professor Grant", "Go ahead. What's your main focus?"),
          say("Lucas", "At first we were going to cover everything: fishing, pollution, tourism. But it was far too much for fifteen minutes, so we're focusing on coral bleaching caused by rising sea temperatures."),
          say("Professor Grant", "Good decision. Can you explain bleaching simply for the audience?"),
          say("Priya", "We'll explain that corals have tiny algae living inside them, which give them their colour and most of their food. When the water gets too warm, the coral pushes out the algae, so it turns white. And if the water doesn't cool down, it can starve."),
          say("Professor Grant", "Exactly. What examples are you using?"),
          say("Lucas", "The Great Barrier Reef. We found a figure saying half of it has died, but when we checked, it came from a newspaper article, not a scientific paper, and the original study didn't say that."),
          say("Priya", "So we've decided only to use figures from peer-reviewed research."),
          say("Professor Grant", "Very wise. And what about solutions? You shouldn't leave the audience feeling hopeless."),
          say("Priya", "We're going to talk about coral gardening, where small pieces of coral are grown in nurseries and then planted back on the reef. Lucas wasn't sure about it at first."),
          say("Lucas", "I thought it was only a small-scale fix, which it is. But I now think it's useful for buying time while emissions are reduced."),
          say("Professor Grant", "And visuals?"),
          say("Priya", "We have before-and-after photos of bleached coral. We were going to show a video too, but it's eight minutes long, so we'll just use a short clip of about one minute."),
          say("Professor Grant", "Remember the audience will be first-year students, so avoid too much technical vocabulary."),
          say("Lucas", "We've included a glossary slide for the key terms."),
          say("Narrator", "Before you hear the rest of the conversation, you have some time to look at questions 27 to 30."),
          wait(30),
          say("Professor Grant", "A few practical points, then. Rehearse at least twice, and time yourselves. Make sure you finish with a clear summary, and leave three minutes for questions at the end. And please email me your slides by Thursday, so I can check they open on the lecture room computer."),
          say("Priya", "We will. Thank you."),
          ...outro(3),
        ],
      },
      groups: [
        choose([
          abc("l2-21", "Why did the students narrow the topic of their presentation?", ["There was not enough research on other threats.", "Their time limit was too short.", "Their tutor advised them to."], "B", "'it was far too much for fifteen minutes'."),
          abc("l2-22", "According to Priya, the algae provide corals with", ["protection from predators.", "their colour and most of their food.", "oxygen at night."], "B", "'which give them their colour and most of their food'."),
          abc("l2-23", "What problem did the students find with one statistic?", ["It was out of date.", "It did not come from a reliable source.", "It referred to a different reef."], "B", "It 'came from a newspaper article, not a scientific paper'."),
          abc("l2-24", "What is Lucas's view of coral gardening now?", ["It is a waste of money.", "It is a long-term solution.", "It is useful in the short term."], "C", "'useful for buying time while emissions are reduced'."),
          abc("l2-25", "What will the students do about the video?", ["leave it out completely", "show a short part of it", "show all of it at the end"], "B", "'we'll just use a short clip of about one minute'."),
          abc("l2-26", "How will the students help the audience with technical terms?", ["by giving out a handout", "by including a glossary slide", "by using fewer slides"], "B", "'We've included a glossary slide for the key terms.'"),
        ]),
        {
          type: "completion",
          instructions: "Complete the sentences below.",
          wordLimit: 1,
          limitText: "ONE WORD AND/OR A NUMBER",
          questions: [
            q("l2-27", "The students should rehearse at least ______.", ["twice"], "'Rehearse at least twice.'"),
            q("l2-28", "The presentation should end with a clear ______.", ["summary"], "'finish with a clear summary'."),
            q("l2-29", "They should leave ______ minutes for questions.", ["3", "three"], "'leave three minutes for questions at the end'."),
            q("l2-30", "They must email their slides by ______.", ["Thursday"], "'please email me your slides by Thursday'."),
          ],
        },
      ],
    },
    {
      id: "part-4",
      title: "Part 4",
      audio: {
        voices: { Narrator: NARRATOR, Lecturer: { gender: "male", accent: "en-GB" } },
        script: [
          ...intro(4, "You will hear a lecture about the use of colour in marketing.", 31, 40),
          say("Lecturer", "Good morning. Today's lecture looks at colour in marketing, and how much it really affects what we buy."),
          say("Lecturer", "Studies suggest that people form a first impression of a product within about ninety seconds, and that a large part of that judgement is based on colour. However, we need to be careful. Claims that, say, ninety per cent of buying decisions are based on colour alone are not supported by good evidence."),
          say("Lecturer", "Let's start with associations. In many Western countries, blue is associated with trust and reliability, which is why it's so common for banks and technology companies. Red, on the other hand, is linked with energy and urgency, so it's often used in sales and clearance signs. Green is associated with nature and health, and it has become popular with brands that want to appear environmentally friendly."),
          say("Lecturer", "But these associations are not universal. In some cultures, white is associated with mourning rather than purity, and companies expanding internationally have had to change their packaging as a result."),
          say("Lecturer", "Research also suggests that what matters most is not the colour itself, but whether it seems appropriate for the product. In one study, people were shown logos in different colours. They preferred brands whose colour matched the brand's personality, for example purple for a luxury product rather than a budget one."),
          say("Lecturer", "Another important idea is the isolation effect: an item that stands out from its surroundings is more likely to be remembered. This is why many websites use a contrasting colour for the buy button."),
          say("Lecturer", "Finally, colour can even affect how we perceive taste. In experiments, people rated a drink as sweeter when it was served in a red or pink cup than when exactly the same drink was served in a blue one."),
          ...outro(4),
        ],
      },
      groups: [
        notes(
          "Colour in marketing",
          [
            q("l2-31", "First impressions of a product form within about ninety ______.", ["seconds"], "'within about ninety seconds'."),
            q("l2-32", "Claims that 90% of decisions depend on colour lack good ______.", ["evidence"], "'not supported by good evidence'."),
            q("l2-33", "Blue suggests trust, so it is common for ______ and technology companies.", ["banks"], "'common for banks and technology companies'."),
            q("l2-34", "Red is linked with energy and ______.", ["urgency"], "'Red ... is linked with energy and urgency.'"),
            q("l2-35", "Green suits brands that want to appear environmentally ______.", ["friendly"], "'brands that want to appear environmentally friendly'."),
            q("l2-36", "In some cultures, white is associated with ______.", ["mourning"], "'white is associated with mourning rather than purity'."),
            q("l2-37", "Most important: whether a colour seems ______ for the product.", ["appropriate"], "'whether it seems appropriate for the product'."),
            q("l2-38", "Purple was preferred for a ______ product.", ["luxury"], "'purple for a luxury product rather than a budget one'."),
            q("l2-39", "Websites use a contrasting colour for the buy ______.", ["button"], "'a contrasting colour for the buy button'."),
            q("l2-40", "A drink tasted ______ in a red or pink cup.", ["sweeter"], "'people rated a drink as sweeter when it was served in a red or pink cup'."),
          ],
          true,
        ),
      ],
    },
  ],
};

export type IeltsListeningTest = { number: number; title: string; description: string; topics: string[]; test: ExamTest };

export const ieltsListeningTests: IeltsListeningTest[] = [
  {
    number: 1,
    title: "IELTS Listening Practice Test 1",
    description: "Full Listening test with audio: a sports club enquiry, a farm park guide with a map, a student project discussion and a lecture on the history of the bicycle. 40 questions.",
    topics: ["membership form", "map labelling", "student discussion", "history of the bicycle"],
    test: test1,
  },
  {
    number: 2,
    title: "IELTS Listening Practice Test 2",
    description: "Full Listening test with audio: a holiday cottage booking, a talk on recycling, a tutorial on coral reefs and a lecture on colour in marketing. 40 questions.",
    topics: ["booking form", "recycling talk", "coral reefs", "colour psychology"],
    test: test2,
  },
];
