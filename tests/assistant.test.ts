import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import SafeMarkdown from "@/components/assistant/SafeMarkdown";
import { allowedLinkSet, isAllowedLink, parseSseBuffer, readEventStream, type AssistantEvent } from "@/lib/assistantStream";

const LESSON = "https://www.nishaglobaleducation.com/ai-skills-course/rag-explained";
const allowed = allowedLinkSet([{ id: "lesson:rag-explained", title: "RAG", url: LESSON, kind: "lesson", level: "intermediate", description: "" }]);
const render = (text: string) => renderToStaticMarkup(createElement(SafeMarkdown, { text, allowedLinks: allowed }));

describe("assistant event stream", () => {
  it("parses complete events and keeps the unfinished remainder", () => {
    const { events, rest } = parseSseBuffer('event: text\ndata: {"delta":"Hi"}\n\nevent: done\ndata: {}\n\nevent: text\ndata: {"del');
    expect(events).toEqual([
      { event: "text", data: { delta: "Hi" } },
      { event: "done", data: {} },
    ]);
    expect(rest).toBe('event: text\ndata: {"del');
  });

  it("ignores unknown and malformed events", () => {
    const { events } = parseSseBuffer('event: secret\ndata: {"x":1}\n\nevent: text\ndata: not-json\n\nevent: done\ndata: {}\n\n');
    expect(events).toEqual([{ event: "done", data: {} }]);
  });

  it("reads events split across network chunks", async () => {
    const encoder = new TextEncoder();
    const pieces = ['event: message\ndata: {"markdown":"Hel', 'lo","label":null}\n', "\nevent: done\ndata: {}\n\n"];
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        pieces.forEach((p) => controller.enqueue(encoder.encode(p)));
        controller.close();
      },
    });
    const seen: AssistantEvent[] = [];
    await readEventStream(body, (event) => seen.push(event));
    expect(seen.map((e) => e.event)).toEqual(["message", "done"]);
    expect(seen[0]).toEqual({ event: "message", data: { markdown: "Hello", label: null } });
  });
});

describe("verified links", () => {
  it("allows only pages the server verified", () => {
    expect(isAllowedLink(LESSON, allowed)).toBe(true);
    expect(isAllowedLink(`${LESSON}#why-rag-exists`, allowed)).toBe(true);
    expect(isAllowedLink("https://www.nishaglobaleducation.com/ai-skills-course/other", allowed)).toBe(false);
    expect(isAllowedLink("http://www.nishaglobaleducation.com/ai-skills-course/rag-explained", allowed)).toBe(false);
    expect(isAllowedLink("https://evil.example/ai-skills-course/rag-explained", allowed)).toBe(false);
    expect(isAllowedLink("javascript:alert(1)", allowed)).toBe(false);
  });
});

describe("safe markdown", () => {
  it("renders basic formatting", () => {
    const html = render("**RAG** uses `vectors`.\n\n- one\n- two\n\n1. first\n\n> quoted");
    expect(html).toContain("<strong");
    expect(html).toContain("<code");
    expect(html).toContain("<ul");
    expect(html).toContain("<ol");
    expect(html).toContain("<blockquote");
  });

  it("never renders HTML from an answer", () => {
    const html = render('<img src=x onerror="alert(1)"> <script>alert(1)</script>');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;");
  });

  it("links only verified pages and shows other links as text", () => {
    const html = render(`Read [the lesson](${LESSON}) or [this](https://evil.example) or [that](javascript:alert(1)).`);
    expect(html).toContain(`href="${LESSON}"`);
    expect(html).not.toContain("evil.example");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("this");
  });

  it("handles lines that start with emphasis without hanging", () => {
    expect(render("*important* note\n*another*")).toContain("<em>important</em>");
  });
});

describe("assistant content index", () => {
  it("only links to pages that are still published", () => {
    const published = new Set(sitemap().map((entry) => entry.url));
    const index = JSON.parse(readFileSync("assistant/data/content-index.json", "utf8")) as { resources: { id: string; url: string }[] };
    const stale = index.resources.filter((r) => !published.has(r.url)).map((r) => r.url);
    // If this fails, run `npm run build && npm run assistant:index` and commit the result.
    expect(stale).toEqual([]);
    expect(index.resources.length).toBeGreaterThan(150);
  });

  it("keeps practice answers out of the public index", () => {
    const text = readFileSync("assistant/data/content-index.json", "utf8");
    expect(text).not.toContain('"correctAnswer"');
    expect(text).not.toContain('"sampleAnswer"');
  });
});
