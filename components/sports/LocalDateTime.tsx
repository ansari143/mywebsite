"use client";

import { useEffect, useState } from "react";

type LocalDateTimeProps = {
  isoDateTime?: string | null;
  fallback: string;
  mode?: "time" | "dateTime";
};

type TimeZonePreference = "et" | "local";

const TIMEZONE_PREF_KEY = "sports-timezone-preference";

function formatByMode(date: Date, mode: "time" | "dateTime", preference: TimeZonePreference) {
  const options: Intl.DateTimeFormatOptions =
    mode === "time"
      ? {
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        }
      : {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        };

  return date.toLocaleString(undefined, {
    ...options,
    ...(preference === "et" ? { timeZone: "America/New_York" } : {}),
  });
}

export default function LocalDateTime({ isoDateTime, fallback, mode = "time" }: LocalDateTimeProps) {
  const [preference, setPreference] = useState<TimeZonePreference>("et");

  useEffect(() => {
    const stored = window.localStorage.getItem(TIMEZONE_PREF_KEY);
    if (stored === "et" || stored === "local") {
      setPreference(stored);
    }
  }, []);

  const setAndPersistPreference = (next: TimeZonePreference) => {
    setPreference(next);
    window.localStorage.setItem(TIMEZONE_PREF_KEY, next);
  };

  if (!isoDateTime) {
    return <span>{fallback}</span>;
  }

  const parsedDate = new Date(isoDateTime);
  if (Number.isNaN(parsedDate.getTime())) {
    return <span>{fallback}</span>;
  }

  const formatted = formatByMode(parsedDate, mode, preference);

  const zoneToggleLabel = preference === "et" ? "Show Local" : "Show ET";

  return (
    <span className="inline-flex items-center gap-2">
      <time dateTime={isoDateTime}>{formatted}</time>
      <button
        type="button"
        onClick={() => setAndPersistPreference(preference === "et" ? "local" : "et")}
        className="rounded-full border border-slate-300 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600 transition hover:border-slate-400 hover:text-slate-800"
        aria-label={zoneToggleLabel}
        title={zoneToggleLabel}
      >
        {preference === "et" ? "ET" : "Local"}
      </button>
    </span>
  );
}
