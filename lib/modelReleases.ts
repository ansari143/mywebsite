// Latest AI model releases, taken only from the model makers' own channels: their official news
// feeds and pages, and their official Hugging Face organisation accounts for open-weight models.
// Rebuilt twice a day (see MODEL_RELEASES_REFRESH_SECONDS).

import { decodeEntities, parseFeed } from "@/lib/aiNews";

export const MODEL_RELEASES_REFRESH_SECONDS = 12 * 60 * 60;

export type Announcement = { provider: string; title: string; link: string; published: number; summary: string };
export type OpenModel = { org: string; orgLabel: string; family: string; link: string; task: string; published: number; variants: number; likes: number };
export type ModelReleases = { announcements: Announcement[]; openModels: OpenModel[]; updatedAt: number; sources: string[] };

export const ANNOUNCEMENT_SOURCES = [
  { provider: "OpenAI", url: "https://openai.com/news/rss.xml", home: "https://openai.com/news/" },
  { provider: "Google", url: "https://blog.google/innovation-and-ai/technology/ai/rss/", home: "https://blog.google/technology/ai/" },
  { provider: "Google DeepMind", url: "https://deepmind.google/blog/rss.xml", home: "https://deepmind.google/discover/blog/" },
  { provider: "Mistral AI", url: "https://mistral.ai/news/rss", home: "https://mistral.ai/news" },
  { provider: "Anthropic", url: "https://www.anthropic.com/news", home: "https://www.anthropic.com/news", html: true },
] as const;

export const OPEN_MODEL_ORGS: { org: string; label: string }[] = [
  { org: "meta-llama", label: "Meta" },
  { org: "mistralai", label: "Mistral AI" },
  { org: "google", label: "Google" },
  { org: "Qwen", label: "Alibaba Qwen" },
  { org: "deepseek-ai", label: "DeepSeek" },
  { org: "microsoft", label: "Microsoft" },
  { org: "nvidia", label: "NVIDIA" },
  { org: "openai", label: "OpenAI" },
  { org: "ibm-granite", label: "IBM" },
];

const MODEL_FAMILY =
  /\b(GPT[-\s]?\d|gpt-oss|o\d(-mini|-pro)?|Sora|Whisper|Claude|Opus|Sonnet|Haiku|Gemini \d|Gemma|EmbeddingGemma|Veo|Imagen|Genie|Lyria|Llama|Mistral (Large|Medium|Small|OCR)|[A-Z][a-z]*[sx]tral|Qwen|DeepSeek|Granite|Phi-\d|Nemotron)\b/;
const RELEASE_SIGNAL = /\b(introducing|announcing|meet|launch(es|ing)?|releas(e|es|ed|ing)|now available|our (next|new|newest|latest)|new generation)\b/i;
const NOT_A_RELEASE =
  /responsib|safety|safely|partner|raises?\b|funding|\bROI\b|achieves|customer|case study|polic|grant|program|report|builds?\b|with NVIDIA|how we|lessons|interview|podcast|hiring|event|\bhelps?\b|\bmatches\b|\bcuts?\b|\btakes\b|progress/i;

/**
 * True for headlines that announce a model, not company news or customer stories about one:
 * the headline must name a model family and either start with it or use launch wording.
 */
