import type { Metadata } from "next";
import SeoBlogArticle from "@/components/SeoBlogArticle";

export const metadata: Metadata = {
  title: "TOEFL Speaking and Writing Practice for Beginners (2026 Format)",
  description:
    "How to practise the new TOEFL iBT Speaking and Writing tasks: Listen and Repeat, Take an Interview, Build a Sentence, Write an Email and Academic Discussion.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/blog/toefl-speaking-writing-practice-for-beginners",
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
});

export default function ToeflSpeakingWritingPracticePage() {
  return (
    <SeoBlogArticle
      badge="TOEFL speaking and writing"
      title="TOEFL Speaking and Writing Practice for Beginners (2026 Format)"
      intro="Since January 2026, TOEFL iBT Speaking and Writing use shorter, more practical tasks. The old integrated tasks are gone. This guide explains each new task, what a strong response looks like, and how to practise with a timer and your own recordings."
      sections={[
        {
          heading: "The new Speaking tasks",
          paragraphs: [
            "The Speaking section takes about 8 minutes and has two task types.",
          ],
          bullets: [
            "Listen and Repeat: you hear a sentence, then repeat it exactly. The sentences get longer, so they test listening memory, pronunciation and natural rhythm.",
            "Take an Interview: an interviewer asks you a series of questions on one topic, and you answer each one straight away, for up to about 45 seconds.",
          ],
        },
        {
          heading: "The new Writing tasks",
          paragraphs: ["The Writing section takes about 23 minutes and has three task types."],
          bullets: [
            "Build a Sentence: you put words in the right order to make a sentence that responds to what someone says. It tests grammar and word order.",
            "Write an Email: you write a short email for a practical situation, covering the points listed in the task.",
            "Write for an Academic Discussion: you read a professor's question and two classmates' posts, then add your own opinion to the discussion.",
          ],
        },
        {
          heading: "Sample prompts with strong answers",
          qaItems: [
            {
              question: "Build a Sentence: Someone asks, \"Where did you study for the exam?\" Put these words in order: with / library / I / at / studied / the / Jenny.",
              options: ["A. I studied at the library with Jenny.", "B. I the library studied with Jenny at.", "C. Studied I with at the library Jenny.", "D. With Jenny I the studied library at."],
              answer: "A. I studied at the library with Jenny.",
              explanation: "Start with the subject and verb, then add the place and the people. Read your sentence aloud in your head to check it sounds natural.",
            },
            {
              question: "Take an Interview: \"Do you prefer to study in the morning or at night? Why?\" Which answer is strongest?",
              options: [
                "A. Morning.",
                "B. I prefer the morning, because my mind is clearer after sleeping. For example, last exam period I studied from seven until lunch and felt much better prepared.",
                "C. There are many advantages and disadvantages of morning and night, and it depends on many things.",
                "D. I like night and also morning and sometimes afternoon.",
              ],
              answer: "B. I prefer the morning, because my mind is clearer after sleeping. For example, last exam period I studied from seven until lunch and felt much better prepared.",
              explanation: "Answer directly, give a reason, then a specific example. Vague, list-like answers waste your time.",
            },
          ],
        },
        {
          heading: "How to practise each task",
          bullets: [
            "Listen and Repeat: shadow short English sentences from podcasts or videos every day, copying the stress and rhythm, not just the words.",
            "Take an Interview: practise answering everyday questions out loud with a 45-second timer, using the answer, reason, example pattern.",
            "Build a Sentence: when reading, notice word order in questions, negatives and phrases of time and place.",
            "Write an Email: cover every point in the task, match your tone to the reader, and include a greeting and a closing.",
            "Academic Discussion: state your opinion in the first sentence, respond to at least one classmate's idea, and add something new.",
            "Record yourself and listen back. Most learners notice their own pauses and repeated words immediately.",
          ],
        },
        {
          heading: "Common mistakes",
          bullets: [
            "Memorising long answers that don't fit the question.",
            "Missing one of the points in an email task.",
            "Repeating a classmate's argument in the discussion instead of adding a new idea.",
            "Speaking too fast in Listen and Repeat and dropping small words such as 'the' or 'to'.",
          ],
        },
      ]}
      ctaTitle="Practise with a timer and recording"
      ctaText="Try full TOEFL Writing and Speaking practice tests in the 2026 format, with model answers and a self-check list. Your recordings stay on your device."
      ctaPrimaryHref="/practice-tests/toefl"
      ctaPrimaryLabel="Open TOEFL Practice Tests"
      ctaSecondaryHref="/blog/toefl-practice-questions-with-answers"
      ctaSecondaryLabel="TOEFL Reading and Listening Guide"
      faqs={[
        {
          question: "Are there still integrated tasks in TOEFL Speaking and Writing?",
          answer: "No. The January 2026 format replaced them with Listen and Repeat and Take an Interview (Speaking), and Build a Sentence, Write an Email and Academic Discussion (Writing).",
        },
        {
          question: "How long should my email or discussion post be?",
          answer: "Check the current ETS guidance for each task. As a practical target, about 100 words gives you enough room to cover an email or discussion post well within the time limit.",
        },
        {
          question: "How can I check my speaking without a teacher?",
          answer: "Record yourself, listen back, and compare with a model answer. Check whether you answered directly, gave a reason and example, and spoke without long pauses.",
        },
      ]}
      trustInfo={{
        author: "Nishaglobal Education editorial team",
        reviewedBy: "English proficiency and TOEFL preparation specialists",
        lastUpdated: "October 2026",
        disclaimer:
          "Task descriptions are based on the ETS TOEFL iBT test content page. Sample prompts and answers are original and not official ETS materials. Always check the current format with ETS.",
      }}
    />
  );
}
