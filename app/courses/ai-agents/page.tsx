import type { Metadata } from "next";
import Link from "next/link";
import { COURSE, allCourseVideos, courseChapters, formatDuration, youtubeSubscribeUrl } from "@/data/aiAgentsCourse";

const COURSE_URL = `https://www.nishaglobaleducation.com/courses/${COURSE.slug}`;

export const metadata: Metadata = {
  title: "Free AI Agents Course: Beginner to Architect | Nishaglobal",
  description: COURSE.description,
  alternates: { canonical: COURSE_URL },
  openGraph: { title: COURSE.title, description: COURSE.description, url: COURSE_URL, type: "website" },
};

export default function AiAgentsCoursePage() {
  const videos = allCourseVideos();
  const first = videos[0];
  const plannedTotal = courseChapters.reduce((sum, chapter) => sum + chapter.plannedVideos, 0);

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: COURSE.title,
    description: COURSE.description,
    url: COURSE_URL,
    inLanguage: "en",
    isAccessibleForFree: true,
    provider: { "@type": "Organization", name: "Nishaglobal Education", sameAs: "https://www.nishaglobaleducation.com" },
    syllabusSections: courseChapters.map((chapter) => ({
      "@type": "Syllabus",
      name: `Chapter ${chapter.number}: ${chapter.title}`,
      description: chapter.topics.join(", "),
    })),
  };

  return (
    <div className="site-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema).replace(/</g, "\\u003c") }}
      />

      <section className="site-section">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
          Free video course
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{COURSE.title}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600 sm:text-lg">{COURSE.description}</p>
        <p className="mt-3 text-sm text-slate-500">
          {courseChapters.length} chapters · {plannedTotal} videos planned · {videos.length} available now · new lessons added chapter by chapter
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {first && (
            <Link href={`/courses/${COURSE.slug}/${first.video.slug}`} className="site-btn-primary px-6 py-3 text-base">
              Start with Chapter 1 →
            </Link>
          )}
          <a href={youtubeSubscribeUrl} target="_blank" rel="noopener noreferrer" className="site-btn-secondary px-6 py-3 text-base">
            Subscribe on YouTube for new lessons
          </a>
        </div>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">How the course works</h2>
        <ul className="mt-4 grid gap-3 text-sm leading-7 text-slate-600 sm:grid-cols-3 sm:text-base">
          <li className="rounded-2xl border border-slate-200 p-4">
            <strong className="block text-slate-900">One video per lesson</strong>
            Each lesson is 10–20 minutes, so you can learn step by step.
          </li>
          <li className="rounded-2xl border border-slate-200 p-4">
            <strong className="block text-slate-900">From zero</strong>
            No programming or AI background needed. Python is taught in Chapter 5.
          </li>
          <li className="rounded-2xl border border-slate-200 p-4">
            <strong className="block text-slate-900">Theory and practice</strong>
            Simple explanations, real examples, architecture diagrams and Python demos.
          </li>
        </ul>
      </section>

      <section className="space-y-4" aria-labelledby="chapters-heading">
        <h2 id="chapters-heading" className="text-2xl font-bold text-slate-900">
          Chapters
        </h2>
        <ol className="space-y-4">
          {courseChapters.map((chapter) => (
            <li key={chapter.number} className="site-section">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Chapter {chapter.number}</p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">{chapter.title}</h3>
                  <p className="mt-1 text-slate-600">{chapter.summary}</p>
                </div>
                <p className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600">
                  {chapter.plannedVideos} videos · {chapter.plannedLength}
                </p>
              </div>

              <ul className="mt-4 flex flex-wrap gap-2">
                {chapter.topics.map((topic) => (
                  <li key={topic} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                    {topic}
                  </li>
                ))}
              </ul>

              {chapter.videos.length > 0 ? (
                <ol className="mt-5 space-y-2">
                  {chapter.videos.map((video, index) => (
                    <li key={video.slug}>
                      <Link
                        href={`/courses/${COURSE.slug}/${video.slug}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 font-semibold text-blue-800 transition hover:border-blue-400"
                      >
                        <span>
                          ▶ Video {index + 1}: {video.title}
                        </span>
                        <span className="shrink-0 text-sm font-normal text-slate-600">{formatDuration(video.durationSeconds)}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-5 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-600">
                  Videos coming soon.
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
