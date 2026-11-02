import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import { ContinuePractice } from "@/components/PracticeProgress";
import HomeFeaturedVideo, { type FeaturedVideo } from "@/components/HomeFeaturedVideo";
import { getLatestBlogs } from "@/data/blogs";
import { practiceCategories, practiceSets } from "@/data/practiceTests";
import { accentFor } from "@/lib/categoryAccent";
import { DAILY_EXAMS } from "@/lib/dailyPractice";
import { aiInterviewQuestionCount } from "@/data/aiInterviewQuestions";
import { COURSE, allCourseVideos, courseChapters } from "@/data/aiAgentsCourse";
import { AiNewsSection } from "@/components/AiNews";
import { getTopAiNews } from "@/lib/aiNews";

// The home page is rebuilt at most every 5 hours so "Today in AI" stays current.
export const revalidate = 18000;

export const metadata: Metadata = {
  title: "Free IELTS, TOEFL & AI Skills Practice | Nishaglobal Education",
  description:
    "Free IELTS and TOEFL practice tests, AI skills quizzes, AI interview questions with answers, a free AI agents course, and study abroad guides.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com",
  },
};

const sections = [
  { title: "Live Useful Agents", text: "A daily study coach, a mistake trainer and an AI interview coach that work on your own progress.", href: "/agents", icon: "🧭" },
  { title: "AI Skills for All", text: "Free step-by-step AI course for developers, testers, BAs, leads and managers.", href: "/ai-skills-course", icon: "📘" },
  { title: "AI Interview Questions", text: `${aiInterviewQuestionCount} questions with sample answers for AI and ML roles.`, href: "/ai-interview-questions", icon: "💬" },
  { title: "AI Skills Roadmaps", text: "Role-based learning paths for AI agents, LangChain, prompting and more.", href: "/skills", icon: "🧭" },
  { title: "Study Abroad", text: "Costs, visas and planning for the USA, UK, Canada, Australia and Europe.", href: "/study-abroad", icon: "🌍" },
  { title: "Global Careers", text: "High-paying and international career paths.", href: "/global-careers", icon: "💼" },
  { title: "Country Resources", text: "Study options, visas, scholarships and work rules by country.", href: "/resources", icon: "📚" },
  { title: "Blog", text: "Guides on English tests, AI careers, scholarships and studying abroad.", href: "/blog", icon: "📰" },
];

export default async function HomePage() {
  const latestPosts = getLatestBlogs(3);
  const news = await getTopAiNews();
  const courseVideos = allCourseVideos();
  const courseHref = `/courses/${COURSE.slug}`;
  // Oldest first, so the server-rendered default (the last item) is the newest upload.
  const featuredVideos: FeaturedVideo[] = [...courseVideos]
    .sort((a, b) => new Date(a.video.uploadDate).getTime() - new Date(b.video.uploadDate).getTime())
    .map(({ chapter, video, index }) => ({
      slug: video.slug,
      title: video.title,
      videoId: video.videoId,
      summary: video.summary,
      label: `Chapter ${chapter.number}, Video ${index + 1}`,
    }));
  const setCount = (slug: string) => practiceSets.filter((set) => set.category === slug && set.isLive !== false).length;

  return (
    // The hero (h1) comes first in the HTML; the video section is shown above it with order-first.
    <div className="flex flex-col gap-10 pb-8">
      <section className="overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-[#061126] via-[#0b1d3b] to-[#0f2f5d] p-6 shadow-sm sm:p-8 lg:p-12">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100">Nishaglobal Education</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Practise for IELTS and TOEFL. Learn AI skills. Build a global career.
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">
            Free practice tests with explanations, AI skills quizzes and interview questions, a free AI agents video
            course, and practical guides for studying and working abroad. No sign-up needed.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/practice-tests" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 sm:text-base">
              Start a Free Practice Test →
            </Link>
            <Link
              href="/ai-interview-questions"
              className="rounded-xl border border-slate-400/50 bg-transparent px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700/30 sm:text-base"
            >
              AI Interview Questions →
            </Link>
          </div>
        </div>
      </section>

      {featuredVideos.length > 0 && (
        <section className="order-first site-section border-blue-200 bg-blue-50">
          <HomeFeaturedVideo videos={featuredVideos} courseHref={courseHref} firstHref={`${courseHref}/${courseVideos[0].video.slug}`} />
          <p className="mt-5 text-sm text-slate-600">
            {COURSE.title}: {courseChapters.length} chapters, {courseVideos.length} video
            {courseVideos.length === 1 ? "" : "s"} out now, with more lessons coming chapter by chapter.
          </p>
        </section>
      )}

      <ContinuePractice />

      <AiNewsSection news={news} />

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Practice tests</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
          Original questions with instant scoring and an explanation for every answer.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {practiceCategories.map((category) => (
            <Link
              key={category.slug}
              href={`/practice-tests/${category.slug}`}
              className={`rounded-2xl border border-slate-200 bg-white p-4 transition ${accentFor(category.slug).hover}`}
            >
              <span aria-hidden="true" className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl ${accentFor(category.slug).tile}`}>
                {accentFor(category.slug).icon}
              </span>
              <p className="mt-2 font-semibold text-slate-900">{category.shortTitle}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">{setCount(category.slug)} practice sets</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="site-section flex flex-col gap-4 border-emerald-200 bg-emerald-50 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">New every day</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">10 daily practice questions</h2>
          <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">
            Instant answers with explanations. Build a streak, one day at a time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {DAILY_EXAMS.map((exam) => (
            <Link key={exam.slug} href={`/practice-tests/daily/${exam.slug}`} className="site-btn-secondary">
              {exam.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="site-section block transition hover:border-blue-300 hover:shadow-md">
            <p className="text-2xl" aria-hidden="true">{section.icon}</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">{section.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{section.text}</p>
          </Link>
        ))}
      </section>

      <section className="site-section">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">Study and career guides</h2>
          <Link href="/blog" className="inline-block py-2 text-sm font-semibold text-blue-700 hover:underline">
            All articles →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {latestPosts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">About Nishaglobal Education</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base">
          Nishaglobal Education helps students and professionals prepare for international English tests, learn the AI
          skills employers now ask for, and plan study or work abroad. Everything is free and in one place.
        </p>
      </section>
    </div>
  );
}
