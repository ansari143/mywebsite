// Practice progress kept in the visitor's own browser (no account needed).
// Every read and write is guarded: storage can be missing, full or blocked.

export const PROGRESS_KEY = "ng-practice-progress-v1";
export const PROGRESS_EVENT = "ng-practice-progress";
const MAX_ENTRIES = 200;

export type ProgressEntry = {
  title: string;
  href: string;
  startedAt: number;
  /** Set once the test is submitted. */
  finishedAt?: number;
  /** Best score so far, for tests with scored questions. */
  bestPercent?: number;
  lastPercent?: number;
};

export type Progress = Record<string, ProgressEntry>;

export function parseProgress(raw: string | null): Progress {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const out: Progress = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      const e = entry as Partial<ProgressEntry> | null;
      if (e && typeof e.title === "string" && typeof e.href === "string" && typeof e.startedAt === "number") {
        out[key] = e as ProgressEntry;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function withStart(progress: Progress, key: string, title: string, href: string, now: number): Progress {
  const previous = progress[key];
  return trim({ ...progress, [key]: { ...previous, title, href, startedAt: now } });
}

export function withResult(progress: Progress, key: string, title: string, href: string, percent: number | null, now: number): Progress {
  const previous = progress[key];
  const entry: ProgressEntry = { ...previous, title, href, startedAt: previous?.startedAt ?? now, finishedAt: now };
  if (percent !== null) {
    entry.lastPercent = percent;
    entry.bestPercent = Math.max(percent, previous?.bestPercent ?? 0);
  }
  return trim({ ...progress, [key]: entry });
}

/** Most recent activity first. An entry is unfinished if it was started again after its last finish. */
export function recentActivity(progress: Progress, limit = 3) {
  return Object.entries(progress)
    .map(([key, entry]) => ({ key, ...entry, unfinished: !entry.finishedAt || entry.startedAt > entry.finishedAt }))
    .sort((a, b) => Math.max(b.startedAt, b.finishedAt ?? 0) - Math.max(a.startedAt, a.finishedAt ?? 0))
    .slice(0, limit);
}

function trim(progress: Progress): Progress {
  const keys = Object.keys(progress);
  if (keys.length <= MAX_ENTRIES) return progress;
  const keep = recentActivity(progress, MAX_ENTRIES).map((item) => item.key);
  return Object.fromEntries(keep.map((key) => [key, progress[key]]));
}

export function loadProgress(): Progress {
  try {
    return parseProgress(window.localStorage.getItem(PROGRESS_KEY));
  } catch {
    return {};
  }
}

export function saveProgress(update: (progress: Progress) => Progress) {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(update(loadProgress())));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    // Storage unavailable: progress just isn't remembered.
  }
}

// ─── Unfinished attempts ────────────────────────────────────────────────────
// Answers are saved while a test is running so the visitor can close the tab and
// continue later. Time away does not count: the timer resumes from what was left.

const DRAFT_PREFIX = "ng-test-draft-v1:";
const DRAFT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export type TestDraft = {
  questionCount: number;
  timed: boolean;
  /** Seconds of the attempt used so far. */
  usedSeconds: number;
  answers: Record<string, string>;
  flagged: Record<string, boolean>;
  sectionIndex: number;
  /** Listening sections whose recording has fully played. */
  audioFinished: number[];
  savedAt: number;
};

export function parseDraft(raw: string | null, questionCount: number, now: number): TestDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<TestDraft>;
    if (
      !d ||
      d.questionCount !== questionCount ||
      typeof d.timed !== "boolean" ||
      typeof d.usedSeconds !== "number" ||
      typeof d.sectionIndex !== "number" ||
      typeof d.savedAt !== "number" ||
      !d.answers ||
      typeof d.answers !== "object" ||
      now - d.savedAt > DRAFT_MAX_AGE_MS
    ) {
      return null;
    }
    return {
      questionCount,
      timed: d.timed,
      usedSeconds: Math.max(0, d.usedSeconds),
      answers: d.answers,
      flagged: d.flagged && typeof d.flagged === "object" ? d.flagged : {},
      sectionIndex: d.sectionIndex,
      audioFinished: Array.isArray(d.audioFinished) ? d.audioFinished.filter((n) => typeof n === "number") : [],
      savedAt: d.savedAt,
    };
  } catch {
    return null;
  }
}

/** A draft is worth offering if the visitor answered something and, when timed, has time left. */
export function isResumable(draft: TestDraft | null, durationSeconds: number): draft is TestDraft {
  if (!draft) return false;
  const answered = Object.values(draft.answers).some((value) => value?.trim());
  return answered && (!draft.timed || draft.usedSeconds < durationSeconds);
}

export function loadDraft(key: string, questionCount: number): TestDraft | null {
  try {
    return parseDraft(window.localStorage.getItem(DRAFT_PREFIX + key), questionCount, Date.now());
  } catch {
    return null;
  }
}

/** Returns false if the browser would not store it (then nothing is saved). */
export function saveDraft(key: string, draft: TestDraft): boolean {
  try {
    window.localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(key: string) {
  try {
    window.localStorage.removeItem(DRAFT_PREFIX + key);
  } catch {
    // Storage unavailable: nothing was saved.
  }
}

/** Whether a recent unfinished attempt with at least one answer is saved for this test. */
export function hasDraft(key: string): boolean {
  try {
    const d = JSON.parse(window.localStorage.getItem(DRAFT_PREFIX + key) ?? "null") as Partial<TestDraft> | null;
    return (
      !!d &&
      typeof d.savedAt === "number" &&
      Date.now() - d.savedAt <= DRAFT_MAX_AGE_MS &&
      Object.values(d.answers ?? {}).some((value) => typeof value === "string" && value.trim() !== "")
    );
  } catch {
    return false;
  }
}
