# Content freshness plan

The site is fact-checked every day by a scheduled maintenance job. Each run does two things:

1. **Daily watchlist:** checks every item in the watchlist below, plus live-site health.
2. **Today's area:** fact-checks one in-scope content area in depth, in a rotation that covers every fact on the site each week.

The owner has given standing permission for the job to fix and deploy changes without asking, within the rules at the end of this file.

## Daily watchlist

Facts with a known change date, or under active change. Check every run, and update the page on or after the date.

| Date or trigger | What changes | Where on the site |
|---|---|---|
| 1 January 2027 | UK Graduate Route becomes 18 months for bachelor's and master's applications (PhD stays 3 years). Reword from "from 1 January 2027" to "since 1 January 2027". | `data/studyAbroad.ts` (UK), `app/study-abroad/page.tsx` (key changes, FAQ), `lib/countryMatcher.ts` (UK watch-out), `data/careerGuides.ts` (international students comparison table), `app/blog/best-courses-uk-global-jobs` (FAQ) |
| Court ruling or appeal | US rule ending "duration of status" (finalised July 2026, blocked by a court on 14 September 2026; government appealed to the First Circuit on 30 September 2026, then asked on 3 November 2026 to pause the appeal for 30 days pending a final judgment; injunction still in force as of 8 November 2026). | `data/studyAbroad.ts` (USA), `app/study-abroad/page.tsx` |
| Late 2026 / early 2027 announcement | Canada 2027 study permit cap and any change to the PGWP fields-of-study list (frozen for 2026). The 2027–2029 levels plan (5 November 2026) targets 150,000 new student arrivals a year; the 2027 cap itself is set separately and not yet announced. | `data/studyAbroad.ts` (Canada), `app/study-abroad/page.tsx` |
| 1 July each year | Australian visa charges are usually re-indexed (student visa AUD 2,500 and 485 about AUD 5,750 from July 2026). | `data/studyAbroad.ts` (Australia), `app/study-abroad/page.tsx` |
| Each year (usually announced in autumn) | Germany blocked-account amount; UK Immigration Health Surcharge. | `data/studyAbroad.ts` (Europe, UK) |
| April each year | UK visa application fees usually rise (Student visa £558 since 8 April 2026). Also re-check Canada's study permit fee (CAD 150) and Australia's student visa charge with the 1 July row. | `data/careerGuides.ts` (international students cost breakdown) |
| 1 January each year | Year references: titles and copy that say "2026" (blog titles, "Study Abroad 2026", "Top careers 2026", copyright). Update only where the content has actually been re-checked for the new year. | `app/**`, `data/blogs.ts`, `data/guides2026.ts`, `data/careerGuides.ts` |
| Any official announcement | IELTS or TOEFL format, scoring or fee changes (TOEFL iBT changed format in January 2026). | `data/toefl2026.ts`, `data/practiceTests.ts`, IELTS/TOEFL pages |
| 2 December 2027 / 2 August 2028 | EU AI Act high-risk obligations, as moved by the Digital Omnibus (Regulation (EU) 2026/1744): Annex III systems from 2 December 2027, Annex I (regulated products) from 2 August 2028. The site gives no dates today; if dates are added, confirm them on EUR-Lex first. | Lesson 26, `data/aiSkillsPractice.ts` |
| NIST publication | NIST says the AI RMF 1.0 is being revised. When the revision is published, re-check the four functions (Govern, Map, Measure, Manage). | Lesson 26 |

Add new rows whenever a change with a future date is found. Remove rows once the change is live and the site is updated.

## What is in scope

Only content that states **real-world facts that can change**: fees, prices, salaries, visa and work rules, test formats and fees, laws and regulations, dates and statistics. Content without such facts is not fact-checked.

**Not in scope** (no changing real-world facts, so never fact-checked):

- IELTS and TOEFL practice passages, questions and model answers (their numbers and stories are invented for practice).
- AI course lessons, AI interview questions and AI skills practice, apart from the regulation facts listed below (their percentages and costs are labelled examples).
- Aviation knowledge and practice tests (stable reference knowledge such as the phonetic alphabet and airport codes).
- Interview practice in `data/practiceTests.ts`, AI career roadmaps, and general study tips.
- Privacy policy, terms and disclaimer (legal pages are changed only by the owner).

## 6-day rotation (Monday to Saturday)

Each day covers one in-scope area in depth, so every fact on the site is re-checked once a week. Sunday has no area: use it to retry anything marked "could not confirm" during the week.

