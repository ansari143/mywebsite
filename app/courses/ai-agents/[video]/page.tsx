import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import VideoPlayer from "@/components/VideoPlayer";
import {
  COURSE,
  allCourseVideos,
  formatDuration,
  getCourseVideo,
  isoDuration,
  youtubeSubscribeUrl,
  youtubeWatchUrl,
} from "@/data/aiAgentsCourse";
import { DESCRIPTION_MAX, TITLE_MAX, fitText } from "@/lib/seo";

const SITE = "https://www.nishaglobaleducation.com";

type Props = {
  params: Promise<{ video: string }>;
};

export function generateStaticParams() {
  return allCourseVideos().map(({ video }) => ({ video: video.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = getCourseVideo((await params).video);
  if (!found) return { title: "Video not found", robots: { index: false } };
  const { video } = found;
  const url = `${SITE}/courses/${COURSE.slug}/${video.slug}`;
  return {
    title: fitText(video.title, TITLE_MAX),
    description: fitText(video.summary, DESCRIPTION_MAX),
    alternates: { canonical: url },
    openGraph: {
      title: video.title,
      description: fitText(video.summary, DESCRIPTION_MAX),
      url,
      type: "video.other",
      images: [{ url: `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`, width: 480, height: 360 }],
    },
  };
}

export default async function CourseVideoPage({ params }: Props) {
  const found = getCourseVideo((await params).video);
  if (!found) notFound();

  const { chapter, video, index } = found;
  const all = allCourseVideos();
  const position = all.findIndex((item) => item.video.slug === video.slug);
  const previous = all[position - 1];
  const next = all[position + 1];
  const url = `${SITE}/courses/${COURSE.slug}/${video.slug}`;

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.summary,
    thumbnailUrl: [`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`],
    uploadDate: video.uploadDate,
    duration: isoDuration(video.durationSeconds),
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.videoId}`,
    url,
    sameAs: youtubeWatchUrl(video.videoId),
    publisher: { "@type": "Organization", name: "Nishaglobal Education", logo: { "@type": "ImageObject", url: `${SITE}/logo.png` } },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: COURSE.shortTitle, item: `${SITE}/courses/${COURSE.slug}` },
      { "@type": "ListItem", position: 3, name: video.title, item: url },
    ],
  };
  const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(videoSchema)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbSchema)} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <section className="site-section">
            <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
              <Link href={`/courses/${COURSE.slug}`} className="font-medium text-blue-700 hover:underline">
                {COURSE.shortTitle}
              </Link>
              <span aria-hidden="true"> › </span>
              Chapter {chapter.number}: {chapter.title}
            </nav>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{video.title}</h1>
            <p className="mt-2 text-sm text-slate-500">
              Chapter {chapter.number}, Video {index + 1} · {formatDuration(video.durationSeconds)}
            </p>
            <div className="mt-5">
              <VideoPlayer videoId={video.videoId} title={video.title} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={youtubeWatchUrl(video.videoId)} target="_blank" rel="noopener noreferrer" className="site-btn-secondary">
                Watch on YouTube
              </a>
              <a href={youtubeSubscribeUrl} target="_blank" rel="noopener noreferrer" className="site-btn-secondary">
                Subscribe for new lessons
              </a>
            </div>
            <p className="mt-5 leading-7 text-slate-600">{video.summary}</p>
          </section>

          <section className="site-section">
            <h2 className="text-xl font-bold text-slate-900">What you will learn</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {video.learn.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-6 text-slate-700 sm:text-base">
                  <span aria-hidden="true" className="text-emerald-700">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm sm:text-base">
              <Link href="/blog/how-ai-agents-work-beginners-guide" className="font-semibold text-blue-700 hover:underline">
                Prefer reading? How AI Agents Work: A Beginner&apos;s Guide →
              </Link>
            </p>
          </section>

          <nav aria-label="Lesson navigation" className="grid gap-3 sm:grid-cols-2">
            {previous ? (
              <Link href={`/courses/${COURSE.slug}/${previous.video.slug}`} className="site-section block py-4 hover:border-blue-300 sm:py-5">
                <span className="text-sm text-slate-500">← Previous lesson</span>
                <span className="mt-1 block font-semibold text-slate-900">{previous.video.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/courses/${COURSE.slug}/${next.video.slug}`} className="site-section block py-4 text-right hover:border-blue-300 sm:py-5">
                <span className="text-sm text-slate-500">Next lesson →</span>
                <span className="mt-1 block font-semibold text-slate-900">{next.video.title}</span>
              </Link>
            ) : (
              <div className="site-section py-4 sm:py-5">
                <span className="text-sm text-slate-500">Next lesson</span>
                <span className="mt-1 block font-semibold text-slate-900">Coming soon</span>
                <Link href={`/courses/${COURSE.slug}`} className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline">
                  See the full course plan →
                </Link>
              </div>
            )}
          </nav>
        </div>

        <aside aria-label="Chapter lessons" className="site-section h-fit lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900">
            Chapter {chapter.number}: {chapter.title}
          </h2>
          <ol className="mt-4 space-y-2 text-sm">
            {chapter.videos.map((item, i) => (
              <li key={item.slug}>
                {item.slug === video.slug ? (
                  <span aria-current="page" className="block rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-800">
                    ▶ {i + 1}. {item.title}
                  </span>
                ) : (
                  <Link href={`/courses/${COURSE.slug}/${item.slug}`} className="block rounded-lg px-3 py-2 text-slate-700 hover:bg-slate-100">
                    {i + 1}. {item.title}
                  </Link>
                )}
              </li>
            ))}
            {Array.from({ length: Math.max(0, chapter.plannedVideos - chapter.videos.length) }, (_, i) => (
              <li key={`planned-${i}`} className="px-3 py-2 text-slate-500">
                {chapter.videos.length + i + 1}. Coming soon
              </li>
            ))}
          </ol>
          <Link href={`/courses/${COURSE.slug}`} className="site-btn-secondary mt-4 w-full">
            All chapters
          </Link>
        </aside>
      </div>
    </div>
  );
}
