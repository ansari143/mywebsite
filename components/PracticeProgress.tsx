"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROGRESS_EVENT, PROGRESS_KEY, hasDraft, loadProgress, recentActivity, type Progress } from "@/lib/progress";

// Reads saved progress after hydration, and refreshes when another tab or test updates it.
function useProgress(): Progress | null {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    const refresh = () => setProgress(loadProgress());
    const onStorage = (event: StorageEvent) => {
      if (event.key === PROGRESS_KEY) refresh();
    };
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return progress;
}

/** "Done · best 80%" chip for a test card; nothing until the visitor has finished it. */
export function SetProgressBadge({ progressKey }: { progressKey: string }) {
  const entry = useProgress()?.[progressKey];
  if (!entry?.finishedAt) return null;
  return (
    <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
      ✓ Done{entry.bestPercent !== undefined ? ` · best ${entry.bestPercent}%` : ""}
    </span>
  );
}

/** Home page card with the visitor's recent tests; hidden for first-time visitors. */
export function ContinuePractice() {
  const progress = useProgress();
  if (!progress) return null;
  const recent = recentActivity(progress, 3);
  if (recent.length === 0) return null;

  return (
    <section className="site-section border-emerald-200 bg-emerald-50">
      <h2 className="text-2xl font-bold text-slate-900">Your recent practice</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recent.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="rounded-2xl border border-emerald-200 bg-white p-4 transition hover:border-emerald-400"
          >
            <span className="block text-xs font-semibold uppercase tracking-wide text-emerald-700">
              {item.unfinished
                ? "Not finished"
                : item.lastPercent !== undefined
                  ? `Last score ${item.lastPercent}% · best ${item.bestPercent}%`
                  : "Finished"}
            </span>
            <span className="mt-1 block font-semibold text-slate-900">{item.title}</span>
            <span className="mt-2 block text-sm font-semibold text-blue-700">
              {item.unfinished ? (hasDraft(item.key) ? "Continue →" : "Start again →") : "Try again →"}
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">Saved only in this browser. No account needed.</p>
    </section>
  );
}
