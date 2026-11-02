// "Today in AI": the top 10 AI stories, rebuilt every 5 hours from reputable tech news outlets.
// Stories are ranked by how much attention they are getting right now: how many outlets cover the
// same story (including Google News), Hacker News points, and how recent they are.
// We show headlines, a short summary from the publisher's own feed, and link to the original article.

export const NEWS_REFRESH_SECONDS = 5 * 60 * 60;

export type NewsSource = { id: string; name: string; feed: string; home: string; aiOnly: boolean };

export const NEWS_SOURCES: NewsSource[] = [
  { id: "techcrunch", name: "TechCrunch", feed: "https://techcrunch.com/category/artificial-intelligence/feed/", home: "https://techcrunch.com", aiOnly: true },
  { id: "verge", name: "The Verge", feed: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", home: "https://www.theverge.com", aiOnly: true },
  { id: "mittr", name: "MIT Technology Review", feed: "https://www.technologyreview.com/topic/artificial-intelligence/feed", home: "https://www.technologyreview.com", aiOnly: true },
  { id: "ars", name: "Ars Technica", feed: "https://arstechnica.com/ai/feed/", home: "https://arstechnica.com", aiOnly: true },
  { id: "wired", name: "Wired", feed: "https://www.wired.com/feed/tag/ai/latest/rss", home: "https://www.wired.com", aiOnly: true },
  { id: "guardian", name: "The Guardian", feed: "https://www.theguardian.com/technology/artificialintelligenceai/rss", home: "https://www.theguardian.com", aiOnly: true },
  { id: "bbc", name: "BBC News", feed: "https://feeds.bbci.co.uk/news/technology/rss.xml", home: "https://www.bbc.co.uk/news/technology", aiOnly: false },
];

const GOOGLE_NEWS = "https://news.google.com/rss/search?q=artificial%20intelligence%20when:1d&hl=en-US&gl=US&ceid=US:en";
const HACKER_NEWS = (since: number) =>
  `https://hn.algolia.com/api/v1/search_by_date?tags=story&query=AI&numericFilters=created_at_i>${since},points>15&hitsPerPage=100`;

export type NewsItem = { title: string; link: string; source: string; published: number; summary: string };
export type Signal = { title: string; source?: string; url?: string; points?: number };
export type Story = NewsItem & { outlets: string[]; hnPoints: number; score: number; trending: boolean };
export type AiNews = { stories: Story[]; updatedAt: number; sources: string[] };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

const clean = (raw: string) =>
  decodeEntities(raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1"))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tag = (block: string, name: string) => block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"))?.[1];

