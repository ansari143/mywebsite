import LocalDateTime from "@/components/sports/LocalDateTime";
import type { SportsEvent } from "@/lib/sports/types";

type MatchCardProps = {
  event: SportsEvent;
  variant?: "schedule" | "result" | "live";
};

function normalizeScore(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  return String(value);
}

export default function MatchCard({ event, variant = "schedule" }: MatchCardProps) {
  const homeScore = normalizeScore(event.homeScore);
  const awayScore = normalizeScore(event.awayScore);
  const isLive = variant === "live" || /live|in play|half|full time|ft|pen/i.test(event.status);
  const statusLabel = isLive ? "LIVE" : variant === "result" ? "RESULT" : "SCHEDULE";

  const shellClass = isLive
    ? "border-rose-200 bg-gradient-to-br from-rose-50 via-white to-slate-50"
    : variant === "result"
      ? "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-slate-50"
      : "border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100";

  const badgeClass = isLive
    ? "bg-rose-600 text-white"
    : variant === "result"
      ? "bg-emerald-600 text-white"
      : "bg-slate-800 text-white";

  const scoreClass = isLive
    ? "bg-rose-600 text-white"
    : variant === "result"
      ? "bg-emerald-600 text-white"
      : "bg-slate-900 text-white";

  return (
    <article className={`group rounded-3xl border p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl ${shellClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">{event.league}</p>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-600">
            <span className={`h-2.5 w-2.5 rounded-full ${isLive ? "bg-rose-500" : "bg-slate-400"}`} />
            {event.status}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] ${badgeClass}`}>
          {statusLabel}
        </span>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-950/95 p-3 text-white shadow-inner">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Home</p>
            <p className="mt-1 text-sm font-semibold text-white">{event.homeTeam}</p>
          </div>

          <div className={`min-w-[72px] rounded-xl px-3 py-2 text-center text-lg font-bold shadow-lg ${scoreClass}`}>
            {variant === "schedule" ? "VS" : `${homeScore} - ${awayScore}`}
          </div>

          <div className="min-w-0 text-right">
            <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Away</p>
            <p className="mt-1 text-sm font-semibold text-white">{event.awayTeam}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span>
          <LocalDateTime
            isoDateTime={event.startTime}
            fallback={event.date}
            mode={variant === "result" ? "dateTime" : "time"}
          />
        </span>
        <span className="font-medium text-slate-600">{variant === "live" ? "Watch now" : variant === "result" ? "Final" : "Kickoff"}</span>
      </div>
    </article>
  );
}
