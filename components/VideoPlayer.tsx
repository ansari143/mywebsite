"use client";

import Image from "next/image";
import { useState } from "react";
import { track } from "@vercel/analytics";

// Click-to-play embed: shows the thumbnail first and only loads the player when the
// visitor presses play, which keeps pages fast and loads nothing third-party until then.
// Uses the privacy-enhanced (no-cookie) embed host.
export default function VideoPlayer({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  // Full-HD 16:9 thumbnail when the video has one; otherwise the always-present 480px one.
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);

  if (playing) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setPlaying(true);
        track("course_video_played", { video: videoId });
      }}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-black"
      aria-label={`Play video: ${title}`}
    >
      <Image
        src={thumb}
        onError={() => setThumb(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)}
        alt=""
        fill
        sizes="(min-width: 1024px) 768px, 100vw"
        className="object-cover opacity-90 transition group-hover:opacity-100"
        priority
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 shadow-lg transition group-hover:scale-110 sm:h-20 sm:w-20">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 h-8 w-8 fill-white sm:h-10 sm:w-10">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
