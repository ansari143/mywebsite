"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import type { DailyQuestion } from "@/lib/dailyPractice";
import { recordResults } from "@/lib/mistakes";

type Streak = { last: string; streak: number; best: number };

const streakKey = (exam: string) => `nge_daily_streak_${exam}`;
const answersKey = (exam: string, date: string) => `nge_daily_answers_${exam}_${date}`;

// Browser storage can be unavailable (private mode, blocked site data); the quiz
// must still work, it just won't remember anything.
function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function previousDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export default function DailyPracticeClient({
  exam,
  examLabel,
  date,
  questions,
}: {
  exam: string;
  examLabel: string;
  date: string;
  questions: DailyQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [streak, setStreak] = useState<Streak | null>(null);

  useEffect(() => {
    setAnswers(readJson<Record<string, string>>(answersKey(exam, date)) ?? {});
    setStreak(readJson<Streak>(streakKey(exam)));
  }, [exam, date]);

  const answeredCount = Object.keys(answers).length;
  const score = questions.filter((q) => answers[q.id] === q.correct).length;
  const finished = answeredCount === questions.length;

  // A streak only counts if the last completed day was today or yesterday.
  const currentStreak =
    streak && (streak.last === date || streak.last === previousDay(date)) ? streak.streak : 0;

  const answer = (question: DailyQuestion, optionId: string) => {
    if (answers[question.id]) return;
    const next = { ...answers, [question.id]: optionId };
    setAnswers(next);
    writeJson(answersKey(exam, date), next);
    // Remember wrong answers for the Mistake-to-Mastery agent.
    const correctOption = question.options.find((option) => option.id === question.correct);
    recordResults([
      {
        id: `daily/${exam}#${question.id}`,
        category: exam,
        topic: question.source.title,
        testTitle: `Daily ${examLabel} questions`,
        href: question.source.href,
        prompt: question.text,
        options: question.options,
        answer: question.correct,
        answerText: correctOption ? `${correctOption.id}. ${correctOption.text}` : question.correct,
        explanation: question.explanation,
        needsContext: Boolean(question.context),
        correct: optionId === question.correct,
      },
    ]);

    if (Object.keys(next).length === questions.length) {
      const prev = readJson<Streak>(streakKey(exam));
      if (prev?.last !== date) {
        const count = prev?.last === previousDay(date) ? prev.streak + 1 : 1;
        const updated = { last: date, streak: count, best: Math.max(count, prev?.best ?? 0) };
        writeJson(streakKey(exam), updated);
        setStreak(updated);
      }
      const finalScore = questions.filter((q) => next[q.id] === q.correct).length;
      track("daily_practice_completed", { exam, score: finalScore });
    }
  };

  const shareText = `I scored ${score}/${questions.length} in today's ${examLabel} daily practice on Nishaglobal Education. Try today's 10 questions:`;
  const shareUrl = `https://www.nishaglobaleducation.com/practice-tests/daily/${exam}`;

  return (
    <div className="space-y-6">
      <div className="site-section flex flex-wrap items-center justify-between gap-3 py-4 sm:py-5">
        <p className="font-semibold text-slate-900">
          Score: {score}/{questions.length}
          <span className="ml-3 text-sm font-normal text-slate-600">
            Answered {answeredCount} of {questions.length}
          </span>
        </p>
        <p className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">
          🔥 {currentStreak}-day streak{streak?.best ? ` · best ${streak.best}` : ""}
        </p>
      </div>

      <ol className="space-y-5">
        {questions.map((q, index) => {
          const chosen = answers[q.id];
          return (
            <li key={q.id} className="site-section">
              {q.context && (
                <details className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700" open>
                  <summary className="cursor-pointer font-semibold text-slate-900">{q.context.title}</summary>
                  {q.context.paragraphs.map((paragraph, i) => (
                    <p key={i} className="mt-2">
                      {paragraph}
                    </p>
                  ))}
                </details>
              )}
              <h2 className="text-lg font-semibold leading-7 text-slate-900">
                <span className="mr-2 text-slate-500">Q{index + 1}.</span>
                {q.text}
              </h2>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isCorrect = opt.id === q.correct;
                  const isChosen = opt.id === chosen;
                  const state = !chosen
                    ? "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                    : isCorrect
                      ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                      : isChosen
                        ? "border-red-300 bg-red-50 text-red-900"
                        : "border-slate-200 bg-white opacity-70";
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(chosen)}
                      onClick={() => answer(q, opt.id)}
                      className={`rounded-xl border p-3 text-left text-sm leading-6 transition ${state}`}
                    >
                      <span className="mr-2 font-bold">{opt.id}.</span>
                      {opt.text}
                      {isChosen && <span className="ml-2 font-semibold">{isCorrect ? "✓ Correct" : "✗ Your answer"}</span>}
                    </button>
                  );
                })}
              </div>

              {chosen && (
                <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-7 text-slate-700">
                  <p>
                    <strong>Answer: {q.correct}.</strong> {q.explanation}
                  </p>
                  <Link href={q.source.href} className="mt-1 inline-block font-semibold text-blue-700 hover:underline">
                    Practice the full set: {q.source.title} →
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {finished && (
        <div className="site-section border-emerald-200 bg-emerald-50 text-center">
          <p className="text-2xl font-bold text-slate-900">
            You scored {score}/{questions.length} today
          </p>
          <p className="mt-2 text-slate-700">
            🔥 {currentStreak}-day streak. Come back tomorrow for 10 new {examLabel} questions.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("daily_practice_shared", { exam })}
              className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Share on WhatsApp
            </a>
            <Link href="/practice-tests" className="site-btn-secondary px-5 py-3">
              More practice sets
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
