"use client";

import { useEffect, useState } from "react";

// Thin bar under the site header showing how far through the article the reader is.
export default function ReadingProgress({ targetId }: { targetId: string }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const target = document.getElementById(targetId);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      setProgress(total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [targetId]);

  return (
    // Inline margin: parent "space-y" layouts would otherwise push this fixed bar down.
    <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" style={{ marginTop: 0 }}>
      <div className="h-full origin-left bg-blue-600 transition-transform duration-100" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
