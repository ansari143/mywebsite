import { practiceSets } from "@/data/practiceTests";
import { numberedQuestions, optionsFor } from "@/lib/exam";

export type DailyQuestion = {
  id: string;
  text: string;
  options: { id: string; text: string }[];
  correct: string;
  explanation: string;
  source: { title: string; href: string };
  // Short reading text the question is about (official-format tests).
  context?: { title: string; paragraphs: string[] };
};

// Daily questions must stand alone, so only short texts are used as context.
const MAX_CONTEXT_WORDS = 300;

export const DAILY_QUESTION_COUNT = 10;

export const DAILY_EXAMS = [
  { slug: "ielts", label: "IELTS", name: "IELTS (Academic and General Training)", category: "ielts" },
  { slug: "toefl", label: "TOEFL", name: "TOEFL iBT", category: "toefl" },
  { slug: "ai-skills", label: "AI Skills", name: "AI skills (ML, prompting, LLMs, RAG, agents)", category: "ai-skills" },
  { slug: "aviation", label: "Aviation", name: "Aviation careers (cabin crew and airport roles)", category: "aviation" },
] as const;

export type DailyExam = (typeof DAILY_EXAMS)[number];

export function getDailyExam(slug: string): DailyExam | undefined {
  return DAILY_EXAMS.find((exam) => exam.slug === slug);
}

// Every question that could appear in an exam's daily set, with a link back to its full set.
export function getDailyPool(exam: DailyExam): DailyQuestion[] {
  const sets = practiceSets.filter((set) => set.category === exam.category && set.isLive !== false);

  // Choice questions about short reading texts from official-format tests.
  const fromExams = sets.flatMap((set) =>
    set.exam
      ? numberedQuestions(set.exam)
          .filter(({ group, sectionIndex }) => {
            const passage = set.exam!.sections[sectionIndex].passage;
            if (!passage || !(group.type === "mcq" || group.type === "tfng" || group.type === "ynng")) return false;
            const words = passage.paragraphs.reduce((n, p) => n + p.text.split(/\s+/).length, 0);
            return words <= MAX_CONTEXT_WORDS;
          })
          .map(({ group, question, sectionIndex }) => {
            const passage = set.exam!.sections[sectionIndex].passage!;
            return {
              id: question.id,
              text: question.prompt,
              options: optionsFor(group, question),
              correct: Array.isArray(question.answer) ? question.answer[0] : question.answer,
              explanation: question.explanation,
              source: { title: set.title, href: `/practice-tests/${set.category}/${set.slug}` },
              context: { title: passage.title, paragraphs: passage.paragraphs.map((p) => p.text) },
            };
          })
      : [],
  );

  return [
    ...fromExams,
    ...sets.flatMap((set) =>
      set.questions.map((q) => ({
        id: q.id,
        text: q.question,
        options: q.options,
        correct: q.correctAnswer,
        explanation: q.explanation,
        source: { title: set.title, href: `/practice-tests/${set.category}/${set.slug}` },
      })),
    ),
  ];
}

// Visitors are spread across time zones, so the "day" rolls over at midnight UTC.
export function todayUtc(now = new Date()): string {
  return now.toISOString().slice(0, 10);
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
