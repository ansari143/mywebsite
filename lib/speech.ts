// Helpers for reading listening scripts aloud with the browser's speech synthesis.
// Kept free of browser globals so they can be unit-tested.
import type { ExamAudioLine, ExamSection, ExamVoice } from "@/lib/exam";

export type VoiceLike = { name: string; lang: string };

export type AssignedVoice<V extends VoiceLike = VoiceLike> = { voice: V | null; pitch: number };

const FEMALE = /female|woman|zira|susan|hazel|libby|sonia|maisie|aria|jenny|michelle|ava|samantha|karen|moira|tessa|serena|kate|fiona|victoria|allison|natasha|catherine|emma|amy|olivia|mia|clara|joanna|kimberly|salli|nicole|sara|elsa|heather|linda/i;
const MALE = /\bmale\b|\bman\b|david|mark|george|ryan|thomas|guy|daniel|alex|fred|oliver|arthur|james|william|christopher|eric|roger|aaron|rishi|brian|matthew|justin|russell|liam|william|lee|tom\b/i;

export function guessGender(voice: VoiceLike): ExamVoice["gender"] | null {
  // Check female first: "female" also contains "male".
  if (FEMALE.test(voice.name)) return "female";
  if (MALE.test(voice.name)) return "male";
  return null;
}

const normalLang = (lang: string) => lang.replace("_", "-");

// Give each speaker the closest English voice, avoiding reuse so a conversation
// sounds like different people. When voices must be shared or the gender is
// unknown, a pitch shift keeps speakers distinguishable.
export function pickVoices<V extends VoiceLike>(available: V[], wanted: Record<string, ExamVoice>): Record<string, AssignedVoice<V>> {
  const english = available.filter((voice) => normalLang(voice.lang).toLowerCase().startsWith("en"));
  const used = new Map<V, number>();
  const result: Record<string, AssignedVoice<V>> = {};

  for (const [speaker, want] of Object.entries(wanted)) {
    let best: V | null = null;
    let bestScore = -Infinity;
    for (const voice of english) {
      const gender = guessGender(voice);
      let score = 0;
      if (normalLang(voice.lang) === want.accent) score += 3;
      if (gender === want.gender) score += 4;
      else if (gender === null) score += 1;
      else score -= 4;
      if (/natural|online|neural|google|premium|enhanced/i.test(voice.name)) score += 1;
      score -= 6 * (used.get(voice) ?? 0);
      if (score > bestScore) {
        bestScore = score;
        best = voice;
      }
    }
    if (best) used.set(best, (used.get(best) ?? 0) + 1);
    const exact = best !== null && guessGender(best) === want.gender && (used.get(best) ?? 0) === 1;
    result[speaker] = { voice: best, pitch: exact ? 1 : want.gender === "female" ? 1.2 : 0.8 };
  }
  return result;
}

// Chrome stops long utterances after about 15 seconds, so speak one sentence at a time.
export function splitForSpeech(text: string, max = 180): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const out: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= max) {
      out.push(sentence);
      continue;
    }
    let rest = sentence;
    while (rest.length > max) {
      const cut = Math.max(rest.lastIndexOf(", ", max), rest.lastIndexOf(" ", max));
      out.push(rest.slice(0, cut > 0 ? cut + 1 : max).trim());
      rest = rest.slice(cut > 0 ? cut + 1 : max);
    }
    if (rest.trim()) out.push(rest.trim());
  }
  return out;
}

export type QueueItem = { sectionIndex: number; speaker: string | null; text: string; pause: number };

// Flatten one section (practice) or every section from `from` onwards (exam mode,
// where the recording plays straight through like the real test).
export function buildQueue(sections: ExamSection[], from: number, throughToEnd: boolean): QueueItem[] {
  const queue: QueueItem[] = [];
  const last = throughToEnd ? sections.length - 1 : from;
  for (let sectionIndex = from; sectionIndex <= last; sectionIndex++) {
    for (const line of sections[sectionIndex].audio?.script ?? []) {
      if ("pause" in line) queue.push({ sectionIndex, speaker: null, text: "", pause: line.pause });
      else for (const text of splitForSpeech(line.text)) queue.push({ sectionIndex, speaker: line.speaker, text, pause: 0 });
    }
  }
  return queue;
}

export function isSpoken(line: ExamAudioLine): line is { speaker: string; text: string } {
  return !("pause" in line);
}