function clip(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : max).trim()}…`;
}

/** Parses RSS 2.0 and Atom feeds into news items. */
export function parseFeed(xml: string, source: string): NewsItem[] {
  const blocks = xml.split(/<item[\s>]|<entry[\s>]/i).slice(1);
  const items: NewsItem[] = [];
  for (const block of blocks) {
    const title = clean(tag(block, "title") ?? "");
    const atomLink = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i)?.[1] ?? block.match(/<link[^>]*href=["']([^"']+)["']/i)?.[1];
    const link = clean(tag(block, "link") ?? "") || atomLink || "";
    const date = tag(block, "pubDate") ?? tag(block, "published") ?? tag(block, "updated") ?? tag(block, "dc:date") ?? "";
    const published = Date.parse(clean(date));
    const summary = clip(clean(tag(block, "description") ?? tag(block, "summary") ?? ""), 220);
    if (title && /^https?:\/\//.test(link) && Number.isFinite(published)) items.push({ title, link: decodeEntities(link), source, published, summary });
  }
  return items;
}

const AI_PATTERN = /\bAI\b|artificial intelligence|machine learning|\bLLMs?\b|chatbot|ChatGPT|OpenAI|Anthropic|\bClaude\b|Gemini|DeepMind|Copilot|deepfake|neural network|generative|Grok|Mistral|Llama|Nvidia|robot/i;

export function isAiRelated(text: string): boolean {
  return AI_PATTERN.test(text);
}

const STOPWORDS = new Set(
  "the a an and or but for nor of on in to with at by from as is are was were be been it its this that these those how why what who when where will would can could should may might new says said say after over into about than more most just your you our their his her they them not now first also get gets got make makes made ai artificial intelligence report reports".split(" "),
);

/** Significant words in a headline, used to spot the same story across outlets. */
export function keywords(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[’']s\b/g, "")
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w)),
  );
}

export function sameStory(a: Set<string>, b: Set<string>): boolean {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  return shared >= 2 && shared / Math.min(a.size, b.size) >= 0.5;
}

/** Google News titles end with " - Outlet name". */
export function splitGoogleTitle(title: string): Signal {
  const i = title.lastIndexOf(" - ");
  return i > 0 ? { title: title.slice(0, i), source: title.slice(i + 3) } : { title };
}

type Cluster = { items: NewsItem[]; words: Set<string>; outlets: Set<string>; hnPoints: number };

export function rankStories(items: NewsItem[], google: Signal[], hn: Signal[], now: number, limit = 10): Story[] {
  const pick = (maxHours: number) => {
    const recent = items.filter((item) => now - item.published <= maxHours * 3600000 && item.published <= now + 3600000).sort((a, b) => b.published - a.published);
    const clusters: Cluster[] = [];
    for (const item of recent) {
      const words = keywords(item.title);
      const match = clusters.find((c) => sameStory(c.words, words));
      if (match) {
        match.items.push(item);
        match.outlets.add(item.source);
        words.forEach((w) => match.words.add(w));
      } else {
        clusters.push({ items: [item], words, outlets: new Set([item.source]), hnPoints: 0 });
      }
    }
    for (const signal of google) {
      const words = keywords(signal.title);
      const match = clusters.find((c) => sameStory(c.words, words));
      if (match && signal.source) match.outlets.add(signal.source);
    }
    for (const signal of hn) {
      const words = keywords(signal.title);
      const match = clusters.find((c) => (signal.url && c.items.some((i) => i.link.split("?")[0] === signal.url!.split("?")[0])) || sameStory(c.words, words));
      if (match) match.hnPoints = Math.max(match.hnPoints, signal.points ?? 0);
    }
    return clusters;
  };

  let clusters = pick(48);
  if (clusters.length < limit) clusters = pick(120);

  const scored = clusters.map((c) => {
    const newest = Math.max(...c.items.map((i) => i.published));
    const hours = (now - newest) / 3600000;
    const coverage = c.outlets.size;
    const score = 3 * Math.min(coverage, 8) + 2 * Math.log10(1 + c.hnPoints) + 4 * Math.exp(-hours / 18);
    // Lead with the earliest report that has a summary (usually the outlet that broke it).
    const lead = [...c.items].sort((a, b) => Number(Boolean(b.summary)) - Number(Boolean(a.summary)) || a.published - b.published)[0];
    return { ...lead, outlets: [...c.outlets], hnPoints: c.hnPoints, score: Math.round(score * 100) / 100, trending: coverage >= 3 || c.hnPoints >= 100 };
  });

  // Keep the list varied: at most 3 lead stories from the same outlet.
  const perSource = new Map<string, number>();
  const out: Story[] = [];
  for (const story of scored.sort((a, b) => b.score - a.score)) {
    const count = perSource.get(story.source) ?? 0;
    if (count >= 3) continue;
    perSource.set(story.source, count + 1);
    out.push(story);
    if (out.length === limit) break;
  }
  return out;
}

const USER_AGENT = "Mozilla/5.0 (compatible; NishaglobalEducationNews/1.0; +https://www.nishaglobaleducation.com/ai-news)";

async function fetchText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, next: { revalidate: NEWS_REFRESH_SECONDS }, signal: AbortSignal.timeout(10000) });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}

/** Fetches every source (cached for 5 hours) and returns today's top 10. Never throws. */
export async function getTopAiNews(now = Date.now()): Promise<AiNews> {
  const since = Math.floor(now / 1000) - 48 * 3600;
  const [feeds, googleXml, hnJson] = await Promise.all([
    Promise.all(NEWS_SOURCES.map(async (source) => ({ source, xml: await fetchText(source.feed) }))),
    fetchText(GOOGLE_NEWS),
    fetchText(HACKER_NEWS(since)),
  ]);

  const items = feeds.flatMap(({ source, xml }) => (xml ? parseFeed(xml, source.name).filter((item) => source.aiOnly || isAiRelated(`${item.title} ${item.summary}`)) : []));
  const google = googleXml ? parseFeed(googleXml, "Google News").map((item) => splitGoogleTitle(item.title)) : [];
  let hn: Signal[] = [];
  try {
    const parsed = hnJson ? (JSON.parse(hnJson) as { hits?: { title?: string; url?: string; points?: number }[] }) : null;
    hn = (parsed?.hits ?? []).filter((h) => h.title).map((h) => ({ title: h.title!, url: h.url, points: h.points ?? 0 }));
  } catch {
    hn = [];
  }

  return {
    stories: rankStories(items, google, hn, now),
    updatedAt: now,
    sources: feeds.filter((f) => f.xml).map((f) => f.source.name),
  };
}
