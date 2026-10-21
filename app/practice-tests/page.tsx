import Link from "next/link";
import type { Metadata } from "next";
import { practiceCategories, practiceSets } from "@/data/practiceTests";

export const metadata: Metadata = {
  title: "Free Practice Tests: IELTS, TOEFL, AI Skills & Aviation",
  description:
    "Free practice tests with answers and explanations for IELTS, TOEFL iBT, AI skills (prompting, LLMs, RAG, agents) and aviation careers.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/practice-tests",
  },
};

const methodology = [
  ["📝", "Exam-Accurate", "Questions match real exam patterns and difficulty."],
  ["⏱️", "Timed Practice", "Experience real exam time pressure and pacing."],
  ["📊", "Instant Results", "Immediate scoring with detailed performance breakdown."],
  ["💡", "Smart Explanations", "Learn from mistakes with clear solution walkthroughs."],
];

const comparisonRows = [
  ["IELTS", "Reading, Listening, Writing, Speaking", "2.5-3 hours", "Study abroad applicants"],
  ["TOEFL iBT", "Reading, Listening, Speaking, Writing", "About 2 hours", "University English proficiency"],
  ["AI Skills", "ML, prompting, LLMs, RAG, agents and Python MCQs", "15-20 min per set", "AI learners and job seekers"],
  ["Aviation Careers", "Role-wise MCQs and interview scenarios", "15-20 min", "Cabin crew and airport roles"],
];

const faqs = [
  ["Are these official practice tests?", "No. These are original practice questions designed for preparation and guidance. Always check official exam websites for final syllabus and exam rules."],
  ["Are the tests free?", "Yes. These practice tests are designed as free learning resources for students and career learners."],
  ["Do I get instant score?", "Yes. Practice tests are designed to provide instant scoring and useful feedback where available."],
  ["Which test should I start with?", "Choose the category that matches your goal. For study or work abroad, start with IELTS or TOEFL. For AI jobs, start with the AI Skills fundamentals set."],
];

export default function PracticeTestsHubPage() {
  const renderCard = (category: (typeof practiceCategories)[number]) => {
    const count = practiceSets.filter((item) => item.category === category.slug).length;

    return (
      <div
        key={category.slug}
        className="site-card"
      >
        <h3 className="text-xl font-bold text-slate-900">{category.title}</h3>

        <p className="mt-3 text-sm leading-7 text-slate-600">
          {category.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-blue-800">
            {count} practice set{count > 1 ? "s" : ""}
          </span>

          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-800">
            Instant feedback
          </span>
        </div>

        <div className="mt-6">
          <Link
            href={`/practice-tests/${category.slug}`}
            className="site-btn-primary text-center"
          >
            Explore {category.shortTitle}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="site-page">
      <section className="site-section p-6 sm:p-8 lg:p-10">
        <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
          Practice Zone
        </span>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Practice Tests: Master Exams with Targeted Preparation
        </h1>

        <p className="mt-5 max-w-4xl text-base leading-8 text-slate-600 sm:text-lg">
          Access original practice question sets with instant scoring, detailed explanations,
          and performance analytics. Focus your preparation on specific exam patterns and
          question types.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="site-card">
            <h2 className="text-lg font-semibold text-slate-900">
              Who These Practice Tests Are For
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Students preparing for IELTS or TOEFL, learners building AI skills, and job seekers
              who want realistic practice with detailed feedback.
            </p>
          </div>

          <div className="site-card">
            <h2 className="text-lg font-semibold text-slate-900">
              Who Should Consider Alternatives
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Learners seeking full video courses or complete study materials should combine
              these tests with structured lessons and official resources.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          {["100% Free", "Original Questions", "Instant Scoring", "Detailed Explanations"].map(
            (item) => (
              <span
                key={item}
                className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-blue-800"
              >
                {item}
              </span>
            )
          )}
        </div>
      </section>

      <section className="site-section flex flex-col gap-4 border-emerald-200 bg-emerald-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">New every day</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Daily Practice: 10 questions, instant answers</h2>
          <p className="mt-1 text-sm leading-6 text-slate-700">IELTS, TOEFL, AI skills and aviation. Build a daily streak.</p>
        </div>
        <Link href="/practice-tests/daily" className="site-btn-primary shrink-0 px-6 py-3">
          Start today&apos;s practice
        </Link>
      </section>

      <section className="site-section-muted p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Practice Test Methodology
        </h2>

        <p className="mt-3 text-slate-600">
          Our practice tests mirror exam-style conditions with original questions, accurate
          timing, and answer explanations. Each test helps identify improvement areas.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {methodology.map(([icon, title, desc]) => (
            <div
              key={title}
              className="site-card text-center"
            >
              <div className="text-3xl">{icon}</div>
              <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="site-section p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Available Practice Categories
        </h2>

        <p className="mt-2 text-slate-600">
          Choose a category below. Each one includes question sets at different difficulty levels.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {practiceCategories.map((category) => renderCard(category))}
        </div>
      </section>

      <section className="site-section-muted p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Practice Test Categories Comparison
        </h2>

        <div className="mt-6 overflow-x-auto">
          <table className="site-table">
            <thead>
              <tr>
                <th>
                  Exam Type
                </th>
                <th>
                  Question Format
                </th>
                <th>
                  Duration
                </th>
                <th>
                  Best For
                </th>
              </tr>
            </thead>

            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={cell}>
                      {index === 0 ? (
                        <strong className="text-slate-900">{cell}</strong>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="site-section p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Frequently Asked Questions
        </h2>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {faqs.map(([q, a]) => (
            <div
              key={q}
              className="site-card"
            >
              <h3 className="text-lg font-semibold text-slate-900">{q}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">{a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}