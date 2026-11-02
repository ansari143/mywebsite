# Content freshness plan

The site is fact-checked every day by a scheduled maintenance job. Each run does two things:

1. **Daily watchlist:** checks every item in the watchlist below, plus live-site health.
2. **Today's area:** fact-checks one content area in depth, in a 7-day rotation, so the whole site is covered every week.

The owner has given standing permission for the job to fix and deploy changes without asking, within the rules at the end of this file.

## Daily watchlist

Facts with a known change date, or under active change. Check every run, and update the page on or after the date.

| Date or trigger | What changes | Where on the site |
|---|---|---|
| 1 January 2027 | UK Graduate Route becomes 18 months for bachelor's and master's applications (PhD stays 3 years). Reword from "from 1 January 2027" to "since 1 January 2027". | `data/studyAbroad.ts` (UK), `app/study-abroad/page.tsx` (key changes, FAQ) |
| Court ruling or appeal | US rule ending "duration of status" (finalised July 2026, blocked by a court on 14 September 2026). | `data/studyAbroad.ts` (USA), `app/study-abroad/page.tsx` |
| Late 2026 / early 2027 announcement | Canada 2027 study permit cap and any change to the PGWP fields-of-study list (frozen for 2026). | `data/studyAbroad.ts` (Canada), `app/study-abroad/page.tsx` |
| 1 July each year | Australian visa charges are usually re-indexed (student visa AUD 2,500 and 485 about AUD 5,750 from July 2026). | `data/studyAbroad.ts` (Australia), `app/study-abroad/page.tsx` |
| Each year (usually announced in autumn) | Germany blocked-account amount; UK Immigration Health Surcharge. | `data/studyAbroad.ts` (Europe, UK) |
| 1 January each year | Year references: titles and copy that say "2026" (blog titles, "Study Abroad 2026", "Top careers 2026", copyright). Update only where the content has actually been re-checked for the new year. | `app/**`, `data/blogs.ts`, `data/guides2026.ts`, `data/careerGuides.ts` |
| Any official announcement | IELTS or TOEFL format, scoring or fee changes (TOEFL iBT changed format in January 2026). | `data/toefl2026.ts`, `data/practiceTests.ts`, IELTS/TOEFL pages |

Add new rows whenever a change with a future date is found. Remove rows once the change is live and the site is updated.

## 7-day rotation

| Day | Area | Files and pages | What to check |
|---|---|---|---|
| Monday | Study abroad | `data/studyAbroad.ts`, `data/countryResources.ts`, `/study-abroad`, `/study-in-*`, `/international-students`, `/resources` | Visa rules, work rights, post-study work, fees, living costs, caps, scholarships, official links |
| Tuesday | English tests | `data/toefl2026.ts`, `data/practiceTests.ts`, `data/ielts*.ts`, `data/toeflWritingSpeaking.ts`, `/practice-tests` | Test formats, section timings, scoring bands, fees, accepted-test claims |
| Wednesday | Careers and salaries | `data/careerGuides.ts`, `data/guides2026.ts`, `data/rewrittenGuides.ts`, `/global-careers`, `/high-paying-jobs`, `/career-guidance` | Salary figures and sources, demand claims, job titles, licensing requirements |
| Thursday | AI content | `data/aiCourse/**`, `data/aiInterviewQuestions.ts`, `data/aiSkillsPractice.ts`, `data/aiCareerRoadmaps.ts`, `data/skillsPages.ts` | Model and tool names, framework versions, regulations (e.g. EU AI Act dates), pricing examples labelled as illustrative |
| Friday | Blog | `data/blogs.ts`, `app/blog/**` | Dated claims, statistics, broken external links, "updated" dates |
| Saturday | Aviation | `data/aviationKnowledge.ts`, aviation practice tests | Licensing rules, regulator names, requirements |
| Sunday | Site-wide | Home, About, Editorial policy, footer, sitemap, counts (lessons, tests) | Counts match reality, dates, contact details. Legal pages: report only. |

## Rules for changes

- Change a fact only when an **official or primary source** confirms it: government and regulator sites (gov.uk, canada.ca, homeaffairs.gov.au, dhs.gov, uscis.gov, state.gov, daad.de, study-in-germany.de), test owners (ielts.org, ets.org), or the original publisher of a statistic. News and adviser sites can flag a change but are not enough on their own.
- If a fact can't be confirmed, leave it and list it in the run report.
- Keep changes minimal. Update the "Facts checked" date only on pages that were actually re-checked.
- Before deploying: type check, lint, unit tests, a clean build and the QA scripts must all pass. After deploying: verify the live site with paced requests, submit changed pages to IndexNow, and revert if the live check fails.
- **Never change without asking the owner:** the AI Agents video course, privacy policy and terms, signing keys, Android app configuration, AdSense and cookie consent, and never delete pages.
- On days with nothing to fix, don't deploy anything.

## Run log

Each run that changes content adds one line here (newest first): date, area, what changed, sources.

- 2026-11-01 · Study abroad · Rebuilt hub and guides with facts checked November 2026 (UK Graduate Route, Canada cap and PGWP, US duration of status, Australian fees).