| Day | Area | Files and pages | Facts to check |
|---|---|---|---|
| Monday | Study abroad guides | `data/studyAbroad.ts`, `app/study-abroad/page.tsx`, `lib/countryMatcher.ts` (Study Country Matcher reasons, watch-outs and costs must match the guides) | Visa rules, caps, work hours, post-study work, tuition, living costs, visa and health fees, official links |
| Tuesday | Country resources and visa guides | `data/countryResources.ts`, `app/international-students/page.tsx`, `app/resources/**` | Visa steps, document requirements, scholarship names and deadlines, official links |
| Wednesday | English test facts | Format and fee descriptions in `data/toefl2026.ts`, `data/guides2026.ts`, `data/rewrittenGuides.ts`, IELTS and TOEFL category pages | Test sections and timings, scoring scales, fees, which tests universities and visas accept |
| Thursday | Careers, salaries and prices | `data/careerGuides.ts`, career parts of `data/guides2026.ts` and `data/rewrittenGuides.ts`, salary and price claims in `data/skillsPages.ts`, `app/high-paying-jobs/**`, `app/global-careers/**` | Salary figures and their sources, demand claims, licensing rules, product prices and developer fees |
| Friday | Blog articles | `data/blogs.ts`, `app/blog/top-careers-canada-2026`, `app/blog/australia-vs-canada-study-guide`, `app/blog/global-job-search-guide-for-engineering-students`, `app/blog/best-courses-uk-global-jobs` | Statistics, salaries, visa and fee claims, dated statements, external links |
| Saturday | AI regulations and named products | Lesson 26 (`data/aiCourse/lessons/26-security-privacy-governance.ts`), regulation questions in `data/aiSkillsPractice.ts`, Toolkit lessons 39–44 (`data/aiCourse/lessons/39-*` to `44-*`) | EU AI Act phases and dates, NIST AI RMF and ISO/IEC 42001 descriptions; framework names, renames and mergers (e.g. Microsoft Agent Framework, Microsoft Foundry, LiteRT), SDK code patterns in examples, model family and tier names. The `/ai-models` page updates itself; just check it still shows items from each source. |

When new content with real-world facts is added to the site, add it to the right row (or to the watchlist if it has a change date).

## Rules for changes

- Change a fact only when an **official or primary source** confirms it: government and regulator sites (gov.uk, canada.ca, homeaffairs.gov.au, dhs.gov, uscis.gov, state.gov, daad.de, study-in-germany.de), test owners (ielts.org, ets.org), or the original publisher of a statistic. News and adviser sites can flag a change but are not enough on their own.
- If a fact can't be confirmed, leave it and list it in the run report.
- Keep changes minimal. Update the "Facts checked" date only on pages that were actually re-checked.
- Before deploying: type check, lint, unit tests, a clean build and the QA scripts must all pass. After deploying: verify the live site with paced requests, submit changed pages to IndexNow, and revert if the live check fails.
- **Never change without asking the owner:** the AI Agents video course, privacy policy and terms, signing keys, Android app configuration, AdSense and cookie consent, and never delete pages.
- On days with nothing to fix, don't deploy anything.

## Run log

Each run that changes content adds one line here (newest first): date, area, what changed, sources.

- 2026-11-12 · Careers, salaries and prices (Thursday) · Android skills page: Google Play review time corrected from "usually 1–4 hours" to "a few hours up to 7 days, longer in exceptional cases" (source: Play Console Help, answer 9859654), and the closed-test rule added for new personal developer accounts: at least 12 testers for 14 days before production (source: Play Console Help, answer 14151465). iOS skills page: corrected "the $99/year fee is required to deploy apps to real devices"; a free Apple Account can test on your own devices, and the paid program is needed for TestFlight and the App Store (source: Apple Developer, Choosing a Membership). Confirmed with no change: Google Play $25 one-time fee, Apple Developer Program $99/year, App Store review "typically 24–48 hours" (Apple: 90% of submissions reviewed in under 24 hours on average), Mac prices updated 8 November. Not confirmable from official sources, left unchanged: career salary ranges and demand claims (no cited source). The 11 November run (English tests) did not happen; it moves to Sunday's retry run. Watchlist: US duration-of-status abeyance motion and summary judgment still pending as far as found, injunction in force; Canada 2027 cap not yet announced.

- 2026-11-10 · Country resources and visa guides (Tuesday) · International students guide cost breakdown: "Student visa processing: $100-600" corrected to "Student visa fees: about $100-1,700 depending on country (for example Canada CAD 150, UK £558, Australia AUD 2,500)" (sources: gov.uk, Home Office immigration and nationality fees, 8 October 2026, Student £558; canada.ca, Study permit fees, CAD 150; Home Affairs, student visa AUD 2,500 confirmed 9 November). Country resources pages: general guidance only, no dated facts or outside links to check. Not confirmable from official sources, left unchanged: other cost estimates in the breakdown (tests, applications, insurance, airfare, settlement). Watchlist: US duration-of-status appeal pause motion still undecided as far as found, injunction in force; Canada 2027 cap not yet announced; no official 2027 change found for the Germany blocked account or UK health surcharge; no IELTS/TOEFL change; NIST AI RMF revision not published.

