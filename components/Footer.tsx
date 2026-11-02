import Link from "next/link";
import { InstallAppButton } from "@/components/AppInstall";
import { CookieSettingsButton } from "@/components/ConsentManager";

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="m5 8 7 5 7-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="site-container py-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Nishaglobal Education</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Free IELTS and TOEFL practice, AI skills training, and study abroad guidance for
              students and professionals worldwide.
            </p>
            <a
              href="mailto:nishaglobaleducation@gmail.com"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
            >
              <MailIcon /> nishaglobaleducation@gmail.com
            </a>
            <div className="mt-4">
              <InstallAppButton className="inline-flex items-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-100" />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Explore</h4>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
              <Link href="/" className="hover:text-blue-700">Home</Link>
              <Link href="/practice-tests" className="hover:text-blue-700">Practice Tests</Link>
              <Link href="/education" className="hover:text-blue-700">Education</Link>
              <Link href="/ai-interview-questions" className="hover:text-blue-700">AI Interview Questions</Link>
              <Link href="/global-careers" className="hover:text-blue-700">Global Careers</Link>
              <Link href="/study-abroad" className="hover:text-blue-700">Study Abroad</Link>
              <Link href="/skills" className="hover:text-blue-700">Skills</Link>
              <Link href="/ai-skills-course" className="hover:text-blue-700">AI Skills for All (course)</Link>
              <Link href="/agents" className="hover:text-blue-700">Live Useful Agents</Link>
              <Link href="/ai-news" className="hover:text-blue-700">Today&apos;s AI News</Link>
              <Link href="/ai-models" className="hover:text-blue-700">Latest AI Model Releases</Link>
              <Link href="/courses/ai-agents" className="hover:text-blue-700">AI Agents Course</Link>
              <a href="https://www.youtube.com/@NishaglobalEducation" target="_blank" rel="noopener noreferrer" className="hover:text-blue-700">
                YouTube Channel
              </a>
              <Link href="/blog" className="font-medium text-blue-700 hover:text-blue-800">
    Blog
  </Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Guides & Policies</h4>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-600">
              <Link href="/blog" className="hover:text-blue-700">Blog</Link>
              <Link href="/study-in-usa" className="hover:text-blue-700">Study in USA</Link>
              <Link href="/blog?category=USA%20Careers" className="hover:text-blue-700">USA Careers</Link>
              <Link href="/blog?category=AI%20%26%20Tech%20Careers" className="hover:text-blue-700">AI Careers</Link>
              <Link href="/blog?category=Scholarships" className="hover:text-blue-700">Scholarships</Link>
              <Link href="/practice-tests/ielts" className="hover:text-blue-700">IELTS Practice</Link>
              <Link href="/practice-tests/ai-skills" className="hover:text-blue-700">AI Skills Practice</Link>
              <Link href="/editorial-policy" className="hover:text-blue-700">Editorial Policy</Link>
              <Link href="/privacy-policy" className="hover:text-blue-700">Privacy Policy</Link>
              <Link href="/terms-and-conditions" className="hover:text-blue-700">Terms</Link>
              <Link href="/disclaimer" className="hover:text-blue-700">Disclaimer</Link>
              <Link href="/contact" className="hover:text-blue-700">Contact</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Get Support</h4>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Reach out for guidance related to tests, resources, and study planning.
            </p>

            <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600">
              <a href="mailto:nishaglobaleducation@gmail.com" className="flex items-center gap-2 hover:text-blue-700">
                <MailIcon /> nishaglobaleducation@gmail.com
              </a>
              <Link href="/privacy-policy" className="hover:text-blue-700">Privacy policy</Link>
              <CookieSettingsButton className="text-left hover:text-blue-700" />
              <Link href="/contact" className="hover:text-blue-700">Go to Contact Page</Link>
            </div>
          </div>
        </div>


        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-slate-900">Need help with your next step?</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Use the contact page to ask questions, explore resources, or continue with country guides and blogs.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="site-btn-primary">Contact Us</Link>
              <Link href="/resources" className="site-btn-secondary">Browse Resources</Link>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-7 text-slate-700">
            <span className="font-semibold text-slate-900">Important:</span>{" "}
            The tests, resources, country guides, and skill content on this website are for educational and informational purposes only.
            Final decisions related to admissions, fees, scholarships, visas, work rights, or institutions should always be verified from official sources.
          </p>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-4 text-center text-sm text-slate-500">
          © 2026 Nishaglobal Education. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
