// Client side of the Nisha Global Learning Assistant: event types and a streaming
// parser for the server-sent events returned by /api/assistant/chat.

export type ResourceCard = {
  id: string;
  title: string;
  url: string;
  kind: string;
  level: string;
  description: string;
  ref?: number;
};

export type Choice = { label: string; action: string; value: string | null };

export type PracticeQuestion = {
  id: string;
  type: "choice" | "self_check";
  topic: string;
  difficulty: string;
  text: string;
  options: { id: string; text: string }[];
  context: { title: string; paragraphs: string[] } | null;
  aiGenerated: boolean;
  source: { title: string; url: string } | null;
};

export type Score = { correct: number; answered: number; self_correct: number; self_checked: number };

export type PracticeFeedback = {
  correct?: boolean;
  chosen?: { id: string; text: string };
  answer?: { id: string; text: string };
  explanation?: string;
  aiGenerated?: boolean;
  source?: { title: string; url: string } | null;
  selfCheck?: boolean;
  selfChecked?: boolean;
  gotIt?: boolean;
  sampleAnswer?: string;
  tip?: string | null;
  score: Score;
};

export type AssistantEvent =
  | { event: "mode"; data: { mode: "ai" | "resource"; notice?: string; label?: string } }
  | { event: "text"; data: { delta: string } }
  | { event: "final"; data: { text: string; interrupted: boolean; label: string } }
  | { event: "message"; data: { markdown: string; label: string | null } }
  | { event: "resources"; data: { title: string; items: ResourceCard[] } }
  | { event: "choices"; data: { items: Choice[] } }
  | { event: "practice_question"; data: { question: PracticeQuestion; score: Score } }
  | { event: "practice_feedback"; data: PracticeFeedback }
  | { event: "interrupted"; data: { message: string } }
  | { event: "error"; data: { message: string } }
  | { event: "done"; data: Record<string, never> };

const KNOWN_EVENTS = new Set([
  "mode",
  "text",
  "final",
  "message",
  "resources",
  "choices",
  "practice_question",
  "practice_feedback",
  "interrupted",
  "error",
  "done",
]);

/** Splits buffered stream text into complete events; returns the unfinished remainder. */
export function parseSseBuffer(buffer: string): { events: AssistantEvent[]; rest: string } {
  const normalised = buffer.replace(/\r\n/g, "\n");
  const blocks = normalised.split("\n\n");
  const rest = blocks.pop() ?? "";
  const events: AssistantEvent[] = [];
  for (const block of blocks) {
    let name = "";
    const data: string[] = [];
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) name = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (!KNOWN_EVENTS.has(name)) continue;
    try {
      events.push({ event: name, data: JSON.parse(data.join("\n") || "{}") } as AssistantEvent);
    } catch {
      // A malformed event is skipped rather than breaking the whole answer.
    }
  }
  return { events, rest };
}

/** Reads a fetch response body and calls onEvent for each event as it arrives. */
export async function readEventStream(body: ReadableStream<Uint8Array>, onEvent: (event: AssistantEvent) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parsed = parseSseBuffer(buffer);
    buffer = parsed.rest;
    parsed.events.forEach(onEvent);
  }
  const parsed = parseSseBuffer(`${buffer}${decoder.decode()}\n\n`);
  parsed.events.forEach(onEvent);
}

/** Links are only rendered for verified site pages the server sent with the answer. */
export function isAllowedLink(href: string, allowed: Set<string>): boolean {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" || url.hostname !== "www.nishaglobaleducation.com") return false;
    return allowed.has(`${url.origin}${url.pathname}`.replace(/\/$/, ""));
  } catch {
    return false;
  }
}

export function allowedLinkSet(cards: ResourceCard[]): Set<string> {
  const set = new Set<string>();
  for (const card of cards) {
    try {
      const url = new URL(card.url);
      set.add(`${url.origin}${url.pathname}`.replace(/\/$/, ""));
    } catch {
      // ignore
    }
  }
  return set;
}
