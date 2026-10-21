import type { Metadata } from "next";
import Link from "next/link";
import BlogIndexClient from "./BlogIndexClient";
import { BLOG_CATEGORIES, type BlogCategory } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Education & Career Blog | Nishaglobal Education",
  description:
    "Practical education and career guides: study abroad planning, entrance exams, scholarships, AI skills, and career roadmaps for students.",
  keywords: [
    "education blog",
    "career guidance",
    "entrance exams",
    "USA careers",
    "study in USA",
    "international students",
    "AI careers",
    "scholarships",
    "high paying jobs",
    "student guidance",
    "career roadmap",
  ],
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/blog",
  },
  openGraph: {
    title: "Education and Career Blog",
    description:
      "Practical guides on study abroad, entrance exams, scholarships, AI skills, and global careers.",
    url: "https://www.nishaglobaleducation.com/blog",
    siteName: "Nishaglobal Education",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://www.nishaglobaleducation.com/logo.png",
        width: 1200,
        height: 630,
        alt: "Nishaglobal Education Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Education and Career Blog",
    description:
      "Read practical guides on AI careers, scholarships, study abroad planning, and student success.",
    images: ["https://www.nishaglobaleducation.com/logo.png"],
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
});

type BlogIndexPageProps = {
  searchParams: Promise<{ query?: string; category?: string }>;
};

export default async function BlogIndexPage({ searchParams }: BlogIndexPageProps) {
  const resolvedSearchParams = await searchParams;
  const initialQuery = resolvedSearchParams.query ?? "";
  const rawCategory = resolvedSearchParams.category;
  const initialCategory: "All" | BlogCategory =
    rawCategory && BLOG_CATEGORIES.includes(rawCategory as BlogCategory)
      ? (rawCategory as BlogCategory)
      : "All";

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Nishaglobal Education Blog",
    url: "https://www.nishaglobaleducation.com/blog",
    description:
      "Blog hub for study abroad, USA careers, AI careers, entrance exams, scholarships, and student guidance.",
    inLanguage: "en-US",
  };

  return (
    <div className="site-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <section className="site-section bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Latest Career, Exam, and Study Abroad Articles
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">
              Practical guides on AI skills, scholarships, entrance exams, global careers, and study abroad strategy.
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">Updated: August 2026</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/practice-tests/daily" className="site-btn-secondary">
              Daily Practice
            </Link>
            <Link href="/skills" className="site-btn-primary">
              Explore AI Skills
            </Link>
            <Link href="/practice-tests" className="site-btn-secondary">
              Browse Practice Tests
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="site-section">
          <p className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-800">
            Exam Practice
          </p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Practise What You Read</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Ten new questions every day for IELTS, TOEFL, AI skills and aviation careers, with answers and explanations.
          </p>
          <Link href="/practice-tests/daily" className="site-btn-primary mt-5">
            Start Daily Practice
          </Link>
        </article>

        <article className="site-section">
          <p className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800">
            Education and Career Blog
          </p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Study Abroad, Exams, AI Skills, and Career Guidance</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Continue with practical student guidance, scholarship strategy, exam preparation, and future-ready career planning.
          </p>
          <Link href="/blog/education-career" className="site-btn-primary mt-5">
            Open Education and Career Blog
          </Link>
        </article>
      </section>

      <BlogIndexClient initialQuery={initialQuery} initialCategory={initialCategory} />
    </div>
  );
}
