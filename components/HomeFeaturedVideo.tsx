"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import VideoPlayer from "@/components/VideoPlayer";

export type FeaturedVideo = {
  slug: string;
  title: string;
  videoId: string;
  summary: string;
  label: string;
};

const LAST_SHOWN_KEY = "home-featured-video";

// The home page is static, so the server always renders the newest video. After
// load we swap in a random one, avoiding the video this visitor saw last time.
export default function HomeFeaturedVideo({
  videos,
  courseHref,
  firstHref,
}: {
  videos: FeaturedVideo[];
  courseHref: string;
  firstHref: string;
}) {
  const [current, setCurrent] = useState(videos[videos.length - 1]);

  useEffect(() => {
    if (videos.length < 2) return;
    let last: string | null = null;
    try {
      last = localStorage.getItem(LAST_SHOWN_KEY);
    } catch {}
    const choices = videos.filter((video) => video.slug !== last);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    setCurrent(pick);
    try {
      localStorage.setItem(LAST_SHOWN_KEY, pick.slug);
    } catch {}
  }, [videos]);

  if (!current) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      {/* key remounts the player so its thumbnail and playing state reset when the video changes */}
      <VideoPlayer key={current.videoId} videoId={current.videoId} title={current.title} />
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Free AI Agents course · {current.label}</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">{current.title}</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{current.summary}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`${courseHref}/${current.slug}`} className="site-btn-primary px-5 py-3">
            Watch the full lesson →
          </Link>
          <Link href={firstHref === `${courseHref}/${current.slug}` ? courseHref : firstHref} className="site-btn-secondary px-5 py-3">
            {firstHref === `${courseHref}/${current.slug}` ? "See all chapters" : "Start from Chapter 1"}
          </Link>
        </div>
      </div>
    </div>
  );
}
