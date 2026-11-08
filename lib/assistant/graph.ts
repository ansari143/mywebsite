// The assistant's single LangGraph graph.
//
//     validate -> classify -> retrieve -> (route by intent)
//         find      -> find_resources                         -> validate_refs -> finalize
//         explain   -> choose_mode -> ai_explain | resource_explain -> validate_refs -> finalize
//         practice  -> practice                               -> validate_refs -> finalize
//         guide     -> guide                                  -> validate_refs -> finalize
//
// Routing is deterministic (no model call decides the route). Paid calls happen only in
// ai_explain and, when no stored question exists for a topic, in practice, always through
// the gateway. Nodes stream events to the browser with LangGraph's custom stream writer.

import { randomBytes } from "node:crypto";
import { Annotation, END, START, StateGraph, type LangGraphRunnableConfig } from "@langchain/langgraph";
import type { Settings } from "@/lib/assistant/config";
import { hitRef, type ContentIndex, type Hit } from "@/lib/assistant/content";
import { AiUnavailable, StopRequested, type Gateway, type TurnCalls } from "@/lib/assistant/gateway";
import { sanitizeModelText } from "@/lib/assistant/links";
import { estimateTokens, type ChatMessage } from "@/lib/assistant/llm";
import { PRACTICE_QUESTION_SCHEMA, explanationMessages, questionMessages } from "@/lib/assistant/prompts";
import { BANK_LABELS, gradeChoice, optionText, parseChoice, publicQuestion, type Question, type QuestionBank } from "@/lib/assistant/questions";
import type { SessionData } from "@/lib/assistant/session";

export const MAX_INPUT_CHARS = 1000;
export const RECURSION_LIMIT = 12;
export const RESOURCE_NOTICE = "Resource mode: browse lessons and practise available questions. AI explanations are temporarily unavailable.";
export const LIMIT_NOTICE = "You have reached the AI explanation limit for now. Resource mode: browse lessons and practise available questions.";
const AI_LABEL = "AI explanation";
const LESSON_LABEL = "From our lessons";

export type ChatRequest = {
  action: "message" | "practice_topic" | "answer" | "next" | "reveal" | "self_check" | "stop_practice";
  text?: string | null;
  intent?: "explain" | "find" | "practice" | null;
  value?: string | null;
  language?: "en" | "hi" | "hinglish" | null;
  level?: "beginner" | "intermediate" | "advanced" | null;
};

type Intent = "find" | "explain" | "practice_start" | "practice_next" | "practice_answer" | "reveal" | "self_check" | "stop_practice" | "guide" | "invalid";

type Score = { correct: number; answered: number; self_correct: number; self_checked: number };
type Practice = {
  source?: "ai" | "bank";
  topic?: string | null;
  label?: string;
  bank?: string | null;
  difficulty?: string;
  current?: Question | null;
  ai_generated?: boolean;
  pending?: boolean;
  awaiting_self_check?: boolean;
  asked?: string[];
  score?: Score;
};

const value = <T>() => Annotation<T>();
export const TurnState = Annotation.Root({
  request: value<ChatRequest>(),
  session: value<SessionData>(),
  ipHash: value<string>(),
  calls: value<TurnCalls>(),
  shouldStop: value<(() => Promise<boolean>) | undefined>(),
  signal: value<AbortSignal | undefined>(),
  text: value<string>(),
  intent: value<Intent>(),
  query: value<string>(),
  hits: value<Hit[]>(),
  mode: value<"ai" | "resource">(),
  modeReason: value<string | null>(),
  practiceState: value<Practice | null>(),
  errorCategory: value<string | null>(),
  answerText: value<string | undefined>(),
  interrupted: value<boolean>(),
  showResourceIds: value<string[]>(),
  resourcesTitle: value<string>(),
  historyNote: value<string>(),
});
type State = typeof TurnState.State;
type Update = typeof TurnState.Update;
type Config = LangGraphRunnableConfig;

