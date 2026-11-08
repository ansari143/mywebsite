// Practice questions from the site's existing question banks, graded deterministically.
//
// The bank file contains the answers, so it is only read on the server and never sent to
// the browser. Free-text questions (AI interview questions) have a stored sample answer
// and are self-checked by the learner; they are never graded automatically.

import { tokenize } from "@/lib/assistant/content";

export const BANK_LABELS: Record<string, string> = {
  "ai-course": "AI course lesson quizzes",
  "practice-ai-skills": "AI skills practice",
  "practice-ielts": "IELTS practice",
  "practice-toefl": "TOEFL practice",
  "practice-aviation": "Aviation careers practice",
  "ai-interview": "AI interview questions (self-check)",
};

export type Question = {
  id: string;
  type: "choice" | "self_check";
  bank: string;
  area: string;
  topic: string;
  difficulty: string;
  text: string;
  options: [string, string][];
  answer: string;
  explanation: string;
  resourceId: string;
  context: { title: string; paragraphs: string[] } | null;
  sampleAnswer: string | null;
};

export type PublicQuestion = {
  id: string;
  type: Question["type"];
  topic: string;
  difficulty: string;
  text: string;
  options: { id: string; text: string }[];
  context: Question["context"];
};

/** What the browser may see: never the answer, explanation or sample answer. */
export function publicQuestion(question: Question): PublicQuestion {
  return {
    id: question.id,
    type: question.type,
    topic: question.topic,
    difficulty: question.difficulty,
    text: question.text,
    options: question.options.map(([id, text]) => ({ id, text })),
    context: question.context,
  };
}

export type RawQuestionBank = {
  questions: {
    id: string;
    type: Question["type"];
    bank: string;
    area: string;
    topic: string;
    difficulty?: string;
    text: string;
    options?: { id: string; text: string }[];
    answer?: string;
    explanation?: string;
    resourceId: string;
    context?: Question["context"];
    sampleAnswer?: string | null;
  }[];
};

export class QuestionBank {
  readonly questions: Question[];
  private terms: Set<string>[];
  private df = new Map<string, number>();

  constructor(raw: RawQuestionBank) {
    this.questions = raw.questions.map((q) => ({
      id: q.id,
      type: q.type,
      bank: q.bank,
      area: q.area,
      topic: q.topic,
      difficulty: q.difficulty ?? "medium",
      text: q.text,
      options: (q.options ?? []).map((o) => [o.id, o.text] as [string, string]),
      answer: q.answer ?? "",
      explanation: q.explanation ?? "",
      resourceId: q.resourceId,
      context: q.context ?? null,
      sampleAnswer: q.sampleAnswer ?? null,
    }));
    this.terms = this.questions.map((q) => new Set(tokenize(`${q.topic} ${q.text}`)));
    for (const terms of this.terms) for (const term of terms) this.df.set(term, (this.df.get(term) ?? 0) + 1);
  }

  /** A question matching the topic words and/or bank, avoiding ones already asked. */
  pick({ topic, bank, exclude = new Set(), level, random = Math.random }: { topic?: string | null; bank?: string | null; exclude?: Set<string>; level?: string | null; random?: () => number }): Question | null {
    const base = new Set(tokenize(topic ?? ""));
    // A word no stored question uses: there is no bank for this topic.
    if (base.size && [...base].some((term) => !this.df.get(term))) return null;
    const wanted = new Set(tokenize(topic ?? "", true));
    const needed = base.size ? Math.ceil(0.6 * base.size) : 0;
    const scored: [number, Question][] = [];
    this.questions.forEach((question, i) => {
      if (exclude.has(question.id) || (bank && question.bank !== bank)) return;
      const terms = this.terms[i];
      let score = wanted.size ? [...wanted].filter((t) => terms.has(t)).length : 1;
      const baseMatched = [...base].filter((t) => terms.has(t)).length;
      if (wanted.size && (score === 0 || (baseMatched < needed && score < needed))) return;
      if ((level === "beginner" && question.difficulty === "easy") || (level === "advanced" && question.difficulty === "hard")) score += 1;
      scored.push([score, question]);
    });
    if (!scored.length) return null;
    const top = Math.max(...scored.map(([score]) => score));
    const best = scored.filter(([score]) => score >= Math.max(1, top - 1)).map(([, q]) => q);
    return best[Math.floor(random() * best.length)] ?? best[0];
  }
}

const LETTER = /^\s*(?:option|answer|ans|choice)?\s*(?:is\s*)?\(?([a-d])\)?\s*[.):]?\s*$/i;

/** Maps a learner's reply ("b", "Option C", "(a)", "not given" or the option text) to an
 *  option id. Returns null when the reply is not clearly one option. */
export function parseChoice(question: Question, given: string): string | null {
  const text = given.trim();
  if (!text) return null;
  const ids = question.options.map(([id]) => id);
  for (const id of ids) if (text.toUpperCase() === id.toUpperCase()) return id;
  const match = LETTER.exec(text);
  if (match) {
    const letter = match[1].toUpperCase();
    if (ids.includes(letter)) return letter;
    const position = "ABCD".indexOf(letter);
    if (position < ids.length) return ids[position];
  }
  const clean = (value: string) => value.toLowerCase().replace(/\s+/g, " ").replace(/^[ .]+|[ .]+$/g, "");
  const lowered = clean(text);
  for (const [id, optionText] of question.options) if (lowered === clean(optionText)) return id;
  return null;
}

export function gradeChoice(question: Question, optionId: string): boolean {
  return optionId === question.answer;
}

export function optionText(question: Question, optionId: string): string {
  return question.options.find(([id]) => id === optionId)?.[1] ?? optionId;
}
