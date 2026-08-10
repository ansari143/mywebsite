import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import { getBlogsByArea, getLatestBlogs } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Education and Career Blog | Study Abroad, AI Skills, Exams, Scholarships",
  description:
    "Read practical education and career blogs on study abroad planning, AI skills, entrance exams, scholarships, and long-term career growth.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/blog/education-career",
  },
};

export default function EducationCareerBlogPage() {
  const educationCareerBlogs = getBlogsByArea("education-career");
  const latest = getLatestBlogs(30).filter(
    (post) => !["Sports Match Recaps", "Sports History", "Sports League Explainers", "Sports Player & Team Analysis"].includes(post.category),
  );

  return (
    <main className="site-page">
      <section className="site-section bg-gradient-to-br from-emerald-50 via-white to-blue-50">
        <p className="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-900">
          Education and Career Blog
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Study Abroad, Career Guidance, and Skill Growth
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
          Continue with practical student-first content: study abroad planning, exam strategy,
          scholarship guidance, AI skills, and career roadmaps.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/blog" className="site-btn-secondary">
            Back to All Blogs
          </Link>
          <Link href="/tests" className="site-btn-primary">
            Start Free Career Test
          </Link>
        </div>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Latest Education and Career Blogs</h2>
        <p className="mt-2 text-sm text-slate-700">
          Showing {latest.length} recent education-focused articles.
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {latest.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">Education and Career Archive</h2>
        <p className="mt-2 text-sm text-slate-700">
          Total education and career blogs available: {educationCareerBlogs.length}
        </p>
      </section>
    </main>
  );
}
