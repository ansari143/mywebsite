"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "nishaglobal-consent";
const ADSENSE_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8565540588287869";

type ConsentChoice = "accepted" | "declined" | null;

export default function ConsentManager() {
  const [choice, setChoice] = useState<ConsentChoice>(null);

  useEffect(() => {
    const storedChoice = window.localStorage.getItem(STORAGE_KEY) as ConsentChoice;
    if (storedChoice === "accepted" || storedChoice === "declined") {
      setChoice(storedChoice);
    } else {
      setChoice(null);
    }
  }, []);

  useEffect(() => {
    if (choice !== "accepted") {
      return;
    }

    const existingScript = document.querySelector(`script[src="${ADSENSE_SRC}"]`);
    if (existingScript) {
      return;
    }

    const script = document.createElement("script");
    script.src = ADSENSE_SRC;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  }, [choice]);

  const handleChoice = (nextChoice: "accepted" | "declined") => {
    window.localStorage.setItem(STORAGE_KEY, nextChoice);
    setChoice(nextChoice);
  };

  if (choice) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-slate-950/95 px-4 py-4 text-sm text-slate-100 shadow-2xl backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl">
          <p className="font-semibold text-white">Your privacy choices</p>
          <p className="mt-1 leading-6 text-slate-300">
            We use cookies and similar technologies for site functionality and, where consent is given,
            to support advertising partners such as Google AdSense. You can manage your choice here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/privacy-policy" className="text-sm font-medium text-blue-300 hover:text-blue-200 hover:underline">
            Privacy &amp; cookie policy
          </Link>
          <button
            type="button"
            onClick={() => handleChoice("declined")}
            className="rounded-full border border-slate-600 px-4 py-2 font-medium text-slate-200 transition hover:border-slate-400 hover:text-white"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded-full bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-500"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
