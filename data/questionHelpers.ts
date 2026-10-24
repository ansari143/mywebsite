import type { PracticeQuestion } from "@/data/practiceTests";

export function createQuestion(
  id: string,
  question: string,
  options: [string, string, string, string],
  correctAnswer: "A" | "B" | "C" | "D",
  explanation: string,
  topic: string,
  difficulty: "easy" | "medium" | "hard"
): PracticeQuestion {
  // Options are written with the correct one anywhere; it is then moved to a position
  // derived from the id, so correct answers spread evenly across A–D.
  const correct = options["ABCD".indexOf(correctAnswer)];
  const others = options.filter((_, index) => index !== "ABCD".indexOf(correctAnswer));
  const target = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 4;
  const ordered = [...others.slice(0, target), correct, ...others.slice(target)];
  return {
    id,
    question,
    options: ordered.map((text, index) => ({ id: "ABCD"[index] as "A" | "B" | "C" | "D", text })),
    correctAnswer: "ABCD"[target] as "A" | "B" | "C" | "D",
    explanation,
    topic,
    difficulty,
  };
}
