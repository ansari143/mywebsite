"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import CategoryFilter from "@/components/CategoryFilter";
import {
  BLOG_CATEGORIES,
  blogPosts,
  getFeaturedBlogs,
  type BlogCategory,
} from "@/data/blogs";

type BlogIndexClientProps = {
  initialQuery?: string;
  initialCategory?: "All" | BlogCategory;
};

export default function BlogIndexClient({
  initialQuery = "",
  initialCategory = "All",
}: BlogIndexClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<"All" | BlogCategory>(initialCategory);

  const featured = useMemo(() => getFeaturedBlogs().slice(0, 1), []);

  const filteredPosts = useMemo(() => {
    const cleaned = query.trim().toLowerCase();

    return [...blogPosts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).filter((post) => {
      const categoryMatch = activeCategory === "All" || post.category === activeCategory;
      const queryMatch =
        !cleaned ||
        post.title.toLowerCase().includes(cleaned) ||
        post.description.toLowerCase().includes(cleaned) ||
        post.keywords.some((keyword) => keyword.toLowerCase().includes(cleaned));

      return categoryMatch && queryMatch;
    });
  }, [activeCategory, query]);

  return (
    <div className="space-y-10">
      <section className="site-section bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <p className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
          Nishaglobal Education Blog
        </p>
        <h1 className="mt-4 max-w-4xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Guides on English Tests, AI Skills, Study Abroad and Careers
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
          Practical, step-by-step guides for students and professionals planning to study or work abroad.
        </p>
      </section>

      {featured.map((post) => (
        <section key={post.slug} className="site-section">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center">
            <div>
              <p className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">
                Featured Blog
              </p>
              <h2 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">{post.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-700 sm:text-base">{post.description}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/blog/${post.slug}`} className="site-btn-primary">
                  Read Featured Guide
                </Link>
                <Link href="/practice-tests" className="site-btn-secondary">
                  Browse Practice Tests
                </Link>
              </div>
            </div>
            <BlogCard post={post} />
          </div>
        </section>
      ))}

      <section id="all-articles" className="site-section scroll-mt-24">
        <h2 className="text-2xl font-bold text-slate-900">All articles</h2>
        <div className="mt-5 grid gap-4">
          <label className="sr-only" htmlFor="blog-search">
            Search articles
          </label>
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search: IELTS, study in USA, AI careers, scholarships..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none ring-blue-500 placeholder:text-slate-400 focus:ring-2"
          />
          <CategoryFilter
            categories={[...BLOG_CATEGORIES]}
            activeCategory={activeCategory}
            onChange={setActiveCategory}
          />
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Showing {filteredPosts.length} of {blogPosts.length} articles, newest first.
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredPosts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
        {filteredPosts.length === 0 && (
          <p className="mt-2 text-sm text-slate-600">No articles match. Try a shorter search or pick &quot;All&quot;.</p>
        )}
      </section>
    </div>
  );
}
