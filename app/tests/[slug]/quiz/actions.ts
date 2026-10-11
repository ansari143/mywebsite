"use server";

import { getTestBySlug, type Option } from "@/data/tests";

type AnswerId = Option["id"];

export type TopicScores = Record<string, { correct: number; total: number; percent: number }>;

export type ScoredQuestion = {
  id: string;
  text: string;
  hi?: string;
  topic?: string;
  options: Option[];
  userAnswer: AnswerId;
  correctAnswer: AnswerId;
  isCorrect: boolean;
};

export type ScoreResult = {
  result: {
    slug: string;
    title: string;
    percent: number;
    correct: number;
    total: number;
    topicScores: TopicScores;
    attemptedOn: string;
  };
  details: ScoredQuestion[];
};

// Scoring runs on the server so correct answers never ship in the quiz bundle.
export async function scoreTest(
  slug: string,
  answers: Record<string, AnswerId>,
): Promise<ScoreResult | null> {
  const test = getTestBySlug(slug);
  if (!test) return null;

  let correct = 0;
  const topicScores: TopicScores = {};

  for (const ques of test.questions) {
    const topic = ques.topic || "overall";
    topicScores[topic] ??= { correct: 0, total: 0, percent: 0 };
    topicScores[topic].total += 1;

    if (answers[ques.id] === ques.correct) {
      correct += 1;
      topicScores[topic].correct += 1;
    }
  }

  for (const entry of Object.values(topicScores)) {
    entry.percent = Math.round((entry.correct / entry.total) * 100);
  }

  const total = test.questions.length;

  return {
    result: {
      slug: test.slug,
      title: test.title,
      percent: Math.round((correct / total) * 100),
      correct,
      total,
      topicScores,
      attemptedOn: new Date().toISOString(),
    },
    details: test.questions.map((ques) => ({
      id: ques.id,
      text: ques.text,
      hi: ques.hi,
      topic: ques.topic,
      options: ques.options,
      userAnswer: answers[ques.id],
      correctAnswer: ques.correct,
      isCorrect: answers[ques.id] === ques.correct,
    })),
  };
}
