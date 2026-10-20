import {
  govPracticeCategories,
  practiceSets,
  getEngineeringPracticeGroups,
} from "@/data/practiceTests";

export type DailyQuestion = {
  id: string;
  text: string;
  hi?: string;
  options: { id: string; text: string; hi?: string }[];
  correct: string;
  explanation: string;
  source: { title: string; href: string };
};

export const DAILY_QUESTION_COUNT = 10;

export const DAILY_EXAMS = [
  { slug: "ssc", label: "SSC", name: "SSC (CGL, CHSL, MTS)", govCategory: "ssc" },
  { slug: "railway", label: "Railway", name: "Railway (RRB NTPC, Group D)", govCategory: "railway" },
  { slug: "ctet", label: "CTET", name: "CTET (Paper I and II)", govCategory: "ctet" },
  { slug: "neet", label: "NEET", name: "NEET UG", govCategory: "medical" },
  { slug: "engineering", label: "Engineering", name: "Engineering entrance (JEE, COMEDK, KCET)", govCategory: null },
] as const;

export type DailyExam = (typeof DAILY_EXAMS)[number];

export function getDailyExam(slug: string): DailyExam | undefined {
  return DAILY_EXAMS.find((exam) => exam.slug === slug);
}

// Every question that could appear in an exam's daily set, with a link back to its full set.
export function getDailyPool(exam: DailyExam): DailyQuestion[] {
  if (exam.govCategory) {
    const category = govPracticeCategories.find((c) => c.slug === exam.govCategory);
    return (category?.sets ?? [])
      .filter((set) => set.isLive)
      .flatMap((set) =>
        (set.questions ?? []).map((q) => ({
          id: q.id,
          text: q.text,
          hi: q.hi,
          options: q.options,
          correct: q.correct,
          explanation: q.explanation,
          source: { title: set.title, href: `/practice-tests/${category!.slug}/${set.slug}` },
        })),
      );
  }

  const engineeringExams = new Set(getEngineeringPracticeGroups().map((group) => group.examName));
  return practiceSets
    .filter((set) => set.category === "engineering-entrance" && engineeringExams.has(set.examType))
    .flatMap((set) =>
      set.questions.map((q) => ({
        id: q.id,
        text: q.question,
        hi: q.hi,
        options: q.options,
        correct: q.correctAnswer,
        explanation: q.explanation,
        source: { title: set.title, href: `/practice-tests/${set.category}/${set.slug}` },
      })),
    );
}

// Students are mostly in India, so the "day" rolls over at midnight IST.
export function todayInIndia(now = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function seededRandom(seedText: string): () => number {
  let seed = 0;
  for (const ch of seedText) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) | 0;
  // mulberry32
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Same exam + same date always gives the same questions, so every visitor that day
// (and the cached page) sees an identical set.
export function pickDailyQuestions(pool: DailyQuestion[], exam: string, date: string): DailyQuestion[] {
  const unique = [...new Map(pool.map((q) => [q.text.trim().toLowerCase(), q])).values()];
  const random = seededRandom(`${exam}:${date}`);
  const shuffled = [...unique];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, DAILY_QUESTION_COUNT);
}
