"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  COURSE_PROGRESS_EVENT,
  COURSE_PROGRESS_KEY,
  loadCourseProgress,
  recordLessonVisit,
  type CourseProgress,
} from "@/lib/aiCourseProgress";

function useCourseProgress(): CourseProgress | null {
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  useEffect(() => {
    const refresh = () => setProgress(loadCourseProgress());
    const onStorage = (event: StorageEvent) => {
      if (event.key === COURSE_PROGRESS_KEY) refresh();
    };
    refresh();
    window.addEventListener(COURSE_PROGRESS_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(COURSE_PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return progress;
}

/** Progress bar with a continue button, for the course home page. */
export function CourseProgressSummary({
  lessons,
  basePath,
}: {
  lessons: { slug: string; title: string }[];
  basePath: string;
}) {
  const progress = useCourseProgress();
  const done = progress ? lessons.filter((l) => progress.completed[l.slug]).length : 0;
  const percent = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const next = progress ? lessons.find((l) => !progress.completed[l.slug]) : lessons[0];
  const lastTitle = progress?.last ? lessons.find((l) => l.slug === progress.last?.slug)?.title : undefined;
  const target = lastTitle && progress?.last && !progress.completed[progress.last.slug] ? { slug: progress.last.slug, title: lastTitle } : next;

  return (
    <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-slate-900">Your progress</p>
        <p className="text-sm text-slate-700">
          {done} of {lessons.length} lessons completed
        </p>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
        <div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${percent}%` }} />
      </div>
      {target ? (
        <Link href={`${basePath}/${target.slug}`} className="site-btn-primary mt-4 px-5 py-3">
          {done === 0 ? "Start lesson 1" : "Continue"}: {target.title} →
        </Link>
      ) : (
        <p className="mt-4 text-sm font-semibold text-emerald-800">
          🎉 You have completed every lesson in the course. Next, finish your capstone project and follow your 90-day plan.
        </p>
      )}
      <p className="mt-3 text-xs text-slate-600">Progress is saved in this browser. No account needed.</p>
    </div>
  );
}

/** Tick or quiz score next to a lesson in the curriculum. */
export function LessonStatus({ slug }: { slug: string }) {
  const entry = useCourseProgress()?.completed[slug];
  if (!entry) return null;
  return (
    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
      ✓ Done{entry.score !== undefined && entry.total ? ` · ${entry.score}/${entry.total}` : ""}
    </span>
  );
}

/** Remembers the last lesson opened, for "Continue". */
export function RecordLessonVisit({ slug }: { slug: string }) {
  useEffect(() => {
    recordLessonVisit(slug);
  }, [slug]);
  return null;
}
