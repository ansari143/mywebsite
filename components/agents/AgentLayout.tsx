import Link from "next/link";
import { AGENTS_PATH, JOURNEY, type Agent } from "@/data/agents";

/** Test → weak spots → plan → practise → retest, linking the agents into one journey. */
export function JourneyStrip({ current }: { current?: string }) {
  return (
    <nav aria-label="Learning journey" className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Your learning journey</p>
      <ol className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        {JOURNEY.map((item, index) => (
          <li key={item.step} className="flex items-center gap-2">
            <Link
              href={item.href}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium ${
                current === item.step ? "border-violet-400 bg-violet-50 text-violet-900" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300"
              }`}
              aria-current={current === item.step ? "step" : undefined}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.step}
            </Link>
            {index < JOURNEY.length - 1 && (
              <span className="text-slate-400" aria-hidden="true">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function AgentHero({ agent }: { agent: Agent }) {
  return (
    <section className="rounded-3xl border border-slate-200 border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm sm:p-8">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <Link href={AGENTS_PATH} className="text-blue-700 hover:underline">
          Live Useful Agents
        </Link>{" "}
        <span aria-hidden="true">›</span> {agent.name}
      </nav>
      <h1 className="mt-3 flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        <span aria-hidden="true">{agent.icon}</span>
        {agent.name}
      </h1>
      <p className="mt-2 text-lg font-semibold text-violet-800">{agent.tagline}</p>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">{agent.description}</p>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-900">
        <span aria-hidden="true">🔒</span> Free · No sign-up · Your data stays on this device
      </p>
    </section>
  );
}
