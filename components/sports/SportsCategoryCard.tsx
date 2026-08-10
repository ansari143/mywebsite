import Link from "next/link";
import { sportsCategories } from "@/components/sports/SportsNavigation";

export default function SportsCategoryCardGrid() {
  return (
    <section className="site-section">
      <h2 className="text-2xl font-bold text-slate-900">Sports Categories</h2>
      <p className="mt-2 text-sm text-slate-600">
        Browse category dashboards for league-specific fixtures, results, and live updates.
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Note: &quot;Soccer&quot; is global football, while &quot;American Football&quot; is NFL.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {sportsCategories.map((category) => (
          <Link
            key={category.key}
            href={`/sports/${category.key}`}
            className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm"
          >
            <p className="text-xl" aria-hidden="true">
              {category.icon}
            </p>
            <p className="mt-2 font-semibold text-slate-900">{category.label}</p>
            <p className="mt-1 text-xs text-slate-500">Open {category.label} dashboard</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
