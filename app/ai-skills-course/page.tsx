import type { Metadata } from "next";
import Link from "next/link";
import { CourseProgressSummary, LessonStatus } from "@/components/aiCourse/CourseProgress";
import { AI_COURSE, COURSE_PATH, MODULES, ROLES, allLessons, publishedLessons } from "@/data/aiCourse/curriculum";

const PAGE_URL = `https://www.nishaglobaleducation.com${COURSE_PATH}`;

export const metadata: Metadata = {
  title: "AI Skills for All: Free AI Course for Developers, Testers, BAs and Managers",
  description: AI_COURSE.description,
  alternates: { canonical: PAGE_URL },
  openGraph: { title: AI_COURSE.title, description: AI_COURSE.description, url: PAGE_URL, type: "website" },
};

const levelNames = { 1: "Level 1 · Foundations", 2: "Level 2 · Practitioner", 3: "Level 3 · Role tracks", 4: "Level 4 · Capstone", 5: "Toolkit · Use any time" } as const;

const lessonParts = [
  ["🎯", "Clear goals", "What you will be able to do by the end"],
  ["🧠", "Plain-English explanations", "Analogies and diagrams, no maths needed"],
  ["🧪", "Real work examples", "Before-and-after prompts, tables and cases"],
  ["👥", "For your role", "What it means for developers, testers, BAs, leads, PMs and Scrum Masters"],
  ["🛠️", "Try it", "A short exercise using your own work"],
  ["✅", "Quiz and progress", "Five questions with explanations; your progress is saved"],
];

const faqs = [
  ["Do I need coding or maths experience?", "No. Levels 1 and 2 need no code or maths. The AI Engineer and Architect tracks introduce technical detail gradually."],
  ["Is it really free?", "Yes. Every lesson and quiz is free, with no sign-up. Your progress is saved in your browser."],
  ["How long does it take?", "Each lesson takes 10 to 20 minutes. Foundations takes about an hour and a half. Doing one lesson a day is a great pace."],
  ["How is this different from the AI Agents video course?", "This is a text course with diagrams covering AI skills for every role in a tech team. The AI Agents course is a video series focused on building AI agents. They work well together."],
  ["Is the whole course available?", "Yes. All four levels are published, from Foundations to the role tracks and the capstone. Lessons are reviewed and updated as AI tools and good practice change."],
];

export default function AiSkillsCoursePage() {
  const published = publishedLessons.map((item) => ({ slug: item.lesson.slug, title: item.lesson.title }));
  const totalMinutes = publishedLessons.reduce((sum, item) => sum + (item.lesson.content?.minutes ?? 0), 0);

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: AI_COURSE.title,
    description: AI_COURSE.description,
    url: PAGE_URL,
    inLanguage: "en",
    isAccessibleForFree: true,
    educationalLevel: "Beginner to advanced",
    provider: { "@type": "Organization", name: "Nishaglobal Education", sameAs: "https://www.nishaglobaleducation.com" },
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD", category: "Free" },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${totalMinutes}M` },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
  };

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm sm:p-8 lg:p-10">
        <p className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-800">
          <span aria-hidden="true">📘</span> Free text course · No sign-up
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">{AI_COURSE.title}</h1>
        <p className="mt-3 text-lg font-semibold text-violet-800 sm:text-xl">{AI_COURSE.subtitle}</p>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">{AI_COURSE.description}</p>
        <dl className="mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["4", "levels"],
            [String(allLessons.length), "lessons"],
            [String(ROLES.length), "role paths"],
            [String(Math.round(totalMinutes / 60)), "hours of learning"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-3 text-center">
              <dt className="sr-only">{label}</dt>
              <dd className="text-2xl font-bold text-slate-900">{value}</dd>
              <dd className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 max-w-2xl">
          <CourseProgressSummary lessons={published} basePath={COURSE_PATH} />
        </div>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Choose your role</h2>
        <p className="mt-2 text-base text-slate-700">Everyone starts with Foundations. Your role path then shows the tracks that take you to your next role.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((role) => (
            <Link key={role.key} href={`${COURSE_PATH}/path/${role.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-violet-300 hover:bg-violet-50">
              <span aria-hidden="true" className="text-3xl">{role.icon}</span>
              <p className="mt-2 text-lg font-bold text-slate-900">{role.label}</p>
              <p className="mt-1 text-sm text-slate-600">{role.covers}</p>
              <p className="mt-3 text-sm font-semibold text-violet-700 group-hover:underline">Path to {role.becomes} →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">How every lesson works</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lessonParts.map(([icon, title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="font-semibold text-slate-900">
                <span aria-hidden="true">{icon}</span> {title}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="curriculum" className="scroll-mt-24 space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Curriculum</h2>
        {MODULES.map((module) => (
          <div key={module.id} id={module.id} className="site-section scroll-mt-24">
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-700">{levelNames[module.level]}</p>
            <h3 className="mt-1 text-2xl font-bold text-slate-900">{module.title}</h3>
            <p className="mt-2 text-base text-slate-700">{module.summary}</p>
            <p className="mt-1 text-sm text-slate-500">For: {module.audience}</p>
            <ol className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {module.lessons.map((lesson) => {
                const number = allLessons.findIndex((item) => item.lesson.slug === lesson.slug) + 1;
                const body = (
                  <div className="flex items-start gap-3 p-4">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${lesson.content ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600"}`}>{number}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`font-semibold ${lesson.content ? "text-slate-900" : "text-slate-600"}`}>{lesson.title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-slate-600">{lesson.summary}</p>
                    </div>
                    {lesson.content ? (
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-xs text-slate-500">{lesson.content.minutes} min</span>
                        <LessonStatus slug={lesson.slug} />
                      </div>
                    ) : (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Coming soon</span>
                    )}
                  </div>
                );
                return (
                  <li key={lesson.slug}>
                    {lesson.content ? (
                      <Link href={`${COURSE_PATH}/${lesson.slug}`} className="block transition hover:bg-violet-50/60">
                        {body}
                      </Link>
                    ) : (
                      body
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Frequently asked questions</h2>
        <div className="mt-4 space-y-3">
          {faqs.map(([question, answer]) => (
            <details key={question} className="rounded-2xl border border-slate-200 p-4">
              <summary className="cursor-pointer font-semibold text-slate-900">{question}</summary>
              <p className="mt-2 text-base leading-7 text-slate-700">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-base text-slate-700">
          Prefer video?{" "}
          <Link href="/courses/ai-agents" className="font-semibold text-blue-700 hover:underline">
            Watch the free AI Agents video course
          </Link>
          . Want to test yourself?{" "}
          <Link href="/practice-tests/ai-skills" className="font-semibold text-blue-700 hover:underline">
            Try the AI Skills practice tests
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
