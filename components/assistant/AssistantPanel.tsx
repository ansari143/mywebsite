"use client";

import Link from "next/link";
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
// Chats live in memory only: nothing is written to browser storage, and closing the page
// deletes the server-side session.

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

type Message = { id: number; role: "user" | "assistant"; text?: string; parts: Part[]; pending: boolean; stopped?: boolean };

const API = "/api/assistant";
const UNAVAILABLE = "The assistant is unavailable right now. Please try again in a few minutes.";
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
};

export default function AssistantPanel({ open, onClose, bottomOffset }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<"starting" | "ready" | "unavailable">("starting");
  const [notice, setNotice] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [level, setLevel] = useState<Level>("beginner");
  const token = useRef<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const panel = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const mobile = useIsMobile();
  const viewport = useVisualViewport();

  const update = useCallback((id: number, change: (message: Message) => Message) => {
    setMessages((all) => all.map((m) => (m.id === id ? change(m) : m)));
  }, []);

  /** Creates a server-side session and keeps its token in memory only. */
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
    const end = () => {
      if (token.current) {
        // Best effort: the session also expires on its own.
        void fetch(`${API}/session`, { method: "DELETE", headers: { "x-assistant-session": token.current }, keepalive: true }).catch(() => undefined);
      }
    };
    window.addEventListener("pagehide", end);
    return () => {
      window.removeEventListener("pagehide", end);
      abort.current?.abort();
      end();
    };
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

  // Keep the newest message in view.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const applyEvent = useCallback(
    (id: number, event: AssistantEvent) => {
      switch (event.event) {
        case "mode":
          if (event.data.mode === "resource") setNotice(event.data.notice ?? null);
          else {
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
          headers: { "content-type": "application/json", accept: "text/event-stream", "x-assistant-session": token.current ?? "" },
          body: JSON.stringify({ ...body, language, level }),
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

  // Stop tells the service too, so it ends the model call instead of finishing it unseen.
  const stop = () => {
    abort.current?.abort();
    if (token.current) {
      void fetch(`${API}/chat/stop`, { method: "POST", headers: { "x-assistant-session": token.current } }).catch(() => undefined);
    }
  };

  const submit = () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    void send({ action: "message", text }, text);
  };

  const choose = (choice: Choice) => {
    if (choice.action.startsWith("message:")) {
      void send({ action: "message", intent: choice.action.slice(8) }, choice.label);
    } else if (choice.action === "message") {
      void send({ action: "message", text: choice.value ?? choice.label }, choice.value ?? choice.label);
    } else {
      void send({ action: choice.action, value: choice.value ?? undefined }, choice.label);
    }
  };

  const newChat = async () => {
    abort.current?.abort();
    if (token.current) void fetch(`${API}/session`, { method: "DELETE", headers: { "x-assistant-session": token.current } }).catch(() => undefined);
    token.current = null;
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
  const sheetStyle = mobile
    ? { height: `${Math.max(320, Math.round((viewport?.height ?? 640) * 0.92))}px`, bottom: `${viewport?.bottomGap ?? 0}px` }
    : { bottom: `${bottomOffset}px` };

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
        className={
          mobile
            ? "fixed inset-x-0 z-[70] flex flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl"
            : "fixed right-0 top-0 z-[70] flex w-[420px] max-w-[100vw] flex-col border-l border-slate-200 bg-white text-slate-800 shadow-2xl"
        }
      >
        <header className="flex items-start gap-3 bg-gradient-to-r from-blue-700 to-violet-700 px-4 py-3 text-white">
          <div className="min-w-0 flex-1">
            <h2 id="ask-nisha-title" className="font-[family-name:var(--font-display)] text-base font-semibold leading-6">
              Nisha Global Learning Assistant
            </h2>
            <p id="ask-nisha-subtitle" className="text-xs leading-5 text-blue-100">
              Learn, practise and find your next lesson.
            </p>
          </div>
          <button type="button" onClick={() => void newChat()} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
            <Icon path={ICONS.plus} />
            New chat
          </button>
          <button type="button" onClick={onClose} aria-label="Close the assistant" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
            <Icon path={ICONS.close} className="h-5 w-5" />
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600">
          <label className="flex items-center gap-1">
            Language
            <select value={language} onChange={(e) => setLanguage(e.target.value as Language)} className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-xs text-slate-800">
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1">
            Level
            <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-xs text-slate-800">
              {LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </label>
        </div>

        {notice ? (
          <p role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs leading-5 text-amber-900">
            {notice}
          </p>
        ) : null}

        <div ref={logRef} tabIndex={-1} role="log" aria-live="polite" aria-relevant="additions text" aria-busy={busy} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 text-sm leading-6 focus:outline-none">
          {status === "starting" && !messages.length ? <p className="text-slate-500">Starting…</p> : null}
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
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-blue-600 px-3 py-2 text-white">{message.text}</p>
              </div>
            ) : (
              <AssistantMessage
                key={message.id}
                message={message}
                active={message === lastAssistant && !busy}
                onChoose={choose}
                onAnswer={(optionId, text) => void send({ action: "answer", value: optionId }, `${optionId}. ${text}`)}
                onRetry={(body) => void send(body, undefined, message.id)}
              />
            ),
          )}
        </div>

        <form
          className="border-t border-slate-200 bg-white px-3 pb-3 pt-2"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div className="flex items-end gap-2">
            <label htmlFor="ask-nisha-input" className="sr-only">
              Your message
            </label>
            <textarea
              id="ask-nisha-input"
              ref={inputRef}
              value={input}
              maxLength={1000}
              rows={1}
              disabled={status !== "ready"}
              placeholder="Ask about a topic, a lesson or practice…"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2.5 text-base leading-6 text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
            {busy ? (
              <button type="button" onClick={stop} aria-label="Stop the answer" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">
                <Icon path={ICONS.stop} />
              </button>
            ) : (
              <button type="submit" aria-label="Send" disabled={!input.trim() || status !== "ready"} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white disabled:opacity-50">
                <Icon path={ICONS.send} />
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[0.75rem] leading-4 text-slate-500">
            AI answers can make mistakes. Check important information. Chats are not saved after you close the page.
          </p>
        </form>
      </div>
    </>
  );
}

function Label({ children, tone = "blue" }: { children: string; tone?: "blue" | "violet" | "emerald" }) {
  const styles = { blue: "bg-blue-50 text-blue-800 ring-blue-200", violet: "bg-violet-50 text-violet-800 ring-violet-200", emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200" };
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[0.75rem] font-semibold ring-1 ${styles[tone]}`}>{children}</span>;
}

function ScoreLine({ score }: { score: Score }) {
  const parts = [`Score: ${score.correct}/${score.answered}`];
  if (score.self_checked) parts.push(`self-checked ${score.self_correct}/${score.self_checked}`);
  return <p className="text-xs text-slate-500">{parts.join(" · ")}</p>;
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
                {part.text ? <SafeMarkdown text={part.text} allowedLinks={allowed} /> : <TypingDots />}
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
                <ul className="space-y-2">
                  {part.items.map((item) => (
                    <li key={item.id}>
                      <a href={item.url} className="block rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                          {item.ref ? <span className="font-semibold text-violet-700">[{item.ref}]</span> : null}
                          {KIND_LABELS[item.kind] ?? "Page"}
                          {item.level && item.level !== "any" ? ` · ${item.level}` : ""}
                        </span>
                        <span className="mt-0.5 block font-semibold leading-5 text-blue-800">{item.title}</span>
                        {item.description ? <span className="mt-0.5 block text-xs leading-5 text-slate-600">{item.description}</span> : null}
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
              <div key={index} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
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
                        className="flex min-h-10 items-start gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left transition hover:border-blue-400 hover:bg-blue-50 disabled:cursor-default disabled:opacity-60"
                      >
                        <span className="font-semibold text-blue-700">{option.id.length <= 2 ? option.id : ""}</span>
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
                <p>{part.text}</p>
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
      {message.pending && !message.parts.length ? <TypingDots /> : null}
      {message.stopped ? <p className="text-xs text-slate-500">Stopped.</p> : null}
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
      <div className="space-y-1 rounded-xl border border-slate-200 bg-white p-3">
        <p className="font-medium">{feedback.gotIt ? "Nice: marked as right by you." : "Marked to review. Keep practising!"}</p>
        <ScoreLine score={feedback.score} />
      </div>
    );
  }
  return (
    <div className={`space-y-1.5 rounded-xl border p-3 ${feedback.correct ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
      <p className="font-semibold">{feedback.correct ? "✓ Correct" : "✗ Not quite"}</p>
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

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="Writing an answer" role="status">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </span>
  );
}
