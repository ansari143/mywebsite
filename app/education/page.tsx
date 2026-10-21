import type { Metadata } from "next";
import Link from "next/link";
import TrendingBlogs from "@/components/TrendingBlogs";
import SkillsPreview from "@/components/SkillsPreview";
import SkillsRoadmapPreview from "@/components/SkillsRoadmapPreview";

export const metadata: Metadata = {
  title: "Education & Career Hub | Nisha Global",
  description:
    "Explore Nisha Global education and career content including IELTS, TOEFL and AI skills practice, AI interview questions, study abroad guidance, resources and AI skills roadmaps.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/education",
  },
};

const sections = [
  {
    title: "Practice Tests",
    href: "/practice-tests",
    description: "Practise IELTS, TOEFL, AI skills and aviation career sets with instant feedback.",
  },
  {
    title: "AI Interview Questions",
    href: "/ai-interview-questions",
    description: "Sample answers to the questions asked in AI engineer and ML engineer interviews.",
  },
  {
    title: "Global Careers",
    href: "/global-careers",
    description: "Explore career pathways, demand trends, and practical planning advice for global roles.",
  },
  {
    title: "Study Abroad",
    href: "/study-abroad",
    description: "Compare destinations, costs, timelines, and preparation checklists for studying abroad.",
  },
  {
    title: "Resources",
    href: "/resources",
    description: "Country guides on study options, visas, scholarships and work rules.",
  },
  {
    title: "Career & Education Blog",
    href: "/blog",
    description: "Read practical guides on admissions, exams, scholarships, careers, and skill building.",
  },
  {
    title: "AI & Future Skills",
    href: "/skills",
    description: "Follow role-based AI learning paths and modern skill roadmaps for future-ready careers.",
  },
];

export default function EducationPage() {
  return (
    <div className="site-page">
      <section className="site-section">
        <p className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
          Nisha Global Education &amp; Career
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Education and career guidance in one place
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
          This hub connects everything on Nisha Global: English test practice, AI skills, study abroad content,
          blogs, and AI learning pathways. Use it as your starting dashboard.
        </p>
      </section>

      <section className="site-section-muted">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-sm"
            >
              <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-blue-700">Explore section →</span>
            </Link>
          ))}
        </div>
      </section>

      <TrendingBlogs title="Latest Education & Career Articles" limit={3} />
      <SkillsRoadmapPreview />
      <SkillsPreview />
    </div>
  );
}
