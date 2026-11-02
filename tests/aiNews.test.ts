import { describe, expect, it } from "vitest";
import { decodeEntities, isAiRelated, keywords, parseFeed, rankStories, sameStory, splitGoogleTitle, type NewsItem } from "@/lib/aiNews";

const rss = `<?xml version="1.0"?><rss><channel><title>Feed</title>
<item><title><![CDATA[OpenAI launches GPT-6 for developers]]></title><link>https://example.com/gpt6</link>
<pubDate>Mon, 02 Nov 2026 08:00:00 +0000</pubDate><description><![CDATA[<p>The new model &amp; tools arrive today.</p>]]></description></item>
<item><title>No link item</title><pubDate>Mon, 02 Nov 2026 08:00:00 +0000</pubDate></item>
</channel></rss>`;

const atom = `<feed><entry><title type="html"><![CDATA[Nvidia&#8217;s new chip doubles AI speed]]></title>
<link rel="alternate" type="text/html" href="https://example.org/chip" /><published>2026-11-02T06:00:00-04:00</published>
<summary type="html"><![CDATA[Faster training for big models.]]></summary></entry></feed>`;

describe("AI news parsing", () => {
  it("reads RSS and Atom items, cleans HTML and entities, and skips broken items", () => {
    const items = parseFeed(rss, "Example");
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ title: "OpenAI launches GPT-6 for developers", link: "https://example.com/gpt6", summary: "The new model & tools arrive today." });
    const entries = parseFeed(atom, "Example Atom");
    expect(entries[0]).toMatchObject({ title: "Nvidia’s new chip doubles AI speed", link: "https://example.org/chip" });
    expect(entries[0].published).toBe(Date.parse("2026-11-02T10:00:00Z"));
  });

  it("decodes entities, splits Google News titles and spots AI topics", () => {
    expect(decodeEntities("Tom &amp; Jerry &#8212; &quot;hi&quot;")).toBe('Tom & Jerry — "hi"');
    expect(splitGoogleTitle("Big AI deal announced - Reuters")).toEqual({ title: "Big AI deal announced", source: "Reuters" });
    expect(isAiRelated("Anthropic releases a new Claude model")).toBe(true);
    expect(isAiRelated("Smartphone sales fall in Europe")).toBe(false);
    expect(isAiRelated("Email fails to arrive")).toBe(false);
  });

  it("recognises the same story told by different outlets", () => {
    expect(sameStory(keywords("OpenAI launches GPT-6 for developers"), keywords("GPT-6 launches: OpenAI's new model for developers is here"))).toBe(true);
    expect(sameStory(keywords("OpenAI launches GPT-6 for developers"), keywords("Nvidia earnings beat expectations"))).toBe(false);
  });
});

describe("AI news ranking", () => {
  const now = Date.parse("2026-11-02T12:00:00Z");
  const item = (title: string, source: string, hoursAgo: number, summary = "Summary."): NewsItem => ({ title, link: `https://${source.replace(/\s/g, "").toLowerCase()}.com/${encodeURIComponent(title)}`, source, published: now - hoursAgo * 3600000, summary });

  it("ranks stories covered by more outlets and with Hacker News interest higher", () => {
    const items = [
      item("Small startup raises seed round for AI notes app", "TechCrunch", 1),
      item("OpenAI launches GPT-6 for developers", "TechCrunch", 5),
      item("GPT-6 launches: OpenAI model for developers", "The Verge", 4),
      item("Nvidia earnings beat expectations on AI chips", "Wired", 6),
    ];
    const google = [{ title: "OpenAI unveils GPT-6 for developers", source: "Reuters" }, { title: "GPT-6 from OpenAI arrives for developers", source: "Bloomberg" }, { title: "Nvidia earnings beat expectations as AI chips sell", source: "CNBC" }];
    const hn = [{ title: "Nvidia earnings beat expectations on AI chips", points: 400 }];
    const stories = rankStories(items, google, hn, now);
    expect(stories[0].title).toContain("GPT-6");
    expect(stories[0].outlets.sort()).toEqual(["Bloomberg", "Reuters", "TechCrunch", "The Verge"]);
    expect(stories[0].trending).toBe(true);
    expect(stories[1].title).toContain("Nvidia");
    expect(stories[1].hnPoints).toBe(400);
    expect(stories.at(-1)!.title).toContain("seed round");
  });

  it("ignores old stories, limits each outlet to 3 lead stories and returns at most 10", () => {
    const words = "alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec romeo sierra tango uniform victor whiskey xray yankee zulu amber cobalt indigo violet".split(" ");
    const many = Array.from({ length: 30 }, (_, i) => item(`${words[i]}corp ${words[(i + 7) % 30]}lab ${words[(i + 13) % 30]}bot announced`, i < 20 ? "TechCrunch" : `Outlet ${i}`, i % 10));
    const stories = rankStories([...many, item("Ancient story about chatbots", "Wired", 200)], [], [], now);
    expect(stories).toHaveLength(10);
    expect(stories.filter((s) => s.source === "TechCrunch").length).toBeLessThanOrEqual(3);
    expect(stories.some((s) => s.title.startsWith("Ancient"))).toBe(false);
  });
});

describe("AI news fetching", () => {
  it("never throws: if every source fails, it returns an empty list", async () => {
    const { getTopAiNews } = await import("@/lib/aiNews");
    const original = globalThis.fetch;
    globalThis.fetch = (() => Promise.reject(new Error("offline"))) as typeof fetch;
    try {
      const news = await getTopAiNews(Date.parse("2026-11-02T12:00:00Z"));
      expect(news.stories).toEqual([]);
      expect(news.sources).toEqual([]);
    } finally {
      globalThis.fetch = original;
    }
  });
});
