import type { Metadata } from "next";
import SeoBlogArticle from "@/components/SeoBlogArticle";

export const metadata: Metadata = {
  title: "Free TOEFL Practice Questions with Answers (2026 Format)",
  description:
    "Sample TOEFL iBT questions in the new January 2026 format, with answers: Complete the Words, Read in Daily Life, Academic Passage and Listen and Choose a Response.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/blog/toefl-practice-questions-with-answers",
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
});

export default function ToeflPracticeQuestionsPage() {
  return (
    <SeoBlogArticle
      badge="TOEFL practice guide"
      title="Free TOEFL Practice Questions with Answers (2026 Format)"
      intro="The TOEFL iBT changed in January 2026. Every section has new task types, Reading and Listening now adapt to your level, and scores are reported on a 1–6 scale. This guide explains the new format and walks through a sample question of each new Reading and Listening task type, with answers."
      sections={[
        {
          heading: "What changed in January 2026",
          paragraphs: [
            "The new TOEFL iBT takes about two hours. Reading and Listening are multistage adaptive: partway through each section, the test adjusts to how well you are doing. Speaking and Writing use new, shorter tasks, and the old integrated speaking and writing tasks are gone.",
            "Scores are now reported on a 1–6 band scale for each section, with an overall band that is the average of the four. During a two-year transition, ETS also reports a comparable score on the old 0–120 scale.",
          ],
          bullets: [
            "Reading (about 30 minutes): Complete the Words, Read in Daily Life, Read an Academic Passage.",
            "Listening (about 29 minutes): Listen and Choose a Response, Listen to a Conversation, Listen to an Announcement, Listen to an Academic Talk.",
            "Writing (about 23 minutes): Build a Sentence, Write an Email, Write for an Academic Discussion.",
            "Speaking (about 8 minutes): Listen and Repeat, Take an Interview.",
          ],
        },
        {
          heading: "Sample questions in the new format",
          qaItems: [
            {
              question:
                "Complete the Words: 'Merchants who traded over long dist_____ found that carrying heavy coins was difficult.' Complete the word.",
              options: ["A. distances", "B. districts", "C. distinct", "D. distress"],
              answer: "A. distances",
              explanation:
                "In the real task you type only the missing letters (here 'ances'). Context ('traded over long ...') and the number of missing letters both point to 'distances'.",
            },
            {
              question:
                "Read in Daily Life: A notice says the laundry room will close on Tuesday and Wednesday, and residents may use the laundry room in another hall instead. What is the main purpose of the notice?",
              options: [
                "A. To announce new opening hours",
                "B. To tell residents about a temporary closure and an alternative",
                "C. To ask residents to pay for repairs",
                "D. To advertise new machines",
              ],
              answer: "B. To tell residents about a temporary closure and an alternative",
              explanation:
                "Daily-life texts are short notices, emails and messages. Purpose questions ask why the text was written, so look at its opening and what it asks the reader to do.",
            },
            {
              question:
                "Read an Academic Passage: 'Migrating birds need to refuel frequently, and by landing at dawn they can spend the whole day searching for insects and seeds.' The word 'refuel' is closest in meaning to:",
              options: ["A. rest", "B. eat again", "C. change direction", "D. fly higher"],
              answer: "B. eat again",
              explanation:
                "Vocabulary questions are answered from context: the next words describe searching for food, so 'refuel' means eating to restore energy.",
            },
            {
              question:
                "Listen and Choose a Response: You hear, 'Would you mind closing the window? It's getting cold.' Choose the best response.",
              options: ["A. No, I didn't open it.", "B. Not at all.", "C. It's colder outside.", "D. The window was broken last week."],
              answer: "B. Not at all.",
              explanation:
                "'Would you mind...?' is a polite request, and 'Not at all' means 'I don't mind, I'll do it'. These items test how naturally you understand everyday spoken English.",
            },
          ],
        },
        {
          heading: "How to prepare for the new task types",
          bullets: [
            "Complete the Words: read the whole paragraph first, then use grammar (singular or plural, verb tense) and the number of missing letters to narrow down each word.",
            "Read in Daily Life: practise with real notices, emails and signs. Questions usually ask about purpose, a specific detail, or what someone should do next.",
            "Academic passages are shorter than in the old test. Practise answering vocabulary, detail and inference questions quickly from one or two paragraphs.",
            "Listen and Choose a Response: listen for the function of the sentence (a request, an offer, a complaint, a question about time or place) rather than repeated words. Wrong options often reuse a word you heard.",
            "Conversations, announcements and talks: the questions appear after the recording, so take brief notes on purpose, key details and any changes or problems mentioned.",
          ],
        },
        {
          heading: "A simple 4-week plan",
          bullets: [
            "Week 1: learn the new task types untimed, one section at a time.",
            "Week 2: timed Reading and Listening practice tests, with a full review of every wrong answer.",
            "Week 3: Writing and Speaking task practice with a timer and a recording of yourself.",
            "Week 4: full timed practice and a final review of your weakest task type.",
          ],
        },
        {
          heading: "How this supports study-abroad planning",
          paragraphs: [
            "Universities may list their TOEFL requirement on the new 1–6 scale, the old 0–120 scale, or both. Check the exact requirement on each admissions page before booking a test date.",
          ],
        },
      ]}
      ctaTitle="Take the next step"
      ctaText="Try full TOEFL Reading and Listening practice tests in the 2026 format, with audio, a timer and explanations for every answer."
      ctaPrimaryHref="/practice-tests/toefl"
      ctaPrimaryLabel="Practise the New TOEFL Format"
      ctaSecondaryHref="/study-abroad"
      ctaSecondaryLabel="Explore Study Abroad"
      faqs={[
        {
          question: "When did the new TOEFL format start?",
          answer: "ETS introduced the updated TOEFL iBT in January 2026. Check the ETS website for the format that applies to your test date.",
        },
        {
          question: "What is a good TOEFL score on the new 1–6 scale?",
          answer:
            "It depends on the university and programme. During the transition period ETS also reports a comparable 0–120 score, which helps when a university still lists its requirement on the old scale. Always check the exact requirement on each admissions page.",
        },
        {
          question: "Is the new TOEFL shorter?",
          answer: "Yes. The new test takes about two hours, and there are no scheduled breaks.",
        },
        {
          question: "What does 'adaptive' mean for Reading and Listening?",
          answer:
            "Partway through each section, the test adjusts to your performance, so the second part may be easier or harder depending on how you did in the first.",
        },
        {
          question: "How long should I prepare?",
          answer:
            "Most students need 2 to 4 months of regular practice, depending on their current level and target score. Start by learning the new task types, then move to timed practice.",
        },
      ]}
      trustInfo={{
        author: "Nishaglobal Education editorial team",
        reviewedBy: "English proficiency and TOEFL preparation specialists",
        lastUpdated: "October 2026",
        disclaimer:
          "These practice questions are original and for self-assessment only. They are not official ETS materials. Format details are based on the ETS TOEFL iBT test content page; always verify the current format and score requirements with ETS and your universities.",
      }}
    />
  );
}
