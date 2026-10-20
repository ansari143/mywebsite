import { ImageResponse } from "next/og";
import { getTestBySlug } from "@/data/tests";
import { guidance, parseShareScore } from "@/lib/resultGuidance";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Career test score card from Nishaglobal Education";

// Preview card shown when a result link is shared on WhatsApp, X, LinkedIn, etc.
export default async function Image({ params }: { params: Promise<{ slug: string; score: string }> }) {
  const { slug, score } = await params;
  const test = getTestBySlug(slug);
  const percent = parseShareScore(score);
  const valid = test && percent !== null;
  const band = valid ? guidance(percent) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 55%, #f5f3ff 100%)",
          color: "#0f172a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#1d4ed8" }}>Nishaglobal Education</div>
        {valid ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 34, color: "#475569" }}>I scored</div>
            <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
              <div style={{ display: "flex", fontSize: 180, fontWeight: 800, lineHeight: 1 }}>{`${percent}%`}</div>
              <div
                style={{
                  display: "flex",
                  fontSize: 36,
                  fontWeight: 700,
                  padding: "12px 28px",
                  borderRadius: 999,
                  background: "#dbeafe",
                  color: "#1e3a8a",
                }}
              >
                {band!.label}
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 48, fontWeight: 700, marginTop: 16 }}>{`on the ${test!.title}`}</div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800 }}>Free career tests for students</div>
        )}
        <div style={{ display: "flex", fontSize: 30, color: "#334155" }}>
          Take the free 50-question test → nishaglobaleducation.com
        </div>
      </div>
    ),
    size,
  );
}
