"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { INSTALL_GUIDES, detectInstallPlatform, isRunningInstalled, type InstallPlatform } from "@/lib/installPlatform";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Registers the service worker (production only) so the site can be installed and work offline. */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}

/** Numbered install steps for one device and browser. */
export function InstallSteps({ platform }: { platform: InstallPlatform }) {
  const guide = INSTALL_GUIDES[platform];
  return (
    <>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {guide.note && <p className="mt-3 text-sm text-slate-600">{guide.note}</p>}
    </>
  );
}

/** Install page panel: detects this device and shows its steps first. */
export function InstallOnThisDevice() {
  const [platform, setPlatform] = useState<InstallPlatform | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setPlatform(detectInstallPlatform());
    setInstalled(isRunningInstalled());
  }, []);

  if (!platform) return null;
  if (installed) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5" role="status">
        <p className="font-semibold text-emerald-900">✅ You&apos;re using the installed app on this device.</p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border-2 border-blue-300 bg-blue-50 p-5 sm:p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">On this device</p>
      <h2 className="mt-1 text-xl font-bold text-slate-900">{INSTALL_GUIDES[platform].device}</h2>
      <InstallSteps platform={platform} />
    </div>
  );
}

/**
 * "Get the app" button for every device. Chrome, Edge and Samsung Internet offer a one-tap install;
 * everywhere else (iPhone, iPad, Mac Safari, Firefox) it opens the exact steps for that browser.
 */
export function InstallAppButton({ className = "" }: { className?: string }) {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setInstalled(isRunningInstalled());
    setPlatform(detectInstallPlatform());
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  // Before the device is known (server render), link to the install page so the button always works.
  if (!platform) {
    return (
      <Link href="/install" className={className}>
        📲 Get the app
      </Link>
    );
  }

  if (prompt) {
    return (
      <button
        type="button"
        className={className}
        onClick={async () => {
          await prompt.prompt();
          await prompt.userChoice;
          setPrompt(null);
        }}
      >
        📲 Install app
      </button>
    );
  }

  return (
    <>
      <button type="button" className={className} onClick={() => dialogRef.current?.showModal()} aria-haspopup="dialog">
        📲 Get the app
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="install-dialog-title"
        className="m-auto w-[min(92vw,30rem)] rounded-2xl border border-slate-200 bg-white p-0 text-left shadow-2xl backdrop:bg-slate-900/50"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="install-dialog-title" className="text-xl font-bold text-slate-900">
              Install on {INSTALL_GUIDES[platform].device}
            </h2>
            <button type="button" onClick={() => dialogRef.current?.close()} className="-mr-2 -mt-1 rounded-lg px-2 py-1 text-2xl leading-none text-slate-500 hover:bg-slate-100" aria-label="Close">
              ×
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-600">Free. No app store or download needed, and it updates itself.</p>
          <InstallSteps platform={platform} />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <Link href="/install" className="text-sm font-semibold text-blue-700 hover:underline" onClick={() => dialogRef.current?.close()}>
              Steps for other devices →
            </Link>
            <button type="button" onClick={() => dialogRef.current?.close()} className="site-btn-primary px-5 py-2">
              Got it
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
