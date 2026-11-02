import type { Metadata } from "next";
import Link from "next/link";
import { InstallAppButton, InstallOnThisDevice, InstallSteps } from "@/components/AppInstall";
import type { InstallPlatform } from "@/lib/installPlatform";

const PAGE_URL = "https://www.nishaglobaleducation.com/install";

export const metadata: Metadata = {
  title: "Get the Nishaglobal Education app (free) for iPhone, Android, Windows and Mac",
  description:
    "Install Nishaglobal Education on iPhone, iPad, Android, Windows, Mac, Linux or Chromebook in seconds: free IELTS, TOEFL, AI skills and aviation practice, with offline access. No app store needed.",
  alternates: { canonical: PAGE_URL },
};

const groups: { title: string; icon: string; platforms: InstallPlatform[] }[] = [
  { title: "iPhone and iPad", icon: "🍎", platforms: ["ios-safari", "ios-other"] },
  { title: "Android phones and tablets", icon: "🤖", platforms: ["android-chromium", "android-samsung", "android-firefox"] },
  { title: "Windows, Mac, Linux and Chromebook", icon: "💻", platforms: ["desktop-chromium", "mac-safari", "desktop-firefox"] },
];

const support = [
  ["iPhone and iPad", "Safari, Chrome, Edge, Firefox", "Add to Home Screen"],
  ["Android", "Chrome, Edge, Samsung Internet, Opera, Firefox", "One-tap install in most browsers"],
  ["Windows", "Edge, Chrome", "One-click install, pin to taskbar or Start"],
  ["Mac", "Safari (macOS 14+), Chrome, Edge", "Add to Dock or one-click install"],
  ["Linux and Chromebook", "Chrome, Edge", "One-click install"],
  ["Firefox on computers", "Not supported yet", "Use Chrome, Edge or Safari, or bookmark the site"],
];

export default function InstallPage() {
  return (
    <div className="site-page">
      <section className="rounded-3xl border border-slate-200 border-t-4 border-t-blue-500 bg-gradient-to-br from-blue-50 via-white to-white p-6 shadow-sm sm:p-8">
        <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">Free · No app store needed</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Get the app on any device</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-700 sm:text-lg">
          Install Nishaglobal Education on your iPhone, iPad, Android phone, or Windows, Mac, Linux or Chromebook computer. It opens in its own window like
          an app, works offline for pages you have opened, and updates itself.
        </p>
        <div className="mt-6">
          <InstallAppButton className="site-btn-primary px-6 py-3 text-base" />
        </div>
        <div className="mt-6">
          <InstallOnThisDevice />
        </div>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Steps for every device</h2>
        <div className="mt-6 space-y-8">
          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <span aria-hidden="true">{group.icon}</span> {group.title}
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {group.platforms.map((platform) => (
                  <InstallCard key={platform} platform={platform} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Where it works</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="site-table">
            <thead>
              <tr>
                <th>Device</th>
                <th>Browsers</th>
                <th>How</th>
              </tr>
            </thead>
            <tbody>
              {support.map(([device, browsers, how]) => (
                <tr key={device}>
                  <td className="font-semibold text-slate-900">{device}</td>
                  <td>{browsers}</td>
                  <td>{how}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-slate-600">
          You can also use the website in any modern browser without installing. Everything works the same, including saved progress.
        </p>
      </section>

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">What works in the app</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          <li>All practice tests, daily questions, AI interview questions, the AI Skills course, guides and courses.</li>
          <li>Your progress and unfinished tests are saved on your device, as on the website.</li>
          <li>
            Offline: pages and tests you have already opened. Listening audio uses your device&apos;s voices, which may need a connection on some phones.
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

function InstallCard({ platform }: { platform: InstallPlatform }) {
  const titles: Record<InstallPlatform, string> = {
    "ios-safari": "Safari",
    "ios-other": "Chrome, Edge or Firefox",
    "android-chromium": "Chrome, Edge or Opera",
    "android-samsung": "Samsung Internet",
    "android-firefox": "Firefox",
    "desktop-chromium": "Chrome or Edge (Windows, Mac, Linux, Chromebook)",
    "mac-safari": "Safari on Mac",
    "desktop-firefox": "Firefox",
    other: "Other browsers",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <h4 className="text-base font-semibold text-slate-900">{titles[platform]}</h4>
      <InstallSteps platform={platform} />
    </div>
  );
}
