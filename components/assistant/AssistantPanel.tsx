"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import SafeMarkdown from "@/components/assistant/SafeMarkdown";
import {
  allowedLinkSet,
  readEventStream,
  type AssistantEvent,
  type Choice,
  type PracticeFeedback,
  type PracticeQuestion,
  type ResourceCard,
  type Score,
} from "@/lib/assistantStream";

// The "Ask Nisha" chat panel. It is loaded only when a visitor first opens the assistant.
// Chats live in memory only: nothing is written to browser storage. The chat state is an
// encrypted token from the server, so closing the page ends the chat.

type Language = "en" | "hi" | "hinglish";
type Level = "beginner" | "intermediate" | "advanced";
type ChatBody = { action: string; text?: string; intent?: string; value?: string };

type Part =
  | { kind: "markdown"; text: string; label: string | null }
  | { kind: "ai"; text: string; label: string; streaming: boolean; interrupted: boolean }
  | { kind: "notice"; text: string }
  | { kind: "resources"; title: string; items: ResourceCard[] }
  | { kind: "choices"; items: Choice[] }
  | { kind: "question"; question: PracticeQuestion; score: Score }
  | { kind: "feedback"; feedback: PracticeFeedback }
  | { kind: "error"; text: string; retry: ChatBody | null };

type Message = { id: number; role: "user" | "assistant"; text?: string; parts: Part[]; pending: boolean; stopped?: boolean; welcome?: boolean };

const API = "/api/assistant";
const UNAVAILABLE = "The assistant is unavailable right now. Please try again in a few minutes.";
const MAX_INPUT = 1000;
const LANGUAGES: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "hinglish", label: "Hinglish" },
];
const LEVELS: { value: Level; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];
const KIND_LABELS: Record<string, string> = {
  lesson: "Lesson",
  course: "Course",
  video: "Video",
  practice: "Practice",
  interview: "Interview",
  guide: "Guide",
  agent: "Agent",
  page: "Page",
};
/** One-line descriptions and icons for the server's starter actions. */
const STARTER_DETAILS: Record<string, { hint: string; icon: keyof typeof ICONS }> = {
  "message:explain": { hint: "Get a clear explanation at your level", icon: "spark" },
  "message:find": { hint: "Search lessons, courses and guides", icon: "search" },
  "message:practice": { hint: "Quiz yourself and see how you did", icon: "check" },
};
const EXAMPLES = ["What is an AI agent?", "Explain prompt engineering", "IELTS speaking tips", "Study in Canada"];
/** Sections whose pages are lessons, tests or guides the assistant can explain. */
const EXPLAINABLE_SECTIONS = new Set(["ai-skills-course", "agents", "ai-interview-questions", "ai-models", "courses", "practice-tests", "skills", "blog", "study-abroad", "career-guidance", "global-careers"]);
const STICK_THRESHOLD = 80;

type Props = { open: boolean; onClose: () => void; bottomOffset: number };

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mobile;
}

/** Height and position of the visible area, which shrinks when the on-screen keyboard opens. */
function useVisualViewport() {
  const [viewport, setViewport] = useState<{ height: number; bottomGap: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setViewport({ height: vv.height, bottomGap: Math.max(0, window.innerHeight - vv.height - vv.offsetTop) });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);
  return viewport;
}

