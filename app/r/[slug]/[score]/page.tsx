import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTestBySlug, tests } from "@/data/tests";
import { guidance, parseShareScore } from "@/lib/resultGuidance";

type Props = {
  params: Promise<{ slug: string; score: string }>;
};

async function resolve(params: Props["params"]) {
  const { slug, score } = await params;
  const test = getTestBySlug(slug);
  const percent = parseShareScore(score);
  if (!test || percent === null) return null;
  return { test, percent, band: guidance(percent) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shared = await resolve(params);
  if (!shared) return { title: "Result not found", robots: { index: false } };

  const { test, percent, band } = shared;
  const title = `${percent}% on the ${test.title} (${band.label})`;
  const description = `A student scored ${percent}% on the free ${test.title}. Take the 50-question test yourself and get topic-wise career guidance.`;
  return {
    title: `${title} | Nishaglobal Education`,
    description,
    // Every score is its own URL; keep them out of the index but let links be followed.
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "website", siteName: "Nishaglobal Education" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedResultPage({ params }: Props) {
  const shared = await resolve(params);
  if (!shared) notFound();

  const { test, percent, band } = shared;
  const otherTests = tests.filter((t) => t.slug !== test.slug).slice(0, 3);

  return (
    <div className="site-page">
      <section className="site-section text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Shared career test result</p>
        <p className="mt-4 text-6xl font-extrabold text-slate-900">{percent}%</p>
        <span className={`mt-4 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${band.badge}`}>{band.label}</span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
          on the {test.icon} {test.title}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-600">{band.message}</p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link href={`/tests/${test.slug}`} className="site-btn-primary px-6 py-3 text-base">
            Take the {test.title} free
          </Link>
          <Link href="/tests" className="site-btn-secondary px-6 py-3 text-base">
            See all career tests
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-500">
          {test.questions.length} questions · about {test.durationMin} minutes · English and Hindi · no sign-up
        </p>
      </section>

      <section className="site-section">
        <h2 className="text-xl font-bold text-slate-900">About this test</h2>
        <p className="mt-3 leading-7 text-slate-600">{test.summary}</p>
        <p className="mt-3 text-sm font-semibold text-slate-700">Best for: {test.bestFor.join(", ")}</p>
      </section>

      <section className="site-section">
        <h2 className="text-xl font-bold text-slate-900">Compare with other streams</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {otherTests.map((t) => (
            <Link key={t.slug} href={`/tests/${t.slug}`} className="rounded-2xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50">
              <p className="text-2xl">{t.icon}</p>
              <p className="mt-2 font-semibold text-slate-900">{t.title}</p>
              <p className="mt-1 text-sm text-slate-600">{t.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
