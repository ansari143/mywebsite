// Mistakes the visitor has made in practice tests and daily questions, kept only in their own
// browser. Used by the Mistake-to-Mastery agent and the Daily Learning Coach.

export const MISTAKES_KEY = "ng-mistakes-v1";
export const MISTAKES_EVENT = "ng-mistakes";
const MAX_ENTRIES = 300;
/** Correct answers in a row needed before a mistake counts as mastered. */
export const MASTERY_STREAK = 2;

export type MistakeEntry = {
  id: string;
  category: string;
  topic: string;
  testTitle: string;
  href: string;
  prompt: string;
  /** Answer choices, when the question can be practised on its own. */
  options?: { id: string; text: string }[];
  answer: string;
  answerText: string;
  explanation: string;
  /** True when the question needs its reading passage or recording, so it is reviewed rather than re-asked. */
  needsContext: boolean;
  wrong: number;
  streak: number;
  mastered: boolean;
  lastSeen: number;
};

export type Mistakes = Record<string, MistakeEntry>;

/** One answered question, as reported by a test or practice session. */
export type AnswerResult = Omit<MistakeEntry, "wrong" | "streak" | "mastered" | "lastSeen"> & { correct: boolean };

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export function parseMistakes(raw: string | null): Mistakes {
  try {
    const value = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const out: Mistakes = {};
    for (const [id, entry] of Object.entries(value as Record<string, Partial<MistakeEntry>>)) {
      if (entry && typeof entry.prompt === "string" && typeof entry.answer === "string" && typeof entry.wrong === "number") {
        out[id] = entry as MistakeEntry;
      }
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Applies a batch of answers: a wrong answer adds or refreshes a mistake and resets its streak;
 * a right answer to a known mistake grows its streak until it is mastered. Right answers to
 * questions never missed are not stored.
 */
export function applyResults(mistakes: Mistakes, results: AnswerResult[], now: number): Mistakes {
  const next = { ...mistakes };
  for (const result of results) {
    const { correct, ...question } = result;
    const previous = next[question.id];
    if (!correct) {
      next[question.id] = {
        ...question,
        prompt: clip(question.prompt, 400),
        answerText: clip(question.answerText, 200),
        explanation: clip(question.explanation, 600),
        wrong: (previous?.wrong ?? 0) + 1,
        streak: 0,
        mastered: false,
        lastSeen: now,
      };
    } else if (previous) {
      const streak = previous.streak + 1;
      next[question.id] = { ...previous, streak, mastered: streak >= MASTERY_STREAK, lastSeen: now };
    }
  }
  return trim(next);
}

// Keep storage small: drop mastered entries first, then the oldest.
function trim(mistakes: Mistakes): Mistakes {
  const entries = Object.values(mistakes);
  if (entries.length <= MAX_ENTRIES) return mistakes;
  const keep = entries
    .sort((a, b) => Number(a.mastered) - Number(b.mastered) || b.lastSeen - a.lastSeen)
    .slice(0, MAX_ENTRIES);
  return Object.fromEntries(keep.map((entry) => [entry.id, entry]));
}

/** A saved mistake answered again, ready for applyResults / recordResults. */
export function answerAgain(entry: MistakeEntry, correct: boolean): AnswerResult {
  const { id, category, topic, testTitle, href, prompt, options, answer, answerText, explanation, needsContext } = entry;
  return { id, category, topic, testTitle, href, prompt, options, answer, answerText, explanation, needsContext, correct };
}

export type WeakTopic ={ category: string; topic: string; open: number; missed: number };

/** Topics with open (not yet mastered) mistakes, weakest first. */
export function weakTopics(mistakes: Mistakes): WeakTopic[] {
  const byTopic = new Map<string, WeakTopic>();
  for (const entry of Object.values(mistakes)) {
    if (entry.mastered) continue;
    const key = `${entry.category}|${entry.topic}`;
    const topic = byTopic.get(key) ?? { category: entry.category, topic: entry.topic, open: 0, missed: 0 };
    topic.open += 1;
    topic.missed += entry.wrong;
    byTopic.set(key, topic);
  }
  return [...byTopic.values()].sort((a, b) => b.open - a.open || b.missed - a.missed);
}

/** Open mistakes that can be re-asked on their own, most-missed and oldest first. */
export function practiceQueue(mistakes: Mistakes, limit = 10, category?: string): MistakeEntry[] {
  return Object.values(mistakes)
    .filter((entry) => !entry.mastered && !entry.needsContext && entry.options?.length && (!category || entry.category === category))
    .sort((a, b) => b.wrong - a.wrong || a.lastSeen - b.lastSeen)
    .slice(0, limit);
}

export function loadMistakes(): Mistakes {
  try {
    return parseMistakes(window.localStorage.getItem(MISTAKES_KEY));
  } catch {
    return {};
  }
}

export function recordResults(results: AnswerResult[]) {
  if (!results.length) return;
  try {
    const next = applyResults(loadMistakes(), results, Date.now());
    window.localStorage.setItem(MISTAKES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(MISTAKES_EVENT));
  } catch {
    // Storage blocked or full: practice still works, mistakes just aren't remembered.
  }
}

export function clearMistakes() {
  try {
    window.localStorage.removeItem(MISTAKES_KEY);
    window.dispatchEvent(new Event(MISTAKES_EVENT));
  } catch {
    // Nothing to clear.
  }
}
