// Study Country Matcher: scores the five study destinations against a student's answers.
// Facts mirror data/studyAbroad.ts (checked November 2026) and are re-checked by the daily
// fact-check job (docs/content-freshness.md). Costs are rough yearly totals for comparison only.

export type CountrySlug = "usa" | "canada" | "uk" | "australia" | "europe";
export type Budget = "under-15k" | "15-30k" | "30-50k" | "over-50k";
export type Level = "bachelors" | "masters" | "phd";
export type Field = "stem" | "business" | "health" | "creative" | "other";
export type Priority = "low-cost" | "fast-degree" | "work-while-studying" | "work-after" | "research" | "english-only" | "settle";

export type MatcherAnswers = { budget: Budget; level: Level; field: Field; priorities: Priority[]; newLanguage: boolean; family: boolean };

export const BUDGETS: { key: Budget; label: string; max: number }[] = [
  { key: "under-15k", label: "Under $15,000", max: 15000 },
  { key: "15-30k", label: "$15,000–30,000", max: 30000 },
  { key: "30-50k", label: "$30,000–50,000", max: 50000 },
  { key: "over-50k", label: "Over $50,000", max: Infinity },
];
export const LEVELS: { key: Level; label: string }[] = [
  { key: "bachelors", label: "Bachelor's degree" },
  { key: "masters", label: "Master's degree" },
  { key: "phd", label: "PhD / research" },
];
export const FIELDS: { key: Field; label: string }[] = [
  { key: "stem", label: "Science, technology, engineering or IT" },
  { key: "business", label: "Business, finance or management" },
  { key: "health", label: "Health, nursing or medicine" },
  { key: "creative", label: "Arts, design or media" },
  { key: "other", label: "Something else" },
];
export const PRIORITIES: { key: Priority; label: string }[] = [
  { key: "low-cost", label: "Lowest total cost" },
  { key: "fast-degree", label: "Finish my degree quickly" },
  { key: "work-while-studying", label: "Work part-time while studying" },
  { key: "work-after", label: "Work after graduating" },
  { key: "research", label: "Research and top labs" },
  { key: "english-only", label: "Study only in English" },
  { key: "settle", label: "Possibly stay long term" },
];

type CountryProfile = {
  slug: CountrySlug;
  name: string;
  href: string;
  /** Rough yearly tuition + living cost in US dollars, low to high (bachelor's/master's). */
  costUsd: [number, number];
  costNote: string;
  scores: Record<Priority, number>;
  levels: Record<Level, number>;
  fields: Record<Field, number>;
  reasons: Partial<Record<Priority | Level | Field, string>>;
  watchOuts: string[];
};

export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    slug: "usa",
    name: "USA",
    href: "/study-in-usa",
    costUsd: [32000, 85000],
    costNote: "Tuition $20,000–60,000+ plus living $12,000–25,000 a year",
    scores: { "low-cost": 0, "fast-degree": 0, "work-while-studying": 0, "work-after": 2, research: 3, "english-only": 2, settle: 0 },
    levels: { bachelors: 0, masters: 1, phd: 2 },
    fields: { stem: 2, business: 1, health: 0, creative: 1, other: 0 },
    reasons: {
      research: "Many of the world's largest research universities and labs.",
      "work-after": "OPT gives 12 months of work after graduating; STEM graduates can add 24 months.",
      "english-only": "All teaching is in English.",
      phd: "PhD students are often funded through assistantships.",
      stem: "STEM graduates get the longest post-study work period (up to 3 years of OPT).",
    },
    watchOuts: ["Highest total cost of the five.", "Work during study is mainly limited to on-campus jobs.", "Visa checks are stricter, and a court case over fixed stay periods is ongoing."],
  },
  {
    slug: "canada",
    name: "Canada",
    href: "/study-in-canada",
    costUsd: [25000, 50000],
    costNote: "Tuition CAD 20,000–45,000+ plus living CAD 15,000–25,000 a year",
    scores: { "low-cost": 1, "fast-degree": 1, "work-while-studying": 2, "work-after": 3, research: 1, "english-only": 2, settle: 2 },
    levels: { bachelors: 1, masters: 1, phd: 1 },
    fields: { stem: 1, business: 1, health: 1, creative: 0, other: 1 },
    reasons: {
      "work-while-studying": "Up to 24 hours a week off campus during term.",
      "work-after": "Post-Graduation Work Permit of up to 3 years.",
      settle: "Canadian work experience can lead to permanent residence pathways.",
      "english-only": "Most programs are taught in English (French in Quebec).",
    },
    watchOuts: ["Study permits are capped (about 155,000 new permits in 2026), and most students need a provincial attestation letter.", "College programs must be in an eligible field for a work permit after graduating."],
  },
  {
    slug: "uk",
    name: "UK",
    href: "/study-in-uk",
    costUsd: [30000, 70000],
    costNote: "Tuition £12,000–38,000 plus living £12,000–18,000 a year; most master's degrees take 1 year",
    scores: { "low-cost": 0, "fast-degree": 3, "work-while-studying": 1, "work-after": 1, research: 2, "english-only": 2, settle: 0 },
    levels: { bachelors: 1, masters: 2, phd: 1 },
    fields: { stem: 1, business: 2, health: 0, creative: 1, other: 1 },
    reasons: {
      "fast-degree": "Most master's degrees take one year and bachelor's degrees three.",
      masters: "A one-year master's means one year of fees and living costs.",
      business: "Strong reputation for business, finance and law.",
      "english-only": "All teaching is in English.",
    },
    watchOuts: ["The Graduate Route falls from 2 years to 18 months for applications from 1 January 2027.", "Most taught master's students can't bring family members as dependants."],
  },
  {
    slug: "australia",
    name: "Australia",
    href: "/study-in-australia",
    costUsd: [36000, 55000],
    costNote: "Tuition AUD 25,000–50,000 plus about AUD 30,000 a year for living",
    scores: { "low-cost": 0, "fast-degree": 1, "work-while-studying": 3, "work-after": 2, research: 1, "english-only": 2, settle: 2 },
    levels: { bachelors: 1, masters: 1, phd: 1 },
    fields: { stem: 1, business: 1, health: 2, creative: 0, other: 1 },
    reasons: {
      "work-while-studying": "Up to 48 hours per fortnight during term, unlimited in breaks.",
      "work-after": "Temporary Graduate visa of usually 2–3 years.",
      settle: "Skilled migration pathways exist for occupations in demand.",
      health: "Strong demand for nursing and allied health (registration rules apply).",
    },
    watchOuts: ["Visa costs rose in 2026 (student visa AUD 2,500; graduate visa about AUD 5,750).", "You must show you are a genuine student, so explain your course choice clearly."],
  },
  {
    slug: "europe",
    name: "Europe (e.g. Germany)",
    href: "/study-in-europe",
    costUsd: [13000, 40000],
    costNote: "Germany: usually no tuition at public universities, about €11,000–14,000 a year to live; the Netherlands costs more",
    scores: { "low-cost": 3, "fast-degree": 1, "work-while-studying": 1, "work-after": 1, research: 2, "english-only": 0, settle: 1 },
    levels: { bachelors: 0, masters: 2, phd: 2 },
    fields: { stem: 2, business: 1, health: 0, creative: 1, other: 1 },
    reasons: {
      "low-cost": "Most public universities in Germany charge no tuition, only a semester fee.",
      research: "Strong research universities, especially in engineering and science.",
      masters: "Many English-taught master's programs.",
      phd: "PhD positions in Germany are often paid jobs.",
      stem: "Excellent engineering and technical universities.",
    },
    watchOuts: ["Many bachelor's programs are taught in the local language.", "Germany asks for living costs to be shown in a blocked account."],
  },
];

