// Progress through the AI Skills course, kept in the visitor's own browser.

export const COURSE_PROGRESS_KEY = "ng-ai-course-v1";
export const COURSE_PROGRESS_EVENT = "ng-ai-course-progress";

export type CourseProgress = {
  completed: Record<string, { at: number; score?: number; total?: number }>;
  last?: { slug: string; at: number };
};

export function parseCourseProgress(raw: string | null): CourseProgress {
  try {
    const value = raw ? (JSON.parse(raw) as Partial<CourseProgress>) : null;
    const completed = value?.completed && typeof value.completed === "object" ? value.completed : {};
    const last = value?.last && typeof value.last.slug === "string" ? value.last : undefined;
    return { completed, last };
  } catch {
    return { completed: {} };
  }
}

export function loadCourseProgress(): CourseProgress {
  try {
    return parseCourseProgress(window.localStorage.getItem(COURSE_PROGRESS_KEY));
  } catch {
    return { completed: {} };
  }
}

function save(update: (progress: CourseProgress) => CourseProgress) {
  try {
    window.localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(update(loadCourseProgress())));
    window.dispatchEvent(new Event(COURSE_PROGRESS_EVENT));
  } catch {
    // Storage unavailable: progress is not remembered.
  }
}

export function recordLessonVisit(slug: string) {
  save((p) => ({ ...p, last: { slug, at: Date.now() } }));
}

/** Keeps the best quiz score; completing without a quiz just marks the lesson done. */
export function markLessonComplete(slug: string, score?: number, total?: number) {
  save((p) => {
    const previous = p.completed[slug];
    const best = score !== undefined && (previous?.score === undefined || score > previous.score) ? { score, total } : { score: previous?.score, total: previous?.total };
    return { ...p, completed: { ...p.completed, [slug]: { at: Date.now(), ...best } } };
  });
}
