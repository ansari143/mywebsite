import Link from "next/link";
import { GLANCE_LABELS, countryGuides } from "@/data/studyAbroad";

const PAGE_URL = "https://www.nishaglobaleducation.com/study-abroad";

export const metadata = {
  title: "Study Abroad 2026: Compare USA, Canada, UK, Australia and Europe | Nishaglobal Education",
  description:
    "Compare studying in the USA, Canada, the UK, Australia and Europe: tuition, living costs, work rights, post-study work visas, 2026 rule changes, a 12-month application timeline and budget checklist.",
  alternates: { canonical: PAGE_URL },
};

const guideHref: Record<string, string> = {
  usa: "/study-in-usa",
  canada: "/study-in-canada",
  uk: "/study-in-uk",
  australia: "/study-in-australia",
  europe: "/study-in-europe",
};

const priorities = [
  { icon: "💰", title: "Lowest tuition", pick: "Europe", slug: "europe", why: "Most public universities in Germany charge no tuition, only a semester fee." },
  { icon: "⚡", title: "Fastest master's", pick: "UK", slug: "uk", why: "Most master's degrees take one year, which saves a year of costs." },
  { icon: "🔬", title: "Research and STEM", pick: "USA", slug: "usa", why: "Large research universities, plus up to 3 years of OPT for STEM graduates." },
  { icon: "💼", title: "Work during and after study", pick: "Canada or Australia", slug: "canada", why: "Generous part-time work hours and post-study work visas of up to 3 years." },
];

const keyChanges = [
  { country: "UK", slug: "uk", text: "Graduate Route falls from 2 years to 18 months for applications from 1 January 2027 (PhD stays 3 years)." },
  { country: "Canada", slug: "canada", text: "2026 cap of about 155,000 new study permits; most students need a provincial attestation letter (PAL)." },
  { country: "USA", slug: "usa", text: "A rule ending \"duration of status\" was finalised in July 2026 but blocked by a court in September 2026. Old rules apply for now." },
  { country: "Australia", slug: "australia", text: "Student visa charge rose to AUD 2,500 and the graduate (485) visa to about AUD 5,750 from July 2026." },
  { country: "Europe", slug: "europe", text: "Germany allows 140 full or 280 half working days a year; the Netherlands is limiting some English-taught programs." },
];

const budget = [
  ["Tuition", "Check the exact fee for your course, not the university average."],
  ["Living costs and proof of funds", "Most visas need evidence that you can pay for a year of living costs."],
  ["Visa and health fees", "Visa charges, health surcharges or compulsory student health insurance."],
  ["Tests and applications", "IELTS or TOEFL, application fees and document translation."],
  ["Deposits and set-up", "Tuition deposit, rent deposit, flights and first-month costs."],
  ["Emergency buffer", "Keep about 10–15% extra for price rises and surprises."],
];

const timeline = [
  ["12–18 months before", "Choose your goal, budget and 2–3 countries. Start English test preparation."],
  ["9–12 months before", "Take IELTS or TOEFL. Shortlist 5–8 courses. Ask for recommendation letters."],
  ["6–9 months before", "Write your statement of purpose and apply. Apply for scholarships at the same time; many close early."],
  ["4–6 months before", "Compare offers, accept one and pay the deposit. Get your I-20, CAS, letter of acceptance or CoE."],
  ["2–4 months before", "Arrange proof of funds and apply for your visa or study permit."],
  ["0–2 months before", "Book housing, health cover and flights. Join your university's orientation."],
];

const faqs = [
  ["Which country is cheapest for international students?", "Germany is usually the cheapest because most public universities charge no tuition, only a semester fee, though you still need about €11,000–14,000 a year for living costs. Other European countries and some Canadian colleges can also be affordable."],
  ["Which country is best for working after graduation?", "Canada (PGWP up to 3 years), Australia (subclass 485, usually 2–3 years) and the USA (OPT up to 3 years for STEM graduates) offer the longest post-study work periods. The UK Graduate Route is 2 years, falling to 18 months for applications from January 2027."],
  ["Can I work while studying abroad?", "Usually yes, with limits: about 20 hours a week in the USA (on campus) and UK, 24 hours a week in Canada, 48 hours a fortnight in Australia, and 140 full days a year in Germany. Part-time income helps with living costs but rarely covers tuition."],
  ["Is IELTS or TOEFL required?", "Most universities need proof of English for English-taught programs. IELTS and TOEFL are accepted almost everywhere; PTE and the Duolingo English Test are accepted by many universities. Check your university and visa requirements, which can differ."],
  ["When should I start applying?", "Start 12–18 months before your course begins. Many applications and scholarships close 6–9 months before the start date, and visas can take several months."],
  ["Are scholarships available for international students?", "Yes, but they are competitive. Look at university merit scholarships, government programs such as Chevening (UK), DAAD (Germany) and Erasmus Mundus (Europe), and graduate assistantships. Apply early and plan your budget as if you won't get one."],
];

const glanceFor = (slug: string, label: string) => countryGuides.find((g) => g.slug === slug)?.atAGlance?.find((item) => item.label === label)?.value ?? "—";

