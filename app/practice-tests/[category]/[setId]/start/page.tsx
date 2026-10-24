import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ExamRunner from "@/components/ExamRunner";
import { examFor } from "@/lib/exam";
import { getNextPracticeSets, getPracticeSet } from "@/data/practiceTests";
import { accentFor } from "@/lib/categoryAccent";
import { DAILY_EXAMS } from "@/lib/dailyPractice";

type Props = {
  params: Promise<{ category: string; setId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, setId } = await params;
  const set = getPracticeSet(category, setId);

  if (!set) return { title: "Practice Test" };

  return {
    title: `Start ${set.title}`,
    description: `Begin your ${set.examType} practice test with ${set.questionCount} questions.`,
    robots: "noindex,follow",
  };
}

export default async function PracticeSetStartPage({ params }: Props) {
  const { category, setId } = await params;
  const set = getPracticeSet(category, setId);

  if (!set) return notFound();

  const nextSteps = getNextPracticeSets(set).map((next) => ({
    title: next.title,
    href: `/practice-tests/${next.category}/${next.slug}/start`,
    detail: next.sectionLabel || next.examType,
  }));
  const daily = DAILY_EXAMS.find((exam) => exam.category === set.category);
  if (daily) {
    nextSteps.push({ title: `Today's ${daily.label} questions`, href: `/practice-tests/daily/${daily.slug}`, detail: "Daily practice" });
  }

  return (
    <div className="site-page">
      <section className={`rounded-3xl border border-slate-200 p-6 shadow-sm sm:p-8 lg:p-10 ${accentFor(set.category).hero}`}>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold ${accentFor(set.category).chip}`}>
          <span aria-hidden="true">{accentFor(set.category).icon}</span> {set.examType}
        </span>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {set.title}
        </h1>

        <p className="mt-5 max-w-4xl text-base leading-8 text-slate-700 sm:text-lg">
          {set.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          <span className="rounded-full border border-blue-500 bg-blue-50 px-3 py-1 text-blue-800">
            {set.questionCount} Questions
          </span>
          <span className="rounded-full border border-slate-200 bg-emerald-50 px-3 py-1 text-slate-700">
            {set.estimatedMinutes} Minutes
          </span>
          <span className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-slate-700">
            {set.level}
          </span>
        </div>
      </section>

      <ExamRunner test={examFor(set)} title={set.title} examLabel={set.examType} nextSteps={nextSteps}
        progress={{ key: `${set.category}/${set.slug}`, href: `/practice-tests/${set.category}/${set.slug}/start` }}
      />
    </div>
  );
}
