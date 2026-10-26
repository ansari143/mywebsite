# Publishing Nishaglobal Education on Google Play

The Android app is a Trusted Web Activity: it opens the live website full screen, so it
updates whenever the site updates. Package name: `com.nishaglobaleducation.app` (permanent).

## 1. Build the app bundle (your PowerShell window)

```powershell
cd C:\Users\sadda\nishaglobaleducation_full_project
powershell -ExecutionPolicy Bypass -File android\build-android.ps1
```

Output in `C:\Users\sadda\android-build\output\`:
- `app-release-bundle.aab`: upload this to Play.
- `app-release-signed.apk`: optional, to install on your own phone for a test.

**Back up** `C:\Users\sadda\android-build\nishaglobal-upload.keystore` and
`KEY-PASSWORDS-KEEP-SAFE.txt` together (password manager or encrypted USB). Never commit them.

## 2. Play Console setup

1. Create the account at https://play.google.com/console (US$25, identity verification).
2. **Create app**: name *Nishaglobal Education*, default language English, App, Free.
3. **Test and release → Closed testing**: create a track, add at least **12 testers**
   (their Gmail addresses), upload the `.aab`, and keep the test running **14 days**.
   (Required for new personal developer accounts before production access.)
4. After the first upload: **Setup → App integrity → App signing**. Copy the
   **SHA-256 certificate fingerprint** of the *App signing key* and send it to Claude.
   It must be added to `public/.well-known/assetlinks.json`, otherwise the installed app
   shows a browser address bar.

## 3. Store listing

**App name** (max 30): Nishaglobal Education

**Short description** (max 80):
Free IELTS, TOEFL, AI skills and aviation practice tests with explanations.

**Full description** (max 4000):

Prepare for IELTS, TOEFL and AI careers with free practice tests in the official formats.

IELTS: full Listening tests with audio, Academic and General Training Reading, Writing
tasks with model answers, and Speaking practice with recording.

TOEFL iBT: practice in the January 2026 format, including Complete the Words, Read in
Daily Life, Listen and Choose a Response, Build a Sentence and Take an Interview, with a
rough 1–6 band estimate.

AI skills: tests on machine learning, prompt engineering, LLMs, RAG and AI agents, plus
66 AI interview questions with sample answers and a free AI agents video course.

Aviation: practice for cabin crew, ground staff and airport support roles, plus aviation
knowledge tests (phonetic alphabet, airport codes, cabin safety, airline terms).

Features:
• Timed exam mode or untimed practice
• An explanation for every answer and results by question type
• Daily practice with a streak
• Continue unfinished tests later; progress is saved on your device
• Works offline for tests you have opened
• No sign-up needed

All questions are original. IELTS and TOEFL are trademarks of their owners; this app is
not affiliated with or endorsed by them.

**Graphics** (in `android/store-assets/`):
- App icon: `play-icon-512.png`
- Feature graphic: `feature-graphic-1024x500.png`
- Phone screenshots: `01-…png` to `06-…png` (1080 × 1920)

**Category**: Education. **Email**: nishaglobaleducation@gmail.com.
**Website**: https://www.nishaglobaleducation.com
**Privacy policy**: https://www.nishaglobaleducation.com/privacy-policy

## 4. App content forms (suggested answers; please review)

- **App access**: all functionality available without special access (no login).
- **Ads**: Yes, the app contains ads (Google AdSense, after the user accepts cookies).
- **Content rating** (IARC questionnaire): category *Reference, News, or Educational*;
  answer No to violence, sexual content, profanity, drugs, gambling; users do not interact
  or share content; no location sharing. Expected rating: Everyone / PEGI 3.
- **Target audience**: 13–17 and 18+. Do **not** select under-13 age groups (that brings
  the stricter Families policy; the site is not directed at children under 13).
- **News app**: No. **Government app**: No. **Financial features**: None. **Health**: No.
- **Advertising ID**: No (the app does not use the Android advertising ID; ads are web ads).
- **Data safety**:
  - Data is encrypted in transit: Yes. Users can request deletion: Yes (by email).
  - **Personal info → Name, Email address**: collected, optional, purpose *App
    functionality* and *Developer communications* (contact form). Not shared.
  - **Messages → Other in-app messages**: collected, optional, same purposes (contact form).
  - **App activity → App interactions**: collected, purpose *Analytics* (anonymous page
    and event counts). Not shared.
  - **Device or other IDs**: collected and shared, optional, purpose *Advertising or
    marketing* (Google advertising cookies, only after the user accepts).
  - Not collected: location, contacts, photos, files, audio (speaking recordings stay on
    the device), financial or health data.

## 5. After 14 days of testing

Apply for production access in Play Console, then promote the tested release to
**Production**. Updates to the website appear in the app automatically; a new `.aab` is
only needed if the app name, icon, package settings or Android requirements change
(bump `appVersionCode` in `twa-manifest.json`, then rebuild).
