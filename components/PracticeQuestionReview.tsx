import type { PracticeQuestion } from "@/data/practiceTests";

type ReviewQuestion = {
  id: string;
  text: string;
  options: { id: string; text: string }[];
  correct: string;
  explanation: string;
};

export function fromPracticeQuestions(questions: PracticeQuestion[]): ReviewQuestion[] {
  return questions.map((q) => ({
    id: q.id,
    text: q.question,
    options: q.options,
    correct: q.correctAnswer,
    explanation: q.explanation,
  }));
}

// Server-rendered list of every question in a set. The interactive quiz shows one
// question at a time after hydration, so without this the questions never reach the
// HTML that search engines index. Answers stay collapsed so students can self-test.
export default function PracticeQuestionReview({
  title,
  questions,
}: {
  title: string;
  questions: ReviewQuestion[];
}) {
  if (questions.length === 0) return null;

  // schema.org Quiz markup; capped so 40-question sets don't double the page weight.
  const quizSchema = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: title,
    educationalLevel: "Exam preparation",
    hasPart: questions.slice(0, 50).map((q) => ({
      "@type": "Question",
      eduQuestionType: "Multiple choice",
      text: q.text,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.options.find((opt) => opt.id === q.correct)?.text ?? q.correct,
        answerExplanation: { "@type": "Comment", text: q.explanation },
      },
      suggestedAnswer: q.options
        .filter((opt) => opt.id !== q.correct)
        .map((opt) => ({ "@type": "Answer", text: opt.text })),
    })),
  };

  return (
    <section className="rounded-3xl border border-slate-700 bg-[#111827] p-6 shadow-sm sm:p-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(quizSchema).replace(/</g, "\\u003c") }} />
      <h2 className="text-xl font-bold text-white">
        {title}: all {questions.length} questions with answers
      </h2>
      <p className="mt-2 text-sm leading-7 text-slate-300">
        Try each question first, then open &ldquo;Show answer&rdquo; to check the correct option and explanation.
      </p>

      <ol className="mt-6 space-y-5">
        {questions.map((q, index) => (
          <li key={q.id} className="rounded-2xl border border-slate-700 bg-[#0b1220] p-5">
            <h3 className="font-semibold leading-7 text-white">
              <span className="mr-2 text-slate-300">Q{index + 1}.</span>
              {q.text}
            </h3>

            <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-300 sm:grid-cols-2">
              {q.options.map((opt) => (
                <li key={opt.id}>
                  <span className="mr-1 font-semibold text-white">{opt.id}.</span>
                  {opt.text}
                </li>
              ))}
            </ul>

            <details className="mt-4 rounded-xl border border-slate-700 p-3 text-sm leading-7">
              <summary className="cursor-pointer font-semibold text-blue-700">Show answer</summary>
              <p className="mt-2 text-white">
                <strong>Correct answer: {q.correct}.</strong>{" "}
                {q.options.find((opt) => opt.id === q.correct)?.text}
              </p>
              <p className="mt-1 text-slate-300">{q.explanation}</p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
