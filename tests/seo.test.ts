import { describe, expect, it } from "vitest";
import { fitText } from "@/lib/seo";

describe("fitText", () => {
  it("leaves short text alone", () => {
    expect(fitText("SSC English Set 1", 65)).toBe("SSC English Set 1");
  });

  it("cuts long text at a word boundary within the limit", () => {
    const out = fitText("Free practice tests with answers and explanations for every major exam in India", 40);
    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/);
    expect("Free practice tests with answers and explanations").toContain(out.slice(0, -1));
  });
});
