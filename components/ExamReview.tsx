import ExamChartView from "@/components/ExamChartView";
import ExamMapView from "@/components/ExamMapView";
import { acceptedAnswers, answerText, isScored, numberedQuestions, optionsFor, type ExamTest } from "@/lib/exam";
import { isSpoken } from "@/lib/speech";

// Server-rendered copy of every passage and question in a test. The interactive
// runner only renders after hydration, so without this the content never reaches
// the HTML that search engines index. Answers stay collapsed so students can self-test.
export default function ExamReview({ title, test }: { title: string; test: ExamTest }) {
  const all = numberedQuestions(test);
  if (all.length === 0) return null;

  // schema.org Quiz markup; capped so long tests don't double the page weight.
  const quizSchema = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: title,
    educationalLevel: "Exam preparation",
    hasPart: all.filter(({ group }) => isScored(group)).slice(0, 50).map(({ group, question }) => ({
      "@type": "Question",
      eduQuestionType: group.type === "completion" ? "Fill in the blank" : "Multiple choice",
      text: question.prompt,
      acceptedAnswer: {
        "@type": "Answer",
        text: answerText(group, question),
        answerExplanation: { "@type": "Comment", text: question.explanation },
      },
    })),
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm sm:p-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(quizSchema).replace(/</g, "\\u003c") }} />
      <h2 className="text-xl font-bold text-slate-900">
        {title}: all {all.length} questions with answers
      </h2>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        Prefer to work through the test on paper? Answer the questions, then open &ldquo;Show answer&rdquo; to check.
      </p>

      {test.sections.map((section, sectionIndex) => (
        <div key={section.id} className="mt-8">
          {section.passage && (
            <details className="rounded-2xl border border-slate-200 p-4">
              <summary className="cursor-pointer font-semibold text-slate-900">
                {section.title}: {section.passage.title}
              </summary>
              <div className="mt-3 space-y-3 text-sm leading-7">
                {section.passage.paragraphs.map((paragraph, index) => (
                  <p key={index}>
                    {paragraph.label && <strong className="mr-2">{paragraph.label}</strong>}
                    {paragraph.text}
                  </p>
                ))}
              </div>
            </details>
          )}

          {section.audio && (
            <details className="rounded-2xl border border-slate-200 p-4">
              <summary className="cursor-pointer font-semibold text-slate-900">{section.title}: transcript</summary>
              <div className="mt-3 space-y-2 text-sm leading-7">
                {section.audio.script.filter(isSpoken).map((line, index) => (
                  <p key={index}>
                    <strong className="mr-1">{line.speaker}:</strong>
                    {line.text}
                  </p>
                ))}
              </div>
            </details>
          )}

          {section.groups.map((group, groupIndex) => (
            <div key={groupIndex} className="mt-4">
              <p className="text-sm font-semibold text-slate-700">{group.instructions}</p>
              {group.map && <ExamMapView map={group.map} title={group.title} />}
              {group.type === "words" && group.text && (
                <p className="mt-2 rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-800">
                  {group.text.replace(/\{\{([^}]+)\}\}/g, (_, id: string) => {
                    const question = group.questions.find((item) => item.id === id);
                    if (!question) return "";
                    return question.prompt.replace(/_+$/, "") + "_".repeat(acceptedAnswers(question)[0].length);
                  })}
                </p>
              )}
              {group.type === "matching" && group.options && !group.map && (
                <ul className="mt-2 text-sm leading-6 text-slate-600">
                  {group.options.map((option) => (
                    <li key={option.id}>
                      <strong className="mr-2">{option.id}</strong>
                      {option.text}
                    </li>
                  ))}
                </ul>
              )}
              <ol className="mt-3 space-y-3">
                {all
                  .filter((item) => item.sectionIndex === sectionIndex && item.group === group)
                  .map(({ number, question }) => (
                    <li key={question.id} className="rounded-2xl border border-slate-200 p-4">
                      <h3 className="font-semibold leading-7 text-slate-900">
                        <span className="mr-2 text-slate-500">Q{number}.</span>
                        {question.task?.hidePrompt ? "Listen and repeat the sentence." : question.prompt.split("\n\n")[0]}
                      </h3>
                      {!question.task?.hidePrompt &&
                        question.prompt
                          .split("\n\n")
                          .slice(1)
                          .map((paragraph, index) => (
                            <p key={index} className="mt-1 text-sm leading-7 text-slate-700">
                              {paragraph}
                            </p>
                          ))}
                      {question.task?.cueCard && (
                        <ul className="mt-2 list-disc pl-6 text-sm leading-7 text-slate-700">
                          {question.task.cueCard.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      )}
                      {question.task?.chart && <ExamChartView chart={question.task.chart} />}
                      {group.type === "build" && (
                        <p className="mt-1 text-sm text-slate-600">Words: {(question.options ?? []).map((tile) => tile.text).join(" / ")}</p>
                      )}
                      {group.type === "mcq" && (
                        <ul className="mt-2 grid gap-1 text-sm leading-6 text-slate-700 sm:grid-cols-2">
                          {optionsFor(group, question).map((option) => (
                            <li key={option.id}>
                              <strong className="mr-1">{option.id}.</strong>
                              {option.text}
                            </li>
                          ))}
                        </ul>
                      )}
                      <details className="mt-3 rounded-xl border border-slate-200 p-3 text-sm leading-7">
                        <summary className="cursor-pointer font-semibold text-blue-700">Show answer</summary>
                        {question.task && !isScored(group) ? (
                          <div className="mt-2 space-y-2 text-slate-700">
                            {question.task.hidePrompt && question.task.spoken && (
                              <p className="text-slate-900">
                                <strong>Sentence: {question.task.spoken.text}</strong>
                              </p>
                            )}
                            <p className="font-semibold text-slate-900">Model answer</p>
                            {question.task.modelAnswer.map((paragraph, index) => (
                              <p key={index}>{paragraph}</p>
                            ))}
                          </div>
                        ) : (
                          <>
                            <p className="mt-2 text-slate-900">
                              <strong>Answer: {answerText(group, question)}</strong>
                            </p>
                            <p className="mt-1 text-slate-600">{question.explanation}</p>
                          </>
                        )}
                      </details>
                    </li>
                  ))}
              </ol>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
