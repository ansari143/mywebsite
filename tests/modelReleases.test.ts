import { describe, expect, it } from "vitest";
import { familyName, groupOpenModels, isModelRelease, parseAnthropicNews } from "@/lib/modelReleases";

describe("model release filtering", () => {
  it("keeps model announcements and drops company news", () => {
    for (const title of ["Gemini 4 Carbon: Our next frontier model", "Introducing Mistral Large 4", "Voxtral 3", "EmbeddingGemma 2: an open, lightweight multimodal embedding model", "Introducing Claude Opus 5", "Introducing gpt-oss-2"]) {
      expect(isModelRelease(title), title).toBe(true);
    }
    for (const title of ["Developing Gemini 4 Argon responsibly and safely", "Mistral Advances AI for Engineering with NVIDIA", "Credit Saison achieves 954% ROI in a ChatGPT Enterprise pilot", "Qodo builds context into AI code review with Codex", "Introducing Playground: Create and play custom games", "OpenAI and ServiceNow expand partnership"]) {
      expect(isModelRelease(title), title).toBe(false);
    }
  });
});

describe("Anthropic news page parsing", () => {
  it("reads date, link and title from the listing markup", () => {
    const html = `<header><a href="/news/announcements">Announcements</a></p><time>Oct 18, 2026</time></header>
      <a href="/news/claude-opus-5"><img alt="Video thumbnail" src="x.jpg"/></a><h3 class="t">Introducing Claude Opus 5</h3><p>Our most capable model.</p>
      <time>Sep 2, 2026</time><a href="/news/public-benefit-fund"><img alt="Investing in the public benefit"/></a>`;
    const items = parseAnthropicNews(html);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ provider: "Anthropic", title: "Introducing Claude Opus 5", link: "https://www.anthropic.com/news/claude-opus-5", published: Date.UTC(2026, 9, 18) });
    expect(items[1].title).toBe("Investing in the public benefit");
  });
});

describe("open-weight model grouping", () => {
  const now = Date.parse("2026-11-02T12:00:00Z");
  it("groups sizes and variants into one family and skips quantised, old and tiny repos", () => {
    expect(familyName("Qwen/Qwen4-32B-Instruct")).toBe("Qwen4");
    expect(familyName("meta-llama/Llama-5-70B-A8B-Instruct")).toBe("Llama-5");
    const models = [
      { id: "Qwen/Qwen4-32B-Instruct", createdAt: "2026-10-20T00:00:00Z", likes: 500, pipeline_tag: "text-generation" },
      { id: "Qwen/Qwen4-7B", createdAt: "2026-10-19T00:00:00Z", likes: 300, pipeline_tag: "text-generation" },
      { id: "Qwen/Qwen4-7B-GGUF", createdAt: "2026-10-21T00:00:00Z", likes: 900 },
      { id: "Qwen/Old-Model", createdAt: "2026-05-01T00:00:00Z", likes: 900 },
      { id: "Qwen/test-repo", createdAt: "2026-10-30T00:00:00Z", likes: 1, downloads: 5 },
    ];
    const grouped = groupOpenModels("Qwen", "Alibaba Qwen", models, now);
    expect(grouped).toHaveLength(1);
    expect(grouped[0]).toMatchObject({ family: "Qwen4", variants: 2, likes: 800, task: "Text / chat", link: "https://huggingface.co/Qwen/Qwen4-32B-Instruct" });
    expect(grouped[0].published).toBe(Date.parse("2026-10-19T00:00:00Z"));
  });
});

describe("customer stories are not releases", () => {
  it("drops stories that only mention a model", () => {
    for (const title of ["Greptile takes bug detection beyond code review with GPT-6 Astra", "GPT-6.1 Sol helps CodeRabbit strengthen security", "Early progress on accelerating drug development with Claude", "Terminal X matches senior investor judgment 88.6% with GPT-6.1"]) {
      expect(isModelRelease(title), title).toBe(false);
    }
    expect(isModelRelease("Introducing GPT-6.1 Terra")).toBe(true);
    expect(isModelRelease("Genie 4: A new generation of world simulation")).toBe(true);
  });
});
