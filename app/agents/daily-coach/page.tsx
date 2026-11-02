import type { Metadata } from "next";
import { AgentHero, JourneyStrip } from "@/components/agents/AgentLayout";
import DailyCoach from "@/components/agents/DailyCoach";
import { AGENTS_PATH, getAgent } from "@/data/agents";
import { COURSE_PATH, publishedLessons } from "@/data/aiCourse/curriculum";
import { practiceSets } from "@/data/practiceTests";
import type { CatalogItem } from "@/lib/coach";

const agent = getAgent("daily-coach")!;

export const metadata: Metadata = {
  title: "Daily Learning Coach: your free study plan for IELTS, TOEFL and AI skills",
  description:
    "Get a personal daily study plan for IELTS, TOEFL, AI skills or aviation in 10, 20 or 40 minutes. The coach uses your saved tests, lessons and mistakes, tracks your streak and counts down to your exam. Free, no sign-up.",
  alternates: { canonical: `https://www.nishaglobaleducation.com${AGENTS_PATH}/${agent.slug}` },
};

export default function DailyCoachPage() {
  // A compact catalogue of tests and lessons the coach can recommend, in recommended order.
  const testsByCategory: Record<string, CatalogItem[]> = {};
  for (const set of practiceSets) {
    if (set.isLive === false) continue;
    (testsByCategory[set.category] ??= []).push({
      key: `${set.category}/${set.slug}`,
      title: set.title,
      href: `/practice-tests/${set.category}/${set.slug}/start`,
      minutes: set.estimatedMinutes,
    });
  }
  const lessons: CatalogItem[] = publishedLessons.map(({ lesson }) => ({
    key: lesson.slug,
    title: lesson.title,
    href: `${COURSE_PATH}/${lesson.slug}`,
    minutes: lesson.content?.minutes ?? 15,
  }));

  return (
    <div className="site-page">
      <AgentHero agent={agent} />
      <DailyCoach testsByCategory={testsByCategory} lessons={lessons} />
      <JourneyStrip current="Get a plan" />
      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How the coach plans your day</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>
            <strong>Fix mistakes first</strong> when you have three or more waiting in Mistake-to-Mastery.
          </li>
          <li>
            <strong>Daily questions</strong> keep your skills fresh, or the next lesson if you&apos;re taking the AI Skills course.
          </li>
          <li>
            <strong>Finish what you started</strong>, then <strong>retest</strong> any test where your best score is under 70%.
          </li>
          <li>
            <strong>Try a new test</strong> to find more weak spots, if there&apos;s time left.
          </li>
        </ol>
      </section>
    </div>
  );
}
