"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "nishaglobal-consent";
const OPEN_EVENT = "open-cookie-settings";
const ADSENSE_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8565540588287869";

type ConsentChoice = "accepted" | "declined" | null;

function readChoice(): ConsentChoice {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "accepted" || stored === "declined" ? stored : null;
  } catch {
    return null;
  }
}

/** Browsers that send Global Privacy Control are treated as opting out of advertising. */
function hasGlobalPrivacyControl() {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** Reopens the cookie banner from anywhere, e.g. the footer or the privacy policy. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}

export default function ConsentManager() {
  // undefined until the stored choice has been read, so the banner never flashes.
  const [choice, setChoice] = useState<ConsentChoice | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [gpc, setGpc] = useState(false);

  useEffect(() => {
    const stored = readChoice();
    const privacySignal = hasGlobalPrivacyControl();
    setGpc(privacySignal);
    // A Global Privacy Control signal counts as Decline unless the visitor chose otherwise here.
    setChoice(stored ?? (privacySignal ? "declined" : null));
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (choice !== "accepted") return;
    if (document.querySelector(`script[src="${ADSENSE_SRC}"]`)) return;
    const script = document.createElement("script");
    script.src = ADSENSE_SRC;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  }, [choice]);

  const handleChoice = (next: "accepted" | "declined") => {
    const previous = choice;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage blocked: the choice applies to this page view only.
    }
    setChoice(next);
    setOpen(false);
    // Ad code cannot be unloaded from a page, so withdrawing consent reloads it without ads.
    if (previous === "accepted" && next === "declined") window.location.reload();
  };

  if (choice === undefined || (choice && !open)) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie settings"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-slate-950/95 px-4 py-2.5 text-sm text-slate-100 shadow-2xl backdrop-blur sm:py-3"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="leading-5 text-slate-300">
          We use storage needed for the site and, only if you accept, Google AdSense cookies for ads.
          {choice ? ` Current choice: ${choice === "accepted" ? "Accepted" : "Declined"}.` : ""}
          {gpc && choice !== "accepted" ? " Your browser's Global Privacy Control signal is respected." : ""}{" "}
          <Link href="/privacy-policy#cookies" className="font-medium text-blue-300 hover:text-blue-200 hover:underline">
            Privacy policy
          </Link>
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="rounded-full border border-slate-600 px-4 py-1.5 font-medium text-slate-200 transition hover:border-slate-400 hover:text-white"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded-full bg-blue-600 px-4 py-1.5 font-medium text-white transition hover:bg-blue-500"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
