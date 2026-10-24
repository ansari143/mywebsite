// One accent colour per practice category, used for icons, chips and hero tints so
// IELTS, TOEFL, AI Skills and Aviation are easy to tell apart. Buttons stay brand blue.
// Class names are written out in full so Tailwind can find them.

export type CategoryAccent = {
  icon: string;
  /** Small solid bar or dot. */
  bar: string;
  /** Rounded chip: border, background and text. */
  chip: string;
  /** Square icon tile. */
  tile: string;
  /** Hover state for a card or tile link. */
  hover: string;
  /** Soft gradient for a hero section background. */
  hero: string;
};

const accents: Record<string, CategoryAccent> = {
  ielts: {
    icon: "🎧",
    bar: "bg-emerald-500",
    chip: "border-emerald-200 bg-emerald-50 text-emerald-800",
    tile: "bg-emerald-100",
    hover: "hover:border-emerald-300 hover:bg-emerald-50",
    hero: "border-t-4 border-t-emerald-500 bg-gradient-to-br from-emerald-50 via-white to-white",
  },
  toefl: {
    icon: "📖",
    bar: "bg-blue-500",
    chip: "border-blue-200 bg-blue-50 text-blue-800",
    tile: "bg-blue-100",
    hover: "hover:border-blue-300 hover:bg-blue-50",
    hero: "border-t-4 border-t-blue-500 bg-gradient-to-br from-blue-50 via-white to-white",
  },
  "ai-skills": {
    icon: "🤖",
    bar: "bg-violet-500",
    chip: "border-violet-200 bg-violet-50 text-violet-800",
    tile: "bg-violet-100",
    hover: "hover:border-violet-300 hover:bg-violet-50",
    hero: "border-t-4 border-t-violet-500 bg-gradient-to-br from-violet-50 via-white to-white",
  },
  aviation: {
    icon: "✈️",
    bar: "bg-sky-500",
    chip: "border-sky-200 bg-sky-50 text-sky-800",
    tile: "bg-sky-100",
    hover: "hover:border-sky-300 hover:bg-sky-50",
    hero: "border-t-4 border-t-sky-500 bg-gradient-to-br from-sky-50 via-white to-white",
  },
};

export function accentFor(category: string): CategoryAccent {
  return accents[category] ?? accents.toefl;
}
