"use client";

import { track } from "@vercel/analytics";
import { useState } from "react";
import type { PracticeQuestion } from "@/data/practiceTests";
import { markLessonComplete } from "@/lib/aiCourseProgress";

/** End-of-lesson check. Passing (60% or more) marks the lesson complete. */
export default function LessonQuiz({ slug, questions }: { slug: string; questions: PracticeQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const score = questions.filter((question) => answers[question.id] === question.correctAnswer).length;
  const passed = score / questions.length >= 0.6;
  const allAnswered = questions.every((question) => answers[question.id]);

  const check = () => {
    setChecked(true);
    track("ai_course_quiz", { lesson: slug, score, total: questions.length });
    if (score / questions.length >= 0.6) markLessonComplete(slug, score, questions.length);
  };

  return (
    <div>
      <ol className="space-y-5">
        {questions.map((question, index) => {
          const chosen = answers[question.id];
          return (
            <li key={question.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="font-semibold text-slate-900">
                {index + 1}. {question.question}
              </p>
              <div className="mt-3 grid gap-2" role="radiogroup" aria-label={`Question ${index + 1}`}>
                {question.options.map((option) => {
                  const isChosen = chosen === option.id;
                  const isRight = option.id === question.correctAnswer;
                  const style = checked
                    ? isRight
                      ? "border-emerald-500 bg-emerald-50"
                      : isChosen
                        ? "border-rose-400 bg-rose-50"
                        : "border-slate-200 bg-white"
                    : isChosen
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-blue-300";
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isChosen}
                      disabled={checked}
                      onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                      className={`rounded-xl border px-4 py-3 text-left text-base leading-6 text-slate-800 transition ${style}`}
                    >
                      <strong className="mr-2">{option.id}</strong>
                      {option.text}
                    </button>
                  );
                })}
              </div>
              {checked && (
                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-base leading-7 text-slate-700">
                  <strong className={chosen === question.correctAnswer ? "text-emerald-700" : "text-rose-700"}>
                    {chosen === question.correctAnswer ? "Correct. " : `The answer is ${question.correctAnswer}. `}
                  </strong>
                  {question.explanation}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {!checked ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={check} disabled={!allAnswered} className="site-btn-primary px-6 py-3 disabled:cursor-not-allowed disabled:opacity-50">
            Check my answers
          </button>
          {!allAnswered && <span className="text-sm text-slate-500">Answer all {questions.length} questions to check.</span>}
        </div>
      ) : (
        <div className={`mt-5 rounded-2xl border p-5 ${passed ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
          <p className="text-lg font-bold text-slate-900">
            You scored {score} out of {questions.length}.
          </p>
          <p className="mt-1 text-base text-slate-700">
            {passed
              ? "Lesson complete. Your progress has been saved."
              : "Not quite yet. Re-read the sections behind the questions you missed, then try again."}
          </p>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setChecked(false);
            }}
            className="site-btn-secondary mt-4 px-5 py-2.5"
          >
            Try the quiz again
          </button>
        </div>
      )}
    </div>
  );
}
