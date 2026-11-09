import Link from "next/link";
import type { ReactNode } from "react";
import { CookieSettingsButton } from "@/components/ConsentManager";

export const metadata = {
  title: "Privacy Policy | Nishaglobal Education",
  description:
    "How Nishaglobal Education handles your information: what we collect, what stays on your device, cookies and advertising, your rights and how to contact us.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/privacy-policy",
  },
};

const EFFECTIVE_DATE = "November 8, 2026";
const EMAIL = "nishaglobaleducation@gmail.com";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2>{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const storage = [
  ["nishaglobal-consent", "Nishaglobal (your browser)", "Remembers your cookie choice", "Until you change it or clear site data"],
  ["ng-practice-progress-v1", "Nishaglobal (your browser)", "Tests you have started and finished, with your scores", "Until you clear site data"],
  ["ng-test-draft-v1:…", "Nishaglobal (your browser)", "Answers to an unfinished test, so you can continue later", "Deleted when you submit or start over; expires after 30 days"],
  ["nge_daily_streak_…", "Nishaglobal (your browser)", "Your daily practice streak", "Until you clear site data"],
  ["home-featured-video, home-featured-video-seen", "Nishaglobal (your browser)", "Which course lesson to show on the home page", "Until you clear site data"],
  ["Offline copies (service worker cache)", "Nishaglobal (your browser)", "Pages and tests you have opened, so they work offline", "Replaced as you browse; until you clear site data"],
  ["Google advertising cookies (for example __gads, __gpi)", "Google", "Showing and measuring ads", "Only after you choose Accept; up to about 13 months"],
  ["YouTube cookies", "Google", "Playing course videos", "Only after you press play on a video"],
];

export default function PrivacyPolicyPage() {
  const privacySchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Privacy Policy",
    description: metadata.description,
    url: "https://www.nishaglobaleducation.com/privacy-policy",
    dateModified: "2026-11-08",
    isPartOf: { "@type": "WebSite", name: "Nishaglobal Education", url: "https://www.nishaglobaleducation.com" },
  };

  return (
    <div className="site-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(privacySchema) }} />

      <header className="site-section">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
          Legal & Privacy
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-sm text-slate-500">Effective date: {EFFECTIVE_DATE}</p>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">
          This policy explains what information Nishaglobal Education collects when you use{" "}
          <span className="whitespace-nowrap">nishaglobaleducation.com</span> and the installable app, what stays only on your
          device, how advertising and cookies work, and the choices and rights you have.
        </p>
      </header>

      <div className="site-section">
        <div className="article-prose mx-auto max-w-[68ch] text-[17px] leading-8 text-slate-800 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_li+li]:mt-2 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-base">
            <p className="font-semibold text-slate-900">The short version</p>
            <ul className="mt-2">
              <li>You do not need an account. Practice tests, scores and progress are saved only in your own browser.</li>
              <li>Speaking recordings never leave your device.</li>
              <li>We collect personal information only when you contact us.</li>
              <li>We do not store Ask Nisha chats; a chat ends when you close the tab.</li>
              <li>Ads are loaded only if you choose Accept, and you can change your choice at any time.</li>
              <li>We do not sell your personal information.</li>
            </ul>
          </div>

          <Section id="who-we-are" title="Who we are">
            <p>
              Nishaglobal Education is an independent education website offering free IELTS, TOEFL, AI skills and aviation
              practice tests, guides and courses. We are responsible for the personal information described in this policy.
              You can contact us at <a href={`mailto:${EMAIL}`} className="text-blue-700 hover:underline">{EMAIL}</a>.
            </p>
          </Section>

          <Section id="what-we-collect" title="Information we collect">
            <p>
              <strong>When you contact us.</strong> The contact form asks for your name, email address, country, the role that
              best describes you, a subject and your message. The form is processed by our form provider, Formspree, which
              forwards it to us by email. If you email us directly, we receive your email address and message.
            </p>
            <p>
              <strong>Website analytics.</strong> We use Vercel Web Analytics to count page views and a few actions: finishing a
              practice test, finishing or sharing daily practice, choosing a suggested next test, and playing a course video.
              It does not use cookies, does not store IP addresses and does not identify individual visitors. It records
              details such as the page, the referring site, the country, and the browser, operating system and device type.
            </p>
            <p>
              <strong>Hosting and security logs.</strong> Our website is hosted by Vercel. Like any web host, Vercel processes
              technical information such as your IP address, browser and the pages requested, so the site can be delivered and
              protected from misuse. These logs are kept for a limited period.
            </p>
            <p>
              <strong>Advertising.</strong> If you choose Accept on our cookie banner, Google AdSense is loaded to show ads.
              Google and its partners may then use cookies and similar technologies to show ads based on your visits to this
              and other websites, and to measure them. If you choose Decline, the AdSense code is not loaded at all.
            </p>
            <p>
              <strong>When you use Ask Nisha.</strong> Our learning assistant answers using the website&apos;s own lessons.
              What you type is processed by our host, Vercel, only to answer you, and is not stored: the chat exists only in
              your open browser tab and ends when you close it. Please do not type personal or sensitive information into the
              chat.
            </p>
            <p>
              <strong>AI answers.</strong> When AI answers are available, your question, recent messages in the same chat and
              excerpts from our lessons are sent to OpenAI to write the reply. We ask OpenAI not to store them. OpenAI does not
              use them to train its models, but may keep them for up to 30 days to detect abuse. Do not type personal or
              sensitive information into the chat.
            </p>
            <p>
              <strong>Course videos.</strong> Videos are embedded from YouTube in privacy-enhanced mode. Nothing is loaded from
              YouTube until you press play. After that, YouTube (Google) may set cookies and collect information under its own
              privacy policy.
            </p>
          </Section>

          <Section id="on-your-device" title="What stays on your device">
            <p>Many features work without sending anything to us. This information is stored only in your browser:</p>
            <ul>
              <li>Your practice test progress and scores, unfinished test answers, and your daily practice streak.</li>
              <li>Your cookie choice.</li>
              <li>Copies of pages and tests you have opened, so the site and the installed app work offline.</li>
            </ul>
            <p>
              <strong>Microphone and recordings.</strong> Speaking tasks ask for microphone access only when you press Record.
              Recordings stay on your device for you to play back and are never uploaded. Listening audio is produced by your
              device&apos;s built-in voices.
            </p>
            <p>
              You can delete all of this at any time by clearing this website&apos;s data in your browser settings, or by
              uninstalling the app.
            </p>
          </Section>

          <Section id="cookies" title="Cookies and similar storage">
            <p>
              We use browser storage for the features above. Advertising cookies are set only after you choose Accept. You can
              change your choice at any time:
            </p>
            <p>
              <CookieSettingsButton className="site-btn-secondary px-5 py-2.5" />
            </p>
            <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-[15px] leading-6">
                <thead className="bg-slate-50">
                  <tr>
                    {["Name", "Set by", "Purpose", "How long"].map((header) => (
                      <th key={header} className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {storage.map((row) => (
                    <tr key={row[0]} className="border-b border-slate-100 last:border-0">
                      {row.map((cell, index) => (
                        <td key={index} className="px-4 py-3 align-top">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-5">
              You can also manage personalised ads from Google at{" "}
              <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
                Google Ad Settings
              </a>{" "}
              and read how Google uses information from sites that use its services at{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
                policies.google.com
              </a>
              .
            </p>
          </Section>

          <Section id="how-we-use" title="How we use information and our legal bases">
            <ul>
              <li>
                <strong>To reply to your enquiries</strong>, because you asked us to (and our legitimate interest in answering
                questions about our content).
              </li>
              <li>
                <strong>To understand which pages and tests are useful and improve them</strong>, using anonymous analytics
                (legitimate interest).
              </li>
              <li>
                <strong>To answer your questions in Ask Nisha</strong>, because you asked (legitimate interest in providing
                the learning assistant).
              </li>
              <li>
                <strong>To keep the website secure and working</strong>, using hosting logs (legitimate interest).
              </li>
              <li>
                <strong>To show ads that keep the site free</strong>, only with your consent, which you can withdraw at any time
                in Cookie settings.
              </li>
            </ul>
            <p>We do not use your information for automated decisions that have legal or similarly significant effects on you.</p>
          </Section>

          <Section id="sharing" title="Who we share information with">
            <p>We do not sell your personal information. We share it only with service providers that help run the site:</p>
            <ul>
              <li><strong>Vercel</strong>: website hosting and anonymous analytics.</li>
              <li><strong>Formspree</strong>: processing the contact form.</li>
              <li><strong>OpenAI</strong>: writing AI answers in Ask Nisha, when AI answers are available.</li>
              <li><strong>Google</strong>: advertising (only after you choose Accept) and YouTube videos (only when you press play).</li>
            </ul>
            <p>
              We may also disclose information if required by law or to protect the rights and safety of our users or the site.
            </p>
          </Section>

          <Section id="transfers" title="International transfers">
            <p>
              Our providers may process information outside your country, including in the United States. Where the law
              requires it, they use recognised safeguards such as the European Commission&apos;s Standard Contractual Clauses.
            </p>
          </Section>

          <Section id="retention" title="How long we keep information">
            <ul>
              <li>Contact messages: while we handle your enquiry and any follow-up, and normally no longer than two years.</li>
              <li>
                Ask Nisha chats: not stored by us; a chat ends when you close the browser tab. For AI answers, OpenAI may keep
                messages for up to 30 days to detect abuse.
              </li>
              <li>Analytics: aggregated, anonymous counts with no personal identifiers.</li>
              <li>Hosting logs: for a limited period set by our host for security and troubleshooting.</li>
              <li>Information stored in your browser: until you clear it, as described above.</li>
            </ul>
          </Section>

          <Section id="your-rights" title="Your rights and choices">
            <p>Depending on where you live, you may have the right to:</p>
            <ul>
              <li>ask for a copy of the personal information we hold about you;</li>
              <li>ask us to correct or delete it;</li>
              <li>object to or restrict how we use it, or ask to receive it in a portable format;</li>
              <li>withdraw your consent to advertising cookies at any time, using Cookie settings.</li>
            </ul>
            <p>
              <strong>EEA, UK and Switzerland.</strong> You can also complain to your local data protection authority, although
              we would appreciate the chance to resolve your concern first.
            </p>
            <p>
              <strong>United States.</strong> We do not sell personal information for money. Advertising cookies may count as
              &quot;selling&quot; or &quot;sharing&quot; for targeted advertising under some state laws, such as California&apos;s.
              You can opt out by choosing Decline in Cookie settings. We also treat a Global Privacy Control signal from your
              browser as an opt-out, and do not load advertising for that browser.
            </p>
            <p>
              To make a request, email <a href={`mailto:${EMAIL}`} className="text-blue-700 hover:underline">{EMAIL}</a>. We
              will reply within one month and may ask you to confirm your identity. Because we hold so little information,
              there is often nothing to return beyond any messages you sent us.
            </p>
          </Section>

          <Section id="children" title="Children">
            <p>
              Our content is meant for students and adults and is not directed at children under 13. We do not knowingly collect
              personal information from children under 13. If you believe a child has sent us personal information, for
              example through the contact form, please contact us and we will delete it. Younger students should use the site
              with a parent or guardian, and in the EEA and UK users under 16 should ask a parent or guardian before accepting
              advertising cookies.
            </p>
          </Section>

          <Section id="security" title="Security">
            <p>
              The site is served only over HTTPS, and we keep the information we collect to a minimum. No online service can be
              completely secure, so please do not send sensitive personal information through the contact form.
            </p>
          </Section>

          <Section id="links" title="Links to other websites">
            <p>
              Our guides link to official and third-party websites, such as test providers, universities and course platforms.
              Their privacy practices are their own, so please review their policies.
            </p>
          </Section>

          <Section id="changes" title="Changes to this policy">
            <p>
              We update this policy when our services or the law change. The effective date at the top shows the latest version.
              If we make a significant change, we will show a notice on the website.
            </p>
          </Section>

          <Section id="contact" title="Contact">
            <p>
              Questions or requests about privacy: <a href={`mailto:${EMAIL}`} className="text-blue-700 hover:underline">{EMAIL}</a>, or
              use our{" "}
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