- 2026-11-09 · Study abroad (Monday) · Canada guide: master's and PhD students at public institutions changed from "reported to be exempt from the cap" to not needing a PAL or TAL since 1 January 2026, with Quebec's own requirements noted (source: canada.ca, Apply for a study permit as a graduate student). Confirmed with no change: Canada 2026 figures of up to 408,000 permits including 155,000 for new students (canada.ca notice, 2026 provincial and territorial allocations), 24 hrs/week, PGWP up to 3 years; UK 20 hrs/week, Graduate Route dates, health surcharge £776; Australia student visa AUD 2,500 and 485 AUD 5,750 from 1 July 2026, 48 hrs/fortnight, funds evidence about AUD 30,000 (AUD 29,710); Germany blocked account €11,904, 140/280 days, Baden-Württemberg €1,500 a semester; USA OPT 12 months plus 24-month STEM extension. Not confirmable from official sources, left unchanged: tuition and living-cost ranges. Watchlist: US duration-of-status appeal pause requested 3 November, ruling on it not yet found, injunction still in force; Canada 2027 cap not yet announced; no 2027 changes found for the UK health surcharge or Germany blocked account.

- 2026-11-08 · Sunday retry: careers and prices (Thursday) + blog articles (Friday) · International students guide comparison table (stored data; the template does not display overview tables) corrected to current work rules: Canada 24 hrs/week off campus and PGWP up to 3 years (canada.ca), Australia 48 hrs/fortnight and 485 usually 2–3 years (Home Affairs), Germany 140 full / 280 half days (Make it in Germany), UK Graduate Route 2 years, 18 months from 1 January 2027, 3 for PhD (gov.uk), Netherlands 16 hrs/week or full-time June–August (IND), New Zealand 25 hrs/week and post-study work visa up to 3 years (Immigration New Zealand). iOS skills page: Mac prices updated to Mac mini from $899 and MacBook Air from $1,299 (apple.com). Australia vs Canada blog: 485 visa corrected from "2–6 years" to usually 2–3 years plus 1–2 regional years (Home Affairs). Confirmed with no change: Apple Developer Program $99/year, Google Play $25 one-time fee, other blog visa claims. Not confirmable from official sources, left unchanged: career salary ranges and study cost estimates (no cited source). Watchlist: US duration-of-status appeal pause requested; Canada 2027–2029 levels plan published, 2027 cap still pending.

- 2026-11-07 · AI regulations and named products (Saturday) · Microsoft Agent Framework described as reaching 1.0 in 2026 and as the direct successor to Semantic Kernel and AutoGen in Lessons 41 and 42 (sources: Microsoft Learn overview; Microsoft devblog, Agent Framework 1.0). Confirmed with no change: EU AI Act wording (risk-based, obligations in phases; high-risk dates added to watchlist), NIST AI RMF functions (revision pending, added to watchlist), ISO/IEC 42001, other agent SDK descriptions. /ai-models shows items from OpenAI, Anthropic, Google DeepMind, Mistral and 6 Hugging Face orgs. Note: the 5 and 6 November runs did not happen; the Thursday (careers) and Friday (blog) areas move to Sunday's retry run.
- 2026-11-04 · English tests (Wednesday) + country resources (Tuesday catch-up; the 3 November run did not complete) · TOEFL score timing corrected from "3 days" to "typically 4–8 days" in both 2026 guides (source: ETS, Getting your TOEFL iBT scores). Confirmed with no change: TOEFL timings 30/29/23/8 min, 1–6 scale from 21 January 2026 with a 0–120 comparison during a two-year transition (ETS); IELTS paper test ending from mid-2026 and Writing on Paper (ielts.org, 5 March 2026); IELTS on computer results within about 2 days (ielts.org). Country resources: general guidance only, no dated facts or outside links to check. Watchlist: Canada 2027–2029 levels plan still not tabled.
- 2026-11-02 · Study abroad (Monday) · Germany blocked account confirmed at €11,904 a year (€992 a month) for 2026, wording updated (sources: DAAD, Make it in Germany). Checked with no change: UK Graduate Route date (gov.uk), UK health surcharge £776 (gov.uk), US duration-of-status injunction (appeal pending), Canada 2027–2029 levels plan (not yet published).
- 2026-11-01 · Study abroad · Rebuilt hub and guides with facts checked November 2026 (UK Graduate Route, Canada cap and PGWP, US duration of status, Australian fees).
