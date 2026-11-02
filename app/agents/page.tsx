import type { Metadata } from "next";
import Link from "next/link";
import { JourneyStrip } from "@/components/agents/AgentLayout";
import { AGENTS, AGENTS_PATH, AGENT_CATEGORIES } from "@/data/agents";

const PAGE_URL = `https://www.nishaglobaleducation.com${AGENTS_PATH}`;

export const metadata: Metadata = {
  title: "Live Useful Agents: free study coach, mistake trainer and AI interview coach",
  description:
    "Free learning agents that work on your own progress: a Daily Learning Coach, a Mistake-to-Mastery trainer for IELTS, TOEFL and AI tests, and an AI Architect Interview Coach. No sign-up; your data stays on your device.",
  alternates: { canonical: PAGE_URL },
};

export default function AgentsPage() {
  return (
    <div className="site-page">
      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm sm:p-8 lg:p-10">
        <p className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-800">New · Free · No sign-up</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">Live Useful Agents</h1>
        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">
          Helpers that look at what you&apos;ve practised and tell you what to do next: what to study today, which mistakes to fix, and which interview answers need work.
          They run in your browser, and your answers and progress stay on your device.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href={`${AGENTS_PATH}/daily-coach`} className="site-btn-primary px-5 py-3 text-center">
            Get today&apos;s plan
          </Link>
          <Link href={`${AGENTS_PATH}/mistake-to-mastery`} className="site-btn-secondary px-5 py-3 text-center">
            Fix my mistakes
          </Link>
        </div>
        <div className="mt-6">
          <JourneyStrip />
        </div>
      </section>

      {AGENT_CATEGORIES.map((category) => {
        const agents = AGENTS.filter((agent) => agent.category === category.key);
        return (
          <section key={category.key} className="site-section" aria-labelledby={`cat-${category.key}`}>
            <h2 id={`cat-${category.key}`} className="flex items-center gap-2 text-2xl font-bold text-slate-900">
              <span aria-hidden="true">{category.icon}</span> {category.title}
            </h2>
            <p className="mt-1 text-sm text-slate-700 sm:text-base">{category.summary}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {agents.map((agent) =>
                agent.live ? (
                  <Link key={agent.slug} href={`${AGENTS_PATH}/${agent.slug}`} className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-md">
                    <p className="text-3xl" aria-hidden="true">
                      {agent.icon}
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-slate-900">{agent.name}</h3>
                    <p className="mt-1 font-medium text-violet-800">{agent.tagline}</p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-700">
                      {agent.does.map((item) => (
                        <li key={item}>✓ {item}</li>
                      ))}
                    </ul>
                    <span className="mt-auto pt-4 font-semibold text-blue-700 group-hover:underline">Open agent →</span>
                  </Link>
                ) : (
                  <div key={agent.slug} className="flex flex-col rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
                    <p className="text-3xl opacity-70" aria-hidden="true">
                      {agent.icon}
                    </p>
                    <h3 className="mt-2 flex flex-wrap items-center gap-2 text-xl font-bold text-slate-900">
                      {agent.name}
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Coming soon</span>
                    </h3>
                    <p className="mt-1 font-medium text-slate-700">{agent.tagline}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{agent.description}</p>
                  </div>
                ),
              )}
            </div>
          </section>
        );
      })}

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">How the agents work</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>They use your own activity on this site: practice test results, daily questions, AI course lessons and interview practice.</li>
          <li>Everything is saved in this browser only. Nothing is sent to a server, and there&apos;s no account to create.</li>
          <li>Using another device or browser? Your progress there starts fresh.</li>
          <li>The Study Country Matcher uses our dated, fact-checked study abroad guides, so you always know how current the information is.</li>
        </ul>
      </section>
    </div>
  );
}
