import { describe, expect, it } from "vitest";
import { buildQueue, guessGender, pickVoices, splitForSpeech } from "@/lib/speech";
import type { ExamSection } from "@/lib/exam";

const voices = [
  { name: "Google UK English Female", lang: "en-GB" },
  { name: "Google UK English Male", lang: "en-GB" },
  { name: "Microsoft Aria Online (Natural) - English (United States)", lang: "en-US" },
  { name: "Microsoft Guy Online (Natural) - English (United States)", lang: "en-US" },
  { name: "Karen", lang: "en_AU" },
  { name: "Thomas", lang: "fr-FR" },
];

describe("voice selection", () => {
  it("reads gender from common voice names", () => {
    expect(guessGender({ name: "Google UK English Female", lang: "en-GB" })).toBe("female");
    expect(guessGender({ name: "Google UK English Male", lang: "en-GB" })).toBe("male");
    expect(guessGender({ name: "Robot 3", lang: "en-GB" })).toBeNull();
  });

  it("gives each speaker a different English voice matching gender and accent", () => {
    const picked = pickVoices(voices, {
      Narrator: { gender: "male", accent: "en-GB" },
      Maya: { gender: "female", accent: "en-GB" },
      Tom: { gender: "male", accent: "en-US" },
      Guide: { gender: "female", accent: "en-AU" },
    });
    expect(picked.Narrator.voice?.name).toBe("Google UK English Male");
    expect(picked.Maya.voice?.name).toBe("Google UK English Female");
    expect(picked.Tom.voice?.name).toContain("Guy");
    expect(picked.Guide.voice?.name).toBe("Karen");
    expect(new Set(Object.values(picked).map((p) => p.voice)).size).toBe(4);
  });

  it("shifts pitch when it has to share or guess voices", () => {
    const picked = pickVoices([{ name: "Robot 3", lang: "en-GB" }], {
      A: { gender: "female", accent: "en-GB" },
      B: { gender: "male", accent: "en-GB" },
    });
    expect(picked.A.pitch).toBeGreaterThan(1);
    expect(picked.B.pitch).toBeLessThan(1);
  });

  it("copes with no voices at all", () => {
    expect(pickVoices([], { A: { gender: "female", accent: "en-GB" } }).A.voice).toBeNull();
  });
});

describe("speech queue", () => {
  it("keeps every utterance short", () => {
    const long = "This is a sentence that goes on, and on, and on ".repeat(10) + "until it finally ends.";
    for (const part of splitForSpeech(long)) expect(part.length).toBeLessThanOrEqual(180);
    expect(splitForSpeech("One. Two? Three!")).toEqual(["One.", "Two?", "Three!"]);
  });

  const sections: ExamSection[] = [1, 2].map((n) => ({
    id: `p${n}`,
    title: `Part ${n}`,
    groups: [],
    audio: { voices: {}, script: [{ speaker: "A", text: `Part ${n} line.` }, { pause: 5 }] },
  }));

  it("plays one part in practice mode and all parts in exam mode", () => {
    expect(buildQueue(sections, 1, false).map((item) => item.sectionIndex)).toEqual([1, 1]);
    expect(buildQueue(sections, 0, true).map((item) => item.sectionIndex)).toEqual([0, 0, 1, 1]);
    expect(buildQueue(sections, 0, true)[1].pause).toBe(5);
  });
});
