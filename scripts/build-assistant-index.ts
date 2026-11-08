// Builds the local content index and question bank used by the Nisha Global Learning
// Assistant (the Python service in /assistant). Run after `npm run build`:
//
//   npm run assistant:index
//
// Only pages listed in the sitemap (published, indexable pages) are indexed. Rich text
// comes from the data files; pages without a data file are read from the prerendered
// HTML in .next. Two files are written:
//   assistant/data/content-index.json  public page text, titles, URLs and metadata
//   assistant/data/question-bank.json  practice questions WITH answers (server only)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import sitemap from "@/app/sitemap";
import { COURSE_PATH, MODULES, ROLES, ROLE_PATHS, publishedLessons } from "@/data/aiCourse/curriculum";
import type { Lesson, LessonBlock } from "@/data/aiCourse/types";
import { COURSE, allCourseVideos } from "@/data/aiAgentsCourse";
import { AGENTS_PATH, liveAgents } from "@/data/agents";
import { aiInterviewTopics } from "@/data/aiInterviewQuestions";
import { getIndexableBlogPosts, getBlogBySlug } from "@/data/blogs";
import { countryResourcesWithTopics, isCountryUsingDefaultTopics } from "@/data/countryResources";
import { practiceCategories, practiceSets, getNextPracticeSets } from "@/data/practiceTests";
import { skillsPages } from "@/data/skillsPages";
import { DAILY_EXAMS, getDailyPool } from "@/lib/dailyPractice";

const SITE = "https://www.nishaglobaleducation.com";
const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "assistant", "data");
const CHUNK_WORDS = 160;

type Level = "beginner" | "intermediate" | "advanced" | "any";
type Area = "ai" | "ielts" | "toefl" | "aviation" | "study-abroad" | "careers" | "general";

type Resource = {
  id: string;
  kind: "lesson" | "course" | "video" | "practice" | "interview" | "guide" | "agent" | "page";
  title: string;
  url: string;
  description: string;
  area: Area;
  level: Level;
  headings: string[];
  next?: string;
  related: string[];
};

type Chunk = { id: string; resourceId: string; heading: string; anchor?: string; text: string };
type GlossaryEntry = { term: string; definition: string; resourceId: string };

type BankQuestion = {
  id: string;
  type: "choice" | "self_check";
  bank: string;
  area: Area;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  text: string;
  context?: { title: string; paragraphs: string[] };
  options: { id: string; text: string }[];
  answer: string;
  explanation: string;
  sampleAnswer?: string;
  resourceId: string;
};

const resources = new Map<string, Resource>();
const chunks: Chunk[] = [];
const glossary: GlossaryEntry[] = [];
const questions: BankQuestion[] = [];

// The sitemap is the source of truth for what is published.
const publishedPaths = new Set(sitemap().map((entry) => entry.url.replace(SITE, "") || "/"));
const pathOf = (route: string) => route || "/";
const urlOf = (route: string) => `${SITE}${route === "/" ? "" : route}`;

const clean = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

function addResource(route: string, resource: Omit<Resource, "url">) {
  if (!publishedPaths.has(pathOf(route))) return null;
  const full: Resource = { ...resource, url: urlOf(route) };
  resources.set(full.id, full);
  return full;
}

/** Splits long text into chunks of about CHUNK_WORDS words. */
function addChunks(resourceId: string, heading: string, text: string, anchor?: string) {
  const words = clean(text).split(" ").filter(Boolean);
  if (words.length < 8) return;
  for (let start = 0; start < words.length; start += CHUNK_WORDS) {
    chunks.push({
      id: `${resourceId}::${chunks.length}`,
      resourceId,
      heading,
      anchor,
      text: words.slice(start, start + CHUNK_WORDS + 20).join(" "),
    });
  }
}

// ---------- AI Skills for All course ----------
const levelForModule = (level: number): Level => (level === 1 ? "beginner" : level === 2 ? "intermediate" : level === 5 ? "any" : "advanced");

