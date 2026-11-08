"use client";

import { useEffect, useState } from "react";

// Small round button that appears after scrolling down two screens on any page.
// With the learning assistant enabled it sits above the "Ask Nisha" button.
const ASSISTANT_ENABLED = process.env.NEXT_PUBLIC_ASSISTANT_ENABLED === "true";
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 2);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-24 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-lg text-slate-700 shadow-lg transition hover:border-blue-400 hover:text-blue-700 sm:right-8 ${ASSISTANT_ENABLED ? "sm:bottom-24" : "sm:bottom-8"}`}
    >
      ↑
    </button>
  );
}
