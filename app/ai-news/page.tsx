import type { Metadata } from "next";
import Link from "next/link";
import { AiNewsList } from "@/components/AiNews";
import TimeAgo from "@/components/TimeAgo";
import { NEWS_SOURCES, getTopAiNews } from "@/lib/aiNews";

const PAGE_URL = "https://www.nishaglobaleducation.com/ai-news";

// Rebuilt at most every 5 hours (matches NEWS_REFRESH_SECONDS).
export const revalidate = 18000;

export const metadata: Metadata = {
  title: "Today's Top 10 AI News: trending artificial intelligence stories",
  description:
    "The 10 most-covered and most-discussed AI news stories right now, from TechCrunch, The Verge, MIT Technology Review, Wired, The Guardian, BBC and more. Updated every 5 hours.",
  alternates: { canonical: PAGE_URL },
};

export default async function AiNewsPage() {
  const news = await getTopAiNews();
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top 10 AI news stories",
    itemListElement: news.stories.map((story, i) => ({ "@type": "ListItem", position: i + 1, url: story.link, name: story.title })),
  };

  return (
    <div className="site-page">
      {news.stories.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />}
      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-rose-500 bg-gradient-to-br from-rose-50 via-white to-white p-6 shadow-sm sm:p-8">
        <p className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-800">Today in AI</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Today&apos;s top 10 AI news</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
          The artificial intelligence stories getting the most attention right now, ranked by how many outlets are covering them and how much people are
          discussing them. Each headline links to the original article.
        </p>
        <p className="mt-3 text-sm font-medium text-slate-600">
          Updated <TimeAgo time={news.updatedAt} /> · refreshes every 5 hours
        </p>
      </section>

      {news.stories.length > 0 ? (
        <AiNewsList news={news} />
      ) : (
        <section className="site-section text-center">
          <p className="text-slate-700">The news is refreshing right now. Please check back in a few minutes.</p>
        </section>
      )}

      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How we pick the top 10</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>We read the AI news feeds of established technology publishers every 5 hours.</li>
          <li>The same story reported by different outlets is grouped together. Stories covered more widely, including across Google News, rank higher.</li>
          <li>Stories with lots of discussion on Hacker News, a popular technology community, get a boost, and newer stories rank above older ones.</li>
          <li>To keep the list varied, no single outlet can lead more than three stories.</li>
          <li>We show the headline and the publisher&apos;s own short summary, and always link to the original article.</li>
        </ul>
        <h3 className="mt-5 font-semibold text-slate-900">Sources</h3>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {NEWS_SOURCES.map((s) => (
            <li key={s.id}>
              <a href={s.home} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 hover:border-blue-300 hover:text-blue-700">
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-violet-200 bg-violet-50 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Want to understand the headlines?</h2>
        <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">Learn how AI models, agents and RAG work in plain English, then test yourself.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link href="/ai-skills-course" className="site-btn-primary px-5 py-3 text-center">
            Free AI Skills course
          </Link>
          <Link href="/practice-tests/ai-skills" className="site-btn-secondary px-5 py-3 text-center">
            AI skills practice tests
          </Link>
        </div>
      </section>
    </div>
  );
}
