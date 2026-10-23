// Exam-style test model shared by every practice set. IELTS/TOEFL sets describe
// passages and question groups directly; older multiple-choice sets are converted
// with fromPracticeSet so one test screen runs everything.
import type { PracticeSet } from "@/data/practiceTests";

export type ExamOption = { id: string; text: string };

// Simple data charts for IELTS Academic Writing Task 1.
export type ExamChart =
  | { kind: "bar" | "line"; title: string; unit: string; categories: string[]; series: { name: string; values: number[] }[] }
  | { kind: "table"; title: string; columns: string[]; rows: string[][] };

// Writing and speaking tasks are not auto-scored: the learner compares their work
// with the model answer and ticks the checklist.
export type ExamTask = {
  minWords?: number; // writing
  suggestedMinutes?: number; // writing
  chart?: ExamChart; // writing
  prepSeconds?: number; // speaking
  speakSeconds?: number; // speaking
  // Read aloud before the response (examiner question, sentence to repeat).
  spoken?: { speaker: string; voice: ExamVoice; text: string };
  hidePrompt?: boolean; // keep the spoken text hidden until submitted (Listen and Repeat)
  cueCard?: string[]; // IELTS Speaking Part 2 points
  endPunctuation?: string; // Build a Sentence: shown after the tiles
  modelAnswer: string[];
  checklist: string[];
};

export type ExamQuestion = {
  id: string;
  prompt: string;
  // Option id for choice questions; accepted spellings for typed answers.
  answer: string | string[];
  explanation: string;
  options?: ExamOption[]; // per-question options (multiple choice); word tiles for "build"
  topic?: string;
  task?: ExamTask;
};

export type ExamGroupType =
  | "mcq" // each question has its own options
  | "tfng" // TRUE / FALSE / NOT GIVEN
  | "ynng" // YES / NO / NOT GIVEN
  | "matching" // one shared option list (headings, paragraphs, people, endings)
  | "completion" // typed answer with a word limit
  | "words" // TOEFL Complete the Words: missing letters typed inline in a paragraph
  | "build" // TOEFL Build a Sentence: word tiles put in order (scored)
  | "write" // writing task with a word count (self-assessed)
  | "speak"; // speaking task recorded on the device (self-assessed)

// A simple plan for map-labelling questions: fixed landmarks plus lettered spots.
export type ExamMap = {
  width: number;
  height: number;
  features: { label: string; x: number; y: number; w: number; h: number; shape?: "rect" | "ellipse" | "path" }[];
  spots: { id: string; x: number; y: number }[];
  compass?: boolean;
};

export type ExamGroup = {
  type: ExamGroupType;
  instructions: string;
  title?: string; // e.g. a summary or table heading
  options?: ExamOption[]; // shared options for "matching"
  wordLimit?: number; // for "completion"
  limitText?: string; // overrides the default word-limit wording
  map?: ExamMap; // plan shown above map-labelling questions
  // "words" groups: paragraph with {{questionId}} where each gap goes.
  text?: string;
  questions: ExamQuestion[];
};

export type ExamPassage = {
  title: string;
  intro?: string;
  paragraphs: { label?: string; text: string }[];
};

export type ExamVoice = { gender: "female" | "male"; accent: "en-GB" | "en-US" | "en-AU" };

// Listening recordings are read aloud by the browser, one line per utterance.
// `pause` lines give the official reading/checking time between parts of a recording.
export type ExamAudioLine = { speaker: string; text: string } | { pause: number };

export type ExamAudio = {
  voices: Record<string, ExamVoice>;
  script: ExamAudioLine[];
};

export type ExamSection = {
  id: string;
  title: string;
  passage?: ExamPassage;
  audio?: ExamAudio;
  // TOEFL: questions are shown only after the recording has played (in timed mode).
  questionsAfterAudio?: boolean;
  groups: ExamGroup[];
};

export type ExamScoring = "ielts-academic-reading" | "ielts-general-reading" | "ielts-listening" | "toefl" | "percent";

export type ExamTest = {
  durationMinutes: number;
  scoring: ExamScoring;
  sections: ExamSection[];
  // "continuous": one recording runs through every section (IELTS).
  // "per-section": each section's recording plays when you reach it (TOEFL).
  audioFlow?: "continuous" | "per-section";
};

export const GROUP_TYPE_LABELS: Record<ExamGroupType, string> = {
  mcq: "Multiple choice",
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  matching: "Matching",
  completion: "Completion",
  words: "Complete the Words",
  build: "Build a Sentence",
  write: "Writing task",
  speak: "Speaking task",
};

export const TFNG_OPTIONS: ExamOption[] = [
  { id: "TRUE", text: "TRUE" },
  { id: "FALSE", text: "FALSE" },
  { id: "NOT GIVEN", text: "NOT GIVEN" },
];

export const YNNG_OPTIONS: ExamOption[] = [
  { id: "YES", text: "YES" },
  { id: "NO", text: "NO" },
  { id: "NOT GIVEN", text: "NOT GIVEN" },
];

