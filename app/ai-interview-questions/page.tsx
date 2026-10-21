import type { Metadata } from "next";
import Link from "next/link";
import { aiInterviewQuestionCount, aiInterviewTopics } from "@/data/aiInterviewQuestions";

const PAGE_URL = "https://www.nishaglobaleducation.com/ai-interview-questions";

export const metadata: Metadata = {
  title: `${aiInterviewQuestionCount} AI Interview Questions and Answers (2026)`,
  description:
    "AI interview questions with clear sample answers: machine learning basics, LLMs, prompt engineering, RAG, AI agents, evaluation and project questions.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "AI Interview Questions and Answers",
    description: "Sample answers for AI engineer, ML engineer and prompt engineer interviews.",
    url: PAGE_URL,
    type: "article",
  },
};

export default function AiInterviewQuestionsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: aiInterviewTopics.flatMap((topic) =>
      topic.questions.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer.join(" ") },
      })),
    ),
  };

  return (
    <div className="site-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
      />

      <section className="site-section">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
          Interview preparation
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          AI Interview Questions and Answers
        </h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600 sm:text-lg">
          {aiInterviewQuestionCount} questions that come up in AI engineer, machine learning engineer and prompt engineer
          interviews, each with a sample answer you can adapt. Read the answer, then practise saying it in your own words
          with an example from your own work.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/practice-tests/ai-skills" className="site-btn-primary px-6 py-3 text-base">
            Test yourself with AI Skills practice →
          </Link>
          <Link href="/courses/ai-agents" className="site-btn-secondary px-6 py-3 text-base">
            Free AI Agents course
          </Link>
        </div>
      </section>

      <nav aria-label="Topics" className="site-section">
        <h2 className="text-xl font-bold text-slate-900">Topics</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {aiInterviewTopics.map((topic, index) => (
            <li key={topic.slug}>
              <a
                href={`#${topic.slug}`}
                className="block h-full rounded-2xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="text-sm font-semibold text-blue-700">
                  {index + 1}. {topic.title}
                </span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">
                  {topic.questions.length} questions · {topic.summary}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {aiInterviewTopics.map((topic) => (
        <section key={topic.slug} id={topic.slug} className="site-section scroll-mt-24">
          <h2 className="text-2xl font-bold text-slate-900">{topic.title}</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">{topic.summary}</p>

          <div className="mt-6 space-y-5">
            {topic.questions.map((item) => (
              <article key={item.question} className="rounded-2xl border border-slate-200 p-5">
                <h3 className="text-lg font-semibold leading-7 text-slate-900">{item.question}</h3>
                <div className="mt-3 space-y-3 text-sm leading-7 text-slate-700 sm:text-base">
                  {item.answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {item.tip && (
                  <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-slate-700">
                    <strong className="text-slate-900">Interview tip:</strong> {item.tip}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">How to use these answers</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700 sm:text-base">
          <li>Don&apos;t memorise word for word. Interviewers notice scripted answers.</li>
          <li>Add one real example from your own projects to every answer.</li>
          <li>Practise out loud, and keep most answers under two minutes.</li>
          <li>
            Check your understanding with the{" "}
            <Link href="/practice-tests/ai-skills" className="font-semibold text-blue-700 hover:underline">
              AI Skills practice tests
            </Link>
            .
          </li>
        </ul>
      </section>
    </div>
  );
}
