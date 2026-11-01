// Notifies IndexNow search engines (Bing, Yandex, Seznam, Naver and others; Yahoo and
// DuckDuckGo use Bing's results) that pages were added or changed. Google does not use
// IndexNow; for Google, resubmit the sitemap in Search Console.
//
// Usage (run after the change is live):
//   npm run indexnow -- /ai-skills-course /ai-skills-course/what-is-ai   (specific pages)
//   npm run indexnow -- --all                                           (every sitemap URL)
//   npm run indexnow -- --dry-run --all                                 (show, don't send)

const HOST = "www.nishaglobaleducation.com";
const ORIGIN = `https://${HOST}`;
// Public by design: search engines fetch https://HOST/KEY.txt to confirm ownership.
const KEY = "2d9f3a2d6703bc70f33907ad8e185380";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const all = args.includes("--all");
const paths = args.filter((arg) => !arg.startsWith("--"));

async function sitemapUrls() {
  const xml = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const urls = all ? await sitemapUrls() : paths.map((path) => new URL(path, ORIGIN).toString());
if (urls.length === 0) {
  console.error("Nothing to submit. Pass page paths, or --all for every sitemap URL.");
  process.exit(1);
}
if (urls.some((url) => new URL(url).host !== HOST)) {
  console.error(`All URLs must be on ${HOST}.`);
  process.exit(1);
}

// The key file must be live before submitting, or the submission is rejected.
const keyCheck = await fetch(`${ORIGIN}/${KEY}.txt`);
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) {
  console.error(`Key file ${ORIGIN}/${KEY}.txt is not live yet. Deploy first.`);
  process.exit(1);
}

console.log(`${dryRun ? "Would submit" : "Submitting"} ${urls.length} URL(s) to IndexNow.`);
if (dryRun) {
  urls.slice(0, 20).forEach((url) => console.log("  " + url));
  process.exit(0);
}

// IndexNow accepts up to 10,000 URLs per request.
for (let i = 0; i < urls.length; i += 10000) {
  const batch = urls.slice(i, i + 10000);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: batch }),
  });
  // 200 = accepted, 202 = accepted (key validation pending).
  console.log(`IndexNow responded ${res.status} ${res.statusText} for ${batch.length} URL(s).`);
  if (res.status >= 400) {
    console.error(await res.text());
    process.exit(1);
  }
}
