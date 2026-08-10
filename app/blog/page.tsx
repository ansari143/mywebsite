import type { Metadata } from "next";
import Link from "next/link";
import BlogIndexClient from "./BlogIndexClient";
import { BLOG_CATEGORIES, type BlogCategory } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Sports and Education Blog | Match Recaps, Study Abroad, AI Skills, and Career Guidance",
  description:
    "Read practical sports and education blogs: match recaps, sports explainers, AI skills, scholarships, study abroad planning, and career roadmaps.",
  keywords: [
    "sports blog",
    "match recap",
    "soccer analysis",
    "nfl analysis",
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
    title: "Sports and Education Blog",
    description:
      "Practical blog hub for sports recaps, sports explainers, AI skills, global careers, scholarships, and study abroad guidance.",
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
    title: "Sports and Education Blog",
    description:
      "Read practical blogs on sports recaps, AI careers, scholarships, study abroad planning, and student success.",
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
    name: "Nishaglobal Sports and Education Blog",
    url: "https://www.nishaglobaleducation.com/blog",
    description:
      "Blog hub for sports recaps, sports explainers, USA careers, AI careers, scholarships, and student guidance.",
    inLanguage: "en-US",
  };

  return (
    <main className="site-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <section className="site-section bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Latest Sports, Career, and Study Abroad Articles
            </h1>
            <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">
              Updated weekly with practical sports recaps, league explainers, AI skills, scholarships, global careers, and study abroad strategy.
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">Updated: August 2026</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/blog/sports" className="site-btn-secondary">
              Explore Sports Blog
            </Link>
            <Link href="/skills" className="site-btn-primary">
              Explore AI Skills
            </Link>
            <Link href="/tests" className="site-btn-secondary">
              Start Free Career Test
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="site-section">
          <p className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-800">
            Sports Blog Hub
          </p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Match Recaps, Sports History, and League Explainers</h2>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            Follow high-value sports content across Soccer, American Football (NFL), MLB, NBA, and NHL with recap frameworks and reader-friendly analysis.
          </p>
          <Link href="/blog/sports" className="site-btn-primary mt-5">
            Open Sports Blog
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
    </main>
  );
}
