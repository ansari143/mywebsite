import type { Metadata } from "next";
import Link from "next/link";
import TimeAgo from "@/components/TimeAgo";
import { ANNOUNCEMENT_SOURCES, OPEN_MODEL_ORGS, getModelReleases } from "@/lib/modelReleases";

const PAGE_URL = "https://www.nishaglobaleducation.com/ai-models";

// Rebuilt at most every 12 hours (matches MODEL_RELEASES_REFRESH_SECONDS).
export const revalidate = 43200;

export const metadata: Metadata = {
  title: "Latest AI Model Releases: new GPT, Claude, Gemini, Llama, Mistral and Qwen models",
  description:
    "The newest AI model releases from OpenAI, Anthropic, Google, Mistral, Meta, Qwen, DeepSeek and more, taken from the model makers' own announcements and official Hugging Face accounts. Updated twice a day.",
  alternates: { canonical: PAGE_URL },
};

const PROVIDER_STYLES: Record<string, string> = {
  OpenAI: "bg-slate-900 text-white",
  Anthropic: "bg-orange-100 text-orange-900",
  Google: "bg-blue-100 text-blue-900",
  "Google DeepMind": "bg-blue-100 text-blue-900",
  "Mistral AI": "bg-amber-100 text-amber-900",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatDate = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export default async function AiModelsPage() {
  const releases = await getModelReleases();
  const external = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <div className="site-page">
      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm sm:p-8">
        <p className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-800">From the model makers&apos; own channels</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Latest AI model releases</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
          New models announced by OpenAI, Anthropic, Google and Mistral, and new open-weight models published on the official Hugging Face accounts of Meta, Mistral,
          Google, Qwen, DeepSeek and others. Each item links to the original source.
        </p>
        <p className="mt-3 text-sm font-medium text-slate-600">
          Updated <TimeAgo time={releases.updatedAt} /> · refreshed twice a day
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a href="#announcements" className="site-btn-primary px-5 py-3 text-center">
            Official announcements
          </a>
          <a href="#open-models" className="site-btn-secondary px-5 py-3 text-center">
            New open-weight models
          </a>
          <Link href="/ai-skills-course/choosing-ai-models" className="site-btn-secondary px-5 py-3 text-center">
            Which model for which job?
          </Link>
        </div>
      </section>

      <section id="announcements" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">Official model announcements</h2>
        <p className="mt-1 text-sm text-slate-600">From the last four months, newest first.</p>
        {releases.announcements.length ? (
          <ol className="mt-5 space-y-3">
            {releases.announcements.map((a) => (
              <li key={a.link} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className={`rounded-full px-2.5 py-0.5 ${PROVIDER_STYLES[a.provider] ?? "bg-slate-100 text-slate-800"}`}>{a.provider}</span>
                  <span className="text-slate-600">{formatDate(a.published)}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold leading-7 text-slate-900">
                  <a href={a.link} {...external} className="hover:text-blue-700 hover:underline">
                    {a.title}
                    <span className="sr-only"> (opens {a.provider} in a new tab)</span>
                  </a>
                </h3>
                {a.summary && <p className="mt-1 text-sm leading-6 text-slate-700">{a.summary}</p>}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-slate-700">The announcements are refreshing. Please check back soon.</p>
        )}
      </section>

      <section id="open-models" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">New open-weight models</h2>
        <p className="mt-1 text-sm text-slate-600">
          Published in the last 45 days on the model makers&apos; official Hugging Face accounts. Open-weight models can be downloaded and run on your own hardware, under each
          model&apos;s licence.
        </p>
        {releases.openModels.length ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {releases.openModels.map((m) => (
              <li key={m.link} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">{m.orgLabel}</p>
                <h3 className="mt-1 break-words text-base font-bold text-slate-900">
                  <a href={m.link} {...external} className="hover:text-blue-700 hover:underline">
                    {m.family}
                    <span className="sr-only"> (opens Hugging Face in a new tab)</span>
                  </a>
                </h3>
                <p className="mt-1 text-sm text-slate-700">{m.task}</p>
                <p className="mt-auto pt-3 text-xs text-slate-600">
                  {formatDate(m.published)}
                  {m.variants > 1 ? ` · ${m.variants} versions` : ""} · ♥ {m.likes.toLocaleString("en-US")}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-slate-700">The open-model list is refreshing. Please check back soon.</p>
        )}
      </section>

      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How to use this list</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>A new model isn&apos;t automatically better for your job. Test it on your own examples before switching (see Lessons 25 and 44 of the AI Skills course).</li>
          <li>Check the price, speed, context length, data terms and, for open-weight models, the licence.</li>
          <li>Only the model makers&apos; own announcements and official accounts are used, so third-party copies and re-uploads are left out.</li>
        </ul>
        <h3 className="mt-5 font-semibold text-slate-900">Sources</h3>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {ANNOUNCEMENT_SOURCES.map((s) => (
            <li key={s.provider}>
              <a href={s.home} {...external} className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 hover:border-blue-300 hover:text-blue-700">
                {s.provider}
              </a>
            </li>
          ))}
          {OPEN_MODEL_ORGS.map((o) => (
            <li key={o.org}>
              <a href={`https://huggingface.co/${o.org}`} {...external} className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 hover:border-blue-300 hover:text-blue-700">
                {o.label} on Hugging Face
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-violet-200 bg-violet-50 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">Learn the toolkit</h2>
        <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">Every framework for building AI applications, how to use it, and which model to use for which job, in plain English.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link href="/ai-skills-course/ai-toolkit-map" className="site-btn-primary px-5 py-3 text-center">
            Start the AI toolkit lessons
          </Link>
          <Link href="/ai-news" className="site-btn-secondary px-5 py-3 text-center">
            Today&apos;s top AI news
          </Link>
        </div>
      </section>
    </div>
  );
}