function blockText(block: LessonBlock): string {
  switch (block.type) {
    case "p":
      return block.text;
    case "list":
      return block.items.join(". ");
    case "callout":
      return `${block.title}. ${block.text}`;
    case "diagram":
      return block.caption;
    case "example":
      return [block.title, block.input, block.output, block.note].filter(Boolean).join(". ");
    case "table":
      return [block.headers.join(", "), ...block.rows.map((row) => row.join(", "))].join(". ");
    case "roles":
      return Object.values(block.notes).join(" ");
    case "try":
      return `${block.title}. ${block.steps.join(". ")}`;
    default:
      return "";
  }
}

function indexLesson(lesson: Lesson, level: Level, number: number, nextSlug?: string) {
  const id = `lesson:${lesson.slug}`;
  const route = `${COURSE_PATH}/${lesson.slug}`;
  const headings = lesson.blocks.filter((b): b is Extract<LessonBlock, { type: "h2" }> => b.type === "h2").map((b) => b.text);
  const relatedRoutes = (lesson.related ?? []).map((r) => r.href);
  const added = addResource(route, {
    id,
    kind: "lesson",
    title: `Lesson ${number}: ${lesson.title}`,
    description: lesson.summary,
    area: "ai",
    level,
    headings,
    next: nextSlug ? `lesson:${nextSlug}` : undefined,
    related: relatedRoutes, // resolved to ids after every resource is known
  });
  if (!added) return;

  addChunks(id, "Overview", `${lesson.summary} You will learn to: ${lesson.objectives.join(". ")}`);
  let heading = "Introduction";
  let anchor: string | undefined;
  let buffer: string[] = [];
  const flush = () => {
    addChunks(id, heading, buffer.join(" "), anchor);
    buffer = [];
  };
  for (const block of lesson.blocks) {
    if (block.type === "h2") {
      flush();
      heading = block.text;
      anchor = block.id;
    } else {
      buffer.push(blockText(block));
    }
  }
  flush();
  addChunks(id, "Key takeaways", lesson.takeaways.join(" "));
  for (const entry of lesson.glossary) glossary.push({ term: entry.term, definition: entry.definition, resourceId: id });

  for (const q of lesson.quiz) {
    questions.push({
      id: `lesson:${q.id}`,
      type: "choice",
      bank: "ai-course",
      area: "ai",
      topic: lesson.title,
      difficulty: q.difficulty,
      text: q.question,
      options: q.options,
      answer: q.correctAnswer,
      explanation: q.explanation,
      resourceId: id,
    });
  }
}

addResource(COURSE_PATH, {
  id: "course:ai-skills",
  kind: "course",
  title: "AI Skills for All (free text course)",
  description:
    "A free, text-based AI course for every role in a software team, from foundations to practitioner, specialist tracks, capstone and a toolkit of frameworks and models.",
  area: "ai",
  level: "any",
  headings: MODULES.map((m) => m.title),
  related: [],
});
addChunks(
  "course:ai-skills",
  "Modules",
  MODULES.map((m) => `${m.title}: ${m.summary} For: ${m.audience}`).join(" "),
);

publishedLessons.forEach(({ module, lesson }, index) => {
  const next = publishedLessons[index + 1]?.lesson.slug;
  indexLesson(lesson.content!, levelForModule(module.level), index + 1, next);
});

for (const role of ROLES) {
  const id = `path:${role.slug}`;
  const modules = ROLE_PATHS[role.key].map((key) => MODULES.find((m) => m.id === key)).filter(Boolean);
  addResource(`${COURSE_PATH}/path/${role.slug}`, {
    id,
    kind: "course",
    title: `AI learning path for ${role.label}`,
    description: `${role.covers} ${role.becomes}`.trim(),
    area: "ai",
    level: "any",
    headings: modules.map((m) => m!.title),
    related: [],
  });
  addChunks(id, role.label, `${role.covers} ${role.becomes} Modules: ${modules.map((m) => m!.title).join(", ")}`);
}

// ---------- AI Agents video course ----------
addResource(`/courses/${COURSE.slug}`, {
  id: "course:ai-agents",
  kind: "course",
  title: COURSE.title,
  description: COURSE.description,
  area: "ai",
  level: "beginner",
  headings: [],
  related: [],
});
const videos = allCourseVideos();
videos.forEach(({ chapter, video }, index) => {
  const id = `video:${video.slug}`;
  addResource(`/courses/${COURSE.slug}/${video.slug}`, {
    id,
    kind: "video",
    title: `${COURSE.shortTitle}, Chapter ${chapter.number}: ${video.title}`,
    description: video.summary,
    area: "ai",
    level: "beginner",
    headings: video.learn,
    next: videos[index + 1] ? `video:${videos[index + 1].video.slug}` : undefined,
    related: [],
  });
  addChunks(id, video.title, `${video.summary} In this video: ${video.learn.join(". ")}`);
});