export default function StudyAbroadPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-blue-500 bg-gradient-to-br from-blue-50 via-white to-white p-6 shadow-sm sm:p-8 lg:p-10">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">Facts checked November 2026</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">Study abroad: compare countries and plan every step</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">
          Compare costs, work rights and post-study visas in the USA, Canada, the UK, Australia and Europe. Then follow a simple timeline from choosing a country to landing on campus.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href="#compare" className="site-btn-primary px-5 py-3 text-center">
            Compare countries
          </a>
          <Link href="/practice-tests/ielts" className="site-btn-secondary px-5 py-3 text-center">
            Free IELTS practice test
          </Link>
        </div>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
          {[
            ["priorities", "Where to start"],
            ["compare", "Compare countries"],
            ["changes", "2026 changes"],
            ["timeline", "Timeline"],
            ["budget", "Budget"],
            ["guides", "Country guides"],
            ["faq", "FAQ"],
          ].map(([id, label]) => (
            <a key={id} href={`#${id}`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700">
              {label}
            </a>
          ))}
        </nav>
      </section>

      <section id="priorities" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">What matters most to you?</h2>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">A quick starting point. Your course, budget and career goal decide the final answer.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {priorities.map((item) => (
            <Link key={item.title} href={guideHref[item.slug]} className="group rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-blue-300 hover:bg-white">
              <p className="text-2xl" aria-hidden="true">
                {item.icon}
              </p>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-lg font-bold text-blue-700">{item.pick}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">{item.why}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-blue-700 group-hover:underline">Read the guide →</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="compare" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">Compare the top study destinations</h2>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">Typical figures for international students, in each country&apos;s own currency.</p>

        {/* Wide screens: one table. Smaller screens: one card per country, so nothing scrolls sideways. */}
        <div className="mt-6 hidden lg:block">
          <table className="site-table table-fixed">
            <thead>
              <tr>
                <th className="w-40">&nbsp;</th>
                {countryGuides.map((guide) => (
                  <th key={guide.slug}>
                    <Link href={guideHref[guide.slug]} className="text-blue-700 hover:underline">
                      {guide.country}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GLANCE_LABELS.map((label) => (
                <tr key={label}>
                  <th scope="row" className="align-top">
                    {label}
                  </th>
                  {countryGuides.map((guide) => (
                    <td key={guide.slug} className="align-top leading-6">
                      {glanceFor(guide.slug, label)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:hidden">
          {countryGuides.map((guide) => (
            <div key={guide.slug} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-lg font-bold text-slate-900">{guide.country}</h3>
              <dl className="mt-3 space-y-3">
                {GLANCE_LABELS.map((label) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600">{label}</dt>
                    <dd className="mt-0.5 text-sm leading-6 text-slate-900">{glanceFor(guide.slug, label)}</dd>
                  </div>
                ))}
              </dl>
              <Link href={guideHref[guide.slug]} className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">
                Full {guide.country} guide →
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600">Approximate ranges. Always check the official fee for your course and the latest visa rules.</p>
      </section>

      <section id="changes" className="scroll-mt-24 rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">Key rule changes for 2026–2027</h2>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">Study abroad rules have changed a lot recently. These are the ones most likely to affect your plans.</p>
        <ul className="mt-5 space-y-3">
          {keyChanges.map((item) => (
            <li key={item.country} className="rounded-2xl border border-amber-200 bg-white p-4 text-sm leading-6 text-slate-700 sm:text-base">
              <strong className="text-slate-900">{item.country}:</strong> {item.text}{" "}
              <Link href={`${guideHref[item.slug]}#changes`} className="whitespace-nowrap font-semibold text-blue-700 hover:underline">
                Details →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="timeline" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">Your application timeline</h2>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">Counting back from your course start date. Starting early gives you more choice and better scholarship chances.</p>
        <ol className="mt-6 space-y-4 border-l-2 border-blue-200 pl-6">
          {timeline.map(([when, what]) => (
            <li key={when} className="relative">
              <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow" aria-hidden="true" />
              <p className="text-sm font-bold uppercase tracking-wide text-blue-700">{when}</p>
              <p className="mt-1 text-sm leading-7 text-slate-700 sm:text-base">{what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="budget" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">What to budget for</h2>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">Tuition is only part of the cost. Plan for all of these before you apply.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budget.map(([title, desc]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-700">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="guides" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">Country guides</h2>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">Step-by-step application and visa basics, costs, work rights, scholarships and FAQs for each country.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {countryGuides.map((guide) => (
            <Link key={guide.slug} href={guideHref[guide.slug]} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md">
              <h3 className="text-xl font-bold text-slate-900">Study in {guide.country}</h3>
              <dl className="mt-3 space-y-2 text-sm leading-6">
                <div>
                  <dt className="inline font-semibold text-slate-900">Tuition: </dt>
                  <dd className="inline text-slate-700">{glanceFor(guide.slug, "Tuition")}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-slate-900">After graduating: </dt>
                  <dd className="inline text-slate-700">{glanceFor(guide.slug, "Work after graduating")}</dd>
                </div>
              </dl>
              <span className="mt-auto pt-4 text-sm font-semibold text-blue-700 group-hover:underline">Read the full guide →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-blue-200 bg-blue-50 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">Get your English score ready</h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
          Almost every university and visa needs an English test. Practise with free, timed IELTS and TOEFL tests, with answers explained and progress saved on your device.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link href="/practice-tests/ielts" className="site-btn-primary px-5 py-3 text-center">
            IELTS practice tests
          </Link>
          <Link href="/practice-tests/toefl" className="site-btn-secondary px-5 py-3 text-center">
            TOEFL practice tests
          </Link>
          <Link href="/international-students" className="site-btn-secondary px-5 py-3 text-center">
            International student guide
          </Link>
        </div>
      </section>

      <section id="faq" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">Frequently asked questions</h2>
        <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-base font-semibold text-slate-900">
                {q}
                <span className="mt-0.5 shrink-0 text-blue-700 transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="text-center text-sm text-slate-600">
        Educational guidance only. Rules change often, so always confirm with official government and university sources. Questions?{" "}
        <Link href="/contact" className="text-blue-700 underline">
          Contact us
        </Link>
        .
      </p>
    </div>
  );
}
