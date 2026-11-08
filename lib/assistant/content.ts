// Local search over published website content (BM25, no embeddings, no external calls).
//
// The index is built from the Next.js site by `npm run assistant:index`. Resource ids are
// resolved to URLs here, on the server, and every link shown to a learner must be a URL
// from this index.

const STOPWORDS = new Set(
  `a an the and or but if of to in on at by for with from as is are was were be been being it its this that these those
  i me my we our you your he she they them their what which who whom how why when where do does did can could should would
  will shall may might must about into over under than then so too very just also not no yes please tell explain show give
  find me want learn know understand teach help need some any all more most other such only own same lesson lessons topic
  kya hai hain ka ki ke ko se me mein aur ya kaise kyu kyun kab kahan mujhe muje hum tum aap batao bataiye samjhao samjhaiye
  sikhna sikhao chahiye karna karo karte hota hoti hote ek yeh ye woh wo bhi`.split(/\s+/),
);

const SYNONYMS: Record<string, string> = {
  rag: "retrieval augmented generation",
  llm: "large language model",
  llms: "large language model",
  ml: "machine learning",
  genai: "generative ai",
  nlp: "natural language processing",
  mcp: "model context protocol",
  ielts: "ielts",
  toefl: "toefl",
  abroad: "study abroad",
  visa: "visa student",
};

const WORD = /[a-z0-9ऀ-ॿ]+/g;
const NON_WORD = /[^a-z0-9ऀ-ॿ]/g;
const isDigits = (word: string) => /^[0-9]+$/.test(word);

export function stem(word: string): string {
  if (isDigits(word) || word.length <= 3) return word;
  for (const [suffix, replacement] of [["ies", "y"], ["ing", ""], ["ed", ""], ["es", ""], ["s", ""]] as const) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) return word.slice(0, -suffix.length) + replacement;
  }
  return word;
}

export function tokenize(text: string, expand = false): string[] {
  const out: string[] = [];
  for (const word of text.toLowerCase().match(WORD) ?? []) {
    if (STOPWORDS.has(word) || (word.length < 2 && !isDigits(word))) continue;
    out.push(stem(word));
    if (expand && SYNONYMS[word]) {
      for (const extra of SYNONYMS[word].split(" ")) if (!STOPWORDS.has(extra)) out.push(stem(extra));
    }
  }
  return out;
}

export type Resource = {
  id: string;
  kind: string;
  title: string;
  url: string;
  description: string;
  area: string;
  level: string;
  headings: string[];
  next: string | null;
  related: string[];
};

export type Chunk = { id: string; resourceId: string; heading: string; anchor: string | null; text: string };

export type Hit = {
  resource: Resource;
  chunk: Chunk;
  score: number;
  /** Share of the query's terms found in the best chunk. */
  coverage: number;
  excerpt: string;
};

export type GlossaryEntry = { term: string; definition: string; resourceId: string };
export type Topic = { label: string; [key: string]: string };

export type RawContentIndex = {
  site: string;
  resources: (Partial<Resource> & { id: string; kind: string; title: string; url: string })[];
  chunks: { id: string; resourceId: string; heading: string; anchor?: string | null; text: string }[];
  glossary?: GlossaryEntry[];
  topics?: Topic[];
};

export function hitUrl(hit: Hit): string {
  return hit.chunk.anchor ? `${hit.resource.url}#${hit.chunk.anchor}` : hit.resource.url;
}

export function hitRef(hit: Hit): string {
  return hit.chunk.anchor ? `${hit.resource.id}#${hit.chunk.anchor}` : hit.resource.id;
}

function count(terms: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1);
  return counts;
}

const round = (value: number, digits: number) => Math.round(value * 10 ** digits) / 10 ** digits;

export class ContentIndex {
  readonly site: string;
  readonly resources: Map<string, Resource>;
  readonly chunks: Chunk[];
  readonly glossary: GlossaryEntry[];
  readonly topics: Topic[];
  private docTerms: Map<string, number>[] = [];
  private docLen: number[] = [];
  private df = new Map<string, number>();
  private avgLen = 1;
  private urls = new Set<string>();

