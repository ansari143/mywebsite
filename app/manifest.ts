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
    // No orientation lock: tablets and desktop windows can use landscape.
    background_color: "#f8fafc",
    theme_color: "#ffffff",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Shown in the richer install dialog on Android and desktop Chrome/Edge.
    screenshots: [
      { src: "/screenshots/phone-home.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Free IELTS, TOEFL and AI skills practice" },
      { src: "/screenshots/phone-tests.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Timed practice tests with answers explained" },
      { src: "/screenshots/desktop-home.png", sizes: "1280x800", type: "image/png", form_factor: "wide", label: "Practice tests, AI course and study abroad guides" },
    ],
    shortcuts: [
      { name: "Daily practice", url: "/practice-tests/daily", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "IELTS tests", url: "/practice-tests/ielts", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "AI interview questions", url: "/ai-interview-questions", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
