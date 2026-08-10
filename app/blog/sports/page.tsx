import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import { BLOG_CATEGORIES, getBlogsByArea, getBlogsByCategory, isSportsBlogCategory } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Sports Blog | Match Recaps, History, League Explainers, and Team Analysis",
  description:
    "Read sports blogs on Soccer, NFL, MLB, NBA, and NHL with structured match recaps, history guides, league explainers, and player/team analysis.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/blog/sports",
  },
};

export default function SportsBlogPage() {
  const sportsPosts = getBlogsByArea("sports");
  const sportsCategories = BLOG_CATEGORIES.filter((category) => isSportsBlogCategory(category));

  return (
    <main className="site-page">
      <section className="site-section bg-gradient-to-br from-cyan-50 via-white to-blue-50">
        <p className="inline-flex rounded-full border border-cyan-200 bg-cyan-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-900">
          Sports Blog
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Sports Recaps, History, and Analysis
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
          Follow high-quality sports reading built for clarity: match recaps, league rule explainers,
          sports history context, and player or team analysis across Soccer, American Football (NFL),
          MLB, NBA, and NHL.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/sports" className="site-btn-primary">
            Open Live Sports Dashboard
          </Link>
          <Link href="/blog" className="site-btn-secondary">
            Back to All Blogs
          </Link>
        </div>
      </section>

      {sportsCategories.map((category) => {
        const posts = getBlogsByCategory(category).slice(0, 3);

        if (posts.length === 0) {
          return null;
        }

        return (
          <section key={category} className="site-section">
            <h2 className="text-2xl font-bold text-slate-900">{category}</h2>
            <p className="mt-2 text-sm text-slate-700">
              {category === "Sports Match Recaps" && "Match-by-match breakdowns with tactical and game-state context."}
              {category === "Sports History" && "History-focused pieces that explain how major competitions and traditions evolved."}
              {category === "Sports League Explainers" && "Rule and format explainers for new fans following major leagues."}
              {category === "Sports Player & Team Analysis" && "Player and team identity analysis with practical reading frameworks."}
            </p>
            <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </section>
        );
      })}

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">Editorial Note</h2>
        <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">
          Sports content on this page focuses on evergreen understanding and structured recaps.
          For live scores and current fixtures, use the sports dashboard.
        </p>
        <p className="mt-2 text-sm text-slate-700">
          Total sports blogs available: {sportsPosts.length}
        </p>
      </section>
    </main>
  );
}
