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
