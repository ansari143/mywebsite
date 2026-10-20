// Google shows roughly 60-65 title characters and ~160 description characters.
export const TITLE_MAX = 65;
export const DESCRIPTION_MAX = 160;

// Shorten at a word boundary so search results don't end mid-word.
export function fitText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:–-]+$/, "")}…`;
}