// ---------- Practice tests ----------
const areaForCategory = (category: string): Area =>
  category === "ielts" ? "ielts" : category === "toefl" ? "toefl" : category === "aviation" ? "aviation" : category === "ai-skills" ? "ai" : "general";

for (const category of practiceCategories) {
  const id = `practice-category:${category.slug}`;
  addResource(`/practice-tests/${category.slug}`, {
    id,
    kind: "practice",
    title: category.title,
    description: category.description,
    area: areaForCategory(category.slug),
    level: "any",
    headings: [],
    related: [],
  });
  addChunks(id, category.title, `${category.description} ${category.heroText}`);
}

for (const set of practiceSets.filter((s) => s.isLive !== false)) {
  const id = `practice:${set.category}/${set.slug}`;
  const next = getNextPracticeSets(set)[0];
  addResource(`/practice-tests/${set.category}/${set.slug}`, {
    id,
    kind: "practice",
    title: set.title,
    description: set.description,
    area: areaForCategory(set.category),
    level: set.level,
    headings: [set.examType, set.sectionLabel ?? ""].filter(Boolean),
    next: next ? `practice:${next.category}/${next.slug}` : undefined,
    related: [`/practice-tests/${set.category}`],
  });
  // Intro and description only: the questions and answers are never indexed as page text.
  addChunks(id, set.title, `${set.description} ${set.intro} Keywords: ${set.keywords.join(", ")}`);
}

for (const exam of DAILY_EXAMS) {
  const area = areaForCategory(exam.category);
  for (const q of getDailyPool(exam)) {
    const sourceRoute = q.source.href;
    questions.push({
      id: `daily:${exam.slug}:${q.id}`,
      type: "choice",
      bank: `practice-${exam.slug}`,
      area,
      topic: `${exam.label}: ${q.source.title}`,
      difficulty: "medium",
      text: q.text,
      context: q.context,
      options: q.options,
      answer: q.correct,
      explanation: q.explanation,
      resourceId: `practice:${sourceRoute.replace("/practice-tests/", "")}`,
    });
  }
}

// ---------- AI interview questions (free-text: self-check only) ----------
const interviewId = "page:ai-interview-questions";
addResource("/ai-interview-questions", {
  id: interviewId,
  kind: "interview",
  title: "AI Interview Questions and Answers",
  description: "Common AI, machine learning and LLM interview questions with model answers and tips.",
  area: "ai",
  level: "intermediate",
  headings: aiInterviewTopics.map((t) => t.title),
  related: ["/agents/ai-architect-interview-coach"],
});
for (const topic of aiInterviewTopics) {
  addChunks(interviewId, topic.title, `${topic.summary} ${topic.questions.map((q) => q.question).join(" ")}`, topic.slug);
  topic.questions.forEach((q, index) => {
    questions.push({
      id: `interview:${topic.slug}:${index + 1}`,
      type: "self_check",
      bank: "ai-interview",
      area: "ai",
      topic: `AI interview: ${topic.title}`,
      difficulty: "medium",
      text: q.question,
      options: [],
      answer: "",
      explanation: q.tip ?? "",
      sampleAnswer: q.answer.join("\n\n"),
      resourceId: interviewId,
    });
  });
}

// ---------- Guides, skills, agents and country resources ----------
for (const post of getIndexableBlogPosts()) {
  const full = getBlogBySlug(post.slug)!;
  const id = `blog:${post.slug}`;
  const area: Area = /ielts/i.test(post.title) ? "ielts" : /toefl/i.test(post.title) ? "toefl" : /study|visa|universit/i.test(post.title) ? "study-abroad" : /\bai\b|agent|prompt|llm/i.test(post.title) ? "ai" : "careers";
  addResource(`/blog/${post.slug}`, {
    id,
    kind: "guide",
    title: post.title,
    description: post.description,
    area,
    level: "any",
    headings: full.content.mainExplanation.map((s) => s.heading),
    related: (full.relatedSlugs ?? []).map((slug) => `/blog/${slug}`),
  });
  addChunks(id, "Introduction", full.content.introduction.join(" "));
  for (const section of full.content.mainExplanation) addChunks(id, section.heading, section.paragraphs.join(" "));
  addChunks(id, "Step by step", full.content.stepByStepGuidance.map((s) => `${s.title}: ${s.detail}`).join(" "));
  addChunks(id, "Tips", [...full.content.commonMistakes, ...full.content.finalTips].join(" "));
  addChunks(id, "FAQ", full.content.faqs.map((f) => `${f.question} ${f.answer}`).join(" "));
}

