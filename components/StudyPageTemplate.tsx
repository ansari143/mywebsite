import Link from "next/link";
import type { CountryGuide } from "@/data/studyAbroad";

const glanceIcons: Record<string, string> = {
  Tuition: "🎓",
  "Living costs": "🏠",
  "Course length": "⏳",
  "Work while studying": "💼",
  "Work after graduating": "🚀",
  "English tests": "📝",
};

function Bullets({ items, color }: { items: string[]; color: string }) {
  return (
    <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-700 sm:text-base">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className={`mt-2.5 h-2 w-2 shrink-0 rounded-full ${color}`} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function StudyPageTemplate({ guide }: { guide: CountryGuide }) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const sections = [
    guide.atAGlance?.length && ["glance", "At a glance"],
    guide.recentChanges?.length && ["changes", "What's changed"],
    guide.whoShouldChoose?.length && ["fit", "Is it right for you?"],
    guide.steps?.length && ["apply", "How to apply"],
    guide.visa && ["visa", "Visa"],
    ["costs", "Costs and scholarships"],
    ["work", "Work and staying on"],
    ["faq", "FAQ"],
  ].filter(Boolean) as [string, string][];

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-blue-500 bg-gradient-to-br from-blue-50 via-white to-white p-6 shadow-sm sm:p-8 lg:p-10">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <Link href="/study-abroad" className="text-blue-700 hover:underline">
            Study abroad
          </Link>{" "}
          <span aria-hidden="true">›</span> {guide.country}
        </nav>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{guide.title}</h1>
        {guide.lastReviewed && <p className="mt-2 text-sm font-semibold text-slate-600">Facts last checked: {guide.lastReviewed}</p>}
        <p className="mt-4 max-w-4xl text-base leading-8 text-slate-700 sm:text-lg">{guide.intro}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/practice-tests/ielts" className="site-btn-primary px-5 py-3 text-center">
            Free IELTS practice test
          </Link>
          <Link href="/study-abroad#compare" className="site-btn-secondary px-5 py-3 text-center">
            Compare all countries
          </Link>
        </div>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700">
              {label}
            </a>
          ))}
        </nav>
      </section>

      {guide.atAGlance?.length ? (
        <section id="glance" className="site-section scroll-mt-24">
          <h2 className="text-2xl font-bold text-slate-900">{guide.country} at a glance</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guide.atAGlance.map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <dt className="text-sm font-semibold text-slate-600">
                  <span aria-hidden="true">{glanceIcons[item.label]}</span> {item.label}
                </dt>
                <dd className="mt-1.5 text-sm font-medium leading-6 text-slate-900 sm:text-base">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-slate-600">Typical ranges. Fees and rules change, so confirm with your university and the official sources below.</p>
        </section>
      ) : null}

      {guide.recentChanges?.length ? (
        <section id="changes" className="scroll-mt-24 rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900">What&apos;s changed recently</h2>
          <p className="mt-2 text-sm text-slate-700">Policy changes that affect students planning to study in {["USA", "UK"].includes(guide.country) ? `the ${guide.country}` : guide.country}.</p>
          <Bullets items={guide.recentChanges} color="bg-amber-500" />
          {guide.officialLinks?.length ? (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">Check the latest rules on official sites:</p>
              <ul className="mt-1 text-sm">
                {guide.officialLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline hover:text-blue-900">
                      {link.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {guide.whoShouldChoose?.length ? (
        <section id="fit" className="grid scroll-mt-24 gap-6 lg:grid-cols-2">
          <div className="site-section">
            <h2 className="text-2xl font-bold text-slate-900">{guide.country} is a good fit if you…</h2>
            <Bullets items={guide.whoShouldChoose} color="bg-emerald-600" />
          </div>
          {guide.whoShouldAvoid?.length ? (
            <div className="site-section">
              <h2 className="text-2xl font-bold text-slate-900">Think twice if…</h2>
              <Bullets items={guide.whoShouldAvoid} color="bg-rose-500" />
            </div>
          ) : null}
        </section>
      ) : null}

      {guide.steps?.length ? (
        <section id="apply" className="site-section scroll-mt-24">
          <h2 className="text-2xl font-bold text-slate-900">How to apply, step by step</h2>
          <ol className="mt-5 grid gap-4 md:grid-cols-2">
            {guide.steps.map((step, index) => (
              <li key={step} className="flex gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="text-sm leading-7 text-slate-700 sm:text-base">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Who can apply</h2>
          <Bullets items={guide.eligibility} color="bg-blue-600" />
        </div>
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Tests you may need</h2>
          <Bullets items={guide.exams} color="bg-emerald-600" />
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/practice-tests/ielts" className="site-btn-secondary">
              Practise IELTS
            </Link>
            <Link href="/practice-tests/toefl" className="site-btn-secondary">
              Practise TOEFL
            </Link>
          </div>
        </div>
      </section>

      {guide.visa ? (
        <section id="visa" className="site-section scroll-mt-24">
          <h2 className="text-2xl font-bold text-slate-900">{guide.visa.title}</h2>
          {guide.visa.intro && <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">{guide.visa.intro}</p>}
          <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm leading-7 text-slate-700 marker:font-semibold marker:text-blue-700 sm:text-base">
            {guide.visa.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ol>
          {guide.visa.note && <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">{guide.visa.note}</p>}
        </section>
      ) : null}

      <section id="costs" className="grid scroll-mt-24 gap-6 md:grid-cols-2">
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Estimated costs</h2>
          <div className="mt-4 space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
            <p>
              <span className="font-semibold text-slate-900">Tuition:</span> {guide.tuition}
            </p>
            <p>
              <span className="font-semibold text-slate-900">Living:</span> {guide.living}
            </p>
            <p>Also budget for visa and health insurance fees, flights, deposits and an emergency buffer of about 10–15%.</p>
          </div>
        </div>
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Scholarships and funding</h2>
          <Bullets items={guide.scholarships} color="bg-amber-500" />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="site-section lg:col-span-2">
          <h2 className="text-2xl font-bold text-slate-900">Popular courses</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {guide.topCourses.map((course) => (
              <li key={course} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium leading-6 text-slate-700">
                {course}
              </li>
            ))}
          </ul>
        </div>
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Example universities</h2>
          <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-700 sm:text-base">
            {guide.universities.map((uni) => (
              <li key={uni}>{uni}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-5 text-slate-600">Examples only, not a ranking or recommendation.</p>
        </div>
      </section>

      <section id="work" className="grid scroll-mt-24 gap-6 md:grid-cols-2">
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Working while you study and after</h2>
          <Bullets items={guide.work} color="bg-violet-600" />
        </div>
        <div className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Staying long term</h2>
          <Bullets items={guide.settlement} color="bg-rose-500" />
        </div>
      </section>

      {guide.commonMistakes?.length ? (
        <section className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Common mistakes to avoid</h2>
          <Bullets items={guide.commonMistakes} color="bg-amber-500" />
        </section>
      ) : null}

      {guide.realExamples?.length ? (
        <section className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Example student plans</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {guide.realExamples.map((item) => (
              <article key={item.scenario} className="site-card">
                <p className="text-sm leading-7 text-slate-700">{item.scenario}</p>
                <p className="mt-3 text-sm leading-7 text-slate-900">
                  <strong>Lesson:</strong> {item.takeaway}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section id="faq" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">Frequently asked questions</h2>
        <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200">
          {guide.faqs.map((faq) => (
            <details key={faq.question} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-base font-semibold text-slate-900">
                {faq.question}
                <span className="mt-0.5 shrink-0 text-blue-700 transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {guide.relatedBlogs && guide.relatedBlogs.length > 0 && (
        <section className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Related articles</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {guide.relatedBlogs.map((blog) => (
              <Link key={blog.link} href={blog.link} className="site-card p-4 transition hover:shadow-md">
                <h3 className="text-base font-semibold text-slate-900">{blog.title}</h3>
                <span className="mt-2 inline-block text-sm text-blue-700">Read article →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="site-section-accent-amber">
        <h2 className="text-xl font-bold text-slate-900">Important note</h2>
        <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">
          This guide is for educational purposes. Admission rules, visa requirements, work rights, fees and immigration pathways change. Always confirm
          details with official government, embassy and university sources before making decisions.
        </p>
      </section>
    </div>
  );
}
