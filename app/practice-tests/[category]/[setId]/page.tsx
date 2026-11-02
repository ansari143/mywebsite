import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ExamRunner from "@/components/ExamRunner";
import ExamReview from "@/components/ExamReview";
import { examFor } from "@/lib/exam";
import { DESCRIPTION_MAX, TITLE_MAX, fitText } from "@/lib/seo";
import {
  getPracticeSet,
  getIeltsPracticeGroups,
  getToeflPracticeGroups,
} from "@/data/practiceTests";

type Props = {
  params: Promise<{ category: string; setId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, setId } = await params;
  const set = getPracticeSet(category, setId);

  if (set) {
    return {
      title: fitText(set.seoTitle, TITLE_MAX),
      // Numbered sets share an seoDescription; leading with the set title keeps each unique.
      description: fitText(
        set.seoDescription.includes(set.title) ? set.seoDescription : `${set.title}: ${set.seoDescription}`,
        DESCRIPTION_MAX,
      ),
      keywords: set.keywords,
      alternates: {
        canonical: `https://www.nishaglobaleducation.com/practice-tests/${category}/${setId}`,
      },
    };
  }

  return { title: "Practice Test" };
}

function HeroSection({
  badge,
  title,
  description,
  tags = [],
}: {
  badge: string;
  title: string;
  description: string;
  tags?: string[];
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
      <span className="inline-flex rounded-full border border-blue-500 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
        {badge}
      </span>

      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h1>

      <p className="mt-5 max-w-4xl text-base leading-8 text-slate-700 sm:text-lg">
        {description}
      </p>

      {tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-blue-500 bg-blue-50 px-3 py-1 text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value?: string | number | null;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
      <div className="font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-slate-700">{value ?? "N/A"}</div>
    </div>
  );
}

export default async function PracticeSetPage({ params }: Props) {
  const { category, setId } = await params;
  const set = getPracticeSet(category, setId);

  if (!set) return notFound();

  if ((category === "ielts" || category === "toefl") && set) {
    const isIelts = category === "ielts";
    const examLabel = isIelts ? "IELTS" : "TOEFL iBT";
    const group = (isIelts ? getIeltsPracticeGroups() : getToeflPracticeGroups()).find(
      (item) => item.key === set.practiceGroup
    );

    return (
      <div className="site-page">
        <HeroSection
          badge={set.sectionLabel || `${examLabel} Practice`}
          title={set.title}
          description={set.description}
          tags={[examLabel, set.level]}
        />

        {group && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              How this practice matches real {examLabel} use
            </h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <StatCard title="Real-test format" value={group.format} />
              <StatCard title="Real-test timing" value={group.duration} />
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm sm:col-span-2">
                <div className="font-semibold text-slate-900">Best for</div>
                <div className="mt-1 text-slate-700">{group.bestFor}</div>
              </div>
            </div>

            <p className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-700">
              {group.note}
            </p>
          </section>
        )}

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">How to use this practice set</h2>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              [
                "1. Attempt seriously",
                "Use realistic timing, avoid random guessing, and finish the set as one focused session.",
              ],
              [
                "2. Review by skill gap",
                "Separate vocabulary gaps, concentration errors, weak task strategy, and careless mistakes instead of looking only at score.",
              ],
              [
                "3. Repeat with purpose",
                `After review, move to the next related ${examLabel} section or repeat weak-question types until your accuracy becomes stable.`,
              ],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <p className="font-semibold text-slate-900">{title}</p>
                <p className="mt-2 text-sm leading-7 text-slate-700">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <ExamRunner test={examFor(set)} title={set.title} examLabel={set.sectionLabel ?? examLabel} mistakeSource={{ key: `${set.category}/${set.slug}`, href: `/practice-tests/${set.category}/${set.slug}` }} />

        <ExamReview title={set.title} test={examFor(set)} />

        <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-slate-700">
          <span className="font-semibold text-slate-900">Important note:</span>{" "}
          {isIelts
            ? "These are original IELTS-style practice questions for self-assessment. They are not official IELTS or Cambridge materials, and the band shown is an estimate from the published raw-score guide. Writing and speaking improvement still benefits from teacher review, examiner-style feedback, or recorded practice."
            : "These are original TOEFL-style practice questions for self-assessment. They are not official ETS materials. Speaking and writing improvement still benefits from mentor feedback, rubric-based review, or recorded response analysis."}
        </section>
      </div>
    );
  }

  return (
    <div className="site-page">
      <HeroSection badge={set.sectionLabel ?? set.examType} title={set.title} description={set.description} tags={[set.level]} />

      <ExamRunner test={examFor(set)} title={set.title} examLabel={set.examType} mistakeSource={{ key: `${set.category}/${set.slug}`, href: `/practice-tests/${set.category}/${set.slug}` }} />

      <ExamReview title={set.title} test={examFor(set)} />
    </div>
  );
}
