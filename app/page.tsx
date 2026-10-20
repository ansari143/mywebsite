import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import { getLatestBlogs } from "@/data/blogs";
import { tests } from "@/data/tests";
import { DAILY_EXAMS } from "@/lib/dailyPractice";
import { COURSE, allCourseVideos, courseChapters } from "@/data/aiAgentsCourse";

export const metadata: Metadata = {
  title: "Free Career Tests & Exam Practice | Nishaglobal Education",
  description:
    "Free career tests for students after 10th and 12th, daily practice for SSC, Railway, CTET, NEET and JEE, study abroad guides and AI skills roadmaps.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com",
  },
};

const sections = [
  { title: "Career Tests", text: "Find the stream that fits your strengths in about 25 minutes.", href: "/tests", icon: "🎯" },
  { title: "Practice Tests", text: "2,000+ exam-style questions with answers and explanations.", href: "/practice-tests", icon: "📝" },
  { title: "Resource Guides", text: "Career options after 10th and 12th, entrance exams and scholarships.", href: "/resources", icon: "📚" },
  { title: "Study Abroad", text: "Costs, visas and planning for the USA, UK, Canada, Australia and Europe.", href: "/study-abroad", icon: "🌍" },
  { title: "AI Skills", text: "Role-based roadmaps for future-ready careers.", href: "/skills", icon: "🤖" },
  { title: "Global Careers", text: "High-paying and international career paths.", href: "/global-careers", icon: "💼" },
];

export default function HomePage() {
  const latestPosts = getLatestBlogs(3);
  const courseVideoCount = allCourseVideos().length;

  return (
    <div className="site-page">
      <section className="overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-[#061126] via-[#0b1d3b] to-[#0f2f5d] p-6 shadow-sm sm:p-8 lg:p-12">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100">Nishaglobal Education</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Find your stream. Practise for your exam. Plan your future.
          </h1>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">
            Free career tests for students after 10th and 12th, daily exam practice, and practical guides for careers
            and study abroad. In English and Hindi, no sign-up needed.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/tests" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 sm:text-base">
              Take a Free Career Test →
            </Link>
            <Link
              href="/practice-tests/daily"
              className="rounded-xl border border-slate-400/50 bg-transparent px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700/30 sm:text-base"
            >
              Today&apos;s Daily Practice →
            </Link>
          </div>
        </div>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Career tests by stream</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
          50 questions each, with a topic-wise result, backup streams, and a downloadable certificate.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tests.map((test) => (
            <Link
              key={test.slug}
              href={`/tests/${test.slug}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <p className="text-2xl" aria-hidden="true">{test.icon}</p>
              <p className="mt-2 font-semibold text-slate-900">{test.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">{test.summary}</p>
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

      <section className="site-section flex flex-col gap-4 border-blue-200 bg-blue-50 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Free video course</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">{COURSE.title}</h2>
          <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">
            {courseChapters.length} chapters, from AI basics to production multi-agent systems. {courseVideoCount} video
            {courseVideoCount === 1 ? "" : "s"} out now, with more lessons coming chapter by chapter.
          </p>
        </div>
        <Link href={`/courses/${COURSE.slug}`} className="site-btn-primary shrink-0 px-6 py-3">
          Watch the course →
        </Link>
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
          <h2 className="text-2xl font-bold text-slate-900">Latest guides</h2>
          <Link href="/blog" className="text-sm font-semibold text-blue-700 hover:underline">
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
          Nishaglobal Education helps students and parents make better decisions after 10th and 12th. Take a career test
          to see which stream fits, practise for competitive exams, explore study abroad options, and build future-ready
          skills, all free and in one place.
        </p>
      </section>
    </div>
  );
}
