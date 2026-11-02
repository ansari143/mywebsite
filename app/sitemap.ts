import type { MetadataRoute } from "next";
import { countryResourcesWithTopics, isCountryUsingDefaultTopics } from "@/data/countryResources";
import { practiceCategories, practiceSets } from "@/data/practiceTests";
import { getIndexableBlogPosts } from "@/data/blogs";
import { skillsPages } from "@/data/skillsPages";
import { DAILY_EXAMS } from "@/lib/dailyPractice";
import { COURSE, allCourseVideos } from "@/data/aiAgentsCourse";
import { COURSE_PATH, ROLES, publishedLessons } from "@/data/aiCourse/curriculum";
import { AGENTS_PATH, liveAgents } from "@/data/agents";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.nishaglobaleducation.com";

  const staticRoutes = [
    "",
    "/education",
    "/about",
    "/install",
    "/blog",
    "/editorial-policy",
    "/resources",
    "/skills",
    "/skills/ai-roadmap",
    "/ai-interview-questions",
    "/global-careers",
    "/study-abroad",
    "/international-students",
    "/high-paying-jobs",
    "/study-in-usa",
    "/study-in-canada",
    "/study-in-uk",
    "/study-in-australia",
    "/study-in-europe",
    "/practice-tests",
    "/ai-news",
    "/ai-models",
  ];

  const practiceRoutes = practiceCategories.map((cat) => `/practice-tests/${cat.slug}`);
  const practiceSetRoutes = practiceSets
    .filter((set) => set.isLive !== false)
    .map((set) => `/practice-tests/${set.category}/${set.slug}`);

  const dailyRoutes = ["/practice-tests/daily", ...DAILY_EXAMS.map((exam) => `/practice-tests/daily/${exam.slug}`)];

  const courseRoutes = [`/courses/${COURSE.slug}`, ...allCourseVideos().map(({ video }) => `/courses/${COURSE.slug}/${video.slug}`)];

  const aiCourseRoutes = [
    COURSE_PATH,
    ...publishedLessons.map(({ lesson }) => `${COURSE_PATH}/${lesson.slug}`),
    ...ROLES.map((role) => `${COURSE_PATH}/path/${role.slug}`),
    AGENTS_PATH,
    ...liveAgents.map((agent) => `${AGENTS_PATH}/${agent.slug}`),
  ];

  const countryRoutes = countryResourcesWithTopics.flatMap((country) => {
    const routes = isCountryUsingDefaultTopics(country.slug)
      ? []
      : [`/resources/country/${country.slug}`];
    if (!isCountryUsingDefaultTopics(country.slug)) {
      routes.push(...country.topics.map((topic) => `/resources/country/${country.slug}/${topic.slug}`));
    }
    return routes;
  });

  const blogRoutes = getIndexableBlogPosts().map((post) => `/blog/${post.slug}`);
  const skillRoutes = skillsPages.map((skill) => `/skills/${skill.slug}`);

  const routePriority = (route: string) => {
    if (route === "") return 1;

    if (["/blog", "/resources", "/study-abroad", "/practice-tests", "/skills", "/ai-interview-questions", COURSE_PATH].includes(route)) {
      return 0.9;
    }

    if (
      route.startsWith("/blog/") ||
      route.startsWith("/study-in-") ||
      route.startsWith("/resources/country/")
    ) {
      return 0.85;
    }

    if (route.startsWith("/practice-tests/")) {
      const depth = route.split("/").filter(Boolean).length;
      return depth >= 3 ? 0.6 : 0.7;
    }

    return 0.75;
  };

  const routeFrequency = (route: string): MetadataRoute.Sitemap[number]["changeFrequency"] => {
    if (route === "") return "weekly";
    if (route.startsWith("/blog") || route.startsWith("/resources")) return "weekly";
    if (route.startsWith("/study-") || route.startsWith("/skills")) return "monthly";
    if (route.startsWith("/practice-tests/daily")) return "daily";
    if (route.startsWith("/practice-tests")) return "monthly";
    return "monthly";
  };

  // Only report dates we actually know; a lastModified that always says "now" teaches
  // Google to ignore it. Routes without a known date omit the field.
  const blogUpdatedAt = new Map(
    getIndexableBlogPosts().map((post) => [`/blog/${post.slug}`, post.updatedAt || post.date]),
  );
  const lastModifiedFor = (route: string): Date | undefined => {
    if (route.startsWith("/practice-tests/daily")) return new Date();
    const blogDate = blogUpdatedAt.get(route);
    if (!blogDate) return undefined;
    const parsed = new Date(blogDate);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  };

  return [...staticRoutes, ...countryRoutes, ...practiceRoutes, ...practiceSetRoutes, ...dailyRoutes, ...courseRoutes, ...aiCourseRoutes, ...blogRoutes, ...skillRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: lastModifiedFor(route),
    changeFrequency: routeFrequency(route),
    priority: routePriority(route),
  }));
}
