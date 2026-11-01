import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonStatus, RecordLessonVisit } from "@/components/aiCourse/CourseProgress";
import LessonBody from "@/components/aiCourse/LessonBody";
import LessonQuiz from "@/components/aiCourse/LessonQuiz";
import ReadingProgress from "@/components/ReadingProgress";
import { AI_COURSE, COURSE_PATH, allLessons, findLesson, publishedLessons } from "@/data/aiCourse/curriculum";

type Props = { params: Promise<{ lesson: string }> };

const SITE = "https://www.nishaglobaleducation.com";

export function generateStaticParams() {
  return publishedLessons.map((item) => ({ lesson: item.lesson.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lesson: slug } = await params;
  const found = findLesson(slug);
  if (!found?.lesson.content) return { title: "Lesson not found" };
  const lesson = found.lesson.content;
  return {
    title: `${lesson.title} | ${AI_COURSE.title}`,
    description: lesson.summary,
    alternates: { canonical: `${SITE}${COURSE_PATH}/${lesson.slug}` },
    openGraph: { title: lesson.title, description: lesson.summary, url: `${SITE}${COURSE_PATH}/${lesson.slug}`, type: "article" },
  };
}

export default async function LessonPage({ params }: Props) {
  const { lesson: slug } = await params;
  const found = findLesson(slug);
  if (!found?.lesson.content) notFound();
  const { module, lessonNumber, previous, next } = found;
  const lesson = found.lesson.content;
  const sections = lesson.blocks.filter((block): block is Extract<typeof block, { type: "h2" }> => block.type === "h2");

  const schema = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: lesson.title,
    description: lesson.summary,
    url: `${SITE}${COURSE_PATH}/${lesson.slug}`,
    inLanguage: "en",
    isAccessibleForFree: true,
    timeRequired: `PT${lesson.minutes}M`,
    learningResourceType: "Lesson",
    teaches: lesson.objectives,
    isPartOf: { "@type": "Course", name: AI_COURSE.title, url: `${SITE}${COURSE_PATH}` },
    provider: { "@type": "Organization", name: "Nishaglobal Education", url: SITE },
  };

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ReadingProgress targetId="lesson-body" />
      <RecordLessonVisit slug={lesson.slug} />

      <header className="rounded-3xl border border-slate-200 border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm sm:p-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <Link href={COURSE_PATH} className="font-semibold text-violet-700 hover:underline">
            {AI_COURSE.title}
          </Link>{" "}
          / {module.title}
        </nav>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{lesson.title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">{lesson.summary}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 font-semibold text-violet-800">
            Lesson {lessonNumber} of {allLessons.length}
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700">{lesson.minutes} min read</span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700">Quiz: {lesson.quiz.length} questions</span>
          <LessonStatus slug={lesson.slug} />
        </div>
      </header>

      <div id="lesson-body" className="site-section">
        <div className="article-prose mx-auto max-w-[68ch] text-[17px] leading-8 text-slate-800 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:text-slate-900 [&_p]:my-4">
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5 text-base">
            <p className="font-semibold text-slate-900">🎯 By the end of this lesson you will be able to:</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {lesson.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </div>

          <details className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base">
            <summary className="cursor-pointer font-semibold text-slate-900">In this lesson</summary>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="text-blue-700 hover:underline">
                    {section.text}
                  </a>
                </li>
              ))}
              <li>
                <a href="#takeaways" className="text-blue-700 hover:underline">Key takeaways</a>
              </li>
              <li>
                <a href="#quiz" className="text-blue-700 hover:underline">Quiz</a>
              </li>
            </ol>
          </details>

          <LessonBody blocks={lesson.blocks} />

          <h2 id="takeaways" className="scroll-mt-28">Key takeaways</h2>
          <ul className="my-4 space-y-2">
            {lesson.takeaways.map((takeaway) => (
              <li key={takeaway} className="flex gap-3">
                <span aria-hidden="true" className="mt-1 text-emerald-600">✔</span>
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>

          {lesson.glossary.length > 0 && (
            <>
              <h2 id="key-terms" className="scroll-mt-28">Key terms</h2>
              <dl className="my-4 space-y-3">
                {lesson.glossary.map((entry) => (
                  <div key={entry.term} className="rounded-xl border border-slate-200 p-4 text-base">
                    <dt className="font-semibold text-slate-900">{entry.term}</dt>
                    <dd className="mt-1">{entry.definition}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}

          <h2 id="quiz" className="scroll-mt-28">Check your understanding</h2>
          <p>Answer all {lesson.quiz.length} questions. Score 3 or more to complete the lesson.</p>
          <div className="not-prose mt-5">
            <LessonQuiz slug={lesson.slug} questions={lesson.quiz} />
          </div>

          {lesson.related && lesson.related.length > 0 && (
            <>
              <h2 id="practice-more" className="scroll-mt-28">Practise more</h2>
              <ul className="my-4 list-disc space-y-1 pl-5">
                {lesson.related.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-blue-700 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <nav aria-label="Lesson navigation" className="grid gap-3 sm:grid-cols-2">
        {previous ? (
          <Link href={`${COURSE_PATH}/${previous.slug}`} className="site-section block py-4 hover:border-violet-300 sm:py-5">
            <span className="text-sm text-slate-500">← Previous lesson</span>
            <span className="mt-1 block font-semibold text-slate-900">{previous.title}</span>
          </Link>
        ) : (
          <Link href={COURSE_PATH} className="site-section block py-4 hover:border-violet-300 sm:py-5">
            <span className="text-sm text-slate-500">← Course home</span>
            <span className="mt-1 block font-semibold text-slate-900">{AI_COURSE.title}</span>
          </Link>
        )}
        {!next && (
          <Link href={COURSE_PATH} className="site-section block py-4 text-right hover:border-violet-300 sm:py-5">
            <span className="text-sm text-slate-500">Course complete 🎉</span>
            <span className="mt-1 block font-semibold text-slate-900">Back to {AI_COURSE.title}</span>
            <span className="mt-1 block text-sm text-slate-500">Check your progress and revisit the lessons for your role.</span>
          </Link>
        )}
        {next &&
          (next.content ? (
            <Link href={`${COURSE_PATH}/${next.slug}`} className="site-section block py-4 text-right hover:border-violet-300 sm:py-5">
              <span className="text-sm text-slate-500">Next lesson →</span>
              <span className="mt-1 block font-semibold text-slate-900">{next.title}</span>
            </Link>
          ) : (
            <Link href={`${COURSE_PATH}#curriculum`} className="site-section block py-4 text-right hover:border-violet-300 sm:py-5">
              <span className="text-sm text-slate-500">Coming next →</span>
              <span className="mt-1 block font-semibold text-slate-900">{next.title}</span>
              <span className="mt-1 block text-sm text-slate-500">New lessons are added regularly. See the full curriculum.</span>
            </Link>
          ))}
      </nav>
    </div>
  );
}