export function optionsFor(group: ExamGroup, question: ExamQuestion): ExamOption[] {
  if (group.type === "tfng") return TFNG_OPTIONS;
  if (group.type === "ynng") return YNNG_OPTIONS;
  if (group.type === "matching") return group.options ?? [];
  return question.options ?? [];
}

// Questions are numbered 1..n across the whole test, in section and group order.
export function numberedQuestions(test: ExamTest) {
  const out: { number: number; sectionIndex: number; group: ExamGroup; question: ExamQuestion }[] = [];
  test.sections.forEach((section, sectionIndex) =>
    section.groups.forEach((group) =>
      group.questions.forEach((question) => out.push({ number: out.length + 1, sectionIndex, group, question })),
    ),
  );
  return out;
}

export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[.,;:!?"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(text: string): number {
  const clean = normalizeAnswer(text);
  return clean ? clean.split(" ").length : 0;
}

export function acceptedAnswers(question: ExamQuestion): string[] {
  return Array.isArray(question.answer) ? question.answer : [question.answer];
}

// Writing and speaking tasks are self-assessed and never counted in the score.
export function isScored(group: ExamGroup): boolean {
  return group.type !== "write" && group.type !== "speak";
}

export function isCorrect(group: ExamGroup, question: ExamQuestion, given: string | undefined): boolean {
  if (!given) return false;
  if (!isScored(group)) return false;
  if (group.type === "words" || group.type === "build") {
    const value = normalizeAnswer(given);
    return acceptedAnswers(question).some((accepted) => normalizeAnswer(accepted) === value);
  }
  if (group.type === "completion") {
    // As in the real test, an answer over the word limit is marked wrong.
    if (group.wordLimit && wordCount(given) > group.wordLimit) return false;
    const value = normalizeAnswer(given);
    return acceptedAnswers(question).some((accepted) => normalizeAnswer(accepted) === value);
  }
  return acceptedAnswers(question).includes(given);
}

// Text of the correct answer for display.
export function answerText(group: ExamGroup, question: ExamQuestion): string {
  if (group.type === "completion") return acceptedAnswers(question).join(" / ");
  // Accepted answers are [missing letters, full word]; show the full word.
  if (group.type === "words") return acceptedAnswers(question).at(-1)!;
  if (group.type === "build") return acceptedAnswers(question)[0] + (question.task?.endPunctuation ?? "");
  if (group.type === "write" || group.type === "speak") return "See the model answer";
  const id = acceptedAnswers(question)[0];
  const option = optionsFor(group, question).find((item) => item.id === id);
  if (!option || option.text === id) return id;
  return `${id}. ${option.text}`;
}

export const WORD_LIMIT_TEXT: Record<number, string> = {
  1: "ONE WORD ONLY",
  2: "NO MORE THAN TWO WORDS",
  3: "NO MORE THAN THREE WORDS",
};

// IELTS publishes these raw-score-to-band tables as an approximate guide; they vary
// slightly between test versions, so results are shown as an estimate.
const BAND_TABLES: Record<Exclude<ExamScoring, "percent" | "toefl">, [number, number][]> = {
  "ielts-academic-reading": [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
  "ielts-general-reading": [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5]],
  "ielts-listening": [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
};

// Estimated band for a raw score out of 40, or null when the test is not banded.
// ETS does not publish a raw-score conversion for the 1-6 scale, so TOEFL results use
// this rough guide based on the share of questions answered correctly.
const TOEFL_GUIDE: [number, number][] = [[95, 6], [88, 5.5], [80, 5], [70, 4.5], [60, 4], [50, 3.5], [40, 3], [30, 2.5], [20, 2], [10, 1.5]];

export function estimateBand(scoring: ExamScoring, correct: number, total: number): number | null {
  if (scoring === "percent") return null;
  if (scoring === "toefl") {
    const percent = total ? (correct / total) * 100 : 0;
    for (const [min, band] of TOEFL_GUIDE) if (percent >= min) return band;
    return 1;
  }
  // Tables are for 40 questions; scale shorter tests so partial sets still get an estimate.
  const raw = total === 40 ? correct : Math.round((correct / total) * 40);
  for (const [min, band] of BAND_TABLES[scoring]) if (raw >= min) return band;
  return 2;
}

export function fromPracticeSet(set: PracticeSet): ExamTest {
  return {
    durationMinutes: set.estimatedMinutes,
    scoring: "percent",
    sections: [
      {
        id: "main",
        title: set.sectionLabel ?? set.title,
        groups: [
          {
            type: "mcq",
            instructions: "Choose the correct answer, A, B, C or D.",
            questions: set.questions.map((q) => ({
              id: q.id,
              prompt: q.question,
              options: q.options,
              answer: q.correctAnswer,
              explanation: q.explanation,
              topic: q.topic,
            })),
          },
        ],
      },
    ],
  };
}

export function examFor(set: PracticeSet): ExamTest {
  return set.exam ?? fromPracticeSet(set);
}
