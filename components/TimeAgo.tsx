"use client";

import { useEffect, useState } from "react";

function relative(ms: number, now: number): string {
  const minutes = Math.max(0, Math.round((now - ms) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

/**
 * "3 hours ago", worked out in the visitor's browser. Pages are cached for hours, so a time
 * computed on the server would go stale; the server renders the absolute date as a fallback.
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2 Nov" in UTC, built by hand so the server and every browser produce exactly the same text. */
function shortDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export default function TimeAgo({ time }: { time: number }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <time dateTime={new Date(time).toISOString()} suppressHydrationWarning>
      {now === null ? shortDate(time) : relative(time, now)}
    </time>
  );
}