export type GraphDeps = { settings: Settings; index: ContentIndex; bank: QuestionBank; gateway: Gateway };

/** Normalises text, drops control characters and limits its length. */
export function cleanText(text: string | null | undefined): string {
  return (text ?? "")
    .normalize("NFC")
    .replace(/[\p{C}]/gu, (ch) => (ch === "\n" || ch === "\t" ? ch : ""))
    .trim()
    .slice(0, MAX_INPUT_CHARS);
}

const PRACTICE_RE = /\b(practi[cs]e|quiz|test me|mcqs?|ask me|abhyas|question(s)? (on|about|for))\b/i;
const FIND_RE = /\b(find|search|lessons?|courses?|videos?|links?|pages?|where can i|recommend|suggest|next lesson|kahan|kaha)\b/i;
const GREETING_RE = /^(hi|hello|hey|namaste|namaskar|hii+|good (morning|afternoon|evening))[\s!.]*$/i;
const STOP_RE = /^(stop|stop practi[cs]e|end|quit|exit|done|finish)[\s!.]*$/i;
const TOPIC_STRIP =
  /\b(please|can you|could you|i want to|i'd like to|let'?s|give me|ask me|some|a few|me|practi[cs]e|quiz|test me|mcqs?|questions?|on|about|for|find|search|lessons?|courses?|videos?|links?|pages?|where can i|recommend|suggest|learn|study)\b/gi;

export function topicWords(text: string): string {
  return text
    .replace(TOPIC_STRIP, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s?.!,]+|[\s?.!,]+$/g, "");
}

