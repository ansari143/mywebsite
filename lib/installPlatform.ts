// Works out how the site can be installed on the current device and browser, so the
// "Get the app" button and install page can show the right steps for everyone.

export type InstallPlatform =
  | "ios-safari"
  | "ios-other"
  | "mac-safari"
  | "android-samsung"
  | "android-firefox"
  | "android-chromium"
  | "desktop-chromium"
  | "desktop-firefox"
  | "other";

export type InstallGuide = { device: string; steps: string[]; note?: string };

export const INSTALL_GUIDES: Record<InstallPlatform, InstallGuide> = {
  "ios-safari": {
    device: "iPhone or iPad (Safari)",
    steps: [
      "Tap the Share button (the square with an arrow pointing up) at the bottom or top of the screen.",
      "Scroll down and tap Add to Home Screen. If you see Open as Web App, keep it switched on.",
      "Tap Add. The app icon appears on your home screen.",
    ],
  },
  "ios-other": {
    device: "iPhone or iPad (Chrome, Edge or Firefox)",
    steps: [
      "Tap the Share button. In Chrome it is in the address bar; in Edge and Firefox, open the menu first, then tap Share.",
      "Tap Add to Home Screen (you may need to scroll down or tap More).",
      "Tap Add. The app icon appears on your home screen.",
    ],
  },
  "mac-safari": {
    device: "Mac (Safari)",
    steps: [
      "In the menu bar, click File, then Add to Dock. You can also click the Share button and choose Add to Dock.",
      "Click Add. The app opens in its own window and appears in your Dock and Launchpad.",
    ],
    note: "Needs macOS Sonoma (14) or later. On older versions, use Chrome or Edge.",
  },
  "android-samsung": {
    device: "Android (Samsung Internet)",
    steps: ["Tap the menu (☰) at the bottom.", "Tap Add page to, then Home screen.", "Tap Add. The app icon appears on your home screen."],
  },
  "android-firefox": {
    device: "Android (Firefox)",
    steps: ["Tap the menu (⋮).", "Tap Add app to Home screen (it may be called Install or Add to Home screen).", "Tap Add. The app icon appears on your home screen."],
  },
  "android-chromium": {
    device: "Android (Chrome, Edge or Opera)",
    steps: ["Tap the menu (⋮ or ···).", "Tap Add to Home screen or Install app.", "Tap Install. The app icon appears on your home screen."],
  },
  "desktop-chromium": {
    device: "Windows, Mac, Linux or Chromebook (Chrome or Edge)",
    steps: [
      "Click the install icon at the right end of the address bar (a small screen with a down arrow).",
      "No icon? In Chrome, open the menu (⋮) and choose Cast, save and share, then Install page as app. In Edge, open the menu (···) and choose Apps, then Install this site as an app.",
      "Click Install. The app opens in its own window. On Windows you can pin it to the taskbar or Start menu.",
    ],
  },
  "desktop-firefox": {
    device: "Computer (Firefox)",
    steps: [
      "Firefox on computers doesn't support installing websites as apps yet.",
      "To install, open this site in Chrome or Edge (Windows, Mac, Linux) or Safari (Mac).",
      "Or bookmark the site (Ctrl+D, or ⌘+D on Mac) to come back quickly.",
    ],
  },
  other: {
    device: "Your browser",
    steps: [
      "Look in your browser's menu for Install, Install app or Add to Home screen.",
      "If you can't find it, open this site in Chrome, Edge, Safari or Samsung Internet, which all support installing.",
    ],
  },
};

/** Detects the install route from the browser. Call only in the browser. */
export function detectInstallPlatform(): InstallPlatform {
  const ua = navigator.userAgent;
  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || isIPadOS) {
    return /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) ? "ios-other" : "ios-safari";
  }
  if (/Android/.test(ua)) {
    if (/SamsungBrowser/.test(ua)) return "android-samsung";
    if (/Firefox\//.test(ua)) return "android-firefox";
    return "android-chromium";
  }
  if (/Firefox\//.test(ua)) return "desktop-firefox";
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return "mac-safari";
  if (/Chrome|Chromium|Edg\//.test(ua)) return "desktop-chromium";
  return "other";
}

/** True when the site is already running as an installed app. */
export function isRunningInstalled(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
