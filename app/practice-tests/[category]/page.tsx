import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPracticeCategory,
  getPracticeSetsByCategory,
  getIeltsPracticeGroups,
  getToeflPracticeGroups,
} from "@/data/practiceTests";

type Props = {
  params: Promise<{ category: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const data = getPracticeCategory(category);

  if (!data) {
    return {
      title: "Practice Tests",
    };
  }

  return {
    title: data.title,
    description: data.description,
    alternates: {
      canonical: `https://www.nishaglobaleducation.com/practice-tests/${category}`,
    },
  };
}

export default async function PracticeCategoryPage({ params }: Props) {
  const { category } = await params;
  const categoryData = getPracticeCategory(category);
  const isIelts = category === "ielts";
  const isToefl = category === "toefl";
  const isAiSkills = category === "ai-skills";
  const isAviation = category === "aviation";

  if (!categoryData) return notFound();

  const data = categoryData;
  const nonGovSets = getPracticeSetsByCategory(category);
  const languageTestGroups = isIelts
    ? getIeltsPracticeGroups()
    : isToefl
      ? getToeflPracticeGroups()
      : [];
  const ieltsFoundationSets = (isIelts || isToefl)
    ? nonGovSets.filter((set) => !set.practiceGroup)
    : [];
  const sortBySetNumber = (a: { slug: string }, b: { slug: string }) => {
    const aNum = Number(a.slug.split("-").pop() || 0);
    const bNum = Number(b.slug.split("-").pop() || 0);
    return aNum - bNum;
  };
  const aviationPracticeGroups = isAviation
    ? [
        {
          examType: "Aviation Cabin Crew",
          title: "Cabin Crew Practice Tests",
          description:
            "Passenger service, safety awareness, communication etiquette, and interview scenario practice for cabin crew roles. 5 sets from beginner to advanced.",
          sets: nonGovSets
            .filter((set) => set.examType === "Aviation Cabin Crew")
            .sort(sortBySetNumber),
        },
        {
          examType: "Aviation Ground Staff",
          title: "Ground Staff Practice Tests",
          description:
            "Check-in flow, documentation, queue management, baggage basics, and service desk communication for ground staff roles. 5 sets from beginner to advanced.",
          sets: nonGovSets
            .filter((set) => set.examType === "Aviation Ground Staff")
            .sort(sortBySetNumber),
        },
        {
          examType: "Airport Support Staff",
          title: "Airport Support Staff Practice Tests",
          description:
            "Shift discipline, safety reporting, escalation judgment, and operational teamwork for support staff roles. 5 sets from beginner to advanced.",
          sets: nonGovSets
            .filter((set) => set.examType === "Airport Support Staff")
            .sort(sortBySetNumber),
        },
        {
          examType: "Aviation English",
          title: "Aviation English Communication Practice Tests",
          description:
            "Spoken clarity, interview grammar, polite service phrases, and role-based scenario responses. 5 sets from beginner to advanced.",
          sets: nonGovSets
            .filter((set) => set.examType === "Aviation English")
            .sort(sortBySetNumber),
        },
      ].filter((group) => group.sets.length > 0)
    : [];

  const aiSkillsFaqs = [
    {
      q: "Which AI skills practice test should I start with?",
      a: "Start with AI and Machine Learning Fundamentals and Prompt Engineering. Then take Python for AI, and move on to LLMs, RAG and AI Agents once the basics feel easy.",
    },
    {
      q: "Do I need to know how to code?",
      a: "No for the fundamentals and prompt engineering tests. The Python, RAG and AI Agents tests assume you have written some code or followed a hands-on course.",
    },
    {
      q: "Are these questions useful for AI job interviews?",
      a: "Yes. They cover the concepts interviewers most often check for AI engineer, ML engineer and prompt engineer roles. Pair them with the AI interview questions and answers page to practise explaining each idea out loud.",
    },
    {
      q: "Are these official certification questions?",
      a: "No. These are original practice questions written for self-assessment. They are not taken from any vendor certification exam.",
    },
  ];

  const ieltsFaqs = [
    {
      q: "Which IELTS practice track should I choose first: Academic or General Training?",
      a: "Choose Academic if you are applying to universities, colleges, or academic pathway programs. Choose General Training if you are preparing for work, migration, or practical everyday English requirements. Listening and Speaking matter to both groups, so those tracks are useful for everyone.",
    },
    {
      q: "Can students, employees, and immigrants all use this page?",
      a: "Yes. Students can focus on Academic Reading, Writing, and Speaking. Employees and migration applicants can focus on General Training Reading, Writing strategy, Speaking, and Listening. The page is structured so each user group can choose the right section instead of guessing.",
    },
    {
      q: "Do these tests match the real IELTS exactly?",
      a: "They are original, exam-pattern-based practice tests. Listening and reading sets are closer to real section counts and timing. Writing and speaking sets use objective practice because real IELTS Writing and Speaking still require human evaluation for full band scoring.",
    },
    {
      q: "How should I use these practice tests every week?",
      a: "A practical weekly plan is two skill-building sessions, one timed reading or listening session, one writing or speaking strategy session, and one review day. If you are weak in one skill, give that area two sessions instead of one.",
    },
    {
      q: "What score goal should I set before moving to harder IELTS sets?",
      a: "For objective practice on this page, aim for around 70% accuracy in foundation sets and at least 75% in your target skill area before moving into stricter timed practice. For band targets, combine these tests with real writing and speaking feedback.",
    },
  ];

  const toeflFaqs = [
    {
      q: "Which TOEFL section should I improve first if my score is stuck?",
      a: "Start with your weakest section from your latest mock result. For many students, Listening and Speaking improvement gives the fastest overall score gain because those sections affect both direct and integrated task performance.",
    },
    {
      q: "How should I practice TOEFL integrated tasks effectively?",
      a: "Use a three-step method: capture key points from each source, map how they connect (support/challenge), then respond with structure. Do not copy text; summarize relationships clearly in your own words.",
    },
    {
      q: "Are these TOEFL sets official ETS questions?",
      a: "No. These are original, exam-pattern-based practice sets for learning and self-assessment. Always verify current TOEFL iBT format and official score-use rules from ETS before test booking.",
    },
    {
      q: "How many TOEFL practice sessions should I run weekly?",
      a: "A practical plan is 4 to 6 sessions per week: two section-focused sessions, one integrated-task session, one full timed mini-mock, and one review-focused correction session.",
    },
    {
      q: "What is a practical readiness benchmark before exam booking?",
      a: "Aim for consistent mock performance near your target score range across multiple attempts, not one isolated high score. Stability in Reading, Listening, Speaking, and Writing together is the best readiness signal.",
    },
  ];

  const aviationFaqs = [
    {
      q: "How should I choose between cabin crew, ground staff, and support staff roles?",
      a: "Choose based on your strengths: cabin crew is communication and service heavy, ground staff is process and passenger-flow focused, and support staff is operations discipline with safety-first execution.",
    },
    {
      q: "Where should I apply for aviation jobs officially?",
      a: "Use official recruitment channels only: airline career pages and airport operator websites. Avoid unofficial agents and verify every opening directly from the employer website.",
    },
    {
      q: "What should I prepare before aviation interviews?",
      a: "Prepare role-specific scenarios, communication clarity, customer handling responses, and operational discipline examples. Also keep your documents, resume, and role understanding ready.",
    },
    {
      q: "Are these official aviation exam papers?",
      a: "No. These are original practice sets designed for job-readiness and interview preparation. They are not official airline or airport authority exam papers.",
    },
  ];

  const aviationEnglishGuidance = [
    {
      role: "Cabin Crew English Focus",
      points: [
        "Practice polite passenger greetings, reassurance lines, and safety-instruction phrasing.",
        "Train short, clear answers for interview questions like 'Why cabin crew?' and 'How do you handle difficult passengers?'.",
        "Record your voice daily for 3-5 minutes to improve pace, pronunciation clarity, and confidence.",
      ],
    },
    {
      role: "Ground Staff English Focus",
      points: [
        "Practice check-in and delay-update language using simple and accurate sentence structures.",
        "Prepare role phrases: document verification requests, queue guidance, and escalation updates.",
        "Use scenario drills where you explain process steps politely under time pressure.",
      ],
    },
    {
      role: "Support Staff English Focus",
      points: [
        "Build practical reporting English: issue summary, time-stamp language, and escalation statements.",
        "Practice team handover phrases for pending tasks, risks, and action ownership.",
        "Train interview storytelling with situation-action-result format for reliability-focused questions.",
      ],
    },
  ];

  const aviationInterviewQa = {
    cabinCrew: [
      {
        q: "Why do you want to become cabin crew?",
        a: "I want to work in a role where service quality and safety discipline go together. I enjoy helping people in high-pressure environments, and I have been practicing communication, grooming standards, and scenario-based responses to be ready for this responsibility.",
      },
      {
        q: "How will you handle an upset passenger during delay?",
        a: "I would first acknowledge the passenger's concern calmly, share only verified updates, and explain the next steps clearly. My goal is to reduce anxiety through respectful communication and consistent follow-up.",
      },
    ],
    groundStaff: [
      {
        q: "What is your approach when check-in counters become crowded?",
        a: "I prioritize flow control by giving clear instructions, coordinating with nearby desks, and keeping passengers informed. This helps maintain both service quality and operational discipline.",
      },
      {
        q: "How do you respond if a document does not match requirements?",
        a: "I stay polite, explain the requirement clearly, and follow verification protocol. If needed, I escalate to the appropriate supervisor so the decision remains compliant and transparent.",
      },
    ],
    supportStaff: [
      {
        q: "How do you handle operational mistakes in your shift?",
        a: "I report the issue early, correct it through the proper process, and document preventive steps to avoid repeat errors. I focus on accountability rather than blame.",
      },
      {
        q: "What does safety-first behavior mean in support operations?",
        a: "It means following SOP strictly, communicating risks on time, and escalating quickly when required. Consistent discipline and teamwork are essential for reliable airport operations.",
      },
    ],
  };

  const aviationSpokenEnglish14DayPlan = [
    { day: "Day 1", focus: "Self-introduction basics", task: "Record a 60-90 second introduction with role target and strengths." },
    { day: "Day 2", focus: "Polite greeting language", task: "Practice 15 service greetings and 10 polite requests aloud." },
    { day: "Day 3", focus: "Clear sentence control", task: "Answer 8 interview questions in short, structured sentences." },
    { day: "Day 4", focus: "Passenger empathy phrases", task: "Practice calm responses for delay and complaint situations." },
    { day: "Day 5", focus: "Role vocabulary", task: "Revise 30 role words (cabin, check-in, support ops) and use each in a sentence." },
    { day: "Day 6", focus: "Scenario speaking", task: "Solve 5 role scenarios using situation-action-result format." },
    { day: "Day 7", focus: "Week 1 mock", task: "Do one full mock interview round and review filler words." },
    { day: "Day 8", focus: "Confidence and tone", task: "Re-record top 10 answers with slower pace and clear pronunciation." },
    { day: "Day 9", focus: "Escalation language", task: "Practice factual escalation statements with time and action details." },
    { day: "Day 10", focus: "Service recovery language", task: "Train apology and solution statements for difficult passengers." },
    { day: "Day 11", focus: "Company-fit answers", task: "Prepare 5 answers for why this airline/airport and role fit." },
    { day: "Day 12", focus: "Pressure handling", task: "Do rapid-fire Q&A: 20 questions in 20 minutes with concise replies." },
    { day: "Day 13", focus: "Final correction day", task: "Fix weak answers and remove vague lines from your response bank." },
    { day: "Day 14", focus: "Final interview simulation", task: "Run a full dress rehearsal with greeting, scenarios, and closing." },
  ];

  const aviationOfficialLinks = [
    {
      name: "Emirates Group Careers",
      href: "https://www.emiratesgroupcareers.com/",
      type: "Airline",
      note: "Cabin crew, airport services and support roles across the Emirates Group.",
    },
    {
      name: "Qatar Airways Careers",
      href: "https://careers.qatarairways.com/",
      type: "Airline",
      note: "Cabin crew, ground services and corporate openings with eligibility notes.",
    },
    {
      name: "Etihad Airways Careers",
      href: "https://careers.etihad.com/",
      type: "Airline",
      note: "Customer-facing and operational roles with Etihad Airways.",
    },
    {
      name: "Lufthansa Group Careers",
      href: "https://www.be-lufthansa.com/",
      type: "Airline",
      note: "Flight attendant, ground and operations roles across Lufthansa Group airlines.",
    },
    {
      name: "IATA",
      href: "https://www.iata.org/",
      type: "Industry Body",
      note: "International Air Transport Association: industry standards and aviation training.",
    },
    {
      name: "ICAO",
      href: "https://www.icao.int/",
      type: "Regulator",
      note: "UN agency that sets international civil aviation standards.",
    },
  ];

  return (
    <div className="site-page">
      <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm sm:p-8">
        <div className="inline-flex rounded-full border border-blue-500 bg-blue-950/60 px-3 py-1 text-sm font-semibold text-blue-200">
          {data.title} practice
        </div>
        <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
          {data.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
          {data.description}
        </p>
        {isIelts && (
          <div className="mt-5 max-w-4xl space-y-3 text-sm leading-7 text-slate-300">
            <p>
              This IELTS page is structured for three major user groups: students preparing for study abroad,
              employees aiming for work-related English proof, and immigrants preparing for migration pathways.
              Instead of one thin mixed page, you can now choose section-based tracks that match the real IELTS structure more closely.
            </p>
            <p>
              Start with the correct route first: Academic Reading for study-focused goals, General Training Reading for
              work or migration goals, and Listening, Writing, and Speaking practice for all candidate types. Every set is designed
              for attempt-review-repeat learning so you improve accuracy, confidence, and exam judgment together.
            </p>
          </div>
        )}
        {isToefl && (
          <div className="mt-5 max-w-4xl space-y-3 text-sm leading-7 text-slate-300">
            <p>
              This TOEFL page is organized section-wise for students targeting university admissions where academic English performance matters.
              You can practice Reading, Listening, Speaking, Writing, and integrated tasks in a structured path instead of random question solving.
            </p>
            <p>
              Start with your weakest section first, then move to integrated-skill practice. Each set is designed for attempt-review-repeat learning
              so score stability improves across all TOEFL iBT task types.
            </p>
          </div>
        )}
        {isAviation && (
          <div className="mt-5 max-w-4xl space-y-3 text-sm leading-7 text-slate-300">
            <p>
              This Aviation page is organized role-wise so candidates can prepare without confusion: Cabin Crew,
              Ground Staff, and Airport Support Staff each need different skills and interview patterns.
            </p>
            <p>
              Use this page for practical preparation: pick your role track first, follow application guidance,
              practice scenario-based questions, and train communication plus operational discipline before interviews.
            </p>
          </div>
        )}
        {isAiSkills && (
          <div className="mt-5 max-w-4xl space-y-3 text-sm leading-7 text-slate-300">
            <p>
              Each test covers one AI topic with 15 questions and an explanation for every answer. Start with the
              fundamentals, then work up to LLMs, retrieval-augmented generation and AI agents.
            </p>
            <p>
              Use them to check your understanding after a course, before a certification, or as warm-up for an AI
              job interview.
            </p>
          </div>
        )}
      </section>

      {isAiSkills && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Suggested order</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              ["1. Foundations", "AI and Machine Learning Fundamentals, then Prompt Engineering. No coding needed."],
              ["2. Building blocks", "Python for AI, then LLMs, Tokens and Embeddings."],
              ["3. Building AI apps", "RAG, then AI Agents and Tool Use. These match what AI engineer interviews ask."],
            ].map(([title, text]) => (
              <div key={title} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/courses/ai-agents" className="site-btn-secondary px-5 py-3 text-center">
              Watch the free AI Agents course
            </Link>
            <Link href="/skills" className="site-btn-secondary px-5 py-3 text-center">
              Explore AI skills roadmaps
            </Link>
          </div>
        </section>
      )}

      {isIelts && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-700 bg-slate-800/60 p-6">
            <h2 className="text-xl font-bold text-slate-300">Who should choose this</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Students preparing for study abroad admissions and university English requirements.</li>
              <li>Working professionals who need IELTS for jobs, licensing, or relocation plans.</li>
              <li>Immigration applicants preparing for General Training and practical English use cases.</li>
              <li>Learners who want explanation-based practice before full mock testing or paid coaching.</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-rose-700 bg-rose-950/30 p-6">
            <h2 className="text-xl font-bold text-slate-300">Who should avoid this format</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Candidates who want only official Cambridge books or copyrighted past papers.</li>
              <li>Learners expecting live speaking evaluation or scored essay correction on this page alone.</li>
              <li>Users who want shortcuts without reviewing explanations and recurring mistakes.</li>
              <li>People who still have not decided whether they need IELTS Academic or General Training.</li>
            </ul>
          </div>
        </section>
      )}

      {isToefl && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-700 bg-slate-800/60 p-6">
            <h2 className="text-xl font-bold text-slate-300">Who should choose this</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Students applying to universities that accept TOEFL iBT for English proficiency proof.</li>
              <li>Learners needing structured section practice in Reading, Listening, Speaking, and Writing.</li>
              <li>Candidates struggling with integrated tasks where multi-source response quality is tested.</li>
              <li>Students who want explanation-based practice before taking full timed mock simulations.</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-rose-700 bg-rose-950/30 p-6">
            <h2 className="text-xl font-bold text-slate-300">Who should avoid this format</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Candidates who want only official ETS content and no original practice material.</li>
              <li>Learners expecting speaking and writing score evaluation without human review.</li>
              <li>Users who skip post-test analysis and focus only on one-time raw scores.</li>
              <li>Students not yet clear whether target universities prefer TOEFL, IELTS, or both.</li>
            </ul>
          </div>
        </section>
      )}

      {isIelts && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Step-by-step IELTS practice roadmap</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 1: Choose the correct exam route</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Pick Academic if your goal is university or higher education. Pick General Training if your goal is work,
                migration, or practical English proof.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 2: Build one skill at a time</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Start with Listening or Reading sets to improve objective accuracy first. Then add Writing strategy and Speaking confidence practice.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 3: Add timed rounds</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Use 40-question listening and reading sets under realistic timing. Track careless errors separately from vocabulary or comprehension gaps.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 4: Review by skill, not only score</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                After every set, ask whether the mistake came from weak vocabulary, slow reading, poor concentration, weak task structure, or short spoken answers.
              </p>
            </div>
          </div>
        </section>
      )}

      {isToefl && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Step-by-step TOEFL practice roadmap</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 1: Set your target score and timeline</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Start with your university requirement and build a weekly practice plan based on time left before test date.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 2: Fix section weaknesses first</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Use section-specific sets to improve weak areas before jumping to full integrated-task rounds.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 3: Add integrated-skill simulations</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Practice read-listen-speak and read-listen-write combinations to build real TOEFL response readiness.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 4: Review by error pattern</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Classify mistakes into comprehension gaps, structure gaps, and timing issues to improve faster.
              </p>
            </div>
          </div>
        </section>
      )}

      {isIelts && (
        <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
          <div className="inline-flex rounded-full border border-blue-500 bg-blue-950/60 px-3 py-1 text-sm font-semibold text-blue-200">
            IELTS Format At A Glance
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">How these IELTS practice tests map to real exam needs</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            IELTS has four core skill areas: Listening, Reading, Writing, and Speaking. Academic and General Training candidates share
            Listening and Speaking, while Reading and Writing expectations differ depending on the route. This page separates those paths
            so students, employees, and immigrants can practice with more purpose.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Listening</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">40 transcript-based questions to train detail capture, focus, and answer checking.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Academic Reading</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">For study abroad applicants who need stronger passage analysis and academic vocabulary control.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">General Reading</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">For employees and immigrants handling notices, workplace messages, and practical English texts.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Writing and Speaking</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Objective strategy practice to improve structure, fluency habits, and common band-limiting decisions.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-5 text-sm leading-7 text-slate-300">
              <p className="font-semibold text-white">Choose IELTS Academic if</p>
              <p className="mt-2">You are applying to universities, colleges, or student pathways and need stronger academic reading and writing support.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-5 text-sm leading-7 text-slate-300">
              <p className="font-semibold text-white">Choose IELTS General Training if</p>
              <p className="mt-2">You are preparing for migration, work-related English proof, or practical everyday reading tasks instead of academic passages.</p>
            </div>
          </div>
        </section>
      )}

      {isToefl && (
        <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
          <div className="inline-flex rounded-full border border-blue-500 bg-blue-950/60 px-3 py-1 text-sm font-semibold text-blue-200">
            TOEFL iBT Format At A Glance
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">How these TOEFL practice tests map to real exam needs</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            TOEFL iBT evaluates academic English through Reading, Listening, Speaking, and Writing, with strong emphasis on integrated skills.
            This page separates those practice tracks so students can improve section scores while also building cross-skill response quality.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Reading</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Academic passage logic, inference quality, and evidence-based answer accuracy.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Listening</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Lecture and conversation comprehension with note-based decision control.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Speaking</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Independent and integrated response structure under strict time limits.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Writing</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Integrated writing and academic discussion strategy with coherence focus.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Integrated Skills</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Read-listen-speak and read-listen-write performance for score stability.</p>
            </div>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-700 bg-slate-800/60 p-6">
            <h2 className="text-xl font-bold text-slate-300">Who should choose this</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Candidates preparing for cabin crew interviews and service scenarios.</li>
              <li>Aspirants targeting airport ground operations and check-in assistance roles.</li>
              <li>Applicants for support and operations-assistant style airport positions.</li>
              <li>Beginners who want structured role-wise preparation instead of random job advice.</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-rose-700 bg-rose-950/30 p-6">
            <h2 className="text-xl font-bold text-slate-300">Who should avoid this format</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Users expecting guaranteed placement shortcuts.</li>
              <li>Candidates relying only on unofficial agent claims.</li>
              <li>Learners who do not want interview scenario practice.</li>
              <li>Applicants looking only for pilot licensing exam preparation.</li>
            </ul>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
          <div className="inline-flex rounded-full border border-blue-500 bg-blue-950/60 px-3 py-1 text-sm font-semibold text-blue-200">
            Aviation Role Tracks
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">Choose your role path clearly</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            Aviation hiring is not one single profile. Role clarity improves preparation quality and interview confidence.
            Start with the correct path below and use the matching practice set first.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Cabin Crew</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Passenger service, communication, safety awareness, and high-pressure behavior handling.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Ground Staff</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Check-in process discipline, passenger support, queue control, and documentation awareness.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Support Staff</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">Operational support, shift discipline, reporting quality, and safety-first teamwork.</p>
            </div>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Step-by-step aviation preparation roadmap</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 1: Pick role target first</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Decide whether you are applying for cabin crew, ground staff, or support staff. Your preparation strategy should match role demands.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 2: Apply through official channels</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Track openings from official airline and airport operator career pages. Verify recruitment notices directly before sharing documents.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 3: Practice interview scenarios</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Train role-specific situations: passenger conflict, delay handling, teamwork pressure, and safety communication.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 4: Build a repeat routine</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Use weekly rounds: one practice set, one mock interview round, one feedback session, and one targeted improvement cycle.
              </p>
            </div>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">How to apply and prepare interviews</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm leading-7 text-slate-300">
              <p className="font-semibold text-white">Official application checklist</p>
              <p className="mt-2">Use official employer websites, keep updated resume, valid ID documents, educational records, and role-focused profile summary ready.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm leading-7 text-slate-300">
              <p className="font-semibold text-white">Mock interview checklist</p>
              <p className="mt-2">Practice self-introduction, role motivation, customer-handling scenarios, teamwork examples, and calm responses under pressure.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm leading-7 text-slate-300">
              <p className="font-semibold text-white">Role-specific practice tips</p>
              <p className="mt-2">Cabin crew: service language and confidence. Ground staff: process clarity and queue handling. Support staff: discipline, reporting, and safety focus.</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm leading-7 text-slate-300">
              <p className="font-semibold text-white">Avoid common mistakes</p>
              <p className="mt-2">Avoid fake recruiters, avoid unclear role applications, and avoid generic interview answers without real examples.</p>
            </div>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-white">English practice guidance for aviation roles</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            Strong English communication improves interview confidence and on-duty performance across cabin crew,
            ground staff, and support operations. Use the dedicated Aviation English practice set plus these role-focused drills.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {aviationEnglishGuidance.map((item) => (
              <div key={item.role} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <p className="text-sm font-semibold text-white">{item.role}</p>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
          <div className="inline-flex rounded-full border border-emerald-700 bg-[#0b1220] px-3 py-1 text-sm font-medium text-slate-300">
            Aviation English Roadmap
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">Set 1 to Set 5 progression with score benchmarks</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            Follow this order strictly so your language foundation, scenario quality, and interview confidence improve step by step.
            Move to the next set only when you hit the benchmark score in your current set.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 1: Aviation English Set 1</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Focus: basic service phrases, interview grammar, and polite communication lines.
              </p>
              <p className="mt-2 text-sm font-medium text-slate-300">Benchmark to move up: 70% or above</p>
              <Link
                href="/practice-tests/aviation/aviation-english-communication-practice-set-1"
                className="mt-3 inline-flex site-btn-primary px-4 py-2 text-sm"
              >
                Start Set 1
              </Link>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 2: Aviation English Set 2</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Focus: intermediate grammar control, scenario responses, and stronger interview answer quality.
              </p>
              <p className="mt-2 text-sm font-medium text-slate-300">Benchmark to move up: 75% or above</p>
              <Link
                href="/practice-tests/aviation/aviation-english-communication-practice-set-2"
                className="mt-3 inline-flex site-btn-primary px-4 py-2 text-sm"
              >
                Start Set 2
              </Link>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 3: Aviation English Set 3</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Focus: advanced spoken scenarios, escalation language, and final-round interview communication.
              </p>
              <p className="mt-2 text-sm font-medium text-slate-300">Benchmark to move up: 80% or above</p>
              <Link
                href="/practice-tests/aviation/aviation-english-communication-practice-set-3"
                className="mt-3 inline-flex site-btn-primary px-4 py-2 text-sm"
              >
                Start Set 3
              </Link>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 4: Aviation English Set 4</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Focus: advanced policy language, escalation clarity, and multi-step spoken scenario control.
              </p>
              <p className="mt-2 text-sm font-medium text-slate-300">Benchmark to move up: 82% or above</p>
              <Link
                href="/practice-tests/aviation/aviation-english-communication-practice-set-4"
                className="mt-3 inline-flex site-btn-primary px-4 py-2 text-sm"
              >
                Start Set 4
              </Link>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Step 5: Aviation English Set 5</p>
              <p className="mt-2 text-sm leading-7 text-slate-300">
                Focus: final interview mastery with high-pressure communication and consistent response quality.
              </p>
              <p className="mt-2 text-sm font-medium text-slate-300">Final readiness target: 85% or above</p>
              <Link
                href="/practice-tests/aviation/aviation-english-communication-practice-set-5"
                className="mt-3 inline-flex site-btn-primary px-4 py-2 text-sm"
              >
                Start Set 5
              </Link>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-slate-300">
            If your score is below the benchmark, repeat the same set after 48 hours and correct weak answer patterns before progressing.
          </p>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
          <div className="inline-flex rounded-full border border-blue-500 bg-blue-950/60 px-3 py-1 text-sm font-semibold text-blue-200">
            Spoken English 14-Day Routine
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">Daily spoken English plan for aviation interviews</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            Follow this day-wise routine to improve clarity, confidence, and interview response quality for cabin crew,
            ground staff, and support staff roles.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {aviationSpokenEnglish14DayPlan.map((item) => (
              <div key={item.day} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">{item.day}</p>
                <p className="mt-2 text-sm font-semibold text-white">{item.focus}</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">{item.task}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold text-white">Mock interview questions with sample answers</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            Practice these answers in your own words. Keep replies specific, honest, and role-focused rather than memorized scripts.
          </p>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Cabin Crew Interview Q&A</p>
              <div className="mt-3 space-y-3">
                {aviationInterviewQa.cabinCrew.map((item) => (
                  <div key={item.q} className="rounded-xl border border-slate-700 bg-[#0b1220] p-3">
                    <p className="text-sm font-semibold text-white">Q: {item.q}</p>
                    <p className="mt-2 text-sm leading-7 text-slate-300">A: {item.a}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Ground Staff Interview Q&A</p>
              <div className="mt-3 space-y-3">
                {aviationInterviewQa.groundStaff.map((item) => (
                  <div key={item.q} className="rounded-xl border border-slate-700 bg-[#0b1220] p-3">
                    <p className="text-sm font-semibold text-white">Q: {item.q}</p>
                    <p className="mt-2 text-sm leading-7 text-slate-300">A: {item.a}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
              <p className="text-sm font-semibold text-white">Support Staff Interview Q&A</p>
              <div className="mt-3 space-y-3">
                {aviationInterviewQa.supportStaff.map((item) => (
                  <div key={item.q} className="rounded-xl border border-slate-700 bg-[#0b1220] p-3">
                    <p className="text-sm font-semibold text-white">Q: {item.q}</p>
                    <p className="mt-2 text-sm leading-7 text-slate-300">A: {item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
          <div className="inline-flex rounded-full border border-blue-500 bg-blue-950/60 px-3 py-1 text-sm font-semibold text-blue-200">
            Official Links
          </div>
          <h2 className="mt-4 text-2xl font-bold text-white">Official aviation career and industry links</h2>
          <p className="mt-3 max-w-4xl text-base leading-7 text-slate-300">
            Apply only through verified employer portals and check official authority notices before sharing documents or paying any fee.
            These links are provided to help candidates avoid unofficial channels.
          </p>
          <div className="mt-4 rounded-2xl border border-amber-700 bg-amber-950/40 p-4 text-sm leading-7 text-slate-300">
            <p>
              Compliance note: This page is informational only. We are not affiliated with these employers or authorities,
              we do not charge recruitment fees, and we do not guarantee selection or interview calls.
            </p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {aviationOfficialLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 transition hover:border-sky-300 hover:shadow-sm"
              >
                <div className="inline-flex rounded-full bg-blue-950/50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-blue-300">
                  {item.type}
                </div>
                <p className="mt-3 text-base font-semibold text-white">{item.name}</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">{item.note}</p>
                <p className="mt-3 text-sm font-medium text-blue-300">Open official page</p>
              </a>
            ))}
          </div>
          <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-800/70 p-5 text-sm leading-7 text-slate-300">
            <p className="font-semibold text-white">Safe-application reminder</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Always verify the final job post on the employer domain before applying.</li>
              <li>Do not pay money to unofficial agents for interview or joining promises.</li>
              <li>Read eligibility, age, and document rules directly from the official listing.</li>
            </ul>
            <p className="mt-3">
              Career portal addresses change often. If a link has moved, search for the careers page on the employer&apos;s own website.
            </p>
          </div>
        </section>
      )}

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Practice Sets</h2>
        <div className="grid gap-4">
          {isIelts || isToefl ? (
            <>
              {languageTestGroups.map((group) => (
                <div key={group.key} className="space-y-6">
                  <div className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="max-w-3xl">
                        <div className="inline-flex rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-sm font-medium text-slate-300">
                          {group.shortName}
                        </div>
                        <h3 className="mt-4 text-2xl font-bold text-white">{group.title}</h3>
                        <p className="mt-3 text-sm leading-7 text-slate-300">{group.description}</p>
                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                          <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm text-slate-300">
                            <div className="font-semibold text-white">Real-test format</div>
                            <div className="mt-1">{group.format}</div>
                          </div>
                          <div className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm text-slate-300">
                            <div className="font-semibold text-white">Real-test timing</div>
                            <div className="mt-1">{group.duration}</div>
                          </div>
                        </div>
                        <p className="mt-4 text-sm leading-7 text-slate-300">{group.bestFor}</p>
                        <p className="mt-4 rounded-2xl border border-slate-700 bg-slate-800/70 p-4 text-sm leading-7 text-slate-300">{group.note}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {group.sets.map((set) => (
                      <div
                        key={set.slug}
                        className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="max-w-3xl">
                            <span className="inline-flex rounded-full bg-slate-800 px-3 py-1 text-sm font-medium text-slate-300">
                              {set.sectionLabel || set.examType}
                            </span>
                            <h4 className="mt-4 text-2xl font-bold text-white">{set.title}</h4>
                            <p className="mt-3 text-sm leading-7 text-slate-300">{set.description}</p>
                            <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium text-slate-300">
                              <span className="rounded-full bg-slate-800 px-3 py-1">{set.questionCount} Questions</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1">~{set.estimatedMinutes} min</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1 capitalize">{set.level}</span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                            <Link
                              href={`/practice-tests/${set.category}/${set.slug}`}
                              className="site-btn-primary px-5 py-3 text-center"
                            >
                              View Practice Set
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {ieltsFoundationSets.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-slate-900">Foundation English Basics</h3>
                  <p className="text-sm leading-7 text-slate-600">
                    {isIelts
                      ? "These shorter sets are useful before moving into section-based IELTS practice if you still need grammar, vocabulary, and short reading confidence."
                      : "These shorter sets are useful before moving into section-based TOEFL practice if you still need grammar, vocabulary, and short reading confidence."}
                  </p>
                  <div className="grid gap-4">
                    {ieltsFoundationSets.map((set) => (
                      <div
                        key={set.slug}
                        className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="max-w-3xl">
                            <h4 className="text-2xl font-bold text-white">{set.title}</h4>
                            <p className="mt-3 text-sm leading-7 text-slate-300">{set.description}</p>
                            <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium text-slate-300">
                              <span className="rounded-full bg-slate-800 px-3 py-1">{set.questionCount} Questions</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1">~{set.estimatedMinutes} min</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1 capitalize">{set.level}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                            <Link
                              href={`/practice-tests/${set.category}/${set.slug}`}
                              className="site-btn-primary px-5 py-3 text-center"
                            >
                              Start Foundation Set
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : isAviation ? (
            <>
              {aviationPracticeGroups.map((group) => (
                <div key={group.examType} className="space-y-4">
                  <div className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
                    <div className="inline-flex rounded-full border border-slate-700 bg-slate-800/70 px-3 py-1 text-sm font-medium text-slate-300">
                      {group.examType}
                    </div>
                    <h3 className="mt-4 text-2xl font-bold text-white">{group.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-300">{group.description}</p>
                  </div>

                  <div className="grid gap-4">
                    {group.sets.map((set) => (
                      <div
                        key={set.slug}
                        className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="max-w-3xl">
                            <h4 className="text-2xl font-bold text-white">{set.title}</h4>
                            <p className="mt-3 text-sm leading-7 text-slate-300">{set.description}</p>

                            <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium text-slate-300">
                              <span className="rounded-full bg-slate-800 px-3 py-1">{set.questionCount} Questions</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1">~{set.estimatedMinutes} min</span>
                              <span className="rounded-full bg-slate-800 px-3 py-1 capitalize">{set.level}</span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                            <Link
                              href={`/practice-tests/${set.category}/${set.slug}`}
                              className="site-btn-primary px-5 py-3 text-center"
                            >
                              Start Aviation Practice
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            nonGovSets.map((set) => (
              <div
                key={set.slug}
                className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-3xl">
                    <h2 className="text-2xl font-bold text-white">
                      {set.title}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      {set.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2 text-sm font-medium text-slate-300">
                      <span className="rounded-full bg-slate-800 px-3 py-1">
                        {set.questionCount} Questions
                      </span>
                      <span className="rounded-full bg-slate-800 px-3 py-1">
                        ~{set.estimatedMinutes} min
                      </span>
                      <span className="rounded-full bg-slate-800 px-3 py-1 capitalize">
                        {set.level}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                    <Link
                      href={`/practice-tests/${set.category}/${set.slug}`}
                      className="site-btn-primary px-5 py-3 text-center"
                    >
                      {isAviation ? "Start Aviation Practice" : "Start Practice Test"}
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {isIelts && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {ieltsFaqs.map((faq) => (
              <details key={faq.q} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-white">{faq.q}</summary>
                <p className="mt-3 text-sm leading-7 text-slate-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {isToefl && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {toeflFaqs.map((faq) => (
              <details key={faq.q} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-white">{faq.q}</summary>
                <p className="mt-3 text-sm leading-7 text-slate-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {isAiSkills && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {aiSkillsFaqs.map((faq) => (
              <details key={faq.q} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-white">{faq.q}</summary>
                <p className="mt-3 text-sm leading-7 text-slate-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-white">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {aviationFaqs.map((faq) => (
              <details key={faq.q} className="rounded-2xl border border-slate-700 bg-slate-800/70 p-4">
                <summary className="cursor-pointer text-sm font-semibold text-white">{faq.q}</summary>
                <p className="mt-3 text-sm leading-7 text-slate-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {isIelts && (
        <section className="rounded-3xl border border-amber-700 bg-amber-950/40 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white">Content trust and update policy</h2>
          <div className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
            <p>
              IELTS practice questions on this page are original and created for educational self-assessment. They are not official IELTS or Cambridge materials.
            </p>
            <p>
              Listening and reading sets are designed to be closer to real section counts and timing, but writing and speaking still need human feedback for full band evaluation.
            </p>
            <p>
              Last reviewed: April 2026. Candidates should still verify the latest format and score-use rules from British Council or IDP IELTS before booking the exam.
            </p>
          </div>
        </section>
      )}

      {isToefl && (
        <section className="rounded-3xl border border-amber-700 bg-amber-950/40 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white">Content trust and update policy</h2>
          <div className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
            <p>
              TOEFL practice questions on this page are original and created for educational self-assessment. They are not official ETS materials.
            </p>
            <p>
              Section-wise and integrated-task sets are designed for realistic skill building, but speaking and writing score quality still benefits from human feedback.
            </p>
            <p>
              Last reviewed: April 2026. Candidates should verify the latest TOEFL iBT format, scoring guidance, and score-use policies from ETS before booking the exam.
            </p>
          </div>
        </section>
      )}

      {isAviation && (
        <section className="rounded-3xl border border-amber-700 bg-amber-950/40 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white">Content trust and update policy</h2>
          <div className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
            <p>
              Aviation content on this page is original job-readiness guidance and role-based practice material.
            </p>
            <p>
              This content is not affiliated with any specific airline or airport recruiter and does not guarantee hiring outcomes.
            </p>
            <p>
              Candidates should verify final vacancies and eligibility only from official recruitment portals of airlines, airport operators, and relevant authorities.
            </p>
            <p>
              Last reviewed: April 2026.
            </p>
          </div>
        </section>
      )}

      <section className="rounded-3xl border border-slate-700 bg-[#0b1220] p-6 shadow-sm">
        <h2 className="text-xl font-bold text-white">
          Next step after practice
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-300">
          Practice builds skill and confidence. Pair it with our guides on study abroad, global careers and AI
          skills to plan what comes next.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={categoryData.ctaHref}
            className="site-btn-secondary px-5 py-3 text-center"
          >
            {categoryData.ctaLabel}
          </Link>
          {isIelts && (
            <>
              <Link
                href="/global-careers"
                className="site-btn-secondary px-5 py-3 text-center"
              >
                Explore Global Careers
              </Link>
              <Link
                href="/resources"
                className="site-btn-secondary px-5 py-3 text-center"
              >
                Browse Visa And Study Resources
              </Link>
            </>
          )}
          {isToefl && (
            <>
              <Link
                href="/global-careers"
                className="site-btn-secondary px-5 py-3 text-center"
              >
                Explore Global Careers
              </Link>
              <Link
                href="/resources"
                className="site-btn-secondary px-5 py-3 text-center"
              >
                Browse Visa And Study Resources
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
