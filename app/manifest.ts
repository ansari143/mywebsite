import type { MetadataRoute } from "next";

// Web app manifest: lets phones install the site like an app (home-screen icon,
// full screen, its own window). Served at /manifest.webmanifest.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nishaglobal Education",
    short_name: "Nishaglobal",
    description: "Free IELTS, TOEFL, AI skills and aviation practice tests, AI interview questions and study abroad guides.",
    id: "/",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8fafc",
    theme_color: "#ffffff",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Daily practice", url: "/practice-tests/daily", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "IELTS tests", url: "/practice-tests/ielts", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "AI interview questions", url: "/ai-interview-questions", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
