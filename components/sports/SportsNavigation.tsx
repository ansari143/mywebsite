import Link from "next/link";
import type { SportKey } from "@/lib/sports/types";

export const sportsCategories: Array<{ key: SportKey; label: string; icon: string }> = [
  { key: "football", label: "Soccer (Global Football)", icon: "⚽" },
  { key: "nfl", label: "American Football (NFL)", icon: "🏈" },
  { key: "mlb", label: "MLB", icon: "⚾" },
  { key: "nba", label: "NBA", icon: "🏀" },
  { key: "nhl", label: "NHL", icon: "🏒" },
];

type SportsNavigationProps = {
  activeSport?: SportKey;
};

export default function SportsNavigation({ activeSport }: SportsNavigationProps) {
  return (
    <nav aria-label="Sports categories" className="rounded-2xl border border-slate-200 bg-white p-3">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {sportsCategories.map((item) => {
          const isActive = item.key === activeSport;
          return (
            <li key={item.key}>
              <Link
                href={`/sports/${item.key}`}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