export function isModelRelease(title: string): boolean {
  const family = title.match(MODEL_FAMILY);
  if (!family || NOT_A_RELEASE.test(title)) return false;
  return family.index === 0 || RELEASE_SIGNAL.test(title);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const NEWS_SECTIONS = new Set(["announcements", "product", "policy", "societal-impacts", "research", "news", "economic-research"]);

/** Reads Anthropic's news listing page: each item has a <time> date, a /news/ link and a heading. */
export function parseAnthropicNews(html: string): Announcement[] {
  const out: Announcement[] = [];
  const chunks = html.split("<time").slice(1);
  for (const chunk of chunks) {
    const date = chunk.match(/^[^>]*>([A-Z][a-z]{2}) (\d{1,2}), (\d{4})<\/time>/);
    if (!date) continue;
    const slug = [...chunk.slice(0, 4000).matchAll(/href="\/news\/([a-z0-9-]+)"/g)].map((m) => m[1]).find((s) => !NEWS_SECTIONS.has(s));
    if (!slug) continue;
    const heading = chunk.slice(0, 4000).match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/)?.[1];
    const alt = chunk.slice(0, 4000).match(/alt="([^"]+)"/)?.[1];
    const title = decodeEntities((heading ?? (alt && !/thumbnail|image/i.test(alt) ? alt : "")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (!title) continue;
    const month = MONTHS.indexOf(date[1]);
    out.push({ provider: "Anthropic", title, link: `https://www.anthropic.com/news/${slug}`, published: Date.UTC(Number(date[3]), month, Number(date[2])), summary: "" });
  }
  return out;
}

type HubModel = { id: string; createdAt?: string; likes?: number; downloads?: number; pipeline_tag?: string };

const QUANTISED = /(gguf|awq|gptq|-bnb|-4bit|-8bit|int4|int8|-fp8|-mlx|onnx|quantized|-nf4|nvfp4|mxfp4|-fp4|w4a16|eagle)/i;
const TASK_LABELS: Record<string, string> = {
  "text-generation": "Text / chat",
  "image-text-to-text": "Vision + text",
  "text-to-image": "Image generation",
  "image-to-image": "Image editing",
  "automatic-speech-recognition": "Speech to text",
  "text-to-speech": "Text to speech",
  "feature-extraction": "Embeddings",
  "sentence-similarity": "Embeddings",
  "text-ranking": "Reranking",
  "image-classification": "Image classification",
  "text-to-video": "Video generation",
  "any-to-any": "Multimodal",
};

/** Model family name without sizes and variant suffixes, so related releases are grouped. */
export function familyName(id: string): string {
  let name = id.split("/")[1] ?? id;
  name = name.replace(/-(\d+(\.\d+)?[BbMm])(-A\d+(\.\d+)?[Bb])?/g, "");
  for (let i = 0; i < 4; i++) name = name.replace(/-(Instruct|Base|Chat|it|pt|Thinking|Preview|Turbo|Lite|Flash|Reasoning|hf|HF)$/i, "");
  return name.replace(/[-_]+$/, "");
}

/** Groups an organisation's recent Hugging Face repos into model families. */
export function groupOpenModels(org: string, orgLabel: string, models: HubModel[], now: number, days = 45): OpenModel[] {
  const families = new Map<string, OpenModel>();
  for (const m of models) {
    const published = Date.parse(m.createdAt ?? "");
    if (!Number.isFinite(published) || now - published > days * 86400000 || QUANTISED.test(m.id)) continue;
    if ((m.likes ?? 0) < 50 && (m.downloads ?? 0) < 20000) continue; // skip test, internal and niche research repos
    const family = familyName(m.id);
    const existing = families.get(family);
    if (!existing) {
      families.set(family, { org, orgLabel, family, link: `https://huggingface.co/${m.id}`, task: TASK_LABELS[m.pipeline_tag ?? ""] ?? "Model", published, variants: 1, likes: m.likes ?? 0 });
    } else {
      existing.variants += 1;
      existing.published = Math.min(existing.published, published);
      if ((m.likes ?? 0) > existing.likes) existing.link = `https://huggingface.co/${m.id}`;
      existing.likes += m.likes ?? 0;
    }
  }
  return [...families.values()];
}

const USER_AGENT = "Mozilla/5.0 (compatible; NishaglobalEducationNews/1.0; +https://www.nishaglobaleducation.com/ai-models)";

async function fetchText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, next: { revalidate: MODEL_RELEASES_REFRESH_SECONDS }, signal: AbortSignal.timeout(12000) });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}

/** Fetches every source (cached for 12 hours). Never throws; missing sources are simply skipped. */
export async function getModelReleases(now = Date.now()): Promise<ModelReleases> {
  const sources: string[] = [];
  const announcementLists = await Promise.all(
    ANNOUNCEMENT_SOURCES.map(async (source) => {
      const body = await fetchText(source.url);
      if (!body) return [];
      const items = "html" in source ? parseAnthropicNews(body) : parseFeed(body, source.provider).map((i) => ({ ...i, provider: source.provider }));
      if (items.length) sources.push(source.provider);
      return items.map((i) => ({ provider: source.provider, title: i.title, link: i.link, published: i.published, summary: i.summary }));
    }),
  );
  const announcements = announcementLists
    .flat()
    .filter((a) => isModelRelease(a.title) && now - a.published <= 120 * 86400000 && a.published <= now + 86400000)
    .sort((a, b) => b.published - a.published)
    .filter((a, i, all) => all.findIndex((b) => b.title === a.title) === i)
    .slice(0, 12);

  const openLists = await Promise.all(
    OPEN_MODEL_ORGS.map(async ({ org, label }) => {
      const body = await fetchText(`https://huggingface.co/api/models?author=${encodeURIComponent(org)}&sort=createdAt&direction=-1&limit=40`);
      try {
        const models = body ? (JSON.parse(body) as HubModel[]) : [];
        if (models.length) sources.push(`${label} on Hugging Face`);
        return groupOpenModels(org, label, models, now).sort((a, b) => b.published - a.published).slice(0, 2);
      } catch {
        return [];
      }
    }),
  );
  const openModels = openLists.flat().sort((a, b) => b.published - a.published).slice(0, 15);

  return { announcements, openModels, updatedAt: now, sources };
}
