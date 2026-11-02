import Link from "next/link";
import TimeAgo from "@/components/TimeAgo";
import type { AiNews, Story } from "@/lib/aiNews";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function Meta({ story }: { story: Story }) {
  const others = story.outlets.length - 1;
  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 sm:text-sm">
      <span className="font-semibold text-slate-800">{story.source}</span>
      <span aria-hidden="true">·</span>
      <TimeAgo time={story.published} />
      {others > 0 && (
        <>
          <span aria-hidden="true">·</span>
          <span title={story.outlets.join(", ")}>
            +{others} outlet{others === 1 ? "" : "s"}
          </span>
        </>
      )}
      {story.trending && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">🔥 Trending</span>}
    </p>
  );
}

function Row({ story, rank }: { story: Story; rank: number }) {
  return (
    <li className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <span className="w-7 shrink-0 text-right text-xl font-bold tabular-nums text-slate-500" aria-hidden="true">
        {rank}
      </span>
      <div className="min-w-0">
        <a href={story.link} {...external} className="font-semibold leading-6 text-slate-900 hover:text-blue-700 hover:underline">
          <span className="sr-only">Number {rank}: </span>
          {story.title}
          <span className="sr-only"> (opens {story.source} in a new tab)</span>
        </a>
        <Meta story={story} />
      </div>
    </li>
  );
}

/** Home page section: the top story as a feature, then numbers 2 to 10. */
export function AiNewsSection({ news }: { news: AiNews }) {
  const [top, ...rest] = news.stories;
  if (!top) return null;
  const visible = rest.slice(0, 4);
  const more = rest.slice(4);

  return (
    <section className="site-section" aria-labelledby="ai-news-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-sm font-semibold text-rose-800">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
            </span>
            Today in AI
          </p>
          <h2 id="ai-news-heading" className="mt-2 text-2xl font-bold text-slate-900">
            Top 10 AI stories right now
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ranked by how widely they&apos;re covered and discussed · updated <TimeAgo time={news.updatedAt} /> · refreshes every 5 hours
          </p>
        </div>
        <Link href="/ai-news" className="text-sm font-semibold text-blue-700 hover:underline">
          All 10 with summaries →
        </Link>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white sm:p-6">
          <p className="text-sm font-semibold text-rose-300">#1 {top.trending ? "· Trending" : "· Top story"}</p>
          <h3 className="mt-2 text-xl font-bold leading-7 !text-white sm:text-2xl sm:leading-8">
            <a href={top.link} {...external} className="!text-white hover:underline">
              {top.title}
              <span className="sr-only"> (opens {top.source} in a new tab)</span>
            </a>
          </h3>
          {top.summary && <p className="mt-3 text-sm leading-6 text-slate-200">{top.summary}</p>}
          <p className="mt-auto pt-4 text-sm text-slate-300">
            <span className="font-semibold text-white">{top.source}</span> · <TimeAgo time={top.published} />
            {top.outlets.length > 1 && <> · covered by {top.outlets.length} outlets</>}
          </p>
        </article>

        <div>
          <ol className="divide-y divide-slate-100" start={2}>
            {visible.map((story, i) => (
              <Row key={story.link} story={story} rank={i + 2} />
            ))}
          </ol>
          {more.length > 0 && (
            <details className="group mt-3 border-t border-slate-100 pt-3">
              <summary className="cursor-pointer list-none text-sm font-semibold text-blue-700 hover:underline">
                <span className="group-open:hidden">Show {more.length} more stories ↓</span>
                <span className="hidden group-open:inline">Show fewer ↑</span>
              </summary>
              <ol className="mt-3 divide-y divide-slate-100" start={visible.length + 2}>
                {more.map((story, i) => (
                  <Row key={story.link} story={story} rank={i + visible.length + 2} />
                ))}
              </ol>
            </details>
          )}
        </div>
      </div>

      <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-600">
        Headlines from {news.sources.slice(0, -1).join(", ")}
        {news.sources.length > 1 ? " and " : ""}
        {news.sources.at(-1)}, linking to the original articles.{" "}
        <Link href="/ai-skills-course" className="font-semibold text-blue-700 hover:underline">
          Understand the AI behind the headlines with our free course →
        </Link>
      </p>
    </section>
  );
}

/** Full list for the /ai-news page, with summaries. */
export function AiNewsList({ news }: { news: AiNews }) {
  return (
    <ol className="space-y-4">
      {news.stories.map((story, i) => (
        <li key={story.link} className="site-section flex gap-4 p-5 sm:p-6">
          <span className={`w-9 shrink-0 text-right text-3xl font-bold tabular-nums ${i < 3 ? "text-rose-600" : "text-slate-500"}`} aria-hidden="true">
            {i + 1}
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-7 text-slate-900 sm:text-xl">
              <a href={story.link} {...external} className="hover:text-blue-700 hover:underline">
                <span className="sr-only">Number {i + 1}: </span>
                {story.title}
                <span className="sr-only"> (opens {story.source} in a new tab)</span>
              </a>
            </h2>
            <Meta story={story} />
            {story.summary && <p className="mt-2 text-sm leading-6 text-slate-700 sm:text-base">{story.summary}</p>}
            {story.outlets.length > 1 && <p className="mt-2 text-xs text-slate-600">Also covered by: {story.outlets.filter((o) => o !== story.source).slice(0, 6).join(", ")}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
