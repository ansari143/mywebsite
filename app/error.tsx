"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="site-page flex min-h-[60vh] items-center justify-center">
      <section className="site-section max-w-lg text-center">
        <h1 className="text-2xl font-bold text-slate-900">Something went wrong</h1>
        <p className="mt-3 text-slate-600">
          This page hit an unexpected problem. Please try again. If it keeps happening, come back in a few minutes.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="site-btn-primary px-6 py-3">
            Try again
          </button>
          <Link href="/" className="site-btn-secondary px-6 py-3">
            Go Home
          </Link>
        </div>
      </section>
    </div>
  );
}
