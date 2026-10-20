"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import type { Option, Question } from "@/data/tests";
import { scoreTest } from "./actions";

type AnswerId = Option["id"];

type QuizClientProps = {
  slug: string;
  title: string;
  questions: Omit<Question, "correct">[];
};

export default function QuizClient({ slug, title, questions }: QuizClientProps) {
  const [showMissing, setShowMissing] = useState(false);
  const [missingNums, setMissingNums] = useState<number[]>([]);
  const [lang, setLang] = useState<"EN" | "HI" | "BOTH">("EN");
  const [submitError, setSubmitError] = useState(false);
  const [isSubmitting, startSubmit] = useTransition();

  const router = useRouter();

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerId>>({});

  const q = questions[index];
  const selected = answers[q.id];
  const answeredCount = Object.keys(answers).length;

  const onSelect = (opt: AnswerId) => {
    setAnswers((prev) => ({ ...prev, [q.id]: opt }));
  };

  const getMissingQuestionNumbers = () => {
    const missing: number[] = [];
    questions.forEach((qq, i) => {
      if (!answers[qq.id]) missing.push(i + 1);
    });
    return missing;
  };

  const submit = () => {
    const missing = getMissingQuestionNumbers();

    if (missing.length > 0) {
      setMissingNums(missing);
      setShowMissing(true);
      return;
    }

    setSubmitError(false);
    startSubmit(async () => {
      try {
        const scored = await scoreTest(slug, answers);
        if (!scored) {
          setSubmitError(true);
          return;
        }

        sessionStorage.setItem("nge_result", JSON.stringify(scored.result));
        track("test_completed", { test: slug, score: Math.floor(scored.result.percent / 10) * 10 });
        sessionStorage.setItem("nge_result_details", JSON.stringify(scored.details));
        router.push("/result");
      } catch {
        setSubmitError(true);
      }
    });
  };

  return (
    <div className="site-page">
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="site-section p-6 sm:p-8 lg:p-10">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-sm font-semibold text-slate-900">🎓 Nishaglobal Education</p>
            <p className="mt-1 text-xs text-slate-600">
              Career guidance, mock tests, global student planning
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-sm font-semibold text-slate-900">
              {title} • Question {index + 1}/{questions.length}
            </h1>

            <p className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
              Answered: {answeredCount}/{questions.length}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(["EN", "HI", "BOTH"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={[
                    "rounded-lg px-3 py-1 text-sm font-semibold transition",
                    lang === l
                      ? "bg-blue-600 text-white"
                      : "text-slate-700 hover:bg-white hover:text-slate-900",
                  ].join(" ")}
                  type="button"
                >
                  {l === "EN" ? "English" : l === "HI" ? "Hindi" : "Both"}
                </button>
              ))}
            </div>

            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-800">
              Instant result with topic-wise analysis
            </span>
          </div>

          <h2 className="mt-6 text-xl font-bold leading-8 text-slate-900">
            {(lang === "EN" || lang === "BOTH") && <span className="block">{q.text}</span>}

            {(lang === "HI" || lang === "BOTH") && q.hi && (
              <span className="mt-2 block text-base font-medium leading-8 text-slate-600">
                {q.hi}
              </span>
            )}
          </h2>

          <div className="mt-6 grid gap-3">
            {q.options.map((opt) => {
              const active = selected === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelect(opt.id)}
                  className={[
                    "rounded-2xl border p-4 text-left text-sm leading-7 transition active:scale-[0.99] sm:text-base",
                    active
                      ? "border-blue-500 bg-blue-50 text-blue-900"
                      : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-slate-900",
                  ].join(" ")}
                >
                  <span className="mr-2 font-bold">{opt.id}.</span>

                  <span className="inline-flex flex-col">
                    {(lang === "EN" || lang === "BOTH") && (
                      <span>{opt.text}</span>
                    )}

                    {(lang === "HI" || lang === "BOTH") && opt.hi && (
                      <span
                        className={[
                          "mt-1 text-sm",
                          active ? "text-blue-700" : "text-slate-500",
                        ].join(" ")}
                      >
                        {opt.hi}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="site-btn-secondary w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              type="button"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={index === questions.length - 1}
              className="site-btn-primary w-full px-4 py-2 sm:w-auto"
            >
              Next
            </button>

            <button
              type="button"
              onClick={submit}
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
            >
              {isSubmitting ? "Checking..." : "Submit"}
            </button>
          </div>

          {submitError && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              We could not check your answers right now. Please check your connection and press Submit again.
            </p>
          )}
        </section>

        <aside className="site-section h-fit space-y-6 p-6 lg:sticky lg:top-24">
          <div>
            <p className="font-semibold text-slate-900">Question palette</p>

            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {questions.map((qq, i) => {
                const done = answers[qq.id] != null;
                const active = i === index;

                return (
                  <button
                    key={qq.id}
                    onClick={() => setIndex(i)}
                    type="button"
                    className={[
                      "rounded-lg border py-2 text-xs font-semibold transition",
                      done
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-slate-900",
                      active ? "ring-2 ring-blue-400" : "",
                    ].join(" ")}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-7 text-slate-700">
            Your result page will show score, stronger topics, areas to improve,
            action plan, and backup stream suggestions.
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-slate-700">
            Guidance only: final stream or course decisions should always be verified
            with parents, teachers, counselors, and official sources.
          </div>
        </aside>
      </div>

      {showMissing && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
          <button
            type="button"
            onClick={() => setShowMissing(false)}
            className="absolute inset-0 bg-slate-900/45"
            aria-label="Close"
          />

          <div className="relative my-auto w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:max-h-[calc(100vh-3rem)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-slate-900">
                  ⚠️ Incomplete Quiz
                </p>

                <p className="mt-2 text-sm leading-7 text-slate-600">
                  You have not attempted the following questions. Please attempt
                  them before submitting.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowMissing(false)}
                className="site-btn-secondary px-3 py-1 text-sm"
              >
                Close
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {missingNums.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setIndex(n - 1);
                    setShowMissing(false);
                  }}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 hover:border-amber-400"
                >
                  Question {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}