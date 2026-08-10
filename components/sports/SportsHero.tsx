import Link from "next/link";

type SportsHeroProps = {
  title: string;
  subtitle: string;
  description?: string;
};

export default function SportsHero({ title, subtitle, description }: SportsHeroProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-[#061126] via-[#0c1f3f] to-[#102a57] p-6 shadow-sm sm:p-8 lg:p-10">
      <div className="relative z-10 max-w-4xl">
        <p className="inline-flex rounded-full border border-blue-300/35 bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-100">
          Nisha Global Sports
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-4 text-lg font-medium text-cyan-100">{subtitle}</p>
        {description && (
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">{description}</p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/sports" className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100">
            Live Dashboard
          </Link>
          <Link
            href="/education"
            className="rounded-xl border border-slate-400/50 bg-transparent px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700/40"
          >
            Education &amp; Career
          </Link>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(56,189,248,0.18),transparent_36%),radial-gradient(circle_at_20%_90%,rgba(16,185,129,0.16),transparent_30%)]"
      />
    </section>
  );
}
