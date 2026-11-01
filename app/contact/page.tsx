import Link from "next/link";
import ContactForm from "@/components/ContactForm";

const CONTACT_EMAIL = "nishaglobaleducation@gmail.com";

export const metadata = {
  title: "Contact | Nishaglobal Education",
  description:
    "Contact Nishaglobal Education about IELTS and TOEFL practice tests, the free AI Skills course, study abroad guidance, careers, partnerships and advertising. We reply within 3 working days.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/contact",
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
});

const quickFacts = [
  ["⏱️", "Reply within 3 working days"],
  ["🆓", "Free help, no sign-up"],
  ["🌍", "Learners in any country"],
];

const selfHelp = [
  { href: "/practice-tests", label: "IELTS, TOEFL and aviation practice tests", note: "Progress and unfinished tests are saved in your browser, so use the same device and browser to resume." },
  { href: "/ai-skills-course", label: "AI Skills for All course", note: "Free lessons for every role. Your progress is saved in this browser." },
  { href: "/study-abroad", label: "Study abroad guides", note: "Country guides for the USA, Canada, the UK, Australia and Europe." },
  { href: "/ai-interview-questions", label: "AI interview questions", note: "Practice questions and answers for AI roles." },
];

const goodToInclude = [
  "Your goal, such as a test score, a course or a country",
  "Your current class, qualification or job",
  "For a technical problem: the page, your device and browser",
];

export default function ContactPage() {
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Nishaglobal Education",
    url: "https://www.nishaglobaleducation.com",
    email: CONTACT_EMAIL,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: CONTACT_EMAIL,
        availableLanguage: ["English"],
        areaServed: "Worldwide",
      },
      {
        "@type": "ContactPoint",
        contactType: "partnerships",
        email: CONTACT_EMAIL,
        availableLanguage: ["English"],
        areaServed: "Worldwide",
      },
    ],
  };

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} />

      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-blue-500 bg-gradient-to-br from-blue-50 via-white to-white p-6 shadow-sm sm:p-8">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">Contact us</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">How can we help?</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
          Ask about our practice tests, the AI Skills course, studying abroad or your career, or get in touch about partnerships and advertising. Send a message and we&apos;ll reply by email.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2 sm:mt-5">
          {quickFacts.map(([icon, text]) => (
            <li key={text} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm">
              <span aria-hidden="true">{icon}</span>
              {text}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="site-section" aria-labelledby="form-heading">
          <h2 id="form-heading" className="text-xl font-bold text-slate-900 sm:text-2xl">
            Send us a message
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Please don&apos;t include passwords, passport numbers or other sensitive documents.
          </p>
          <ContactForm />
        </section>

        <aside className="space-y-6">
          <section className="site-card">
            <h2 className="text-lg font-semibold text-slate-900">Prefer email?</h2>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-2 inline-block break-all py-1 text-base font-semibold text-blue-700 hover:underline">
              {CONTACT_EMAIL}
            </a>
            <p className="mt-2 text-sm leading-6 text-slate-700">We reply in English, usually within 3 working days.</p>
          </section>

          <section className="site-card">
            <h2 className="text-lg font-semibold text-slate-900">Get a faster answer</h2>
            <p className="mt-1 text-sm text-slate-600">Many questions are answered here:</p>
            <ul className="mt-3 space-y-3">
              {selfHelp.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="font-semibold text-blue-700 hover:underline">
                    {item.label} →
                  </Link>
                  <p className="mt-0.5 text-sm leading-6 text-slate-600">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="site-card">
            <h2 className="text-lg font-semibold text-slate-900">Good to include</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
              {goodToInclude.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="text-base font-semibold text-slate-900">Please note</h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              We offer educational guidance only and can&apos;t guarantee admissions, visas, scholarships or jobs. Always confirm decisions with official sources. See our{" "}
              <Link href="/disclaimer" className="text-blue-700 underline">
                disclaimer
              </Link>
              .
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
