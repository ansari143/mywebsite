import { describe, expect, it } from "vitest";
import { allCourseVideos, courseChapters, formatDuration, getCourseVideo, isoDuration } from "@/data/aiAgentsCourse";

describe("AI agents course data", () => {
  it("has chapters numbered 1..n in order", () => {
    expect(courseChapters.map((c) => c.number)).toEqual(courseChapters.map((_, i) => i + 1));
  });

  it("has well-formed, unique videos", () => {
    const videos = allCourseVideos().map(({ video }) => video);
    expect(videos.length).toBeGreaterThan(0);
    expect(new Set(videos.map((v) => v.slug)).size).toBe(videos.length);
    expect(new Set(videos.map((v) => v.videoId)).size).toBe(videos.length);
    for (const v of videos) {
      expect(v.videoId, v.slug).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(v.slug, v.slug).toMatch(/^[a-z0-9-]+$/);
      expect(Number.isNaN(Date.parse(v.uploadDate)), `${v.slug} uploadDate`).toBe(false);
      expect(v.durationSeconds, v.slug).toBeGreaterThan(0);
      expect(v.learn.length, v.slug).toBeGreaterThan(0);
    }
  });

  it("never has more videos than a chapter plans", () => {
    for (const c of courseChapters) expect(c.videos.length, c.title).toBeLessThanOrEqual(c.plannedVideos);
  });

  it("looks up videos and formats durations", () => {
    expect(getCourseVideo("what-is-an-ai-agent")?.chapter.number).toBe(1);
    expect(getCourseVideo("nope")).toBeUndefined();
    expect(formatDuration(1127)).toBe("18:47");
    expect(isoDuration(1127)).toBe("PT18M47S");
  });
});
