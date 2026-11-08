/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Microphone is allowed for this site only, for recording speaking practice.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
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

// India-specific sections (career tests, stream guides, CTET/SSC/Railway/NEET/engineering
// practice) were removed in October 2026 to focus on global exams and AI skills.
const removedResourceSlugs = [
  "after-10th",
  "science-vs-commerce-vs-arts",
  "aviation-careers",
  "best-stream-after-10th",
  "diploma-after-10th",
  "iti-after-10th",
  "scholarships-for-students-in-india",
  "entrance-exams-after-12th",
  "career-options-after-12th-science",
  "career-options-after-12th-commerce",
  "career-options-after-12th-arts",
  "career-planning-tips-for-students",
  "engineering-careers",
  "medical-careers",
  "government-jobs-guide",
  "teacher-careers",
  "nursing-careers",
  "bcom-careers",
];

const removedIndiaBlogSlugs = [
  "list-of-engineering-entrance-exams-india",
  "engineering-entrance-questions-with-answers",
  "beginner-engineering-practice-math-physics-chemistry",
  "how-to-prepare-for-campus-placement-during-engineering",
  "off-campus-placement-guide-for-engineering-students",
];

const renamedBlogSlugs = {
  "how-indian-students-can-study-in-usa-after-12th": "how-to-study-in-usa-after-high-school",
  "top-scholarships-in-usa-for-indian-students-2026": "top-scholarships-in-usa-for-international-students-2026",
};

// Short template posts removed in October 2026, each sent to the closest full page.
const mergedBlogPosts = {
  "top-remote-jobs-in-usa": "/global-careers",
  "best-careers-for-introverts": "/global-careers",
  "cybersecurity-career-roadmap": "/skills",
  "cloud-computing-vs-data-science": "/blog/best-ai-skills-to-learn-in-2026",
  "best-productivity-apps-for-students": "/blog/best-ai-tools-for-students",
  "best-study-techniques-backed-by-science": "/practice-tests/daily",
  "how-to-avoid-distractions-while-studying": "/practice-tests/daily",
  "study-timetable-for-competitive-exams": "/blog/ielts-preparation-guide-for-beginners",
  "sat-vs-act-complete-guide": "/blog/how-to-study-in-usa-after-high-school",
  "gre-vs-gmat-explained": "/study-abroad",
  "best-countries-for-ai-masters-in-2026": "/study-abroad",
  "career-roadmap-after-high-school-for-confused-students": "/blog/how-to-study-in-usa-after-high-school",
  "career-roadmap-after-12th-for-confused-students": "/blog/how-to-study-in-usa-after-high-school",
};

const nextConfig = {
  reactStrictMode: true,
  // Next.js streams <title>, description and canonical into <body> for clients it
  // does not recognise as limited bots, including Googlebot. Search engines ignore
  // a canonical outside <head>, and our metadata is static data, so always render
  // it in <head>.
  htmlLimitedBots: /.*/,
  // The learning assistant reads its content index and question bank at runtime.
  outputFileTracingIncludes: {
    "/api/assistant/[...path]": ["./data/assistant/*.json"],
  },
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
      { source: "/tests/:path*", destination: "/practice-tests", permanent: true },
      { source: "/result", destination: "/practice-tests", permanent: true },
      { source: "/r/:path*", destination: "/practice-tests", permanent: true },
      {
        source: "/practice-tests/:category(engineering-entrance|ctet|ssc|railway|medical)/:path*",
        destination: "/practice-tests",
        permanent: true,
      },
      {
        source: "/practice-tests/daily/:exam(ssc|railway|ctet|neet|engineering)",
        destination: "/practice-tests/daily",
        permanent: true,
      },
      { source: "/resources/country/india/:path*", destination: "/resources", permanent: true },
      // TOEFL strategy sets described the pre-2026 test; replaced by 2026-format tests.
      {
        source: "/practice-tests/toefl/toefl-:kind(reading|listening)-practice-test-:n(4|5|6|7|8)/:path*",
        destination: "/practice-tests/toefl",
        permanent: true,
      },
      {
        source: "/practice-tests/toefl/toefl-:kind(speaking|writing)-practice-test-:n(3|4|5|6|7|8)/:path*",
        destination: "/practice-tests/toefl",
        permanent: true,
      },
      {
        source: "/practice-tests/toefl/toefl-integrated-skills-practice-test-:n/:path*",
        destination: "/practice-tests/toefl",
        permanent: true,
      },
      // IELTS writing and speaking strategy quizzes; replaced by real tasks with model answers.
      {
        source: "/practice-tests/ielts/:set(ielts-writing-strategy-practice-test|ielts-speaking-confidence-practice-test)-:n/:path*",
        destination: "/practice-tests/ielts",
        permanent: true,
      },
      // IELTS Listening sets 4-5 were transcript drills; replaced by full tests with audio.
      {
        source: "/practice-tests/ielts/ielts-listening-mock-test-:n(4|5)/:path*",
        destination: "/practice-tests/ielts",
        permanent: true,
      },
      // IELTS Reading sets 4-5 were snippet drills; replaced by full official-format tests.
      {
        source: "/practice-tests/ielts/:set(ielts-academic-reading-practice-test|ielts-general-training-reading-practice-test)-:n(4|5)/:path*",
        destination: "/practice-tests/ielts",
        permanent: true,
      },
      ...removedResourceSlugs.map((slug) => ({
        source: `/resources/${slug}`,
        destination: "/resources",
        permanent: true,
      })),
      ...removedIndiaBlogSlugs.map((slug) => ({
        source: `/blog/${slug}`,
        destination: "/blog",
        permanent: true,
      })),
      ...Object.entries(mergedBlogPosts).map(([from, to]) => ({
        source: `/blog/${from}`,
        destination: to,
        permanent: true,
      })),
      ...Object.entries(renamedBlogSlugs).map(([from, to]) => ({
        source: `/blog/${from}`,
        destination: `/blog/${to}`,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
