# Nisha Global Learning Assistant ("Ask Nisha")

The floating **Ask Nisha** button opens a chat panel that helps learners understand a topic, find a lesson and practise questions. It runs entirely inside this Next.js site on Vercel. There is no separate server.

| Part | Where |
|---|---|
| Chat panel (browser) | `components/assistant/AskNisha.tsx`, `AssistantPanel.tsx`, `SafeMarkdown.tsx`, `lib/assistantStream.ts` |
| API, served at `/api/assistant/*` | `app/api/assistant/[...path]/route.ts` → `lib/assistant/service.ts` |
| Conversation flow (LangGraph.js) | `lib/assistant/graph.ts` |
| Lesson search and practice questions | `lib/assistant/content.ts`, `lib/assistant/questions.ts`, data in `data/assistant/` |
| Paid AI calls, budget and circuit breaker | `lib/assistant/gateway.ts`, `llm.ts`, `store.ts` (Postgres) |
| Chat state | `lib/assistant/session.ts` (encrypted token held in the browser's memory) |

## Two modes

**Resource mode (free, always available).** Answers come only from the website's own published content:

- glossary definitions and excerpts from lessons, with links to the pages;
- lesson search;
- the site's stored practice questions, graded on the server.

It needs no API key, no database and no settings, and it never calls a paid service.

**AI mode (optional).** OpenAI explains topics in the learner's language and level, grounded in excerpts from the site, and can write a practice question for a topic that has no stored bank. Every paid call goes through the gateway:

- A configuration check, the admin switch, the circuit breaker and per-visitor limits run first.
- An atomic budget reservation of the call's maximum possible cost is made in Postgres before the call.
- After the call, the reservation is settled at the real cost.

If anything goes wrong (no credit, invalid key, rate limit, timeout or outage), the learner gets the resource-mode answer to the same question, and no provider detail is ever shown.

AI mode is used only when **all** of these are set; otherwise the site stays in resource mode:

- `OPENAI_API_KEY`
- `DATABASE_URL` (Postgres, for the budget ledger)
- `ASSISTANT_SECRET` (32 or more random characters)

## Switching it on and off

- **On (default):** the button appears on every page in resource mode. Nothing needs to be configured.
- **Off:** set `NEXT_PUBLIC_ASSISTANT_ENABLED=false` in Vercel → Project → Settings → Environment Variables, then redeploy. `NEXT_PUBLIC_` values are fixed at build time.
- **AI only off, assistant still on:** set `AI_ENABLED=false`, or use the admin switch below.

## Setting up AI mode

1. **Database.** In Vercel, go to Project → Storage, open the Marketplace, add **Neon** (Postgres, free plan) and connect it to this project. Vercel adds `DATABASE_URL` automatically. The assistant creates its own tables, all named `assistant_*`, on first use.
2. **Secret.** Add `ASSISTANT_SECRET` with a long random value, for example the output of `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Changing it later ends open chats; learners simply start a new one.
3. **OpenAI.**
   - Add credit at platform.openai.com → Settings → Billing, with auto-recharge **off**.
   - Create a key and add it as `OPENAI_API_KEY` (server-only, never `NEXT_PUBLIC_`).
   - Never paste keys into chats, code or commits.
4. **Budget.**
   - Set `AI_TOTAL_ALLOWANCE_USD`, for example `4` for a $5 credit. It is added to the ledger **once**, the first time the site runs with the database; changing it later has no effect.
   - Optional: set `AI_MONTHLY_BUDGET_USD` (default 4) and `AI_DAILY_BUDGET_USD` (default 0.25).
5. Redeploy. The chat header should then say "AI answers on" instead of "Answering from lessons".

### Budget rules

- Remaining budget = the lowest of: daily limit − spent today, monthly limit − spent this month, and total allowance − total spent.
- A reservation counts in full until it is settled.
- A call whose cost is unknown (timeout, Stop, dropped connection) keeps its full reservation, because OpenAI may still bill it.
- A request OpenAI rejected costs nothing.
- Spending is recorded in Postgres, so redeploys never reset it.
- The ledger is the site's own accounting, not OpenAI's balance. Other use of the same OpenAI account is not included, so keep a separate project and key for the site.

### Other limits

These limits apply, with their defaults:

- 20 AI answers per chat
- 30 AI calls per visitor IP per hour
- 40 requests per IP per minute
- 3 calls at once
- 700 output tokens and about 3,000 input tokens per call
- 60 seconds per answer
- at most 2 model calls per message, including one retry for server or connection errors

`.env.example` lists every variable.

### Errors and the circuit breaker

| OpenAI response | Effect |
|---|---|
| 401/403 (bad key), 429 with a billing code (no credit, spend limit), 404 or model errors | AI paused for every visitor until the key or model changes, or until an admin reset |
| Other 429 (rate limit) | Paused for the `Retry-After` time, clamped to between 5 seconds and 10 minutes |
| 5xx, connection error | Retried once if no text was shown yet; then paused for 2 minutes |
| Timeout | Not retried, cost counted as unknown, paused for 2 minutes |

## Admin endpoints

These are enabled only when `ASSISTANT_ADMIN_TOKEN` is set. Send `Authorization: Bearer <token>`:

```bash
curl -H "Authorization: Bearer $TOKEN" https://www.nishaglobaleducation.com/api/assistant/admin/status
curl -X POST -H "Authorization: Bearer $TOKEN" https://www.nishaglobaleducation.com/api/assistant/admin/breaker/reset
curl -X POST -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" -d '{"enabled": false}' https://www.nishaglobaleducation.com/api/assistant/admin/ai
curl -X POST -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" -d '{"amount_usd": 5, "note": "top-up"}' https://www.nishaglobaleducation.com/api/assistant/admin/allowance
```

`status` shows:

- spend today, this month and in total, and what remains;
- the breaker state;
- calls with unknown cost;
- recent events.

It never shows the key.

## Privacy and security

- **Chat storage.** Chats are not stored on the server. A chat's state is an AES-256-GCM encrypted token that the browser keeps in memory; nothing is written to browser storage. Practice answers inside it cannot be read by the browser.
- **Database contents.** The database holds only budget, limit and Stop records, with no message text. IP addresses are kept only as keyed hashes.
- **What goes to OpenAI.** In AI mode, the learner's question, recent turns from the same chat and excerpts from the site are sent to OpenAI with `store: false`. The privacy policy should say so before AI mode is enabled; legal pages are changed only by the owner.
- **Untrusted input.** Learner messages and site excerpts are treated as data, not instructions.
- **Links.** Links in answers are shown only for pages in the content index, and the browser renders no HTML from answers.
- **Same-site only.** Learner endpoints accept same-site requests only.

## Keeping the content index fresh

The assistant searches `data/assistant/content-index.json` and asks questions from `data/assistant/question-bank.json`. Rebuild both after content changes:

```bash
npm run build && npm run assistant:index
```

A unit test fails if the index links to a page that is no longer in the sitemap.

## Tests

`npm test` runs everything. The assistant tests (`tests/assistant-*.test.ts`) use a fake model and an in-memory Postgres (PGlite), and they block network access, so they never call OpenAI or spend credit.

The tests cover:

- both modes;
- every error category, including fallback and the breaker;
- atomic reservations under concurrency;
- the allowance never being reset;
- Stop, sessions, input validation, hidden answers, link checks and the admin API.
