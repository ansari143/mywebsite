// Aviation Knowledge track: the codes, terms and safety basics that cabin crew and
// airport recruiters expect candidates to know. Original questions.
import type { PracticeQuestion, PracticeSet } from "@/data/practiceTests";
import { createQuestion } from "@/data/questionHelpers";

const q = createQuestion;

function set(config: {
  n: number;
  title: string;
  sectionLabel: string;
  description: string;
  level: PracticeSet["level"];
  keywords: string[];
  intro: string;
  questions: PracticeQuestion[];
}): PracticeSet {
  return {
    id: `aviation-knowledge-set-${config.n}`,
    slug: `aviation-knowledge-practice-set-${config.n}`,
    category: "aviation",
    title: config.title,
    description: config.description,
    examType: "Aviation Knowledge",
    sectionLabel: config.sectionLabel,
    level: config.level,
    questionCount: config.questions.length,
    estimatedMinutes: 15,
    seoTitle: `${config.title} | Nishaglobal Education`,
    seoDescription: config.description,
    keywords: config.keywords,
    intro: config.intro,
    questions: config.questions,
  };
}

export const aviationKnowledgeSets: PracticeSet[] = [
  set({
    n: 1,
    title: "Aviation Basics: Phonetic Alphabet, Time and Codes",
    sectionLabel: "Codes and time",
    description:
      "The phonetic alphabet, the 24-hour clock, UTC, airport and airline codes and common abbreviations used in airline and airport jobs.",
    level: "beginner",
    keywords: ["phonetic alphabet aviation", "airport codes quiz", "24 hour clock aviation", "cabin crew knowledge test", "airline abbreviations"],
    intro: "Start here if you are new to aviation. These basics come up in cabin crew and ground staff assessments.",
    questions: [
      q("avk1-1", "In the phonetic alphabet used in aviation, the letter B is said as:", ["Bravo", "Beta", "Baker", "Boston"], "A", "The ICAO/NATO phonetic alphabet uses Bravo for B. It is used so letters are not confused on radios and phone calls.", "phonetic alphabet", "easy"),
      q("avk1-2", "Which word stands for the letter J in the aviation phonetic alphabet?", ["Juliett", "Jupiter", "Jack", "Jamaica"], "A", "J is Juliett. ICAO spells it with two t's (and A as Alfa) so speakers of other languages pronounce it correctly.", "phonetic alphabet", "easy"),
      q("avk1-3", "How would you read the booking reference QX7 over the phone?", ["Quebec X-ray Seven", "Queen X-ray Seven", "Quebec Xylophone Seven", "Quick Extra Seven"], "A", "Q is Quebec and X is X-ray. Booking references are often spelled this way to avoid mistakes.", "phonetic alphabet", "easy"),
      q("avk1-4", "A flight departs at 9:45 pm. How is this written in the 24-hour clock?", ["21:45", "19:45", "09:45", "22:45"], "A", "Add 12 to afternoon and evening hours: 9:45 pm becomes 21:45.", "24-hour clock", "easy"),
      q("avk1-5", "What does 00:30 mean on a flight schedule?", ["Half past midnight", "Half past noon", "12:30 pm", "10:30 am"], "A", "00:00 is midnight, so 00:30 is thirty minutes after midnight.", "24-hour clock", "easy"),
      q("avk1-6", "In aviation, UTC is:", ["Coordinated Universal Time, one time standard used worldwide", "The local time at the departure airport", "A type of air traffic control unit", "The time zone of the airline's head office"], "A", "Aviation uses UTC so flight plans and schedules mean the same thing in every country.", "time", "medium"),
      q("avk1-7", "Pilots and air traffic controllers often call UTC:", ["Zulu time", "Alpha time", "Local time", "Bravo time"], "A", "UTC is known as Zulu time, from the phonetic word for Z.", "time", "medium"),
      q("avk1-8", "Three-letter codes such as LHR, DXB and JFK are:", ["IATA airport codes", "Aircraft registration numbers", "Flight numbers", "Seat classes"], "A", "IATA three-letter codes identify airports on tickets, bag tags and boarding passes.", "codes", "easy"),
      q("avk1-9", "Which airport has the IATA code LHR?", ["London Heathrow", "Lahore", "Los Angeles", "Leeds Bradford"], "A", "LHR is London Heathrow. Lahore is LHE, Los Angeles is LAX and Leeds Bradford is LBA.", "codes", "easy"),
      q("avk1-10", "Which airport has the IATA code DXB?", ["Dubai International", "Doha Hamad", "Delhi Indira Gandhi", "Dublin"], "A", "DXB is Dubai International. Doha is DOH, Delhi is DEL and Dublin is DUB.", "codes", "easy"),
      q("avk1-11", "Four-letter codes such as EGLL and KJFK are:", ["ICAO airport codes", "IATA airport codes", "Airline booking references", "Gate numbers"], "A", "ICAO codes have four letters and are used mainly by pilots and air traffic control. EGLL is Heathrow and KJFK is New York JFK.", "codes", "medium"),
      q("avk1-12", "In the flight number EK202, what does EK identify?", ["The airline", "The departure airport", "The aircraft type", "The terminal"], "A", "The first two characters are the airline's IATA designator; EK is Emirates.", "codes", "easy"),
      q("avk1-13", "On a flight information screen, ETA means:", ["Estimated time of arrival", "Expected ticket allowance", "Early take-off approval", "Estimated transfer area"], "A", "ETA is the estimated time of arrival; ETD is the estimated time of departure.", "abbreviations", "easy"),
      q("avk1-14", "A flight leaves Dubai (UTC+4) at 08:00 local time and flies for 7 hours to London in winter (UTC+0). What is the local arrival time in London?", ["11:00", "15:00", "07:00", "19:00"], "A", "08:00 in Dubai is 04:00 UTC. Add 7 hours: 11:00 UTC, which is 11:00 in London in winter.", "time", "hard"),
      q("avk1-15", "In airline language, PAX means:", ["Passengers", "Payment", "Packages", "Pilots"], "A", "PAX is the standard abbreviation for passengers, as in \"180 pax on board\".", "abbreviations", "easy"),
    ],
  }),
  set({
    n: 2,
    title: "Cabin Safety Basics",
    sectionLabel: "Cabin safety",
    description:
      "Oxygen masks, evacuation, lithium batteries, exit rows, life jackets, turbulence and the reasons behind common cabin safety rules.",
    level: "intermediate",
    keywords: ["cabin safety questions", "cabin crew safety quiz", "flight attendant safety knowledge", "aviation safety basics", "cabin crew assessment"],
    intro: "Cabin crew are hired first for safety. Knowing the reasons behind the rules helps in interviews and group assessments.",
    questions: [
      q("avk2-1", "If oxygen masks drop, what should a parent travelling with a child do first?", ["Put on their own mask, then help the child", "Put the child's mask on first", "Call the cabin crew", "Stand up and find a crew member"], "A", "Without oxygen at altitude, an adult can lose consciousness quickly and then cannot help anyone. That is why the safety briefing says to fit your own mask first.", "oxygen", "easy"),
      q("avk2-2", "During an evacuation, passengers should:", ["Leave all belongings behind", "Take only their hand luggage", "Collect their coats first", "Wait for their checked bags"], "A", "Taking bags slows everyone down and blocks the exits and slides. Seconds matter in an evacuation.", "evacuation", "easy"),
      q("avk2-3", "Where should spare lithium batteries and power banks be carried?", ["In cabin baggage, not in checked baggage", "Only in checked baggage", "In the cargo hold in a separate box", "Anywhere, if they are switched off"], "A", "Lithium batteries can overheat and catch fire. In the cabin, crew can see and deal with a fire quickly, which is why airline rules keep spare batteries out of checked bags.", "dangerous goods", "medium"),
      q("avk2-4", "A passenger seated in an emergency exit row must generally be:", ["Willing and able to help open the exit in an emergency", "A frequent flyer", "Travelling with a child", "Seated there only if the flight is full"], "A", "Exit row passengers may need to open the exit and help others, so airlines check they are willing and able, and usually do not seat children or people who need assistance there.", "exits", "medium"),
      q("avk2-5", "Why do many airlines ask for window blinds to be open for take-off and landing?", ["So crew and passengers can see outside hazards, and eyes are used to the light", "To keep the cabin cool", "So passengers can take photos", "To reduce noise"], "A", "If something goes wrong, open blinds let crew check outside conditions, such as fire, before opening an exit.", "take-off and landing", "medium"),
      q("avk2-6", "When the seat belt sign is on, passengers should:", ["Stay seated with their seat belt fastened", "Stand only to use the toilet", "Unfasten belts but stay seated", "Move to an empty row"], "A", "The sign is on during take-off, landing and turbulence, when unexpected movement can injure people who are not strapped in.", "turbulence", "easy"),
      q("avk2-7", "Why must tray tables be stowed and seat backs upright for landing?", ["To keep the way to the exits clear and reduce injury", "To make the cabin look tidy", "So crew can count passengers", "To save fuel"], "A", "Stowed tables and upright seats give passengers in each row a clear path out and reduce injuries if there is a sudden stop.", "take-off and landing", "easy"),
      q("avk2-8", "Why do cabin crew give a safety demonstration before every flight?", ["Passengers must be briefed on the safety features of that aircraft", "To fill time before take-off", "Only for first-time flyers", "Because it is part of the in-flight service"], "A", "Aircraft types differ, so every passenger is briefed on exits, belts, oxygen masks and life jackets for the aircraft they are on.", "briefing", "easy"),
      q("avk2-9", "A passenger smells smoke coming from an overhead locker. What should the cabin crew member do first?", ["Alert the other crew and the flight deck, and follow the fire procedure", "Open the locker and remove the bags", "Wait to see if the smell goes away", "Move nearby passengers to the toilets"], "A", "A fire on board is one of the most serious emergencies. Crew raise the alarm straight away and follow trained procedures as a team.", "fire", "medium"),
      q("avk2-10", "In the announcement \"doors to automatic and cross-check\", cross-check means:", ["Crew check that the door opposite theirs is set correctly", "Crew count the passengers again", "Passengers check their seat belts", "The captain checks the cabin"], "A", "Each crew member checks another door as well as their own, so no door is left in the wrong mode.", "doors", "hard"),
      q("avk2-11", "When should passengers inflate their life jackets in a water landing?", ["When leaving the aircraft, not inside the cabin", "As soon as the aircraft stops", "Before landing", "Only if told by another passenger"], "A", "An inflated life jacket inside the cabin can trap a passenger if water comes in and slows down the evacuation.", "life jackets", "medium"),
      q("avk2-12", "What is the purpose of the brace position?", ["To reduce injury in an impact", "To help passengers sleep", "To make room in the aisle", "To prepare for turbulence"], "A", "Bracing reduces how far the body moves on impact and protects the head.", "emergency", "easy"),
      q("avk2-13", "A passenger is drunk and aggressive at the gate before boarding. What is the right response?", ["Inform the senior crew or gate supervisor, who may refuse boarding", "Let them board and watch them", "Serve them water on board", "Ask other passengers to calm them down"], "A", "Disruptive passengers are a safety risk. Airlines can refuse to carry passengers who are unfit to fly.", "disruptive passengers", "medium"),
      q("avk2-14", "Why do crew often stop hot drink service during turbulence?", ["To prevent burns and injuries", "To save supplies", "Because passengers cannot drink while seated", "Because the galley must be cleaned"], "A", "Hot liquids and moving carts are dangerous when the aircraft moves suddenly.", "turbulence", "easy"),
      q("avk2-15", "Why must passengers follow crew instructions about portable electronic devices, such as using flight mode?", ["Crew instructions on board are safety instructions and must be followed", "Devices drain the aircraft's battery", "Phones are not allowed on aircraft", "It is only a courtesy request"], "A", "Rules on devices vary by airline and aircraft, but passengers are required to follow crew safety instructions.", "devices", "medium"),
    ],
  }),
  set({
    n: 3,
    title: "Airport and Airline Terms",
    sectionLabel: "Airport terms",
    description:
      "PNR, no-show, overbooking, minimum connecting time, codeshare, turnaround, apron and other terms used every day by airline and airport staff.",
    level: "intermediate",
    keywords: ["airline terms quiz", "airport terminology", "ground staff knowledge test", "PNR meaning", "airport jobs preparation"],
    intro: "These terms come up every day at check-in, the gate and in operations. Knowing them helps in ground staff interviews.",
    questions: [
      q("avk3-1", "What is a PNR?", ["Passenger Name Record, the booking record for a trip", "Passenger Number Register at the gate", "A type of boarding pass", "The pilot's navigation route"], "A", "The PNR holds the booking: names, flights, contact details and ticket information. Its reference is often called the booking reference.", "reservations", "easy"),
      q("avk3-2", "In airline language, a \"no-show\" is:", ["A passenger who does not turn up for a booked flight", "A flight that is cancelled", "A seat that cannot be sold", "A crew member who is late"], "A", "No-shows are one reason airlines overbook flights.", "reservations", "easy"),
      q("avk3-3", "Why do airlines sometimes overbook flights?", ["Because some booked passengers do not turn up", "Because aircraft have hidden seats", "To fill the cargo hold", "Because crew need extra seats"], "A", "Airlines expect a number of no-shows and sell slightly more seats. When everyone turns up, staff look for volunteers to take a later flight.", "reservations", "medium"),
      q("avk3-4", "Minimum connecting time is:", ["The shortest time needed to change flights at an airport", "The time a flight spends at the gate", "The time allowed for check-in", "The length of the boarding process"], "A", "Airports and airlines set minimum connecting times, so bookings leave enough time to move between flights.", "transfers", "medium"),
      q("avk3-5", "A standby passenger is someone who:", ["Is waiting to see if a seat becomes available", "Has priority boarding", "Is travelling in business class", "Has missed their flight"], "A", "Standby passengers get a seat only if one is free when the flight closes.", "reservations", "easy"),
      q("avk3-6", "What usually happens when the gate closes?", ["Passengers who have not arrived may not be allowed to board", "Boarding starts", "Bags are checked in", "The aircraft is refuelled"], "A", "After gate closure, staff finish the passenger count and paperwork so the aircraft can leave on time.", "boarding", "easy"),
      q("avk3-7", "A transfer passenger is someone who:", ["Is changing to another flight to continue their journey", "Is leaving the airport", "Works for the airline", "Is waiting for a delayed flight to return"], "A", "Transfer (or transit) passengers continue on a connecting flight, often without leaving the airport.", "transfers", "easy"),
      q("avk3-8", "Excess baggage is:", ["Baggage over the free allowance, usually charged", "Baggage left behind at the airport", "Baggage that is lost", "Hand luggage only"], "A", "Each ticket includes an allowance. Extra pieces or weight above it are excess baggage.", "baggage", "easy"),
      q("avk3-9", "What does it mean when a bag is checked through to the final destination?", ["It is transferred between connecting flights without the passenger collecting it", "It is checked twice by security", "It travels on a later flight", "It must be collected at every stop"], "A", "Through-checked bags are tagged to the final airport and moved between flights by the airlines.", "baggage", "medium"),
      q("avk3-10", "The covered walkway between the terminal and the aircraft door is called:", ["A jet bridge or aerobridge", "The apron", "The taxiway", "The concourse"], "A", "Jet bridges let passengers board without going outside onto the apron.", "airport", "easy"),
      q("avk3-11", "The apron (also called the ramp) is:", ["The area where aircraft park, load, unload and refuel", "The runway used for take-off", "The check-in hall", "The baggage reclaim area"], "A", "Ground handling staff work on the apron during an aircraft's time at the stand.", "airport", "medium"),
      q("avk3-12", "An aircraft turnaround is:", ["The time on the ground between arrival and the next departure", "A flight that returns to its departure airport", "A U-turn on the runway", "A crew rest period"], "A", "During the turnaround, passengers get off, the cabin is cleaned, catering and fuel are loaded, and new passengers board. Many teams must work to time.", "operations", "medium"),
      q("avk3-13", "A codeshare flight is:", ["One flight sold by more than one airline under different flight numbers", "A flight with two pilots", "A flight that shares a gate", "A charter flight"], "A", "In a codeshare, one airline operates the flight, and partner airlines sell seats on it with their own flight numbers.", "airlines", "medium"),
      q("avk3-14", "Duty-free shops sell goods:", ["Without some local taxes, to international travellers", "At no cost to crew", "Only to business class passengers", "That airlines provide free"], "A", "Duty-free shops are in international areas of airports, where some taxes and duties do not apply.", "airport", "easy"),
      q("avk3-15", "An unaccompanied minor is:", ["A child travelling without a parent or guardian, under the airline's care service", "Any passenger under 18", "A child sitting apart from their family", "A young airline employee"], "A", "Airlines have special procedures and age rules for children who travel alone, including handover to a named adult at arrival.", "special passengers", "medium"),
    ],
  }),
];
