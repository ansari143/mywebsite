import type { Metadata } from "next";
import { AgentHero, JourneyStrip } from "@/components/agents/AgentLayout";
import MistakeToMastery from "@/components/agents/MistakeToMastery";
import { AGENTS_PATH, getAgent } from "@/data/agents";

const agent = getAgent("mistake-to-mastery")!;

export const metadata: Metadata = {
  title: "Mistake-to-Mastery: practise the questions you got wrong (free)",
  description:
    "Turn wrong answers in IELTS, TOEFL, AI skills and aviation practice tests into mastered skills. See your weakest topics and re-try missed questions until you get them right. Free, no sign-up.",
  alternates: { canonical: `https://www.nishaglobaleducation.com${AGENTS_PATH}/${agent.slug}` },
};

export default function MistakeToMasteryPage() {
  return (
    <div className="site-page">
      <AgentHero agent={agent} />
      <MistakeToMastery />
      <JourneyStrip current="Find weak spots" />
      <section className="site-section-muted">
        <h2 className="text-xl font-bold text-slate-900">How it works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>Take any practice test or daily question set. Every wrong answer is saved on this device.</li>
          <li>Practise your mistakes here. Multiple-choice questions are re-asked with explanations.</li>
          <li>Get a question right twice in a row and it&apos;s mastered. Miss it again and it comes back.</li>
          <li>Questions that need a reading passage or recording are shown for review, with a link to retake the test.</li>
        </ol>
      </section>
    </div>
  );
}
