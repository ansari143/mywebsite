"use client";

import { useEffect, useRef, useState } from "react";
import ExamChartView from "@/components/ExamChartView";
import { wordCount, type ExamQuestion, type ExamTask, type ExamVoice } from "@/lib/exam";
import { pickVoices, splitForSpeech } from "@/lib/speech";

type TaskProps = {
  question: ExamQuestion;
  value: string;
  done: boolean;
  onChange: (value: string) => void;
};

function formatClock(seconds: number) {
  const s = Math.max(0, seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ─── Build a Sentence ───────────────────────────────────────────────────────

export function BuildSentence({ question, value, done, onChange }: TaskProps) {
  const tiles = question.options ?? [];
  const chosen = value ? value.split(" ") : [];
  // Tiles still available: remove one occurrence per chosen word.
  const remaining = [...tiles];
  for (const word of chosen) {
    const index = remaining.findIndex((tile) => tile.text === word);
    if (index >= 0) remaining.splice(index, 1);
  }
  const removeAt = (index: number) => onChange(chosen.filter((_, i) => i !== index).join(" "));

  return (
    <div className="mt-2">
      <div className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-2" aria-label="Your sentence">
        {chosen.map((word, index) => (
          <button
            key={`${word}-${index}`}
            type="button"
            disabled={done}
            onClick={() => removeAt(index)}
            title="Remove this word"
            className="rounded-lg bg-blue-600 px-2.5 py-1 text-sm font-medium text-white disabled:opacity-90"
          >
            {word}
          </button>
        ))}
        {remaining.map((tile) => (
          <span key={`gap-${tile.id}`} className="inline-block h-7 w-12 rounded border-b-2 border-slate-400" aria-hidden="true" />
        ))}
        {question.task?.endPunctuation && <span className="text-lg font-semibold text-slate-700">{question.task.endPunctuation}</span>}
      </div>
      {!done && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {remaining.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onChange([...chosen, tile.text].join(" "))}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-medium text-slate-800 hover:border-blue-400"
            >
              {tile.text}
            </button>
          ))}
          {chosen.length > 0 && (
            <>
              <button type="button" onClick={() => removeAt(chosen.length - 1)} className="ml-2 text-sm font-semibold text-blue-700 hover:underline">
                Undo
              </button>
              <button type="button" onClick={() => onChange("")} className="text-sm font-semibold text-slate-500 hover:underline">
                Clear
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Model answer and self-check ────────────────────────────────────────────

export function TaskFeedback({ task, revealedPrompt }: { task: ExamTask; revealedPrompt?: string }) {
  const [checked, setChecked] = useState<boolean[]>(() => task.checklist.map(() => false));
  const modelWords = wordCount(task.modelAnswer.join(" "));
  return (
    <div className="mt-3 space-y-3 text-sm leading-6">
      {revealedPrompt && (
        <p className="rounded-xl bg-white/80 p-3">
          <strong>You heard:</strong> {revealedPrompt}
        </p>
      )}
      <details className="rounded-xl border border-slate-200 bg-white p-3" open>
        <summary className="cursor-pointer font-semibold text-slate-900">
          Model answer{modelWords > 25 ? ` (${modelWords} words)` : ""}
        </summary>
        <div className="mt-2 space-y-2 text-slate-700">
          {task.modelAnswer.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </details>
      <fieldset className="rounded-xl border border-slate-200 bg-white p-3">
        <legend className="px-1 font-semibold text-slate-900">
          Check your answer ({checked.filter(Boolean).length}/{task.checklist.length})
        </legend>
        <ul className="mt-1 space-y-1.5">
          {task.checklist.map((item, index) => (
            <li key={item}>
              <label className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={checked[index]}
                  onChange={() => setChecked((prev) => prev.map((value, i) => (i === index ? !value : value)))}
                  className="mt-1"
                />
                <span>{item}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  );
}

// ─── Writing ────────────────────────────────────────────────────────────────

export function WritingTask({ question, value, done, onChange }: TaskProps) {
  const task = question.task!;
  const words = wordCount(value);
  const short = task.minWords !== undefined && words < task.minWords;
  return (
    <div className="mt-2">
      {task.suggestedMinutes && (
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Spend about {task.suggestedMinutes} minutes on this task
        </p>
      )}
      <div className="mt-2 space-y-2 rounded-2xl bg-slate-50 p-4 text-[15px] leading-7 text-slate-900">
        {question.prompt.split("\n\n").map((paragraph, index) => (
          <p key={index} className={paragraph.startsWith("•") ? "pl-2" : ""}>
            {paragraph}
          </p>
        ))}
        {task.chart && <ExamChartView chart={task.chart} />}
        {task.minWords && <p className="font-semibold">Write at least {task.minWords} words.</p>}
      </div>
      <label className="sr-only" htmlFor={`w-${question.id}`}>
        Your answer
      </label>
      <textarea
        id={`w-${question.id}`}
        value={value}
        readOnly={done}
        spellCheck={false}
        rows={12}
        onChange={(event) => onChange(event.target.value)}
        className="mt-3 w-full rounded-xl border border-slate-300 bg-white p-3 text-[15px] leading-7 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
        placeholder="Type your answer here."
      />
      <p className={`mt-1 text-sm font-semibold ${short ? "text-amber-700" : "text-emerald-700"}`} aria-live="polite">
        {words} word{words === 1 ? "" : "s"}
        {task.minWords ? (short ? ` (at least ${task.minWords} needed)` : " ✓") : ""}
      </p>
      {done && <TaskFeedback task={task} />}
    </div>
  );
}

// ─── Speaking ───────────────────────────────────────────────────────────────

function speakText(text: string, voice: ExamVoice, speaker: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve();
    const synth = window.speechSynthesis;
    const assigned = pickVoices(synth.getVoices(), { [speaker]: voice })[speaker];
    const parts = splitForSpeech(text);
    let index = 0;
    const next = () => {
      if (index >= parts.length) return resolve();
      const utterance = new SpeechSynthesisUtterance(parts[index++]);
      if (assigned?.voice) utterance.voice = assigned.voice;
      utterance.lang = assigned?.voice?.lang ?? voice.accent;
      utterance.pitch = assigned?.pitch ?? 1;
      utterance.rate = 0.95;
      utterance.onend = () => next();
      utterance.onerror = () => resolve();
      synth.speak(utterance);
    };
    synth.cancel();
    next();
  });
}

type SpeakPhase = "idle" | "listening" | "prep" | "recording" | "finished";

export function SpeakingTask({ question, value, done, onChange }: TaskProps) {
  const task = question.task!;
  const [phase, setPhase] = useState<SpeakPhase>("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micNote, setMicNote] = useState<string | null>(null);
  const run = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<number | null>(null);
  const urlRef = useRef<string | null>(null);

  const stopTimer = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
  };

  const releaseMic = () => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  };

  useEffect(
    () => () => {
      run.current += 1;
      stopTimer();
      if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
      releaseMic();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  // Submitting the test ends any recording in progress.
  useEffect(() => {
    if (done && (phase === "recording" || phase === "prep" || phase === "listening")) {
      run.current += 1;
      stopTimer();
      if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
      else setPhase("finished");
    }
  }, [done, phase]);

  const countdown = (seconds: number, current: number) =>
    new Promise<boolean>((resolve) => {
      setSecondsLeft(seconds);
      let left = seconds;
      stopTimer();
      timer.current = window.setInterval(() => {
        if (current !== run.current) {
          stopTimer();
          return resolve(false);
        }
        left -= 1;
        setSecondsLeft(left);
        if (left <= 0) {
          stopTimer();
          resolve(true);
        }
      }, 1000);
    });

  const finishRecording = () => {
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
    else {
      setPhase("finished");
      onChange(value || "practised");
    }
  };

  const start = async () => {
    const current = ++run.current;
    setMicNote(null);
    if (task.spoken) {
      setPhase("listening");
      await speakText(task.spoken.text, task.spoken.voice, task.spoken.speaker);
      if (current !== run.current) return;
    }
    if (task.prepSeconds) {
      setPhase("prep");
      if (!(await countdown(task.prepSeconds, current))) return;
    }

    // Record if the browser allows; otherwise still run the speaking timer.
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new Error("unsupported");
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (current !== run.current) return releaseMic();
      const chunks: Blob[] = [];
      const mediaRecorder = new MediaRecorder(stream.current);
      recorder.current = mediaRecorder;
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      mediaRecorder.onstop = () => {
        releaseMic();
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(new Blob(chunks, { type: mediaRecorder.mimeType || "audio/webm" }));
        urlRef.current = url;
        setAudioUrl(url);
        setPhase("finished");
        onChange("recorded");
      };
      mediaRecorder.start();
    } catch {
      setMicNote("The microphone isn't available, so this attempt won't be recorded. You can still answer out loud with the timer.");
    }
    setPhase("recording");
    if (await countdown(task.speakSeconds ?? 45, current)) finishRecording();
  };

  const stopEarly = () => {
    run.current += 1;
    stopTimer();
    finishRecording();
  };

  const showPrompt = !task.hidePrompt || done;

  return (
    <div className="mt-2">
      {showPrompt && task.cueCard && (
        <div className="rounded-2xl border border-slate-300 bg-amber-50 p-4 text-[15px] leading-7 text-slate-900">
          <p className="font-semibold">{question.prompt}</p>
          <p className="mt-2">You should say:</p>
          <ul className="list-disc pl-6">
            {task.cueCard.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      {!task.cueCard && (
        <p className="text-[15px] leading-7 text-slate-900">
          {showPrompt ? question.prompt : "Listen, then repeat exactly what you hear."}
        </p>
      )}
      <p className="mt-1 text-xs text-slate-500">
        {task.prepSeconds ? `${task.prepSeconds} seconds to prepare, then ` : ""}up to {formatClock(task.speakSeconds ?? 45)} to speak.
      </p>

      {!done && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {(phase === "idle" || phase === "finished") && (
            <button type="button" onClick={start} className="site-btn-primary px-4 py-2">
              {phase === "finished" ? "↺ Try again" : task.spoken ? "▶ Start (listen first)" : "● Start speaking"}
            </button>
          )}
          {phase === "listening" && <span className="text-sm font-semibold text-blue-700">Listening…</span>}
          {phase === "prep" && <span className="text-sm font-semibold text-amber-700">Prepare: {formatClock(secondsLeft)}</span>}
          {phase === "recording" && (
            <>
              <span className="text-sm font-semibold text-rose-600" aria-live="off">
                ● {micNote ? "Speak now" : "Recording"}: {formatClock(secondsLeft)} left
              </span>
              <button type="button" onClick={stopEarly} className="site-btn-secondary px-4 py-2">
                ■ Stop
              </button>
            </>
          )}
        </div>
      )}
      {micNote && <p className="mt-2 text-sm text-amber-700">{micNote}</p>}
      {audioUrl && (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Your recording</p>
          <audio controls src={audioUrl} className="mt-1 w-full max-w-md" />
        </div>
      )}
      {!done && phase === "idle" && (
        <p className="mt-2 text-xs text-slate-500">Recordings stay on your device. Nothing is uploaded.</p>
      )}
      {done && <TaskFeedback task={task} revealedPrompt={task.hidePrompt ? task.spoken?.text : undefined} />}
    </div>
  );
}
