export const metadata = {
  title: "Terms & Conditions | Nishaglobal Education",
  description:
    "Terms and Conditions for using Nishaglobal Education, covering website usage, career guidance, educational content, and user responsibilities.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/terms-and-conditions",
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
});

export default function TermsAndConditionsPage() {
  const effectiveDate = "October 26, 2026";

  const termsSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Terms & Conditions",
    description:
      "Terms and Conditions for using Nishaglobal Education, covering website usage, career guidance, educational content, and user responsibilities.",
    url: "https://www.nishaglobaleducation.com/terms-and-conditions",
    isPartOf: {
      "@type": "WebSite",
      name: "Nishaglobal Education",
      url: "https://www.nishaglobaleducation.com",
    },
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(termsSchema) }}
      />

      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Terms & Conditions
        </h1>

        <p className="mt-2 text-sm font-medium text-slate-600">Effective date: {effectiveDate}</p>

        <div className="mt-6 space-y-5 text-sm leading-7 text-slate-900 sm:text-base">

  <p>
    By accessing or using Nishaglobal Education, you agree to these Terms & Conditions.
    If you do not agree with any part of these terms, please discontinue use of the website.
  </p>

  <h2 className="font-semibold text-slate-900">Purpose of the Website</h2>
  <p>
    Nishaglobal Education is a global education platform providing practice tests, AI skills content,
    study abroad information, educational resources, blog articles, and skill-based content.
    The platform is designed for informational and educational purposes only.
  </p>

  <h2 className="font-semibold text-slate-900">No Professional Advice</h2>
  <p>
    The content provided on this website does not constitute professional, legal, financial,
    immigration, or academic counseling advice. Users should always verify information
    from official sources or consult qualified professionals before making decisions.
  </p>

  <h2 className="font-semibold text-slate-900">No Guarantee of Outcome</h2>
  <p>
    All content including practice tests, recommendations, country guides, eligibility criteria,
    fee estimates, salary examples, scholarships, and blog content is provided for guidance only.
  </p>

  <ul className="list-disc ml-6">
    <li>Admission to any institution</li>
    <li>Visa approval or immigration outcomes</li>
    <li>Scholarships or financial aid</li>
    <li>Job placement or salary levels</li>
    <li>Licensing or certification success</li>
  </ul>

  <h2 className="font-semibold text-slate-900">User Responsibility</h2>
  <p>
    Users are responsible for verifying all critical information through official sources
    such as universities, government websites, embassies, and authorized institutions
    before making academic, financial, or career decisions.
  </p>

  <h2 className="font-semibold text-slate-900">Use of Practice Tests and Content</h2>
  <p>
    Practice tests and recommendations are designed to provide general insights based on user input.
    These results are not definitive evaluations and should not be treated as guaranteed outcomes.
  </p>

  <h2 className="font-semibold text-slate-900">Blog and Content Usage</h2>
  <p>
    Blog articles, guides, and educational content are intended to provide general awareness.
    Content may not always reflect the latest policy changes or personal circumstances.
  </p>

  <h2 className="font-semibold text-slate-900">User Conduct</h2>
  <p>
    Users agree not to misuse the website, attempt unauthorized access, submit false information,
    or engage in activities that may harm the platform or other users.
  </p>

  <h2 className="font-semibold text-slate-900">Global Use</h2>
  <p>
    This website is accessible worldwide. Users are responsible for complying with local laws,
    regulations, and eligibility requirements in their respective countries.
  </p>

  <h2 className="font-semibold text-slate-900">Contact and Communication</h2>
  <p>
    When you submit information through forms or email, you agree that we may use your details
    to respond to enquiries or provide guidance. This does not establish any formal advisory,
    consulting, or contractual relationship.
  </p>

  <h2 className="font-semibold text-slate-900">Accuracy of Information</h2>
  <p>
    While we aim to provide accurate and useful information, requirements, fees, visa rules,
    and career opportunities may change over time. We do not guarantee completeness or accuracy at all times.
  </p>

  <h2 className="font-semibold text-slate-900">Advertisements and Third-Party Content</h2>
  <p>
    The website may display advertisements or sponsored content (including Google AdSense).
    These do not represent endorsements, guarantees, or official partnerships unless explicitly stated.
  </p>

  <h2 className="font-semibold text-slate-900">Intellectual Property</h2>
  <p>
    All content including text, design, branding, and educational materials belongs to Nishaglobal Education.
    Unauthorized reproduction, distribution, or copying is prohibited.
  </p>

  <h2 className="font-semibold text-slate-900">External Links</h2>
  <p>
    The website may include links to external websites. We are not responsible for the content,
    policies, or services of third-party platforms.
  </p>

  <h2 className="font-semibold text-slate-900">Suspension or Access Restriction</h2>
  <p>
    We reserve the right to limit, suspend, or block access to this website if we reasonably
    believe a user is misusing the platform, attempting unauthorized access, or violating these terms.
  </p>

  <h2 className="font-semibold text-slate-900">Free Service and Availability</h2>
  <p>
    The website and the installable app are provided free of charge and &quot;as is&quot;. We may change, suspend or
    remove any feature or content at any time, and we do not guarantee that the service will always be available or
    error-free. Progress and answers saved in your browser can be lost if browser data is cleared.
  </p>

  <h2 className="font-semibold text-slate-900">Trademarks</h2>
  <p>
    IELTS is a registered trademark of the University of Cambridge, the British Council and IDP Education Australia.
    TOEFL and TOEFL iBT are registered trademarks of ETS. Other names belong to their owners. Their use here describes the
    tests our original practice material prepares for and does not imply endorsement.
  </p>

  <h2 className="font-semibold text-slate-900">Limitation of Liability</h2>
  <p>
    Nishaglobal Education is not liable for any direct or indirect loss resulting from
    reliance on website content, including but not limited to application outcomes,
    visa decisions, financial losses, or third-party actions.
  </p>

  <h2 className="font-semibold text-slate-900">Privacy Policy</h2>
  <p>
    Use of this website is also governed by our Privacy Policy. Please review
    <a className="ml-1 font-medium text-blue-700 hover:underline" href="/privacy-policy">/privacy-policy</a>
    for details about data collection, usage, and user choices.
  </p>

  <h2 className="font-semibold text-slate-900">Governing Law</h2>
  <p>
    These terms are intended to apply globally to users of this website. Where local law
    requires specific consumer protections, those protections remain applicable.
  </p>

  <h2 className="font-semibold text-slate-900">Changes to Terms</h2>
  <p>
    These Terms & Conditions may be updated periodically. The effective date above shows the latest
    version, and continued use of the website after an update means you accept the updated terms.
  </p>

  <h2 className="font-semibold text-slate-900">Contact</h2>
          <p>
            For any questions regarding these terms, please contact:
            <a className="ml-1 font-medium text-blue-700 hover:underline" href="mailto:nishaglobaleducation@gmail.com">nishaglobaleducation@gmail.com</a>
            or visit
            <a className="ml-1 font-medium text-blue-700 hover:underline" href="/contact">/contact</a>
          </p>
        </div>
      </section>
    </div>
    );
}