import type { Metadata } from "next";
import Link from "next/link";
import { DAILY_EXAMS, DAILY_QUESTION_COUNT } from "@/lib/dailyPractice";

export const metadata: Metadata = {
  title: "Daily Practice: SSC, Railway, CTET, NEET & JEE Questions",
  description: `${DAILY_QUESTION_COUNT} new practice questions every day for SSC, Railway, CTET, NEET and engineering entrance, with answers, explanations and a daily streak.`,
  alternates: { canonical: "https://www.nishaglobaleducation.com/practice-tests/daily" },
};

export default function DailyPracticeHubPage() {
  return (
    <div className="site-page">
      <section className="site-section">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Daily Practice</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          Ten minutes a day beats one long session a week. Pick your exam and answer {DAILY_QUESTION_COUNT} new questions
          every day. A new set appears at midnight (IST), and finishing each day builds your streak.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DAILY_EXAMS.map((exam) => (
          <Link
            key={exam.slug}
            href={`/practice-tests/daily/${exam.slug}`}
            className="site-section block transition hover:border-blue-300 hover:shadow-md"
          >
            <h2 className="text-xl font-bold text-slate-900">{exam.label}</h2>
            <p className="mt-1 text-sm text-slate-600">{exam.name}</p>
            <p className="mt-4 text-sm font-semibold text-blue-700">Start today&apos;s {DAILY_QUESTION_COUNT} questions →</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
