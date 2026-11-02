import type { Metadata } from "next";
import Link from "next/link";
import { AgentHero } from "@/components/agents/AgentLayout";
import CountryMatcher from "@/components/agents/CountryMatcher";
import { AGENTS_PATH, getAgent } from "@/data/agents";
import { countryGuides } from "@/data/studyAbroad";

const agent = getAgent("country-matcher")!;

export const metadata: Metadata = {
  title: "Study Country Matcher: which country should I study in? (free)",
  description:
    "Answer 6 questions about your budget, degree, subject and goals to see which study destination fits you best: USA, Canada, UK, Australia or Europe. Based on facts checked November 2026. Free, no sign-up.",
  alternates: { canonical: `https://www.nishaglobaleducation.com${AGENTS_PATH}/${agent.slug}` },
};

export default function CountryMatcherPage() {
  const lastReviewed = countryGuides.find((g) => g.lastReviewed)?.lastReviewed ?? "recently";
  return (
    <div className="site-page">
      <AgentHero agent={agent} />
      <CountryMatcher lastReviewed={lastReviewed} />
      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How matching works</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>Budget counts most: countries likely above your budget are flagged and moved down.</li>
          <li>Your priorities, degree level, subject, language and family plans adjust each country&apos;s score.</li>
          <li>
            Facts come from our{" "}
            <Link href="/study-abroad" className="text-blue-700 underline">
              study abroad guides
            </Link>
            , last checked {lastReviewed} and re-checked regularly. Rules change, so confirm on official sites before you apply.
          </li>
          <li>Costs are rough yearly totals in US dollars for comparison. Your actual cost depends on the university, city and exchange rates.</li>
        </ul>
      </section>
    </div>
  );
}