// The blog listing is rendered per request (filters), so it has no prerendered HTML.
addResource("/blog", {
  id: "page:blog",
  kind: "page",
  title: "Blog: study abroad, English tests, AI and career guides",
  description: "Guides on IELTS and TOEFL preparation, studying abroad, AI skills and global careers.",
  area: "general",
  level: "any",
  headings: [],
  related: [],
});

for (const page of skillsPages) {
  const id = `skill:${page.slug}`;
  addResource(`/skills/${page.slug}`, {
    id,
    kind: "guide",
    title: page.title,
    description: page.description,
    area: /ai|machine|prompt|data/i.test(page.title) ? "ai" : "careers",
    level: "any",
    headings: page.sections.map((s) => s.title),
    related: [],
  });
  addChunks(id, "Introduction", page.intro);
  for (const section of page.sections) addChunks(id, section.title, section.content.join(" "));
}

addResource(AGENTS_PATH, {
  id: "page:agents",
  kind: "agent",
  title: "Live Useful Agents",
  description: "Free study and career agents that run in your browser.",
  area: "general",
  level: "any",
  headings: liveAgents.map((a) => a.name),
  related: [],
});
for (const agent of liveAgents) {
  const id = `agent:${agent.slug}`;
  addResource(`${AGENTS_PATH}/${agent.slug}`, {
    id,
    kind: "agent",
    title: agent.name,
    description: agent.tagline,
    area: agent.category === "study-abroad" ? "study-abroad" : agent.category === "career" ? "careers" : "general",
    level: "any",
    headings: agent.does,
    related: [AGENTS_PATH],
  });
  addChunks(id, agent.name, `${agent.description} ${agent.does.join(". ")}`);
}

for (const country of countryResourcesWithTopics) {
  if (isCountryUsingDefaultTopics(country.slug)) continue;
  const id = `country:${country.slug}`;
  addResource(`/resources/country/${country.slug}`, {
    id,
    kind: "guide",
    title: country.heroTitle,
    description: country.description,
    area: "study-abroad",
    level: "any",
    headings: country.topics.map((t) => t.title),
    related: [],
  });
  addChunks(id, country.name, `${country.overview.join(" ")} ${country.highlights.join(" ")}`);
  for (const topic of country.topics) {
    const topicId = `country:${country.slug}/${topic.slug}`;
    addResource(`/resources/country/${country.slug}/${topic.slug}`, {
      id: topicId,
      kind: "guide",
      title: topic.title,
      description: topic.description,
      area: "study-abroad",
      level: "any",
      headings: topic.sections.map((s) => s.title),
      related: [`/resources/country/${country.slug}`],
    });
    addChunks(topicId, topic.title, topic.intro);
    for (const section of topic.sections) addChunks(topicId, section.title, section.points.join(" "));
  }
}

// ---------- Remaining published pages: read the prerendered HTML ----------
// Pages whose body changes through the day (news, model releases) only get their title
// and description, so the assistant never repeats stale headlines.
const TITLE_ONLY = new Set(["/", "/ai-news", "/ai-models", "/practice-tests/daily", "/install"]);

const decode = (html: string) =>
  html
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
const stripTags = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function htmlFileFor(route: string) {
  const name = route === "/" ? "index" : route.slice(1);
  return join(ROOT, ".next", "server", "app", `${name}.html`);
}

const areaForRoute = (route: string): Area =>
  /study|international|resources\/country/.test(route)
    ? "study-abroad"
    : /ielts/.test(route)
      ? "ielts"
      : /toefl/.test(route)
        ? "toefl"
        : /aviation/.test(route)
          ? "aviation"
          : /careers|jobs|career/.test(route)
            ? "careers"
            : /ai|skills|agents/.test(route)
              ? "ai"
              : "general";