export type Match = { slug: CountrySlug; name: string; href: string; percent: number; overBudget: boolean; reasons: string[]; watchOuts: string[]; costNote: string };

export function matchCountries(a: MatcherAnswers): Match[] {
  const budgetMax = BUDGETS.find((b) => b.key === a.budget)!.max;
  const results = COUNTRY_PROFILES.map((c) => {
    let score = 0;
    let max = 0;
    const reasons: string[] = [];
    const watchOuts = [...c.watchOuts];

    // Budget is the strongest factor: weighted 4.
    const overBudget = c.costUsd[0] > budgetMax;
    max += 4;
    if (!overBudget) score += c.costUsd[1] <= budgetMax ? 4 : 2;
    if (overBudget) watchOuts.unshift(`Likely over your budget: about $${Math.round(c.costUsd[0] / 1000)}k+ a year.`);
    else if (c.costUsd[1] > budgetMax) watchOuts.unshift("Fits your budget only at cheaper universities and cities.");

    for (const p of a.priorities) {
      // A STEM student gets the full post-study benefit in the USA (STEM OPT).
      const value = p === "work-after" && c.slug === "usa" && a.field === "stem" ? 3 : c.scores[p];
      score += value * 2;
      max += 6;
      if (value >= 2 && c.reasons[p]) reasons.push(c.reasons[p]!);
    }
    score += c.levels[a.level] * 1.5;
    max += 3;
    if (c.levels[a.level] >= 2 && c.reasons[a.level]) reasons.push(c.reasons[a.level]!);
    score += c.fields[a.field];
    max += 2;
    if (c.fields[a.field] >= 2 && c.reasons[a.field]) reasons.push(c.reasons[a.field]!);

    if (c.slug === "europe") {
      max += 2;
      if (a.newLanguage) score += 2;
      else watchOuts.unshift("Fewer options if you only want to study in English, especially for bachelor's degrees.");
    }
    if (a.family) {
      if (c.slug === "uk" && a.level !== "phd") {
        score -= 3;
        watchOuts.unshift("Taught master's and bachelor's students generally can't bring dependants.");
      }
      if (c.slug === "canada" && a.level === "bachelors") {
        score -= 1;
        watchOuts.unshift("Spouse work permits are mainly for longer master's, PhD and some professional programs.");
      }
    }

    return {
      slug: c.slug,
      name: c.name,
      href: c.href,
      percent: Math.max(5, Math.min(100, Math.round((score / max) * 100))),
      overBudget,
      reasons: [...new Set(reasons)].slice(0, 3),
      watchOuts: [...new Set(watchOuts)].slice(0, 3),
      costNote: c.costNote,
    };
  });
  return results.sort((x, y) => Number(x.overBudget) - Number(y.overBudget) || y.percent - x.percent);
}
