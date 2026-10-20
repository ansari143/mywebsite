import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DailyPracticeClient from "@/components/DailyPracticeClient";
import {
  DAILY_EXAMS,
  DAILY_QUESTION_COUNT,
  getDailyExam,
  getDailyPool,
  pickDailyQuestions,
  todayInIndia,
} from "@/lib/dailyPractice";

// Rebuilt at most hourly, so a new set appears within an hour of midnight IST.
export const revalidate = 3600;

type Props = {
  params: Promise<{ exam: string }>;
};

export function generateStaticParams() {
  return DAILY_EXAMS.map((exam) => ({ exam: exam.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exam = getDailyExam((await params).exam);
  if (!exam) return { title: "Daily practice not found", robots: { index: false } };

  return {
    title: `${exam.label} Daily Practice: ${DAILY_QUESTION_COUNT} Free MCQs with Answers`,
    description: `${DAILY_QUESTION_COUNT} new ${exam.name} practice questions every day, with instant answers, explanations, and a daily streak. Free, no sign-up.`,
    alternates: {
      canonical: `https://www.nishaglobaleducation.com/practice-tests/daily/${exam.slug}`,
    },
  };
}

export default async function DailyPracticePage({ params }: Props) {
  const exam = getDailyExam((await params).exam);
  if (!exam) notFound();

  const date = todayInIndia();
  const questions = pickDailyQuestions(getDailyPool(exam), exam.slug, date);
  if (questions.length === 0) notFound();

  const displayDate = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <div className="site-page">
      <section className="site-section">
        <Link href="/practice-tests/daily" className="text-sm font-medium text-blue-700 hover:underline">
          ← All daily practice
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {exam.label} Daily Practice — {displayDate}
        </h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          {DAILY_QUESTION_COUNT} {exam.name} questions, picked fresh every day at midnight (IST). Tap an option to see the
          answer and explanation straight away. Finish all {DAILY_QUESTION_COUNT} to keep your streak going.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {DAILY_EXAMS.filter((other) => other.slug !== exam.slug).map((other) => (
            <Link
              key={other.slug}
              href={`/practice-tests/daily/${other.slug}`}
              className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:border-blue-300 hover:text-blue-700"
            >
              {other.label} daily
            </Link>
          ))}
        </div>
      </section>

      <DailyPracticeClient exam={exam.slug} examLabel={exam.label} date={date} questions={questions} />
    </div>
  );
}
