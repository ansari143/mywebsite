import { notFound } from "next/navigation";
import { getTestBySlug, tests } from "@/data/tests";
import QuizClient from "./QuizClient";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return tests.map((test) => ({ slug: test.slug }));
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const test = getTestBySlug(slug);

  if (!test || test.questions.length === 0) {
    notFound();
  }

  // Strip correct answers before the questions reach the browser.
  const questions = test.questions.map(({ id, text, hi, options, topic }) => ({ id, text, hi, options, topic }));

  return <QuizClient slug={test.slug} title={test.title} questions={questions} />;
}
