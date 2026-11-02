"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import ExamMapView from "@/components/ExamMapView";
import { AudioPanel, useListeningPlayer } from "@/components/ListeningAudio";
import { BuildSentence, SpeakingTask, WritingTask } from "@/components/ProductiveTasks";
import {
  GROUP_TYPE_LABELS,
  WORD_LIMIT_TEXT,
  acceptedAnswers,
  answerText,
  estimateBand,
  isCorrect,
  isScored,
  numberedQuestions,
  optionsFor,
  wordCount,
  type ExamGroup,
  type ExamQuestion,
  type ExamTest,
} from "@/lib/exam";
import {
  clearDraft,
  isResumable,
  loadDraft,
  saveDraft,
  saveProgress,
  withResult,
  withStart,
  type TestDraft,
} from "@/lib/progress";
import { recordResults } from "@/lib/mistakes";

type Phase = "intro" | "running" | "finished";

export type NextStep = { title: string; href: string; detail: string };

function formatClock(totalSeconds: number) {
  const s = Math.max(0, totalSeconds);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export default function ExamRunner({
  test,
  title,
  examLabel,
  nextSteps = [],
  progress,
  mistakeSource,
}: {
  test: ExamTest;
  title: string;
  examLabel: string;
  nextSteps?: NextStep[];
  /** Where to remember this test in the visitor's saved progress. */
  progress?: { key: string; href: string };
  /** Where to remember mistakes when the page doesn't track progress ("category/slug" key). */
  mistakeSource?: { key: string; href: string };
}) {
  const all = useMemo(() => numberedQuestions(test), [test]);
  const numberOf = useMemo(() => new Map(all.map((item) => [item.question.id, item.number])), [all]);
  const total = all.length;

  const [phase, setPhase] = useState<Phase>("intro");
  const [timed, setTimed] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(test.durationMinutes * 60);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [sectionIndex, setSectionIndex] = useState(0);
  const [mobilePane, setMobilePane] = useState<"passage" | "questions">("passage");
  const [confirming, setConfirming] = useState(false);
  // An unfinished attempt saved in this browser, offered on the intro screen.
  const [draft, setDraft] = useState<TestDraft | null>(null);
  const draftSaved = useRef(true);
  const topRef = useRef<HTMLDivElement>(null);
  const hasAudio = test.sections.some((section) => section.audio);
  const perSection = test.audioFlow === "per-section";
  const player = useListeningPlayer(test.sections, setSectionIndex);
  const stopAudio = player.stop;

  const answeredCount = all.filter((item) => answers[item.question.id]?.trim()).length;

  const durationSeconds = test.durationMinutes * 60;
  const draftKey = progress?.key;

  useEffect(() => {
    if (!draftKey) return;
    const saved = loadDraft(draftKey, total);
    if (isResumable(saved, durationSeconds)) setDraft(saved);
  }, [draftKey, total, durationSeconds]);

  const finish = useCallback(() => {
    if (draftKey) clearDraft(draftKey);
    stopAudio();
    setPhase("finished");
    setConfirming(false);
    setElapsed(Math.round((Date.now() - startedAt) / 1000));
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [startedAt, stopAudio, draftKey]);

  // Countdown; the test submits itself when time runs out, as in the real exam.
  useEffect(() => {
    if (phase !== "running" || !timed) return;
    const end = startedAt + test.durationMinutes * 60 * 1000;
    const tick = () => {
      const left = Math.round((end - Date.now()) / 1000);
      setSecondsLeft(left);
      if (left <= 0) finish();
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, timed, startedAt, test.durationMinutes, finish]);

  // Save the attempt as it goes: on every answer, flag or part change, every
  // 10 seconds for the timer, and when the page is hidden or closed.
  const snapshot = (): TestDraft => ({
    questionCount: total,
    timed,
    usedSeconds: Math.round((Date.now() - startedAt) / 1000),
    answers,
    flagged,
    sectionIndex,
    audioFinished: player.finished,
    savedAt: Date.now(),
  });
  const latest = useRef(snapshot);
  latest.current = snapshot;

  useEffect(() => {
    if (phase !== "running" || !draftKey) return;
    draftSaved.current = saveDraft(draftKey, latest.current());
  }, [phase, draftKey, answers, flagged, sectionIndex, player.finished]);

  useEffect(() => {
    if (phase !== "running" || !draftKey) return;
    const persist = () => {
      draftSaved.current = saveDraft(draftKey, latest.current());
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") persist();
    };
    const id = window.setInterval(persist, 10000);
    window.addEventListener("pagehide", persist);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("pagehide", persist);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [phase, draftKey]);

  // Warn before leaving mid-test only if this browser could not save the answers.
  useEffect(() => {
    if (phase !== "running") return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!draftKey || !draftSaved.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase, draftKey]);

  const results = useMemo(() => {
    if (phase !== "finished") return null;
    // Writing and speaking tasks are self-assessed, so only scored questions count.
    const scored = all.filter((item) => isScored(item.group));
    const scoredTotal = scored.length;
    const correct = scored.filter((item) => isCorrect(item.group, item.question, answers[item.question.id])).length;
    const byType = new Map<string, { correct: number; total: number }>();
    for (const item of scored) {
      const key = item.question.topic ?? GROUP_TYPE_LABELS[item.group.type];
      const entry = byType.get(key) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (isCorrect(item.group, item.question, answers[item.question.id])) entry.correct += 1;
      byType.set(key, entry);
    }
    return {
      correct,
      scoredTotal,
      selfAssessed: total - scoredTotal,
      percent: scoredTotal ? Math.round((correct / scoredTotal) * 100) : 0,
      band: scoredTotal ? estimateBand(test.scoring, correct, scoredTotal) : null,
      byType: [...byType.entries()].sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total),
    };
  }, [phase, all, answers, total, test.scoring]);

  useEffect(() => {
    if (!results) return;
    track("practice_test_finished", { test: title, percent: results.percent, timed });
    if (progress) {
      const percent = results.scoredTotal > 0 ? results.percent : null;
      saveProgress((saved) => withResult(saved, progress.key, title, progress.href, percent, Date.now()));
    }
    // Remember wrong answers (and progress on earlier ones) for the Mistake-to-Mastery agent.
    // Only answered questions count, so skipped questions in an unfinished attempt aren't treated as mistakes.
    const source = progress ?? mistakeSource;
    if (source) {
      const category = source.key.split("/")[0];
      recordResults(
        all
          .filter((item) => isScored(item.group) && answers[item.question.id])
          .map((item) => {
            const section = test.sections[item.sectionIndex];
            const options = optionsFor(item.group, item.question);
            return {
              id: `${source.key}#${item.question.id}`,
              category,
              topic: item.question.topic ?? GROUP_TYPE_LABELS[item.group.type],
              testTitle: title,
              href: source.href,
              prompt: item.question.prompt || `${GROUP_TYPE_LABELS[item.group.type]} question ${item.number}`,
              options: options.length ? options : undefined,
              answer: acceptedAnswers(item.question)[0],
              answerText: answerText(item.group, item.question),
              explanation: item.question.explanation,
              needsContext: Boolean(section.passage || section.audio) || item.group.type !== "mcq" || !options.length,
              correct: isCorrect(item.group, item.question, answers[item.question.id]),
            };
          }),
      );
    }
    // Results are recorded once, when the test finishes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, title, timed, progress]);

  const start = (withTimer: boolean) => {
    if (draftKey) clearDraft(draftKey);
    setDraft(null);
    setTimed(withTimer);
    setAnswers({});
    setFlagged({});
    setSectionIndex(0);
    setSecondsLeft(test.durationMinutes * 60);
    setStartedAt(Date.now());
    setPhase("running");
    if (progress) saveProgress((saved) => withStart(saved, progress.key, title, progress.href, Date.now()));
    player.reset();
    // Like the real test, the recording starts with the timer. IELTS plays straight
    // through every part; TOEFL plays each section's recording when you reach it.
    if (hasAudio && withTimer) player.play(0, !perSection);
    topRef.current?.scrollIntoView({ block: "start" });
  };

  // Continue a saved attempt with the time that was left. In timed listening tests
  // the recording restarts from the beginning of the part that was interrupted.
  const resumeAttempt = (saved: TestDraft) => {
    const used = Math.min(saved.usedSeconds, durationSeconds);
    setDraft(null);
    setTimed(saved.timed);
    setAnswers(saved.answers);
    setFlagged(saved.flagged);
    setSectionIndex(Math.min(saved.sectionIndex, test.sections.length - 1));
    setSecondsLeft(durationSeconds - used);
    setStartedAt(Date.now() - used * 1000);
    setPhase("running");
    if (progress) saveProgress((p) => withStart(p, progress.key, title, progress.href, Date.now()));
    player.reset(saved.audioFinished);
    if (hasAudio && saved.timed) {
      if (perSection) {
        const current = test.sections[saved.sectionIndex];
        if (current?.audio && !saved.audioFinished.includes(saved.sectionIndex)) player.play(saved.sectionIndex, false);
      } else {
        const next = test.sections.findIndex((item, index) => item.audio && !saved.audioFinished.includes(index));
        if (next >= 0) player.play(next, true);
      }
    }
    topRef.current?.scrollIntoView({ block: "start" });
  };

  // In TOEFL exam mode, arriving at a section starts its recording (once).
  const changeSection = (index: number) => {
    setSectionIndex(index);
    if (
      phase === "running" &&
      timed &&
      perSection &&
      test.sections[index].audio &&
      !player.started.includes(index) &&
      player.status !== "playing"
    ) {
      player.play(index, false);
    }
  };

  const goTo = (number: number) => {
    const item = all[number - 1];
    changeSection(item.sectionIndex);
    setMobilePane("questions");
    // Wait for the section to render before scrolling to the question.
    window.setTimeout(() => {
      document.getElementById(`q-${item.question.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  const section = test.sections[sectionIndex];
  const done = phase === "finished";
  // TOEFL: in timed mode, questions stay hidden until the section's recording has played.
  const questionsHidden =
    !done &&
    timed &&
    !!section.questionsAfterAudio &&
    player.supported &&
    !player.finished.includes(sectionIndex) &&
    !(player.started.includes(sectionIndex) && player.playingSection !== sectionIndex);
  const unanswered = total - answeredCount;

  if (phase === "intro") {
    return (
      <div ref={topRef} className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">{examLabel}</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">Before you start</h2>
        {draft && (
          <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-5">
            <p className="font-semibold text-slate-900">Continue where you left off</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              {Object.values(draft.answers).filter((value) => value?.trim()).length} of {total} answered
              {draft.timed ? `, ${formatClock(durationSeconds - draft.usedSeconds)} left on the timer` : ", practice mode"}.
              {hasAudio && draft.timed ? " The recording restarts at the beginning of the part you were on." : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => resumeAttempt(draft)} className="site-btn-primary px-6 py-3 text-base">
                Continue test
              </button>
              <button type="button" onClick={() => setDraft(null)} className="site-btn-secondary px-6 py-3 text-base">
                Start over
              </button>
            </div>
          </div>
        )}
        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Questions</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{total}</dd>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Time</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{test.durationMinutes} minutes</dd>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {test.sections.length > 1 ? "Parts" : "Format"}
            </dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">
              {test.sections.length > 1 ? test.sections.length : "Single section"}
            </dd>
          </div>
        </dl>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm leading-7 text-slate-700">
          {hasAudio ? (
            <li>
              Timed mode plays the recording once, straight through all {test.sections.length} parts, as in the real test.
              Practice mode lets you play, pause and replay each part. Turn your sound on.
            </li>
          ) : (
            <li>The timer starts when you press Start. When it reaches zero, your answers are submitted automatically.</li>
          )}
          <li>Use the numbered navigator to move between questions, and flag any you want to come back to.</li>
          <li>For typed answers, keep within the word limit. Answers over the limit are marked wrong, as in the real test.</li>
          <li>You can submit early. Your score, the correct answers and explanations appear straight away.</li>
          {draftKey && <li>Your answers are saved in this browser as you go, so you can close the page and continue later.</li>}
        </ul>
        <div className={draft ? "hidden" : "mt-6 flex flex-wrap gap-3"}>
          <button type="button" onClick={() => start(true)} className="site-btn-primary px-6 py-3 text-base">
            Start timed test ({test.durationMinutes} min)
          </button>
          <button type="button" onClick={() => start(false)} className="site-btn-secondary px-6 py-3 text-base">
            Practise without timer
          </button>
        </div>
      </div>
    );
  }

  const timeClass =
    !timed || done ? "text-slate-700" : secondsLeft <= 60 ? "text-rose-600" : secondsLeft <= 300 ? "text-amber-600" : "text-slate-900";

  return (
    <div ref={topRef} className="space-y-4 text-slate-800">
      {results && (
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Your result</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {results.scoredTotal > 0 && (
              <div className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Score</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {results.correct} / {results.scoredTotal}
                </p>
                <p className="text-sm text-slate-600">{results.percent}%</p>
              </div>
            )}
            {results.selfAssessed > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Self-assessed tasks</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{results.selfAssessed}</p>
                <p className="text-sm text-slate-600">Compare each answer with the model answer and tick the checklist below.</p>
              </div>
            )}
            {results.band !== null && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Estimated band</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{results.band.toFixed(1)}</p>
                <p className="text-sm text-slate-600">
                  {test.scoring === "toefl"
                    ? "TOEFL 1–6 scale. A rough guide only: ETS does not publish a raw-score conversion."
                    : "From the published IELTS raw-score guide"}
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Time used</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{formatClock(elapsed)}</p>
              <p className="text-sm text-slate-600">{timed ? `of ${test.durationMinutes}:00` : "untimed practice"}</p>
            </div>
          </div>
          {results.byType.length > 1 && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-900">By question type (weakest first)</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {results.byType.map(([label, value]) => (
                  <li key={label} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    <span className="capitalize">{label}</span>
                    <span className="font-semibold">
                      {value.correct}/{value.total}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-5 text-sm leading-6 text-slate-600">
            Review each question below: correct answers are green, and every question has an explanation.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                player.stop();
                setPhase("intro");
              }}
              className="site-btn-primary px-5 py-3"
            >
              Try again
            </button>
          </div>
          {nextSteps.length > 0 && (
            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Keep practising</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {nextSteps.map((step) => (
                  <Link
                    key={step.href}
                    href={step.href}
                    onClick={() => track("practice_next_step", { from: title, to: step.title })}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-400 hover:bg-blue-50"
                  >
                    <span className="block text-xs font-semibold uppercase tracking-wide text-blue-700">{step.detail}</span>
                    <span className="mt-1 block font-semibold text-slate-900">{step.title} →</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Exam bar: parts, timer, progress and submit. Sticks below the site header. */}
      <div className="sticky top-[68px] z-30 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          {test.sections.length > 1 &&
            test.sections.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => changeSection(index)}
                aria-current={index === sectionIndex}
                className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                  index === sectionIndex ? "bg-blue-600 text-white" : "border border-slate-200 text-slate-700 hover:border-blue-300"
                }`}
              >
                {item.title}
              </button>
            ))}
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-slate-600">
              {answeredCount}/{total} answered
            </span>
            <span className={`font-mono text-lg font-bold tabular-nums ${timeClass}`} aria-live="off" title="Time remaining">
              {done ? "Finished" : timed ? formatClock(secondsLeft) : "Untimed"}
            </span>
            {!done && (
              <button type="button" onClick={() => setConfirming(true)} className="site-btn-primary px-4 py-2">
                Submit
              </button>
            )}
          </div>
        </div>
        {confirming && !done && (
          <div role="alertdialog" aria-label="Submit test" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
            <p className="text-slate-800">
              {unanswered > 0
                ? `You have ${unanswered} unanswered question${unanswered === 1 ? "" : "s"}. Submit anyway?`
                : "Submit your answers and see your score?"}
            </p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={finish} className="site-btn-primary px-4 py-2">
                Yes, submit
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="site-btn-secondary px-4 py-2">
                Keep working
              </button>
            </div>
          </div>
        )}
      </div>

      {section.passage && (
        <div className="flex gap-2 lg:hidden" role="tablist">
          {(["passage", "questions"] as const).map((pane) => (
            <button
              key={pane}
              type="button"
              role="tab"
              aria-selected={mobilePane === pane}
              onClick={() => setMobilePane(pane)}
              className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold capitalize ${
                mobilePane === pane ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700"
              }`}
            >
              {pane}
            </button>
          ))}
        </div>
      )}

      {section.audio && (
        <AudioPanel section={section} sectionIndex={sectionIndex} player={player} examMode={timed} done={done} perSection={perSection} />
      )}

      <div className={section.passage ? "grid gap-4 lg:grid-cols-2" : ""}>
        {section.passage && (
          <article
            className={`${mobilePane === "passage" ? "block" : "hidden"} rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:block lg:max-h-[calc(100vh-170px)] lg:overflow-y-auto`}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{section.title}</p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">{section.passage.title}</h3>
            {section.passage.intro && <p className="mt-2 text-sm italic text-slate-600">{section.passage.intro}</p>}
            <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-800">
              {section.passage.paragraphs.map((paragraph, index) => (
                <p key={index}>
                  {paragraph.label && <strong className="mr-2 text-slate-900">{paragraph.label}</strong>}
                  {paragraph.text}
                </p>
              ))}
            </div>
          </article>
        )}

        <div
          className={`${section.passage && mobilePane !== "questions" ? "hidden lg:block" : "block"} space-y-4 ${
            section.passage ? "lg:max-h-[calc(100vh-170px)] lg:overflow-y-auto lg:pr-1" : ""
          }`}
        >
          {questionsHidden && (
            <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
              The questions for this section appear when the recording ends.
            </section>
          )}
          {!questionsHidden && section.groups.map((group, groupIndex) => {
            const first = numberOf.get(group.questions[0].id)!;
            const last = numberOf.get(group.questions[group.questions.length - 1].id)!;
            return (
              <section key={groupIndex} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <p className="text-sm font-bold text-slate-900">
                  {first === last ? `Question ${first}` : `Questions ${first}–${last}`}
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-700">{group.instructions}</p>
                {group.type === "completion" && group.wordLimit && (
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    Write {group.limitText ?? WORD_LIMIT_TEXT[group.wordLimit] ?? `NO MORE THAN ${group.wordLimit} WORDS`} for each answer.
                  </p>
                )}
                {group.map && <ExamMapView map={group.map} title={group.title} />}
                {group.type === "matching" && group.options && !group.map && (
                  <ul className="mt-3 space-y-1 rounded-2xl bg-slate-50 p-3 text-sm leading-6">
                    {group.options.map((option) => (
                      <li key={option.id}>
                        <strong className="mr-2">{option.id}</strong>
                        {option.text}
                      </li>
                    ))}
                  </ul>
                )}
                {group.title && <p className="mt-3 font-semibold text-slate-900">{group.title}</p>}
                {group.type === "words" ? (
                  <WordsParagraph
                    group={group}
                    numberOf={numberOf}
                    answers={answers}
                    done={done}
                    onChange={(id, value) => setAnswers((prev) => ({ ...prev, [id]: value }))}
                  />
                ) : (
                <ol className="mt-3 space-y-4">
                  {group.questions.map((question) => (
                    <QuestionItem
                      key={question.id}
                      number={numberOf.get(question.id)!}
                      group={group}
                      question={question}
                      value={answers[question.id] ?? ""}
                      flagged={!!flagged[question.id]}
                      done={done}
                      onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
                      onFlag={() => setFlagged((prev) => ({ ...prev, [question.id]: !prev[question.id] }))}
                    />
                  ))}
                </ol>
                )}
              </section>
            );
          })}

          {test.sections.length > 1 && (
            <div className="flex justify-between gap-3">
              <button
                type="button"
                disabled={sectionIndex === 0}
                onClick={() => changeSection(sectionIndex - 1)}
                className="site-btn-secondary px-4 py-2 disabled:opacity-40"
              >
                ← Previous part
              </button>
              <button
                type="button"
                disabled={sectionIndex === test.sections.length - 1}
                onClick={() => changeSection(sectionIndex + 1)}
                className="site-btn-secondary px-4 py-2 disabled:opacity-40"
              >
                Next part →
              </button>
            </div>
          )}
        </div>
      </div>

      <nav aria-label="Question navigator" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-900">Questions</p>
          <p className="flex flex-wrap gap-3 text-xs text-slate-600">
            {done ? (
              <>
                <span><span className="mr-1 inline-block h-3 w-3 rounded bg-emerald-500 align-middle" />Correct</span>
                <span><span className="mr-1 inline-block h-3 w-3 rounded bg-rose-500 align-middle" />Wrong or blank</span>
              </>
            ) : (
              <>
                <span><span className="mr-1 inline-block h-3 w-3 rounded bg-blue-600 align-middle" />Answered</span>
                <span><span className="mr-1 inline-block h-3 w-3 rounded border-2 border-amber-500 align-middle" />Flagged</span>
              </>
            )}
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {all.map((item) => {
            const id = item.question.id;
            const value = answers[id]?.trim();
            const right = done && isCorrect(item.group, item.question, answers[id]);
            const tone = done
              ? !isScored(item.group)
                ? value
                  ? "bg-slate-600 text-white"
                  : "bg-slate-200 text-slate-700"
                : right
                  ? "bg-emerald-500 text-white"
                  : "bg-rose-500 text-white"
              : value
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700";
            return (
              <button
                key={id}
                type="button"
                onClick={() => goTo(item.number)}
                aria-label={`Question ${item.number}${value ? ", answered" : ""}${flagged[id] ? ", flagged" : ""}`}
                className={`h-9 w-9 rounded-lg text-sm font-semibold ${tone} ${
                  flagged[id] && !done ? "ring-2 ring-amber-500 ring-offset-1" : ""
                } ${item.sectionIndex === sectionIndex ? "" : "opacity-70"}`}
              >
                {item.number}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// TOEFL "Complete the Words": the paragraph with an inline box for each missing ending.
function WordsParagraph({
  group,
  numberOf,
  answers,
  done,
  onChange,
}: {
  group: ExamGroup;
  numberOf: Map<string, number>;
  answers: Record<string, string>;
  done: boolean;
  onChange: (id: string, value: string) => void;
}) {
  const parts = (group.text ?? "").split(/(\{\{[^}]+\}\})/);
  return (
    <p className="mt-4 text-[15px] leading-[2.6] text-slate-900">
      {parts.map((part, index) => {
        const match = part.match(/^\{\{([^}]+)\}\}$/);
        if (!match) return <span key={index}>{part}</span>;
        const question = group.questions.find((item) => item.id === match[1]);
        if (!question) return null;
        const number = numberOf.get(question.id)!;
        const prefix = question.prompt.replace(/_+$/, "");
        const missing = acceptedAnswers(question)[0];
        const value = answers[question.id] ?? "";
        const right = done && isCorrect(group, question, value);
        return (
          <span key={index} id={`q-${question.id}`} className="scroll-mt-40 whitespace-nowrap">
            <sup className="mr-0.5 text-[10px] font-semibold text-slate-400">{number}</sup>
            {prefix}
            <input
              type="text"
              value={value}
              disabled={done}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label={`Question ${number}: complete the word beginning ${prefix}`}
              onChange={(event) => onChange(question.id, event.target.value)}
              style={{ width: `${missing.length + 1.5}ch` }}
              className={`mx-0.5 rounded border-b-2 bg-slate-50 px-1 font-mono text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-200 ${
                done ? (right ? "border-emerald-500 bg-emerald-50" : "border-rose-500 bg-rose-50") : "border-slate-400 focus:border-blue-600"
              }`}
            />
            {done && !right && <span className="ml-1 text-sm font-semibold text-emerald-700">({answerText(group, question)})</span>}
          </span>
        );
      })}
    </p>
  );
}

function QuestionItem({
  number,
  group,
  question,
  value,
  flagged,
  done,
  onChange,
  onFlag,
}: {
  number: number;
  group: ExamGroup;
  question: ExamQuestion;
  value: string;
  flagged: boolean;
  done: boolean;
  onChange: (value: string) => void;
  onFlag: () => void;
}) {
  const right = done && isCorrect(group, question, value);
  const options = optionsFor(group, question);
  const overLimit = group.type === "completion" && group.wordLimit && wordCount(value) > group.wordLimit;
  const scored = isScored(group);

  return (
    <li
      id={`q-${question.id}`}
      className={`scroll-mt-40 rounded-2xl border p-4 ${
        done && scored ? (right ? "border-emerald-300 bg-emerald-50/50" : "border-rose-300 bg-rose-50/50") : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] leading-7 text-slate-900">
          <strong className="mr-2">{number}</strong>
          {scored ? question.prompt : group.type === "write" ? "Writing task" : "Speaking task"}
        </p>
        {!done && (
          <button
            type="button"
            onClick={onFlag}
            aria-pressed={flagged}
            className={`shrink-0 rounded-lg border px-2 py-1 text-xs font-semibold ${
              flagged ? "border-amber-500 bg-amber-50 text-amber-800" : "border-slate-200 text-slate-500 hover:border-amber-400"
            }`}
          >
            {flagged ? "⚑ Flagged" : "⚐ Flag"}
          </button>
        )}
      </div>

      {group.type === "write" ? (
        <WritingTask question={question} value={value} done={done} onChange={onChange} />
      ) : group.type === "speak" ? (
        <SpeakingTask question={question} value={value} done={done} onChange={onChange} />
      ) : group.type === "build" ? (
        <BuildSentence question={question} value={value} done={done} onChange={onChange} />
      ) : group.type === "completion" ? (
        <div className="mt-2">
          <label className="sr-only" htmlFor={`a-${question.id}`}>
            Answer to question {number}
          </label>
          <input
            id={`a-${question.id}`}
            type="text"
            value={value}
            disabled={done}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onChange(event.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50"
          />
          {overLimit && !done && <p className="mt-1 text-xs font-semibold text-rose-600">Over the word limit</p>}
        </div>
      ) : group.type === "matching" ? (
        <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Question ${number}`}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={value === option.id}
              disabled={done}
              onClick={() => onChange(option.id)}
              title={option.text}
              className={`min-w-10 rounded-lg border px-3 py-1.5 text-sm font-semibold ${
                value === option.id ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-blue-400"
              }`}
            >
              {option.id}
            </button>
          ))}
        </div>
      ) : (
        <div className={`mt-2 grid gap-2 ${group.type === "mcq" ? "" : "sm:grid-cols-3"}`} role="radiogroup" aria-label={`Question ${number}`}>
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={value === option.id}
              disabled={done}
              onClick={() => onChange(option.id)}
              className={`rounded-xl border px-3 py-2 text-left text-sm leading-6 ${
                value === option.id ? "border-blue-600 bg-blue-50 text-slate-900 ring-2 ring-blue-200" : "border-slate-300 bg-white text-slate-700 hover:border-blue-400"
              }`}
            >
              {group.type === "mcq" && <strong className="mr-2">{option.id}</strong>}
              {option.text}
            </button>
          ))}
        </div>
      )}

      {done && scored && (
        <div className="mt-3 rounded-xl bg-white/80 p-3 text-sm leading-6">
          <p>
            <strong>{right ? "✓ Correct." : value.trim() ? "✗ Incorrect." : "Not answered."}</strong>{" "}
            {!right && (
              <>
                Correct answer: <strong>{answerText(group, question)}</strong>
              </>
            )}
          </p>
          <p className="mt-1 text-slate-700">{question.explanation}</p>
        </div>
      )}
    </li>
  );
}
