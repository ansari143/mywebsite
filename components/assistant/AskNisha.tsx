"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

// Floating "Ask Nisha" button. The chat panel's code and its server session are only
// loaded the first time a visitor opens it.
const AssistantPanel = dynamic(() => import("@/components/assistant/AssistantPanel"), { ssr: false });

/** Height of the cookie banner while it is showing, so the assistant sits above it. */
function useCookieBannerHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const banner = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Cookie settings"]');
        setHeight(banner ? Math.ceil(banner.getBoundingClientRect().height) : 0);
      });
    };
    measure();
    const observer = new MutationObserver(measure);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return height;
}

export default function AskNisha() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const bannerHeight = useCookieBannerHeight();

  const close = useCallback(() => {
    setOpen(false);
    // Return focus to the button that opened the panel.
    requestAnimationFrame(() => button.current?.focus());
  }, []);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
        hidden={open}
        style={{ bottom: `${bannerHeight + 16}px` }}
        className="fixed right-4 z-[45] inline-flex h-12 [&[hidden]]:hidden items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition hover:from-blue-700 hover:to-violet-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:right-8"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        Ask Nisha
      </button>
      {loaded ? <AssistantPanel open={open} onClose={close} bottomOffset={bannerHeight} /> : null}
    </>
  );
}
