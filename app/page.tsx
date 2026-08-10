import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import {
  getLiveSportsFeed,
  getTodaySportsFeed,
  getUpcomingSportsFeed,
} from "@/lib/sports/provider";
import { getLatestBlogs } from "@/data/blogs";

export const metadata: Metadata = {
  title: "Nisha Global | Sports, Education & Career",
  description:
    "Nisha Global brings together sports scores and fixtures, education resources, career guidance, study abroad information and future-ready AI skills.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com",
  },
};

function summarizeStatus(status: string): string {
  if (!status) {
    return "Scheduled";
  }
  return status;
}

export default async function HomePage() {
  const [liveFeed, todayFeed, upcomingFeed] = await Promise.all([
    getLiveSportsFeed(),
    getTodaySportsFeed(),
    getUpcomingSportsFeed(),
  ]);

  const sportsPreviewEvents =
    liveFeed.events.length > 0
      ? liveFeed.events.slice(0, 3)
      : todayFeed.events.length > 0
      ? todayFeed.events.slice(0, 3)
      : upcomingFeed.events.slice(0, 3);

  const latestEducationPosts = getLatestBlogs(3);

  return (
    <div className="site-page">
      <section className="overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-[#061126] via-[#0b1d3b] to-[#0f2f5d] p-6 shadow-sm sm:p-8 lg:p-12">
        <div className="relative z-10 max-w-4xl">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">NISHA GLOBAL</h1>
          <p className="mt-3 text-lg font-semibold text-cyan-100 sm:text-xl">Sports • Education • Career</p>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-200 sm:text-base">
            Your global destination for sports updates, education resources, career guidance and
            future-ready skills.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-500/40 bg-slate-900/30 p-4 backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100">
              One Platform, Two Journeys
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { label: "Soccer (Global Football)", href: "/sports/soccer", icon: "⚽" },
                { label: "American Football (NFL)", href: "/sports/nfl", icon: "🏈" },
                { label: "MLB", href: "/sports/mlb", icon: "⚾" },
                { label: "NBA", href: "/sports/nba", icon: "🏀" },
                { label: "NHL", href: "/sports/nhl", icon: "🏒" },
              ].map((sport) => (
                <Link
                  key={sport.label}
                  href={sport.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-300/20"
                >
                  <span aria-hidden="true" className="text-sm leading-none">{sport.icon}</span>
                  {sport.label}
                </Link>
              ))}
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { label: "Study Abroad", href: "/study-abroad", icon: "🌍" },
                { label: "Practice Tests", href: "/practice-tests", icon: "📝" },
                { label: "Career Guidance", href: "/career-guidance", icon: "🎯" },
                { label: "AI Skills", href: "/skills", icon: "🤖" },
              ].map((area) => (
                <Link
                  key={area.label}
                  href={area.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100 transition hover:border-emerald-200 hover:bg-emerald-300/20"
                >
                  <span aria-hidden="true" className="text-sm leading-none">{area.icon}</span>
                  {area.label}
                </Link>
              ))}
            </div>

            <p className="mt-3 text-sm text-slate-200">
              Live Sports Signals + Practical Education and Career Guidance
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/sports" className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100">
              Explore Sports →
            </Link>
            <Link
              href="/education"
              className="rounded-xl border border-slate-400/50 bg-transparent px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700/30"
            >
              Explore Education →
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-3xl border border-slate-700 bg-gradient-to-br from-[#07182f] via-[#0f2748] to-[#11365f] p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-100">🏆 SPORTS</p>
          <h2 className="mt-3 text-2xl font-bold text-white">Live Scores • Results • Fixtures • Sports News</h2>
          <p className="mt-4 text-sm leading-7 text-slate-200 sm:text-base">
            Follow Soccer (global football), American Football (NFL), MLB, NBA, NHL and other major sports with live scores, latest
            results, upcoming fixtures and sports updates.
          </p>
          <Link
            href="/sports"
            className="mt-6 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
          >
            Explore Sports →
          </Link>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">🎓 EDUCATION &amp; CAREER</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900">Education • Career Guidance • Study Abroad • AI Skills</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
            Explore the existing career tests, education resources, AI learning paths, study abroad
            guidance and global career content.
          </p>
          <Link href="/education" className="site-btn-primary mt-6">
            Explore Education →
          </Link>
        </article>
      </section>

      <section className="site-section">
        <h2 className="text-2xl font-bold text-slate-900">Latest from Nisha Global</h2>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="text-lg font-semibold text-slate-900">SPORTS</h3>
            {sportsPreviewEvents.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">
                Connect a sports data provider to display live matches.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {sportsPreviewEvents.map((event) => (
                  <li key={event.id} className="rounded-xl border border-slate-200 bg-white p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{event.league}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {event.homeTeam} vs {event.awayTeam}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{summarizeStatus(event.status)}</p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/sports" className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">
              View full sports dashboard →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-lg font-semibold text-slate-900">EDUCATION &amp; CAREER</h3>
            <div className="mt-4 grid gap-4">
              {latestEducationPosts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Short Sports Preview</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            Track major categories with dedicated pages for Soccer (global football), American Football (NFL), MLB, NBA, and NHL.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { key: "soccer", label: "Soccer" },
              { key: "nfl", label: "American Football" },
              { key: "mlb", label: "MLB" },
              { key: "nba", label: "NBA" },
              { key: "nhl", label: "NHL" },
            ].map((sport) => (
              <Link
                key={sport.key}
                href={`/sports/${sport.key}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase text-slate-700 hover:bg-slate-100"
              >
                {sport.label}
              </Link>
            ))}
          </div>
        </article>

        <article className="site-section">
          <h2 className="text-2xl font-bold text-slate-900">Short Education Preview</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            Continue with your current learning pathway using existing tests, resources, blog guides,
            and AI skills pages.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/tests" className="site-btn-secondary">Career Tests</Link>
            <Link href="/practice-tests" className="site-btn-secondary">Practice Tests</Link>
            <Link href="/resources" className="site-btn-secondary">Resources</Link>
            <Link href="/skills" className="site-btn-secondary">AI Skills</Link>
            <Link href="/study-abroad" className="site-btn-secondary">Study Abroad</Link>
          </div>
        </article>
      </section>

      <section className="site-section-muted">
        <h2 className="text-2xl font-bold text-slate-900">About Nisha Global</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base">
          Nisha Global is an umbrella platform connecting two major journeys: sports engagement and
          education-career growth. Students, parents, and global audiences can follow live sports,
          discover career pathways, prepare for tests, explore study abroad options, and build
          future-ready AI skills in one trusted destination.
        </p>
      </section>
    </div>
  );
}
