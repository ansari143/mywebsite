import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-page flex min-h-[60vh] items-center justify-center">
      <section className="site-section max-w-lg text-center">
        <h1 className="text-6xl font-bold text-slate-900">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-slate-700">Page Not Found</h2>
        <p className="mt-2 text-slate-600">The page you&apos;re looking for doesn&apos;t exist.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="site-btn-primary px-6 py-3">
            Go Home
          </Link>
          <Link href="/practice-tests" className="site-btn-secondary px-6 py-3">
            Browse Practice Tests
          </Link>
        </div>
      </section>
    </div>
  );
}
