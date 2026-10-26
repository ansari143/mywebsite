import type { Metadata } from "next";
import Link from "next/link";
import { InstallAppButton } from "@/components/AppInstall";

const PAGE_URL = "https://www.nishaglobaleducation.com/install";

export const metadata: Metadata = {
  title: "Get the Nishaglobal Education app (free)",
  description:
    "Install Nishaglobal Education on your phone or computer: free IELTS, TOEFL, AI skills and aviation practice tests in one tap, including offline.",
  alternates: { canonical: PAGE_URL },
};

const steps = [
  {
    device: "Android (Chrome)",
    icon: "🤖",
    items: [
      "Tap the Install app button on this page, or",
      "Tap the ⋮ menu in Chrome, then Install app (or Add to Home screen).",
      "The app icon appears on your home screen.",
    ],
  },
  {
    device: "iPhone and iPad (Safari)",
    icon: "🍎",
    items: [
      "Open this site in Safari.",
      "Tap the Share button (the square with an arrow pointing up).",
      "Scroll down and tap Add to Home Screen, then Add.",
    ],
  },
  {
    device: "Computer (Chrome or Edge)",
    icon: "💻",
    items: [
      "Click the Install app button on this page, or",
      "Click the install icon at the right end of the address bar.",
      "The app opens in its own window and appears in your apps list.",
    ],
  },
];

export default function InstallPage() {
  return (
    <div className="site-page">
      <section className="site-section">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
          Free · No app store needed
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Get the app</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-700 sm:text-lg">
          Install Nishaglobal Education on your phone for one-tap access to IELTS, TOEFL, AI skills and aviation practice
          tests. It opens full screen like an app, and pages and tests you have opened work offline.
        </p>
        <div className="mt-6">
          <InstallAppButton className="site-btn-primary px-6 py-3 text-base" />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <div key={step.device} className="site-section">
            <p className="text-3xl" aria-hidden="true">{step.icon}</p>
            <h2 className="mt-3 text-xl font-bold text-slate-900">{step.device}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
              {step.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">What works in the app</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>All practice tests, daily questions, AI interview questions, guides and course pages.</li>
          <li>Your progress and unfinished tests are saved on your device, as on the website.</li>
          <li>
            Offline: pages and tests you have already opened. Listening audio uses your device&apos;s voices, which may need a
            connection on some phones.
          </li>
          <li>The app updates itself whenever the website is updated. There is nothing to download again.</li>
        </ul>
        <p className="mt-5">
          <Link href="/practice-tests" className="inline-block py-2 font-semibold text-blue-700 hover:underline">
            Start practising →
          </Link>
        </p>
      </section>
    </div>
  );
}
