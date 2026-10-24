"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExamSection } from "@/lib/exam";
import { buildQueue, isSpoken, pickVoices, type AssignedVoice, type QueueItem } from "@/lib/speech";

type Status = "idle" | "playing" | "paused" | "ended";

const RATES = [
  { value: 0.8, label: "Slower" },
  { value: 0.95, label: "Normal" },
  { value: 1.1, label: "Faster" },
];

// Plays listening scripts with the browser's speech synthesis. Pausing cancels the
// current sentence and resuming replays it, because native pause/resume is unreliable.
export function useListeningPlayer(sections: ExamSection[], onSectionStart: (index: number) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [supported, setSupported] = useState(true);
  const [playingSection, setPlayingSection] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [waiting, setWaiting] = useState(0);
  const [rate, setRate] = useState(0.95);
  // Sections whose recording has started / played to the end at least once.
  const [started, setStarted] = useState<number[]>([]);
  const [finished, setFinished] = useState<number[]>([]);
  const markFinished = (index: number) => setFinished((prev) => (prev.includes(index) ? prev : [...prev, index]));

  const queue = useRef<QueueItem[]>([]);
  const position = useRef(0);
  const token = useRef(0);
  const timers = useRef<number[]>([]);
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const assigned = useRef(new Map<number, Record<string, AssignedVoice<SpeechSynthesisVoice>>>());
  const rateRef = useRef(rate);
  const onSection = useRef(onSectionStart);
  rateRef.current = rate;
  onSection.current = onSectionStart;

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const load = () => {
      voices.current = window.speechSynthesis.getVoices();
      assigned.current.clear();
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
      timers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const voiceFor = useCallback(
    (sectionIndex: number, speaker: string) => {
      let map = assigned.current.get(sectionIndex);
      if (!map) {
        map = pickVoices(voices.current, sections[sectionIndex].audio?.voices ?? {});
        assigned.current.set(sectionIndex, map);
      }
      return map[speaker];
    },
    [sections],
  );

  const speakFrom = useCallback(
    (index: number, run: number) => {
      if (run !== token.current) return;
      const items = queue.current;
      if (index >= items.length) {
        if (items.length) markFinished(items[items.length - 1].sectionIndex);
        setStatus("ended");
        setWaiting(0);
        return;
      }
      position.current = index;
      const item = items[index];
      const sectionItems = items.filter((entry) => entry.sectionIndex === item.sectionIndex);
      setProgress(Math.round((sectionItems.indexOf(item) / sectionItems.length) * 100));
      if (index === 0 || items[index - 1].sectionIndex !== item.sectionIndex) {
        if (index > 0) markFinished(items[index - 1].sectionIndex);
        setStarted((prev) => (prev.includes(item.sectionIndex) ? prev : [...prev, item.sectionIndex]));
        setPlayingSection(item.sectionIndex);
        onSection.current(item.sectionIndex);
      }

      if (item.pause) {
        // Reading/checking time, shown as a countdown.
        let left = item.pause;
        setWaiting(left);
        const tick = () => {
          if (run !== token.current) return;
          left -= 1;
          setWaiting(left);
          if (left <= 0) speakFrom(index + 1, run);
          else later(tick, 1000);
        };
        later(tick, 1000);
        return;
      }

      setWaiting(0);
      const utterance = new SpeechSynthesisUtterance(item.text);
      const voice = item.speaker ? voiceFor(item.sectionIndex, item.speaker) : undefined;
      if (voice?.voice) {
        utterance.voice = voice.voice;
        utterance.lang = voice.voice.lang;
      } else {
        utterance.lang = sections[item.sectionIndex].audio?.voices[item.speaker ?? ""]?.accent ?? "en-GB";
      }
      utterance.pitch = voice?.pitch ?? 1;
      utterance.rate = rateRef.current;
      const next = items[index + 1];
      const gap = next && next.speaker !== item.speaker ? 550 : 250;
      utterance.onend = () => later(() => speakFrom(index + 1, run), gap);
      utterance.onerror = (event) => {
        // Cancelling (pause, stop, new part) raises "interrupted"/"canceled"; that run is already stale.
        if (event.error === "interrupted" || event.error === "canceled") return;
        later(() => speakFrom(index + 1, run), gap);
      };
      window.speechSynthesis.speak(utterance);
    },
    [sections, voiceFor],
  );

  const stopSpeech = useCallback(() => {
    token.current += 1;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const play = (sectionIndex: number, throughToEnd: boolean) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    stopSpeech();
    queue.current = buildQueue(sections, sectionIndex, throughToEnd);
    position.current = 0;
    setStatus("playing");
    const run = token.current;
    // A short delay after cancel() avoids a Chrome bug where the next utterance is dropped.
    later(() => speakFrom(0, run), 80);
  };

  const pause = () => {
    stopSpeech();
    setStatus("paused");
  };

  const resume = () => {
    const run = token.current;
    setStatus("playing");
    later(() => speakFrom(position.current, run), 80);
  };

  const stop = useCallback(() => {
    stopSpeech();
    setStatus("idle");
    setPlayingSection(null);
    setWaiting(0);
  }, [stopSpeech]);

  // Practice mode only: jump past reading/checking time.
  const skipWait = () => {
    stopSpeech();
    const run = token.current;
    setWaiting(0);
    later(() => speakFrom(position.current + 1, run), 50);
  };

  // Starts a new attempt; when resuming one, parts that already played stay played.
  const reset = useCallback((playedSections: number[] = []) => {
    setStarted(playedSections);
    setFinished(playedSections);
  }, []);

  return { status, supported, playingSection, progress, waiting, rate, setRate, play, pause, resume, stop, skipWait, started, finished, reset };
}

export type ListeningPlayer = ReturnType<typeof useListeningPlayer>;

export function AudioPanel({
  section,
  sectionIndex,
  player,
  examMode,
  done,
  perSection = false,
}: {
  section: ExamSection;
  sectionIndex: number;
  player: ListeningPlayer;
  examMode: boolean;
  done: boolean;
  perSection?: boolean;
}) {
  const [showTranscript, setShowTranscript] = useState(false);
  const here = player.playingSection === sectionIndex;
  const finishedHere = player.finished.includes(sectionIndex);
  // Exam mode: IELTS starts one continuous recording; TOEFL plays each section's recording once.
  const canStartExamAudio = perSection
    ? !player.started.includes(sectionIndex) && player.status !== "playing"
    : player.status === "idle";
  const transcript = (section.audio?.script ?? []).filter(isSpoken);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{section.title} recording</p>
          <p className="mt-1 text-sm text-slate-700">
            {!player.supported
              ? "Audio isn't available in this browser."
              : here && player.status === "playing"
                ? player.waiting > 0
                  ? `Time to look at the questions: ${player.waiting}s`
                  : `Playing… ${player.progress}%`
                : here && player.status === "paused"
                  ? "Paused"
                  : finishedHere || (!perSection && examMode && player.status === "ended")
                    ? perSection
                      ? "Recording finished. Answer the questions below."
                      : "Recording finished. Check your answers."
                    : !perSection && examMode && player.status === "playing"
                      ? `Now playing ${player.playingSection !== null ? `Part ${player.playingSection + 1}` : ""}`
                      : "Ready to play"}
          </p>
        </div>

        {player.supported && !done && (
          <div className="flex flex-wrap items-center gap-2">
            {examMode ? (
              canStartExamAudio && (
                <button
                  type="button"
                  onClick={() => (perSection ? player.play(sectionIndex, false) : player.play(0, true))}
                  className="site-btn-primary px-4 py-2"
                >
                  ▶ Play recording
                </button>
              )
            ) : (
              <>
                {here && player.status === "playing" && player.waiting > 0 && (
                  <button type="button" onClick={player.skipWait} className="site-btn-secondary px-4 py-2">
                    Skip wait ⏭
                  </button>
                )}
                {here && player.status === "playing" ? (
                  <button type="button" onClick={player.pause} className="site-btn-secondary px-4 py-2">
                    ❚❚ Pause
                  </button>
                ) : here && player.status === "paused" ? (
                  <button type="button" onClick={player.resume} className="site-btn-primary px-4 py-2">
                    ▶ Resume
                  </button>
                ) : (
                  <button type="button" onClick={() => player.play(sectionIndex, false)} className="site-btn-primary px-4 py-2">
                    ▶ Play {section.title}
                  </button>
                )}
                {here && player.status !== "idle" && (
                  <button type="button" onClick={() => player.play(sectionIndex, false)} className="site-btn-secondary px-4 py-2">
                    ↺ Restart
                  </button>
                )}
                <label className="text-sm text-slate-600">
                  <span className="sr-only">Speed</span>
                  <select
                    value={player.rate}
                    onChange={(event) => player.setRate(Number(event.target.value))}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                  >
                    {RATES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label} speed
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>
        )}
      </div>

      {here && player.status !== "idle" && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${player.progress}%` }} />
        </div>
      )}

      {examMode && !done && (
        <p className="mt-3 text-xs leading-5 text-slate-500">
          {perSection
            ? "As in the real test, each recording plays once, and its questions appear when it ends."
            : "As in the real test, the recording plays once, straight through all four parts. Answer as you listen."}
        </p>
      )}

      {(done || !player.supported) && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowTranscript((value) => !value)}
            aria-expanded={showTranscript}
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            {showTranscript ? "Hide transcript" : "Show transcript"}
          </button>
          {showTranscript && (
            <div className="mt-3 max-h-96 space-y-2 overflow-y-auto rounded-2xl bg-slate-50 p-4 text-sm leading-6">
              {transcript.map((line, index) => (
                <p key={index}>
                  <strong className="mr-1 text-slate-900">{line.speaker}:</strong>
                  {line.text}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
