import Link from "next/link";
import type { ReactNode } from "react";

export const metadata = {
  title: "Terms & Conditions | Nishaglobal Education",
  description:
    "The terms for using Nishaglobal Education: free practice tests, guides and courses, acceptable use, intellectual property, disclaimers and liability.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/terms-and-conditions",
  },
};

const EFFECTIVE_DATE = "October 26, 2026";
const EMAIL = "nishaglobaleducation@gmail.com";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2>{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function TermsAndConditionsPage() {
  const termsSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Terms & Conditions",
    description: metadata.description,
    url: "https://www.nishaglobaleducation.com/terms-and-conditions",
    dateModified: "2026-10-26",
    isPartOf: { "@type": "WebSite", name: "Nishaglobal Education", url: "https://www.nishaglobaleducation.com" },
  };

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(termsSchema) }} />

      <header className="site-section">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
          Legal
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Terms & Conditions</h1>
        <p className="mt-3 text-sm text-slate-500">Effective date: {EFFECTIVE_DATE}</p>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">
          These terms apply when you use <span className="whitespace-nowrap">nishaglobaleducation.com</span> and the
          installable app (together, the &quot;service&quot;). By using the service, you agree to them. If you do not agree,
          please do not use the service.
        </p>
      </header>

      <div className="site-section">
        <div className="article-prose mx-auto max-w-[68ch] text-[17px] leading-8 text-slate-800 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_li+li]:mt-2 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
          <Section id="service" title="1. The service">
            <p>
              Nishaglobal Education provides free practice tests (IELTS, TOEFL, AI skills and aviation), daily practice,
              interview questions, articles, guides and video courses, for education and general information. You do not need
              an account. Your progress is saved only in your own browser, as explained in our{" "}
              <Link href="/privacy-policy" className="text-blue-700 hover:underline">Privacy Policy</Link>.
            </p>
          </Section>

          <Section id="eligibility" title="2. Who can use the service">
            <p>
              The service is meant for students and adults. If you are under 18, or under the age of majority where you live,
              please use it with the permission of a parent or guardian. Children under 13 should use it only with a parent or
              guardian.
            </p>
          </Section>

          <Section id="no-advice" title="3. Information only, no professional advice">
            <p>
              Our content is general information. It is not legal, immigration, financial, medical or professional career
              advice, and it does not create any advisory or client relationship, including when you contact us.
            </p>
            <p>
              Practice test scores and band estimates are rough guides for self-study. They are not official scores and do not
              predict your result in a real exam. Test formats, fees, visa rules, salaries and other details change, so always
              check official sources, such as test providers, universities and government websites, before making decisions.
            </p>
          </Section>

          <Section id="no-guarantee" title="4. No guarantee of outcomes">
            <p>We do not guarantee any of the following, whatever content or tests you use:</p>
            <ul>
              <li>a particular score in IELTS, TOEFL or any other test;</li>
              <li>admission to any school, college or university;</li>
              <li>a visa, permit or immigration outcome;</li>
              <li>a scholarship or financial aid;</li>
              <li>a job, job offer, salary or promotion;</li>
              <li>passing any licensing, certification or recruitment process.</li>
            </ul>
          </Section>

          <Section id="acceptable-use" title="5. Acceptable use">
            <p>You may use the service for your own learning, and teachers may share links to it with their students. You agree not to:</p>
            <ul>
              <li>copy, republish or sell our tests, questions, answers or articles, or present them as your own;</li>
              <li>scrape or download the service in bulk using bots, crawlers or other automated tools, except search engines indexing public pages;</li>
              <li>try to break, overload or gain unauthorised access to the service or its systems;</li>
              <li>upload or send malicious code, spam or unlawful content through the contact form or otherwise;</li>
              <li>use the service in a way that breaks the law or harms other people.</li>
            </ul>
            <p>We may limit or block access for anyone who breaks these terms or misuses the service.</p>
          </Section>

          <Section id="ip" title="6. Our content and intellectual property">
            <p>
              The practice tests, questions, model answers, articles, course materials, design and branding of Nishaglobal
              Education are original and belong to us, except where they belong to others as described below. We give you a
              personal, non-transferable permission to view and use them for your own learning. Any other use, such as copying,
              republishing or commercial use, needs our written permission.
            </p>
            <p>
              Trademarks, logos and names of other organisations belong to their owners. IELTS is a registered trademark of the
              University of Cambridge, the British Council and IDP Education Australia. TOEFL and TOEFL iBT are registered
              trademarks of ETS. We use these names only to describe the tests our original practice material prepares for. We
              are not affiliated with, endorsed or approved by these organisations.
            </p>
          </Section>

          <Section id="feedback" title="7. Messages and feedback you send us">
            <p>
              When you contact us, we use your details to reply, as described in our Privacy Policy. If you send suggestions or
              feedback about the service, you agree that we may use them to improve the service without any obligation to you.
              Please do not send confidential or sensitive information.
            </p>
          </Section>

          <Section id="third-parties" title="8. Ads, links and third-party services">
            <p>
              The service shows ads from Google AdSense if you accept advertising cookies. Ads, sponsored content and links to
              other websites, such as course platforms, universities and official portals, are not endorsements, and we are not
              responsible for their content, products or practices.
            </p>
            <p>
              Course videos are embedded from YouTube and are subject to YouTube&apos;s terms when you play them. The contact form
              is processed by Formspree. Your use of third-party services is governed by their own terms and policies.
            </p>
          </Section>

          <Section id="availability" title="9. Availability and changes to the service">
            <p>
              The service is free. We may add, change, suspend or remove any feature or content at any time, without notice. We
              do not guarantee that the service will always be available, uninterrupted or error-free. Progress and answers
              saved in your browser can be lost if browser data is cleared or the app is removed.
            </p>
          </Section>

          <Section id="disclaimer" title="10. Disclaimer of warranties">
            <p>
              The service is provided &quot;as is&quot; and &quot;as available&quot;. To the extent the law allows, we make no
              promises or warranties of any kind, express or implied, about the service, including that content is complete,
              accurate or up to date, or that it is fit for a particular purpose. See also our{" "}
              <Link href="/disclaimer" className="text-blue-700 hover:underline">Disclaimer</Link>.
            </p>
          </Section>

          <Section id="liability" title="11. Limitation of liability">
            <p>
              To the extent the law allows, Nishaglobal Education is not liable for any indirect, incidental or consequential
              loss, or for any loss arising from your reliance on the service&apos;s content, including application or test
              outcomes, visa decisions, lost opportunities, financial loss, lost data, or the actions of third parties.
            </p>
            <p>
              Nothing in these terms limits or excludes any liability that cannot be limited or excluded by law, such as
              liability for death or personal injury caused by negligence, or for fraud, and nothing affects your rights as a
              consumer under the law of the country where you live.
            </p>
          </Section>

          <Section id="law" title="12. Governing law">
            <p>
              These terms are governed by the laws that apply where Nishaglobal Education is operated. If you live in a country
              that gives you the right to use its own laws or courts for consumer disputes, you keep that right. Before taking
              any formal step, please contact us so we can try to resolve the issue.
            </p>
          </Section>

          <Section id="changes" title="13. Changes to these terms">
            <p>
              We may update these terms from time to time. The effective date at the top shows the latest version. If we make a
              significant change, we will show a notice on the website. Using the service after an update means you accept the
              updated terms.
            </p>
          </Section>

          <Section id="general" title="14. General">
            <p>
              If any part of these terms is found invalid or unenforceable, the rest stays in effect. If we do not enforce a
              term straight away, we can still enforce it later. These terms, together with our Privacy Policy and Disclaimer,
              are the whole agreement between you and us about the service.
            </p>
          </Section>

          <Section id="contact" title="15. Contact">
            <p>
              Questions about these terms: <a href={`mailto:${EMAIL}`} className="text-blue-700 hover:underline">{EMAIL}</a>, or use
              our{" "}
              <Link href="/contact" className="text-blue-700 hover:underline">
                contact page
              </Link>
              .
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}