export function buildGraph({ settings, index, bank, gateway }: GraphDeps) {
  const emit = (config: Config, event: string, data: Record<string, unknown>) => config.writer?.({ event, data });
  const chips = (config: Config, ...items: [string, string, string | null][]) =>
    emit(config, "choices", { items: items.map(([label, action, choiceValue]) => ({ label, action, value: choiceValue })) });
  const practiceTopicChips = (config: Config) => chips(config, ...Object.entries(BANK_LABELS).map(([id, label]) => [label, "practice_topic", id] as [string, string, string]));
  const topicChips = (config: Config, verb: string) => chips(config, ...index.topics.map((t) => [t.label, "message", `${verb} ${t.label}`] as [string, string, string]));

  function resourceCards(ids: string[]) {
    const cards: { id: string; title: string; url: string; kind: string; level: string; description: string; ref?: number }[] = [];
    for (const rid of ids) {
      const [resourceId, anchor] = rid.split("#", 2);
      const resource = index.resolve(resourceId);
      if (!resource) continue; // never shown: not a published page
      const url = anchor ? `${resource.url}#${anchor}` : resource.url;
      if (!index.isTrustedUrl(url)) continue;
      let description = resource.description;
      if (description.length > 180) {
        const cut = description.slice(0, 180);
        description = `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : 180).replace(/[,;:]+$/, "")}…`;
      }
      cards.push({ id: rid, title: resource.title, url, kind: resource.kind, level: resource.level, description });
    }
    return cards;
  }

  // ---------- 1. validate ----------
  function validate(state: State, config: Config): Update {
    const { request, session } = state;
    const text = cleanText(request.text);
    if (request.language && ["en", "hi", "hinglish"].includes(request.language)) session.prefs.language = request.language;
    if (request.level && ["beginner", "intermediate", "advanced"].includes(request.level)) session.prefs.level = request.level;
    if ((request.action ?? "message") === "message" && !text && !request.intent) {
      emit(config, "message", { markdown: "Please type a question or pick one of the options.", label: null });
      return { text: "", intent: "invalid" };
    }
    return { text, practiceState: (session.practice as Practice | null) ?? null, showResourceIds: [], interrupted: false, errorCategory: null };
  }

  // ---------- 2. classify intent (deterministic) ----------
  function classify(state: State): Update {
    if (state.intent === "invalid") return {};
    const { request, text } = state;
    const action = request.action ?? "message";
    const practice = state.practiceState ?? {};
    const pending = Boolean(practice.current) && Boolean(practice.pending || practice.awaiting_self_check);
    if (action === "practice_topic" || action === "next") return { intent: action === "next" ? "practice_next" : "practice_start", query: request.value || practice.topic || "" };
    if (action === "answer" || action === "reveal" || action === "self_check") return { intent: action === "answer" ? "practice_answer" : action, query: "" };
    if (action === "stop_practice" || (pending && STOP_RE.test(text))) return { intent: "stop_practice", query: "" };
    const hint = request.intent;
    if (action === "message" && hint && !text) return { intent: "guide", query: hint };
    if (pending && action === "message" && !PRACTICE_RE.test(text) && !FIND_RE.test(text)) return { intent: "practice_answer", query: "" };
    if (hint === "practice" || PRACTICE_RE.test(text)) return { intent: "practice_start", query: topicWords(text) || text };
    if (hint === "find" || FIND_RE.test(text)) return { intent: "find", query: topicWords(text) || text };
    if (GREETING_RE.test(text)) return { intent: "guide", query: "greeting" };
    return { intent: "explain", query: text };
  }

  // ---------- 3. retrieve (local index only) ----------
  function retrieve(state: State): Update {
    const query = state.query ?? "";
    if (!["find", "explain", "practice_start"].includes(state.intent) || !query) return { hits: [] };
    return { hits: index.search(query, { limit: 6, level: state.session.prefs.level }) };
  }

  function route(state: State): string {
    switch (state.intent) {
      case "invalid":
        return "finalize";
      case "find":
        return "find_resources";
      case "explain":
        return "choose_mode";
      case "guide":
        return "guide";
      default:
        return "practice";
    }
  }

  // ---------- find a lesson ----------
  function findResources(state: State, config: Config): Update {
    const hits = state.hits.filter((h) => h.coverage >= 0.34).slice(0, 5);
    const query = state.query.slice(0, 80);
    if (!hits.length) {
      emit(config, "message", { markdown: `I couldn't find a page about **${query}** on the website. Try a different word, or pick a topic:`, label: null });
      topicChips(config, "Find lessons on");
      return { historyNote: "No matching pages." };
    }
    emit(config, "message", { markdown: `Here are pages on the website that match **${query}**:`, label: null });
    const ids = hits.map(hitRef);
    const next = index.nextFor(hits[0].resource.id);
    if (next) ids.push(next.id);
    return { showResourceIds: ids, resourcesTitle: "Matching pages", historyNote: `Listed: ${hits.map((h) => h.resource.title).join("; ")}` };
  }

  // ---------- explain: choose mode ----------
  async function chooseMode(state: State, config: Config): Promise<Update> {
    const reason = await gateway.unavailableReason(state.session.aiCalls ?? 0);
    if (reason === null) return { mode: "ai", modeReason: null };
    emit(config, "mode", { mode: "resource", notice: reason === "session_limit" ? LIMIT_NOTICE : RESOURCE_NOTICE });
    return { mode: "resource", modeReason: reason };
  }

  /** Stored content only: glossary definitions and excerpts from published pages. */
  function resourceAnswer(state: State, config: Config): Update {
    const query = state.query;
    const definitions = index.glossaryMatches(query);
    const hits = state.hits.filter((h) => h.coverage >= 0.5).slice(0, 3);
    if (!definitions.length && !hits.length) {
      const weak = state.hits.slice(0, 3);
      emit(config, "message", {
        markdown: `I don't have a stored explanation for **${query.slice(0, 80)}**.${weak.length ? " These pages may still help:" : " Try one of these topics:"}`,
        label: null,
      });
      if (!weak.length) topicChips(config, "Explain");
      return { showResourceIds: weak.map((h) => h.resource.id), resourcesTitle: "Related pages", historyNote: "No stored explanation." };
    }
    const parts: string[] = [];
    for (const entry of definitions) {
      const source = index.resolve(entry.resourceId);
      parts.push(`**${entry.term}**: ${entry.definition}${source ? ` _(${source.title})_` : ""}`);
    }
    for (const hit of hits) parts.push(`From **${hit.resource.title}**, section “${hit.chunk.heading}”:\n\n> ${hit.excerpt}`);
    emit(config, "message", { markdown: parts.join("\n\n"), label: LESSON_LABEL });
    const ids = [...new Set([...definitions.map((e) => e.resourceId), ...hits.map(hitRef)])];
    const next = index.nextFor(hits.length ? hits[0].resource.id : definitions[0].resourceId);
    if (next) ids.push(next.id);
    return { showResourceIds: ids.slice(0, 5), resourcesTitle: "Read more", historyNote: "Showed stored excerpts." };
  }

  async function aiExplain(state: State, config: Config): Promise<Update> {
    const { prefs } = state.session;
    const grounding = state.hits.filter((h) => h.coverage >= 0.34).slice(0, 4);
    const history = (state.session.history ?? []).filter((m) => m.role === "user" || m.role === "assistant").slice(-settings.historyMessages) as ChatMessage[];
    const messages = explanationMessages(state.text, grounding, history, { language: prefs.language, level: prefs.level, budgetTokens: settings.maxInputTokens, estimate: estimateTokens });
    const parts: string[] = [];
    try {
      emit(config, "mode", { mode: "ai", label: AI_LABEL });
      for await (const delta of gateway.streamText(messages, { ipHash: state.ipHash, calls: state.calls, shouldStop: state.shouldStop, signal: state.signal })) {
        parts.push(delta);
        emit(config, "text", { delta });
      }
    } catch (error) {
      const text = parts.join("");
      if (error instanceof StopRequested) return { answerText: text, interrupted: true, historyNote: text.slice(0, 800) };
      if (!(error instanceof AiUnavailable)) throw error;
      if (error.afterOutput) {
        emit(config, "interrupted", { message: "This answer was interrupted. Here are related pages from the website instead." });
        const related = grounding.length ? grounding.slice(0, 3) : state.hits.slice(0, 3);
        return {
          answerText: text,
          interrupted: true,
          errorCategory: error.reason,
          showResourceIds: related.map((h) => h.resource.id),
          resourcesTitle: "Related pages (from the website)",
          historyNote: text.slice(0, 800),
        };
      }
      // Nothing was shown yet: answer the same question in resource mode.
      emit(config, "mode", { mode: "resource", notice: ["session_limit", "ip_limit"].includes(error.reason) ? LIMIT_NOTICE : RESOURCE_NOTICE });
      return { ...resourceAnswer(state, config), mode: "resource", errorCategory: error.reason };
    }
    const text = parts.join("");
    return { answerText: text, showResourceIds: grounding.slice(0, 3).map(hitRef), resourcesTitle: "Read more on the website", historyNote: text.slice(0, 800) };
  }

  // ---------- guided topic selection ----------
  function guide(state: State, config: Config): Update {
    const query = state.query;
    if (query === "practice") {
      emit(config, "message", { markdown: "Which questions would you like to practise? Pick a question bank, or type a topic such as “practise RAG”.", label: null });
      practiceTopicChips(config);
    } else if (query === "find") {
      emit(config, "message", { markdown: "What would you like to find? Type a topic, or pick one:", label: null });
      topicChips(config, "Find lessons on");
    } else if (query === "explain") {
      emit(config, "message", { markdown: "Which topic should I explain? Type your question, or pick one:", label: null });
      topicChips(config, "Explain");
    } else {
      emit(config, "message", { markdown: "Hi! What would you like to learn today?", label: null });
      chips(config, ["Explain a topic", "message:explain", null], ["Find a lesson", "message:find", null], ["Practise questions", "message:practice", null]);
    }
    return { historyNote: "Showed options." };
  }

  // ---------- practice ----------
  const scoreOf = (practice: Practice): Score => (practice.score ??= { correct: 0, answered: 0, self_correct: 0, self_checked: 0 });

  function emitQuestion(config: Config, question: Question, practice: Practice, aiGenerated: boolean) {
    const source = index.resolve(question.resourceId);
    emit(config, "practice_question", {
      question: { ...publicQuestion(question), aiGenerated, source: source && !aiGenerated ? { title: source.title, url: source.url } : null },
      score: scoreOf(practice),
    });
  }

  async function practice(state: State, config: Config): Promise<Update> {
    const intent = state.intent;
    const practiceState: Practice = structuredClone(state.practiceState ?? {});
    scoreOf(practiceState);
    if (intent === "stop_practice") return stopPractice(practiceState, config);
    if (intent === "practice_answer" || intent === "reveal" || intent === "self_check") return grade(state, practiceState, config);

    // practice_start / practice_next
    const requested = (state.query ?? "").trim();
    let bankId: string | null = requested in BANK_LABELS ? requested : null;
    let topic: string | null = bankId ? null : requested || null;
    if (intent === "practice_next") {
      bankId = practiceState.bank ?? null;
      topic = practiceState.topic ?? null;
    }
    if (intent === "practice_start" && !bankId && !topic) {
      emit(config, "message", { markdown: "Which questions would you like to practise?", label: null });
      practiceTopicChips(config);
      return { historyNote: "Asked for a practice topic." };
    }
    const asked = new Set(practiceState.asked ?? []);
    let question = bank.pick({ topic, bank: bankId, exclude: asked, level: state.session.prefs.level });
    let aiGenerated = false;
    if (!question && topic) {
      const reason = await gateway.unavailableReason(state.session.aiCalls ?? 0);
      if (reason === null) {
        question = await generateQuestion(state, topic);
        aiGenerated = question !== null;
      }
      if (!question) {
        if (reason !== null) emit(config, "mode", { mode: "resource", notice: reason === "session_limit" ? LIMIT_NOTICE : RESOURCE_NOTICE });
        const hits = state.hits ?? [];
        emit(config, "message", {
          markdown: `There is no stored question bank for **${topic.slice(0, 80)}** yet.${hits.length ? " These pages cover it:" : ""} You can also practise one of these:`,
          label: null,
        });
        practiceTopicChips(config);
        return {
          practiceState: Object.keys(practiceState).length > 1 ? practiceState : null,
          showResourceIds: hits.slice(0, 3).map((h) => h.resource.id),
          resourcesTitle: "Related pages",
          historyNote: "No question bank for topic.",
        };
      }
    }
    if (!question) {
      emit(config, "message", { markdown: "You have answered every question available for this choice. Pick another set:", label: null });
      practiceTopicChips(config);
      return { practiceState };
    }

    Object.assign(practiceState, {
      source: aiGenerated ? "ai" : "bank",
      topic,
      label: topic || BANK_LABELS[bankId ?? ""] || "",
      bank: bankId,
      difficulty: question.difficulty,
      current: question,
      ai_generated: aiGenerated,
      pending: true,
      awaiting_self_check: false,
      asked: [...(practiceState.asked ?? []).slice(-80), question.id],
    } satisfies Practice);
    if (question.type === "self_check") {
      emit(config, "message", { markdown: "Answer in your own words, then compare with the sample answer. This question is self-checked, not graded automatically.", label: null });
    }
    emitQuestion(config, question, practiceState, aiGenerated);
    if (question.type === "self_check") chips(config, ["Show the sample answer", "reveal", null]);
    return { practiceState, historyNote: `Asked practice question: ${question.text.slice(0, 200)}` };
  }

  async function generateQuestion(state: State, topic: string): Promise<Question | null> {
    const { prefs } = state.session;
    const hits = (state.hits ?? []).filter((h) => h.coverage >= 0.34);
    const messages = questionMessages(topic, hits, { language: prefs.language, level: prefs.level });
    let data: { question?: unknown; options?: unknown; correct_index?: unknown; explanation?: unknown };
    try {
      data = (await gateway.completeJson(messages, PRACTICE_QUESTION_SCHEMA, {
        ipHash: state.ipHash,
        calls: state.calls,
        maxOutputTokens: Math.min(settings.maxOutputTokens, 600),
        purpose: "practice_question",
        shouldStop: state.shouldStop,
        signal: state.signal,
      })) as typeof data;
    } catch (error) {
      if (error instanceof AiUnavailable || error instanceof StopRequested) return null;
      throw error;
    }
    if (!data || !Array.isArray(data.options)) return null;
    const options = data.options.map((o) => cleanText(String(o)).slice(0, 200)).slice(0, 4);
    const correct = Number(data.correct_index);
    const text = cleanText(String(data.question ?? ""));
    if (options.length !== 4 || !Number.isInteger(correct) || correct < 0 || correct > 3 || !text) return null;
    const resourceId = hits[0]?.resource.id ?? "course:ai-skills";
    return {
      id: `ai:${randomBytes(6).toString("hex")}`,
      type: "choice",
      bank: "ai-generated",
      area: "general",
      topic: topic.slice(0, 80),
      difficulty: prefs.level === "beginner" ? "easy" : prefs.level === "advanced" ? "hard" : "medium",
      text: text.slice(0, 500),
      options: options.map((option, i) => ["ABCD"[i], option] as [string, string]),
      answer: "ABCD"[correct],
      explanation: cleanText(String(data.explanation ?? "")).slice(0, 600),
      resourceId: index.resolve(resourceId) ? resourceId : "course:ai-skills",
      context: null,
      sampleAnswer: null,
    };
  }

  function grade(state: State, practiceState: Practice, config: Config): Update {
    const question = practiceState.current;
    const { intent, request } = state;
    if (!question) {
      emit(config, "message", { markdown: "There is no question waiting for an answer. Pick a topic to start:", label: null });
      practiceTopicChips(config);
      return { practiceState: Object.keys(practiceState).length > 1 ? practiceState : null };
    }
    const score = scoreOf(practiceState);
    const source = index.resolve(question.resourceId);
    const sourceCard = source ? { title: source.title, url: source.url } : null;

    if (question.type === "self_check") {
      if (intent === "self_check" && practiceState.awaiting_self_check) {
        const gotIt = request.value === "got_it";
        score.self_checked += 1;
        score.self_correct += gotIt ? 1 : 0;
        Object.assign(practiceState, { pending: false, awaiting_self_check: false });
        emit(config, "practice_feedback", { selfChecked: true, gotIt, score });
        chips(config, ["Next question", "next", null], ["Change topic", "message:practice", null], ["Stop practice", "stop_practice", null]);
        return { practiceState, historyNote: "Self-checked answer." };
      }
      if (!practiceState.pending && !practiceState.awaiting_self_check) {
        emit(config, "message", { markdown: "That question is finished. Ask for the next one:", label: null });
        chips(config, ["Next question", "next", null], ["Stop practice", "stop_practice", null]);
        return { practiceState };
      }
      Object.assign(practiceState, { pending: false, awaiting_self_check: true });
      emit(config, "practice_feedback", { sampleAnswer: question.sampleAnswer, tip: question.explanation || null, source: sourceCard, selfCheck: true, score });
      chips(config, ["I got it", "self_check", "got_it"], ["Not yet", "self_check", "not_yet"]);
      return { practiceState, historyNote: "Showed the sample answer." };
    }

    if (!practiceState.pending) {
      emit(config, "message", { markdown: "That question is already answered. Ready for the next one?", label: null });
      chips(config, ["Next question", "next", null], ["Stop practice", "stop_practice", null]);
      return { practiceState };
    }
    const given = intent === "practice_answer" && request.value ? request.value : state.text;
    const chosen = parseChoice(question, given ?? "");
    if (chosen === null) {
      emit(config, "message", { markdown: `Please answer with one of: ${question.options.map(([id]) => id).join(", ")}.`, label: null });
      return { practiceState };
    }
    const correct = gradeChoice(question, chosen);
    score.answered += 1;
    score.correct += correct ? 1 : 0;
    practiceState.pending = false;
    emit(config, "practice_feedback", {
      correct,
      chosen: { id: chosen, text: optionText(question, chosen) },
      answer: { id: question.answer, text: optionText(question, question.answer) },
      explanation: question.explanation,
      aiGenerated: Boolean(practiceState.ai_generated),
      source: practiceState.ai_generated ? null : sourceCard,
      score,
    });
    chips(config, ["Next question", "next", null], ["Change topic", "message:practice", null], ["Stop practice", "stop_practice", null]);
    return { practiceState, historyNote: `Graded: ${correct ? "correct" : "incorrect"}.` };
  }

  function stopPractice(practiceState: Practice, config: Config): Update {
    const score = scoreOf(practiceState);
    const lines = [`Practice finished. You answered **${score.correct} of ${score.answered}** graded questions correctly.`];
    if (score.self_checked) lines.push(`Self-checked answers: you marked ${score.self_correct} of ${score.self_checked} as right.`);
    lines.push("This score is for this chat only and is not saved.");
    emit(config, "message", { markdown: lines.join(" "), label: null });
    chips(config, ["Practise more", "message:practice", null], ["Find a lesson", "message:find", null]);
    return { practiceState: null, historyNote: "Stopped practice." };
  }

  // ---------- validate references ----------
  function validateRefs(state: State, config: Config): Update {
    const ids = [...new Set(state.showResourceIds ?? [])];
    const cards = resourceCards(ids).slice(0, 5);
    const answer = state.answerText;
    if (answer && !state.interrupted) {
      // The model cites references as [1], [2]... in the order they were given.
      for (const card of cards) card.ref = ids.indexOf(card.id) + 1;
    }
    if (answer) emit(config, "final", { text: sanitizeModelText(answer, index), interrupted: Boolean(state.interrupted), label: AI_LABEL });
    if (cards.length) emit(config, "resources", { title: state.resourcesTitle || "Pages", items: cards });
    return { showResourceIds: cards.map((c) => c.id) };
  }

  // ---------- finalize: session state and usage counters ----------
  function finalize(state: State): Update {
    const session = state.session;
    if (state.intent !== "invalid") {
      const history = [...(session.history ?? [])];
      if (state.text) history.push({ role: "user", content: state.text.slice(0, MAX_INPUT_CHARS) });
      if (state.historyNote) history.push({ role: "assistant", content: state.historyNote.slice(0, 1200) });
      session.history = history.slice(-settings.historyMessages * 2);
      session.practice = (state.practiceState as Record<string, unknown> | null) ?? null;
    }
    session.aiCalls = (session.aiCalls ?? 0) + (state.calls?.count ?? 0);
    return { session };
  }

  return new StateGraph(TurnState)
    .addNode("validate", validate)
    .addNode("classify", classify)
    .addNode("retrieve", retrieve)
    .addNode("find_resources", findResources)
    .addNode("choose_mode", chooseMode)
    .addNode("ai_explain", aiExplain)
    .addNode("resource_explain", resourceAnswer)
    .addNode("guide", guide)
    .addNode("practice", practice)
    .addNode("validate_refs", validateRefs)
    .addNode("finalize", finalize)
    .addEdge(START, "validate")
    .addEdge("validate", "classify")
    .addEdge("classify", "retrieve")
    .addConditionalEdges("retrieve", route, ["find_resources", "choose_mode", "guide", "practice", "finalize"])
    .addConditionalEdges("choose_mode", (state: State) => (state.mode === "ai" ? "ai_explain" : "resource_explain"), ["ai_explain", "resource_explain"])
    .addEdge("find_resources", "validate_refs")
    .addEdge("ai_explain", "validate_refs")
    .addEdge("resource_explain", "validate_refs")
    .addEdge("guide", "validate_refs")
    .addEdge("practice", "validate_refs")
    .addEdge("validate_refs", "finalize")
    .addEdge("finalize", END)
    .compile();
}