const indexedPaths = new Set([...resources.values()].map((r) => pathOf(r.url.replace(SITE, ""))));
let missingHtml = 0;
for (const route of publishedPaths) {
  if (indexedPaths.has(route)) continue;
  const file = htmlFileFor(route);
  if (!existsSync(file)) {
    missingHtml += 1;
    console.warn(`  no prerendered HTML for ${route}; skipped`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const title = stripTags(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? route).replace(/\s*\|\s*Nishaglobal Education\s*$/i, "");
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
  const main = (html.match(/<main[^>]*>([\s\S]*)<\/main>/)?.[1] ?? "")
    .replace(/<(script|style|svg|nav|noscript|template)[\s\S]*?<\/\1>/g, " ")
    .replace(/<details[\s\S]*?<\/details>/g, (block) => block); // FAQ text is public content
  const id = `page:${route === "/" ? "home" : route.slice(1)}`;
  const sections = main.split(/<h2[^>]*>/);
  const headings = sections.slice(1).map((s) => stripTags(s.split(/<\/h2>/)[0]));
  addResource(route, { id, kind: "page", title, description, area: areaForRoute(route), level: "any", headings, related: [] });
  addChunks(id, title, description);
  if (TITLE_ONLY.has(route)) continue;
  addChunks(id, "Introduction", stripTags(sections[0]));
  sections.slice(1).forEach((section, index) => {
    const [headingHtml, ...rest] = section.split(/<\/h2>/);
    addChunks(id, headings[index] || stripTags(headingHtml), stripTags(rest.join(" ")));
  });
}

// ---------- Resolve related routes to ids and validate every link ----------
const idForPath = new Map([...resources.values()].map((r) => [pathOf(r.url.replace(SITE, "")), r.id]));
for (const resource of resources.values()) {
  resource.related = [...new Set(resource.related.map((ref) => (ref.startsWith("/") ? idForPath.get(ref) : ref)).filter((id): id is string => Boolean(id && resources.has(id) && id !== resource.id)))];
  if (resource.next && !resources.has(resource.next)) delete resource.next;
  if (!publishedPaths.has(pathOf(resource.url.replace(SITE, "")))) throw new Error(`Unpublished URL in index: ${resource.url}`);
}
for (const q of questions) {
  if (!resources.has(q.resourceId)) throw new Error(`Question ${q.id} points to unknown resource ${q.resourceId}`);
}

// Starting points offered when a learner is not sure what to pick.
const topics = [
  { label: "AI basics", query: "what is ai machine learning llm", area: "ai" },
  { label: "Prompting", query: "prompting prompt engineering", area: "ai" },
  { label: "RAG", query: "rag retrieval augmented generation", area: "ai" },
  { label: "AI agents", query: "ai agents tools agent loop", area: "ai" },
  { label: "IELTS", query: "ielts practice", area: "ielts" },
  { label: "TOEFL", query: "toefl practice", area: "toefl" },
  { label: "Study abroad", query: "study abroad visa", area: "study-abroad" },
  { label: "Aviation careers", query: "aviation cabin crew", area: "aviation" },
];

const banks = [...new Set(questions.map((q) => q.bank))].map((bank) => ({
  bank,
  count: questions.filter((q) => q.bank === bank).length,
}));

mkdirSync(OUT_DIR, { recursive: true });
const contentIndex = {
  version: 1,
  site: SITE,
  resources: [...resources.values()].sort((a, b) => a.id.localeCompare(b.id)),
  chunks,
  glossary,
  topics,
  practiceBanks: banks,
};
writeFileSync(join(OUT_DIR, "content-index.json"), `${JSON.stringify(contentIndex)}\n`);
writeFileSync(join(OUT_DIR, "question-bank.json"), `${JSON.stringify({ version: 1, questions })}\n`);
if (!existsSync(dirname(OUT_DIR))) throw new Error("assistant directory missing");

console.log(
  `Indexed ${resources.size} resources, ${chunks.length} chunks, ${glossary.length} glossary terms; ${questions.length} practice questions in ${banks.length} banks.`,
);
if (missingHtml) console.log(`${missingHtml} published page(s) had no prerendered HTML. Run "npm run build" first for a complete index.`);