/** The main heading of the page the visitor is on, when it is a lesson, test or guide. */
function usePageTopic() {
  const pathname = usePathname();
  const [topic, setTopic] = useState<string | null>(null);
  useEffect(() => {
    const segments = (pathname ?? "").split("/").filter(Boolean);
    if (segments.length < 2 || !EXPLAINABLE_SECTIONS.has(segments[0])) {
      setTopic(null);
      return;
    }
    // Read the heading after the new page has rendered.
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector("main h1, h1")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      setTopic(heading.length >= 3 && heading.length <= 120 ? heading : null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  return topic;
}

function Icon({ path, className = "h-4 w-4" }: { path: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}
const ICONS = {
  close: "M18 6 6 18M6 6l12 12",
  plus: "M12 5v14M5 12h14",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z",
  stop: "M6 6h12v12H6z",
  retry: "M1 4v6h6M3.51 15a9 9 0 1 0 2.13-9.36L1 10",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  done: "M20 6 9 17l-5-5",
  down: "M12 5v14M19 12l-7 7-7-7",
  arrow: "M5 12h14M13 6l6 6-6 6",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M6.3 17.7l2.8-2.8M14.9 9.1l2.8-2.8",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  check: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  page: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
};

function Avatar({ size = "sm" }: { size?: "sm" | "lg" }) {
  const box = size === "lg" ? "h-12 w-12 text-lg" : "h-7 w-7 text-xs";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 font-bold text-white shadow-sm ${box}`}>
      N
    </span>
  );
}

/** Plain text of an answer, for copying. */
function answerText(message: Message) {
  return message.parts
    .flatMap((p) => (p.kind === "ai" || p.kind === "markdown" ? [p.text] : []))
    .join("\n\n")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .trim();
}

export default function AssistantPanel({ open, onClose, bottomOffset }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<"starting" | "ready" | "unavailable">("starting");
  const [notice, setNotice] = useState<string | null>(null);
  const [dismissedNotice, setDismissedNotice] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [level, setLevel] = useState<Level>("beginner");
  const [showJump, setShowJump] = useState(false);
  const token = useRef<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const stick = useRef(true);
  const anchor = useRef<number | null>(null);
  const expectedTop = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const mobile = useIsMobile();
  const viewport = useVisualViewport();
  const pageTopic = usePageTopic();

  const update = useCallback((id: number, change: (message: Message) => Message) => {
    setMessages((all) => all.map((m) => (m.id === id ? change(m) : m)));
  }, []);

  /** Starts a chat and keeps its encrypted session token in memory only. */
  const createSession = useCallback(async () => {
    try {
      const response = await fetch(`${API}/session`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ language, level }) });
      if (!response.ok) return null;
      const data = await response.json();
      token.current = data.token;
      setNotice(data.notice ?? null);
      return data as { greeting: string; starters: { label: string; action: string }[] };
    } catch {
      return null;
    }
    // language and level are sent with every message, so a new session needs no update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSession = useCallback(async () => {
    setStatus("starting");
    const data = await createSession();
    if (data) {
      setMessages([
        {
          id: nextId.current++,
          role: "assistant",
          pending: false,
          welcome: true,
          parts: [
            { kind: "markdown", text: data.greeting, label: null },
            { kind: "choices", items: data.starters.map((s) => ({ label: s.label, action: s.action, value: null })) },
          ],
        },
      ]);
      setStatus("ready");
      return true;
    }
    token.current = null;
    setStatus("unavailable");
    return false;
  }, [createSession]);

  useEffect(() => {
    void startSession();
    return () => abort.current?.abort();
  }, [startSession]);

  // Focus the message box when the panel opens.
  useEffect(() => {
    if (open && status === "ready") inputRef.current?.focus({ preventScroll: true });
  }, [open, status]);

  // Escape closes the panel wherever focus is (an answered option button is disabled,
  // which moves focus to the page).
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /** Keeps keyboard focus in the panel after a button that was used becomes disabled. */
  const restoreFocus = useCallback(() => {
    if (!panel.current || panel.current.hidden) return;
    const active = document.activeElement;
    if (active && active !== document.body && panel.current?.contains(active) && !(active as HTMLButtonElement).disabled) return;
    // On phones, focusing the message box would open the keyboard, so focus the conversation.
    if (mobile) logRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus({ preventScroll: true });
  }, [mobile]);

  const scrollToEnd = useCallback((smooth = false) => {
    const log = logRef.current;
    if (!log) return;
    log.scrollTo({ top: log.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    anchor.current = null;
    stick.current = true;
    setShowJump(false);
  }, []);

  // After a question, keep it at the top so the answer is read from its start as it streams in.
  // Once the reader scrolls themselves, leave the position alone and offer a button to jump down.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (!log) return;
    if (messages.length === 1 && messages[0].welcome) {
      // A new chat starts at the top of the welcome screen.
      log.scrollTo({ top: 0 });
      anchor.current = null;
      stick.current = true;
      setShowJump(false);
      return;
    }
    const el = anchor.current === null ? null : log.querySelector<HTMLElement>(`[data-msg="${anchor.current}"]`);
    if (el) {
      log.scrollTop = Math.max(0, el.offsetTop - 12);
      expectedTop.current = log.scrollTop;
      setShowJump(log.scrollHeight - log.scrollTop - log.clientHeight > STICK_THRESHOLD);
    } else if (stick.current) scrollToEnd();
    else setShowJump(true);
  }, [messages, scrollToEnd]);

  const onLogScroll = () => {
    const log = logRef.current;
    if (!log) return;
    // A scroll we did not make means the reader has taken over.
    if (anchor.current !== null && Math.abs(log.scrollTop - expectedTop.current) > 2) anchor.current = null;
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < STICK_THRESHOLD;
    if (anchor.current === null) stick.current = atBottom;
    // The welcome screen has nothing newer to jump to.
    setShowJump(!atBottom && !onlyWelcome);
  };

  // The message box grows with its text, up to its maximum height.
  useLayoutEffect(() => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
  }, [input, open]);

  const applyEvent = useCallback(
    (id: number, event: AssistantEvent) => {
      switch (event.event) {
        case "mode":
          if (event.data.mode === "resource") {
            setNotice(event.data.notice ?? null);
            // The AI attempt fell back before writing anything: drop its empty "AI explanation" placeholder.
            update(id, (m) => ({ ...m, parts: m.parts.filter((p) => !(p.kind === "ai" && !p.text)) }));
          } else {
            setNotice(null);
            update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "ai", text: "", label: event.data.label ?? "AI explanation", streaming: true, interrupted: false }] }));
          }
          return;
        case "text":
          update(id, (m) => ({
            ...m,
            parts: m.parts.map((p, i) => (i === m.parts.length - 1 && p.kind === "ai" ? { ...p, text: p.text + event.data.delta } : p)),
          }));
          return;
        case "final":
          update(id, (m) => ({
            ...m,
            parts: m.parts.map((p) => (p.kind === "ai" ? { ...p, text: event.data.text, streaming: false, interrupted: event.data.interrupted } : p)),
          }));
          return;
        case "interrupted":
          update(id, (m) => ({ ...m, parts: [...m.parts.map((p) => (p.kind === "ai" ? { ...p, streaming: false, interrupted: true } : p)), { kind: "notice", text: event.data.message }] }));
          return;
        case "message":
          update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "markdown", text: event.data.markdown, label: event.data.label }] }));
          return;
        case "resources":
          update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "resources", title: event.data.title, items: event.data.items }] }));
          return;
        case "choices":
          update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "choices", items: event.data.items }] }));
          return;
        case "practice_question":
          update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "question", question: event.data.question, score: event.data.score }] }));
          return;
        case "practice_feedback":
          update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "feedback", feedback: event.data }] }));
          return;
        case "error":
          update(id, (m) => ({ ...m, parts: [...m.parts, { kind: "error", text: event.data.message, retry: null }] }));
          return;
        case "done":
          // The updated chat state (history, practice score) for the next message.
          if (event.data.session) token.current = event.data.session;
          update(id, (m) => ({ ...m, pending: false }));
      }
    },
    [update],
  );

  const send = useCallback(
    async (body: ChatBody, display?: string, replaceId?: number) => {
      if (busy || status !== "ready") return;
      const userId = display ? nextId.current++ : null;
      const replyId = nextId.current++;
      anchor.current = userId ?? replyId; // show the new question at the top, its answer below
      setMessages((all) => [
        ...all.filter((m) => m.id !== replaceId),
        ...(userId ? [{ id: userId, role: "user" as const, text: display, parts: [], pending: false }] : []),
        { id: replyId, role: "assistant", parts: [], pending: true },
      ]);
      setBusy(true);
      const controller = new AbortController();
      abort.current = controller;
      const request = async () =>
        fetch(`${API}/chat`, {
          method: "POST",
          headers: { "content-type": "application/json", accept: "text/event-stream" },
          body: JSON.stringify({ ...body, language, level, session: token.current ?? "" }),
          signal: controller.signal,
        });
      let gotText = false;
      try {
        let response = await request();
        if (response.status === 401) {
          // The chat expired (an hour without messages): start a new one and resend.
          if (!(await createSession())) throw new Error("unavailable");
          update(replyId, (m) => ({ ...m, parts: [{ kind: "notice", text: "Your previous chat had expired, so a new one was started. Practice scores start again." }] }));
          response = await request();
        }
        if (response.status === 429) {
          update(replyId, (m) => ({ ...m, pending: false, parts: [{ kind: "error", text: "Too many messages. Please wait a minute and try again.", retry: body }] }));
          return;
        }
        if (!response.ok || !response.body) throw new Error("unavailable");
        await readEventStream(response.body, (event) => {
          if (event.event === "text") gotText = true;
          applyEvent(replyId, event);
        });
        update(replyId, (m) => ({ ...m, pending: false }));
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          update(replyId, (m) => ({
            ...m,
            pending: false,
            stopped: true,
            parts: m.parts.map((p) => (p.kind === "ai" ? { ...p, streaming: false, interrupted: true } : p)),
          }));
        } else {
          update(replyId, (m) => ({
            ...m,
            pending: false,
            parts: [
              ...m.parts.map((p) => (p.kind === "ai" ? { ...p, streaming: false, interrupted: gotText } : p)),
              { kind: "error", text: gotText ? "The connection was lost before the answer finished." : UNAVAILABLE, retry: body },
            ],
          }));
        }
      } finally {
        abort.current = null;
        setBusy(false);
        requestAnimationFrame(restoreFocus);
      }
    },
    [applyEvent, busy, createSession, language, level, restoreFocus, status, update],
  );

  // Stop tells the server too, so it ends the model call instead of finishing it unseen.
  const stop = () => {
    abort.current?.abort();
    if (token.current) {
      void fetch(`${API}/chat/stop`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: token.current }) }).catch(() => undefined);
    }
  };

  const ask = (text: string) => void send({ action: "message", text }, text);

  const submit = () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    ask(text);
  };

  const choose = (choice: Choice) => {
    if (choice.action.startsWith("message:")) {
      void send({ action: "message", intent: choice.action.slice(8) }, choice.label);
    } else if (choice.action === "message") {
      ask(choice.value ?? choice.label);
    } else {
      void send({ action: choice.action, value: choice.value ?? undefined }, choice.label);
    }
  };

  const newChat = async () => {
    abort.current?.abort();
    token.current = null;
    stick.current = true;
    setMessages([]);
    setInput("");
    await startSession();
    inputRef.current?.focus();
  };

  // On phones the sheet keeps keyboard focus inside it.
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab" && mobile && panel.current) {
      const focusable = [...panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], textarea, select, [tabindex]:not([tabindex='-1'])")].filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const onlyWelcome = messages.length === 1 && messages[0].welcome === true;
  const aiOn = status === "ready" && !notice;
  const showNotice = notice && notice !== dismissedNotice;
  const sheetStyle = mobile
    ? { height: `${Math.max(320, Math.round((viewport?.height ?? 640) * 0.92))}px`, bottom: `${viewport?.bottomGap ?? 0}px` }
    : { bottom: `${bottomOffset}px` };
  const iconButton = "inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

  return (
    <>
      {mobile && open ? <div aria-hidden className="fixed inset-0 z-[69] bg-slate-950/40" onClick={onClose} /> : null}
      <div
        ref={panel}
        role="dialog"
        aria-modal={mobile ? true : undefined}
        aria-labelledby="ask-nisha-title"
        aria-describedby="ask-nisha-subtitle"
        hidden={!open}
        onKeyDown={onKeyDown}
        style={sheetStyle}
        // [&[hidden]]:hidden: the flex class would otherwise override the hidden attribute.
        className={
          "[&[hidden]]:hidden " +
          (mobile
            ? "nisha-sheet-in fixed inset-x-0 z-[70] flex flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl"
            : "nisha-panel-in fixed right-0 top-0 z-[70] flex w-[420px] max-w-[100vw] flex-col border-l border-slate-200 bg-white text-slate-800 shadow-2xl")
        }
      >
        <header className="flex items-center gap-3 bg-gradient-to-r from-blue-700 to-violet-700 px-4 py-2.5 text-white">
          <span aria-hidden className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-bold ring-1 ring-white/30">
            N
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="ask-nisha-title" className="font-[family-name:var(--font-display)] text-base font-semibold leading-5">
              Ask Nisha
            </h2>
            <p id="ask-nisha-subtitle" className="flex items-center gap-1.5 text-xs leading-5 text-blue-100">
              <span aria-hidden className={`h-2 w-2 rounded-full ${status === "unavailable" ? "bg-rose-300" : aiOn ? "bg-emerald-300" : "bg-amber-200"}`} />
              {status === "starting" ? "Connecting…" : status === "unavailable" ? "Offline" : aiOn ? "AI answers on" : "Answering from lessons"}
              <span className="sr-only">. Your learning assistant for lessons and practice.</span>
            </p>
          </div>
          {/* Keeping focus on press stops a phone keyboard from closing first and moving the sheet under the finger. */}
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => void newChat()} aria-label="Start a new chat" title="New chat" className={iconButton}>
            <Icon path={ICONS.plus} className="h-5 w-5" />
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onClose} aria-label="Close the assistant" title="Close" className={iconButton}>
            <Icon path={ICONS.close} className="h-5 w-5" />
          </button>
        </header>

        <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-1.5 text-xs text-slate-600">
          <label className="flex items-center gap-1.5">
            <span>Language</span>
            <select value={language} onChange={(e) => setLanguage(e.target.value as Language)} className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-xs text-slate-800">
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            <span>Level</span>
            <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className="rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-xs text-slate-800">
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
        </div>

        {showNotice ? (
          <div role="status" className="flex items-start gap-2 border-b border-sky-100 bg-sky-50 px-4 py-2 text-xs leading-5 text-sky-900">
            <Icon path={ICONS.info} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p className="flex-1 text-sky-900">{notice}</p>
            <button type="button" onClick={() => setDismissedNotice(notice)} aria-label="Dismiss this note" className="-mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-sky-800 hover:bg-sky-100">
              <Icon path={ICONS.close} className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        <div className="relative min-h-0 flex-1">
          <div
            ref={logRef}
            tabIndex={-1}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-busy={busy}
            onScroll={onLogScroll}
            className="relative h-full space-y-5 overflow-y-auto overscroll-contain px-4 py-4 text-sm leading-6 focus:outline-none"
          >
            {status === "starting" && !messages.length ? (
              <div className="flex items-center gap-2 text-slate-500">
                <Avatar />
                <TypingDots label="Connecting" />
              </div>
            ) : null}
            {status === "unavailable" ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p>{UNAVAILABLE}</p>
                <p className="mt-2">
                  Meanwhile, browse the{" "}
                  <Link href="/ai-skills-course" className="font-medium text-blue-700 underline">AI course</Link> or the{" "}
                  <Link href="/practice-tests" className="font-medium text-blue-700 underline">practice tests</Link>.
                </p>
                <button type="button" onClick={() => void startSession()} className="site-btn-secondary mt-3 gap-1 py-1.5">
                  <Icon path={ICONS.retry} />
                  Try again
                </button>
              </div>
            ) : null}
            {messages.map((message) =>
              message.welcome ? (
                <Welcome
                  key={message.id}
                  message={message}
                  active={onlyWelcome && !busy && status === "ready"}
                  pageTopic={pageTopic}
                  onChoose={choose}
                  onAsk={ask}
                />
              ) : message.role === "user" ? (
                <div key={message.id} data-msg={message.id} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-blue-600 px-3.5 py-2 text-white shadow-sm">{message.text}</p>
                </div>
              ) : (
                <div key={message.id} data-msg={message.id} className="flex gap-2.5">
                  <Avatar />
                  <div className="min-w-0 flex-1">
                    <AssistantMessage
                      message={message}
                      active={message === lastAssistant && !busy}
                      onChoose={choose}
                      onAnswer={(optionId, text) => void send({ action: "answer", value: optionId }, `${optionId}. ${text}`)}
                      onRetry={(body) => void send(body, undefined, message.id)}
                    />
                  </div>
                </div>
              ),
            )}
          </div>
          {showJump ? (
            <button
              type="button"
              onClick={() => scrollToEnd(true)}
              className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-md hover:bg-slate-50"
            >
              <Icon path={ICONS.down} className="h-3.5 w-3.5" />
              {busy ? "Follow the answer" : "Jump to latest"}
            </button>
          ) : null}
        </div>

        <form
          className="border-t border-slate-200 bg-white px-3 pb-2.5 pt-2.5"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-1.5 pl-3 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-200">
            <label htmlFor="ask-nisha-input" className="sr-only">
              Your message
            </label>
            <textarea
              id="ask-nisha-input"
              ref={inputRef}
              value={input}
              maxLength={MAX_INPUT}
              rows={1}
              disabled={status !== "ready"}
              placeholder={busy ? "Nisha is answering…" : "Ask about a topic, a lesson or practice…"}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              className="max-h-32 min-h-8 flex-1 resize-none self-center border-0 bg-transparent px-0 py-1 text-base leading-6 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-0 sm:text-sm"
            />
            {busy ? (
              <button type="button" onClick={stop} aria-label="Stop the answer" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Icon path={ICONS.stop} className="h-3.5 w-3.5" />
                Stop
              </button>
            ) : (
              <button type="submit" aria-label="Send" disabled={!input.trim() || status !== "ready"} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white transition disabled:from-slate-300 disabled:to-slate-300">
                <Icon path={ICONS.send} />
              </button>
            )}
          </div>
          <div className="mt-1.5 flex items-start justify-between gap-3 text-[0.75rem] leading-4 text-slate-500">
            <p className="text-slate-500">AI can make mistakes; check important information. Chats are not saved after you close the page.</p>
            {input.length > MAX_INPUT - 200 ? (
              <span className={`shrink-0 tabular-nums ${input.length >= MAX_INPUT ? "font-semibold text-rose-700" : ""}`}>
                {input.length}/{MAX_INPUT}
              </span>
            ) : null}
          </div>
        </form>
      </div>
    </>
  );
}

function Welcome({
  message,
  active,
  pageTopic,
  onChoose,
  onAsk,
}: {
  message: Message;
  active: boolean;
  pageTopic: string | null;
  onChoose: (choice: Choice) => void;
  onAsk: (text: string) => void;
}) {
  const greeting = message.parts.find((p) => p.kind === "markdown");
  const starters = message.parts.flatMap((p) => (p.kind === "choices" ? p.items : []));
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center pt-2 text-center">
        <Avatar size="lg" />
        <p className="mt-3 font-[family-name:var(--font-display)] text-lg font-semibold text-slate-900">
          {greeting?.kind === "markdown" ? greeting.text : "Hi! What would you like to learn today?"}
        </p>
        <p className="mt-1 max-w-[30ch] text-xs leading-5 text-slate-500">I can explain topics, point you to the right lesson and quiz you.</p>
      </div>

      {pageTopic ? (
        <button
          type="button"
          disabled={!active}
          onClick={() => onAsk(`Explain ${pageTopic}`)}
          className="flex w-full items-center gap-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3 text-left transition hover:border-violet-300 hover:bg-violet-50 disabled:cursor-default disabled:opacity-60"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-violet-700 ring-1 ring-violet-200">
            <Icon path={ICONS.page} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-violet-700">Explain this page</span>
            <span className="block truncate font-medium text-slate-900">{pageTopic}</span>
          </span>
          <Icon path={ICONS.arrow} className="h-4 w-4 shrink-0 text-violet-600" />
        </button>
      ) : null}

      <div className="grid gap-2">
        {starters.map((choice) => {
          const details = STARTER_DETAILS[choice.action];
          return (
            <button
              key={choice.action}
              type="button"
              disabled={!active}
              onClick={() => onChoose(choice)}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/60 disabled:cursor-default disabled:opacity-60"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                <Icon path={ICONS[details?.icon ?? "spark"]} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900">{choice.label}</span>
                {details ? <span className="block text-xs text-slate-500">{details.hint}</span> : null}
              </span>
            </button>
          );
        })}
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Try asking</p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              disabled={!active}
              onClick={() => onAsk(example)}
              className="min-h-9 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 disabled:cursor-default disabled:opacity-60"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Label({ children, tone = "blue" }: { children: string; tone?: "blue" | "violet" | "emerald" }) {
  const styles = { blue: "bg-blue-50 text-blue-800 ring-blue-200", violet: "bg-violet-50 text-violet-800 ring-violet-200", emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200" };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[0.75rem] font-semibold ring-1 ${styles[tone]}`}>{children}</span>;
}

function ScoreLine({ score }: { score: Score }) {
  if (!score.answered && !score.self_checked) return null;
  const parts = [`${score.correct}/${score.answered} correct`];
  if (score.self_checked) parts.push(`self-checked ${score.self_correct}/${score.self_checked}`);
  return (
    <p className="inline-flex rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
      Score: {parts.join(" · ")}
    </p>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard
          ?.writeText(text)
          .then(() => setCopied(true))
          .catch(() => undefined);
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
    >
      <Icon path={copied ? ICONS.done : ICONS.copy} className="h-3.5 w-3.5" />
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

type MessageProps = {
  message: Message;
  active: boolean;
  onChoose: (choice: Choice) => void;
  onAnswer: (optionId: string, text: string) => void;
  onRetry: (body: ChatBody) => void;
};

function AssistantMessage({ message, active, onChoose, onAnswer, onRetry }: MessageProps) {
  const cards = message.parts.flatMap((p) => (p.kind === "resources" ? p.items : []));
  const allowed = allowedLinkSet(cards);
  const copyText = message.pending ? "" : answerText(message);
  return (
    <div className="space-y-3">
      {message.parts.map((part, index) => {
        switch (part.kind) {
          case "markdown":
            return (
              <div key={index} className="space-y-1.5">
                {part.label ? <Label tone="emerald">{part.label}</Label> : null}
                <SafeMarkdown text={part.text} allowedLinks={allowed} />
              </div>
            );
          case "ai":
            return (
              <div key={index} className="space-y-1.5">
                <Label tone="violet">{part.label}</Label>
                {part.text ? <SafeMarkdown text={part.text} allowedLinks={allowed} /> : <TypingDots label="Nisha is thinking" />}
                {part.interrupted ? <p className="text-xs font-medium text-amber-800">Interrupted: this answer is incomplete.</p> : null}
              </div>
            );
          case "notice":
            return (
              <p key={index} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                {part.text}
              </p>
            );
          case "resources":
            return (
              <section key={index} aria-label={part.title} className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{part.title}</h3>
                <ul className="space-y-1.5">
                  {part.items.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.url}
                        className="group flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-[0.7rem] font-medium uppercase tracking-wide text-slate-500">
                            {item.ref ? <span className="font-bold text-violet-700">[{item.ref}]</span> : null}
                            {KIND_LABELS[item.kind] ?? "Page"}
                            {item.level && item.level !== "any" ? <span className="normal-case tracking-normal">· {item.level}</span> : null}
                          </span>
                          <span className="mt-0.5 block font-semibold leading-5 text-blue-800 group-hover:underline">{item.title}</span>
                          {item.description ? <span className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-600">{item.description}</span> : null}
                        </span>
                        <Icon path={ICONS.arrow} className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "choices":
            return (
              <div key={index} className="flex flex-wrap gap-2">
                {part.items.map((choice) => (
                  <button
                    key={`${choice.action}-${choice.value}-${choice.label}`}
                    type="button"
                    disabled={!active}
                    onClick={() => onChoose(choice)}
                    className="min-h-9 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-800 transition hover:bg-blue-50 disabled:cursor-default disabled:opacity-50"
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            );
          case "question": {
            const { question } = part;
            return (
              <div key={index} className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  {question.aiGenerated ? <Label tone="violet">AI-generated practice question</Label> : <Label>Practice question</Label>}
                  <span className="text-xs text-slate-500">{question.topic}</span>
                </div>
                {question.context ? (
                  <details className="rounded-lg border border-slate-200 bg-white p-2 text-xs">
                    <summary className="cursor-pointer font-semibold text-slate-700">Read the text: {question.context.title}</summary>
                    <div className="mt-2 space-y-2">{question.context.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
                  </details>
                ) : null}
                <p className="font-medium text-slate-900">{question.text}</p>
                {question.type === "choice" ? (
                  <div className="grid gap-2" role="group" aria-label="Answer options">
                    {question.options.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        disabled={!active}
                        onClick={() => onAnswer(option.id, option.text)}
                        className="flex min-h-10 items-start gap-2.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left transition hover:border-blue-400 hover:bg-blue-50 disabled:cursor-default disabled:opacity-60"
                      >
                        {option.id.length <= 2 ? (
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 ring-1 ring-blue-200">{option.id}</span>
                        ) : null}
                        <span>{option.text}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">Type your answer below, or show the sample answer.</p>
                )}
                {question.aiGenerated ? <p className="text-xs text-slate-500">Written by AI for practice. Not an official exam question.</p> : null}
                {question.source ? (
                  <p className="text-xs text-slate-500">
                    From: <a href={question.source.url} className="text-blue-700 underline">{question.source.title}</a>
                  </p>
                ) : null}
                <ScoreLine score={part.score} />
              </div>
            );
          }
          case "feedback":
            return <Feedback key={index} feedback={part.feedback} />;
          case "error":
            return (
              <div key={index} role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
                <p className="text-rose-900">{part.text}</p>
                {part.retry ? (
                  <button type="button" onClick={() => onRetry(part.retry!)} className="mt-2 inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-900 hover:bg-rose-100">
                    <Icon path={ICONS.retry} />
                    Retry
                  </button>
                ) : null}
              </div>
            );
          default:
            return null;
        }
      })}
      {message.pending && !message.parts.length ? <TypingDots label="Nisha is thinking" /> : null}
      {message.stopped ? <p className="text-xs text-slate-500">Stopped.</p> : null}
      {copyText.length > 40 ? (
        <div className="-ml-1.5">
          <CopyButton text={copyText} />
        </div>
      ) : null}
    </div>
  );
}

function Feedback({ feedback }: { feedback: PracticeFeedback }) {
  if (feedback.selfCheck) {
    return (
      <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/60 p-3">
        <Label>Sample answer</Label>
        <p className="whitespace-pre-line">{feedback.sampleAnswer}</p>
        {feedback.tip ? <p className="text-xs text-slate-600">Tip: {feedback.tip}</p> : null}
        <p className="text-xs text-slate-600">Compare it with your answer. This is a self-check: it is not graded automatically.</p>
      </div>
    );
  }
  if (feedback.selfChecked) {
    return (
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3">
        <p className="font-medium">{feedback.gotIt ? "Nice: marked as right by you." : "Marked to review. Keep practising!"}</p>
        <ScoreLine score={feedback.score} />
      </div>
    );
  }
  return (
    <div className={`space-y-1.5 rounded-xl border p-3 ${feedback.correct ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
      <p className={`font-semibold ${feedback.correct ? "text-emerald-800" : "text-amber-900"}`}>{feedback.correct ? "✓ Correct" : "✗ Not quite"}</p>
      {!feedback.correct && feedback.answer ? (
        <p>
          The answer is <strong>{feedback.answer.id.length <= 2 ? `${feedback.answer.id}. ` : ""}{feedback.answer.text}</strong>
        </p>
      ) : null}
      {feedback.explanation ? <p className="text-slate-700">{feedback.explanation}</p> : null}
      {feedback.source ? (
        <p className="text-xs text-slate-600">
          Learn more: <a href={feedback.source.url} className="text-blue-700 underline">{feedback.source.title}</a>
        </p>
      ) : null}
      <ScoreLine score={feedback.score} />
    </div>
  );
}

function TypingDots({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 py-1 text-xs text-slate-500" role="status">
      <span className="inline-flex items-center gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </span>
      {label}…
    </span>
  );
}
