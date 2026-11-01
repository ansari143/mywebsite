import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseProgressSummary, LessonStatus } from "@/components/aiCourse/CourseProgress";
import { AI_COURSE, COURSE_PATH, MODULES, ROLES, ROLE_PATHS, allLessons } from "@/data/aiCourse/curriculum";

type Props = { params: Promise<{ role: string }> };

const SITE = "https://www.nishaglobaleducation.com";

/** What each role gains, in a sentence, for the top of its path page. */
const roleIntro: Record<string, string> = {
  dev: "Learn how AI works, then build reliable AI features, RAG systems and agents, and grow into an AI Engineer.",
  qa: "Learn how AI works and why it fails, then specialise in measuring and improving AI quality as an AI Evaluation Engineer.",
  ba: "Learn how AI works, then find the right AI opportunities and write requirements that make AI features succeed.",
  lead: "Learn how AI works, then design secure, scalable and affordable AI systems as an AI Technical Architect.",
  pm: "Learn how AI works, then plan, run and deliver AI projects that reach production, with risk and value under control.",
  sm: "Learn how AI works, then help your teams adopt AI with experiments, clear working agreements and continuous learning.",
};

export function generateStaticParams() {
  return ROLES.map((role) => ({ role: role.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { role: slug } = await params;
  const role = ROLES.find((item) => item.slug === slug);
  if (!role) return { title: "Learning path not found" };
  return {
    title: `AI course for ${role.label}s: path to ${role.becomes} | ${AI_COURSE.title}`,
    description: `${roleIntro[role.key]} Free, step by step, no sign-up.`,
    alternates: { canonical: `${SITE}${COURSE_PATH}/path/${role.slug}` },
  };
}

export default async function RolePathPage({ params }: Props) {
  const { role: slug } = await params;
  const role = ROLES.find((item) => item.slug === slug);
  if (!role) notFound();
  const modules = ROLE_PATHS[role.key].map((id) => MODULES.find((module) => module.id === id)!).filter(Boolean);
  const pathLessons = modules.flatMap((module) => module.lessons);
  const published = pathLessons.filter((lesson) => lesson.content).map((lesson) => ({ slug: lesson.slug, title: lesson.title }));

  return (
    <div className="site-page">
      <header className="rounded-3xl border border-slate-200 border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm sm:p-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <Link href={COURSE_PATH} className="font-semibold text-violet-700 hover:underline">
            {AI_COURSE.title}
          </Link>{" "}
          / Learning paths
        </nav>
        <p className="mt-3 text-4xl" aria-hidden="true">{role.icon}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {role.label} → {role.becomes}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">{roleIntro[role.key]}</p>
        <p className="mt-2 text-sm text-slate-500">For: {role.covers}. {pathLessons.length} lessons in this path.</p>
        <div className="mt-6 max-w-2xl">
          <CourseProgressSummary lessons={published} basePath={COURSE_PATH} />
        </div>
      </header>

      <section className="space-y-5">
        {modules.map((module, step) => (
          <div key={module.id} className="site-section">
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-700">Step {step + 1}</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{module.title}</h2>
            <p className="mt-2 text-base text-slate-700">{module.summary}</p>
            <ol className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {module.lessons.map((lesson) => {
                const number = allLessons.findIndex((item) => item.lesson.slug === lesson.slug) + 1;
                const row = (
                  <div className="flex items-center gap-3 p-4">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${lesson.content ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600"}`}>{number}</span>
                    <span className={`min-w-0 flex-1 font-semibold ${lesson.content ? "text-slate-900" : "text-slate-600"}`}>{lesson.title}</span>
                    {lesson.content ? <LessonStatus slug={lesson.slug} /> : <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Coming soon</span>}
                  </div>
                );
                return (
                  <li key={lesson.slug}>
                    {lesson.content ? (
                      <Link href={`${COURSE_PATH}/${lesson.slug}`} className="block transition hover:bg-violet-50/60">
                        {row}
                      </Link>
                    ) : (
                      row
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </section>

      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">Other learning paths</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {ROLES.filter((other) => other.key !== role.key).map((other) => (
            <Link key={other.key} href={`${COURSE_PATH}/path/${other.slug}`} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-violet-300 hover:bg-violet-50">
              {other.icon} {other.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
