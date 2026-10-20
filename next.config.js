/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

// The sports section was removed in October 2026. Permanent redirects keep old
// links and search results working instead of returning 404s.
const removedSportsBlogSlugs = [
  "how-to-read-soccer-match-recap-pressing-possession-transitions",
  "how-to-read-nfl-match-recap-third-down-red-zone-field-position",
  "fifa-world-cup-2026-final-spain-vs-argentina-recap",
  "fifa-world-cup-2026-third-place-france-vs-england-recap",
  "why-world-cup-1930-started-and-how-format-evolved",
  "how-the-nfl-super-bowl-became-americas-biggest-game-day",
  "how-premier-league-points-and-goal-difference-work",
  "how-mlb-regular-season-and-playoff-format-works",
  "how-elite-midfielders-control-tempo-and-space",
  "how-defensive-identity-builds-winning-nfl-teams",
];

const nextConfig = {
  reactStrictMode: true,
  // Next.js streams <title>, description and canonical into <body> for clients it
  // does not recognise as limited bots, including Googlebot. Search engines ignore
  // a canonical outside <head>, and our metadata is static data, so always render
  // it in <head>.
  htmlLimitedBots: /.*/,
  // Course video thumbnails.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  async redirects() {
    return [
      { source: "/courses", destination: "/courses/ai-agents", permanent: false },
      { source: "/sports", destination: "/", permanent: true },
      { source: "/sports/:path*", destination: "/", permanent: true },
      { source: "/blog/sports", destination: "/blog", permanent: true },
      ...removedSportsBlogSlugs.map((slug) => ({
        source: `/blog/${slug}`,
        destination: "/blog",
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