  constructor(raw: RawContentIndex) {
    this.site = raw.site;
    this.resources = new Map(
      raw.resources.map((r) => [
        r.id,
        {
          id: r.id,
          kind: r.kind,
          title: r.title,
          url: r.url,
          description: r.description ?? "",
          area: r.area ?? "general",
          level: r.level ?? "any",
          headings: r.headings ?? [],
          next: r.next ?? null,
          related: r.related ?? [],
        },
      ]),
    );
    this.chunks = raw.chunks
      .filter((c) => this.resources.has(c.resourceId))
      .map((c) => ({ id: c.id, resourceId: c.resourceId, heading: c.heading, anchor: c.anchor ?? null, text: c.text }));
    this.glossary = (raw.glossary ?? []).filter((g) => this.resources.has(g.resourceId));
    this.topics = raw.topics ?? [];
    for (const chunk of this.chunks) {
      const resource = this.resources.get(chunk.resourceId)!;
      const heading = tokenize(chunk.heading);
      const title = tokenize(resource.title);
      const counts = count([...tokenize(chunk.text), ...heading, ...heading, ...title, ...title, ...title]);
      this.docTerms.push(counts);
      let length = 0;
      for (const [term, n] of counts) {
        length += n;
        this.df.set(term, (this.df.get(term) ?? 0) + 1);
      }
      this.docLen.push(length);
    }
    this.avgLen = this.docLen.length ? this.docLen.reduce((a, b) => a + b, 0) / this.docLen.length : 1;
    for (const resource of this.resources.values()) this.urls.add(ContentIndex.normalise(resource.url));
  }

  search(query: string, { limit = 5, areas, kinds, level }: { limit?: number; areas?: Set<string>; kinds?: Set<string>; level?: string | null } = {}): Hit[] {
    const terms = [...new Set(tokenize(query, true))];
    if (!terms.length) return [];
    const n = this.chunks.length;
    const k1 = 1.4;
    const b = 0.75;
    const best = new Map<string, { score: number; index: number; coverage: number }>();
    this.docTerms.forEach((counts, i) => {
      const resource = this.resources.get(this.chunks[i].resourceId)!;
      if (areas?.size && !areas.has(resource.area)) return;
      if (kinds?.size && !kinds.has(resource.kind)) return;
      let score = 0;
      let matched = 0;
      for (const term of terms) {
        const tf = counts.get(term) ?? 0;
        if (!tf) continue;
        matched += 1;
        const df = this.df.get(term) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        score += (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * this.docLen[i]) / this.avgLen));
      }
      if (!matched) return;
      if (level && resource.level === level) score *= 1.15;
      const coverage = matched / terms.length;
      score *= 0.5 + coverage; // chunks matching more of the question rank higher
      const current = best.get(resource.id);
      if (!current || score > current.score) best.set(resource.id, { score, index: i, coverage });
    });
    return [...best.values()]
      .sort((x, y) => y.score - x.score)
      .slice(0, limit)
      .map(({ score, index, coverage }) => {
        const chunk = this.chunks[index];
        return { resource: this.resources.get(chunk.resourceId)!, chunk, score: round(score, 3), coverage: round(coverage, 2), excerpt: ContentIndex.excerpt(chunk.text, terms) };
      });
  }

  static excerpt(text: string, terms: string[], words = 48): string {
    const tokens = text.split(/\s+/).filter(Boolean);
    let start = 0;
    for (let position = 0; position < tokens.length; position++) {
      if (terms.includes(stem(tokens[position].toLowerCase().replace(NON_WORD, "")))) {
        start = Math.max(0, position - 12);
        break;
      }
    }
    const piece = tokens.slice(start, start + words).join(" ");
    return (start ? "… " : "") + piece + (start + words < tokens.length ? " …" : "");
  }

  glossaryMatches(query: string, limit = 2): GlossaryEntry[] {
    const queryTerms = new Set(tokenize(query, true));
    const matches: [number, GlossaryEntry][] = [];
    for (const entry of this.glossary) {
      const termTokens = new Set(tokenize(entry.term));
      if (termTokens.size && [...termTokens].every((t) => queryTerms.has(t))) matches.push([termTokens.size, entry]);
    }
    matches.sort((x, y) => y[0] - x[0]);
    const seen = new Set<string>();
    const out: GlossaryEntry[] = [];
    for (const [, entry] of matches) {
      const key = entry.term.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry);
      if (out.length >= limit) break;
    }
    return out;
  }

  private static normalise(url: string): string {
    const parsed = new URL(url.trim());
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${path}`;
  }

  /** True only for an exact page in the index (an in-page #anchor is allowed). */
  isTrustedUrl(url: string): boolean {
    let parsed: URL;
    try {
      parsed = new URL(url.trim());
    } catch {
      return false;
    }
    if (parsed.protocol !== "https:" || parsed.search || parsed.username || parsed.password) return false;
    return this.urls.has(ContentIndex.normalise(url));
  }

  resolve(resourceId: string): Resource | undefined {
    return this.resources.get(resourceId);
  }

  nextFor(resourceId: string): Resource | undefined {
    const resource = this.resources.get(resourceId);
    return resource?.next ? this.resources.get(resource.next) : undefined;
  }
}
