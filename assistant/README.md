# Nisha Global Learning Assistant

The "Ask Nisha" assistant on nishaglobaleducation.com: a small Python service (FastAPI + LangGraph) that helps learners **explain a topic**, **find a lesson** and **practise questions**, and the chat panel in the Next.js site that talks to it.

It has two modes and switches between them automatically:

| | AI mode | Resource mode (no paid API) |
|---|---|---|
| Find a lesson | Local search of the site's published pages | Same |
| Explain a topic | OpenAI explanation in English, Hindi or Hinglish, grounded in excerpts from the site, with verified links | Stored glossary definitions and lesson excerpts, with verified links. Says so when nothing is stored |
| Practise | Stored question banks first; an AI-written question (labelled as such) only when no stored question matches the topic | Stored question banks, graded from stored answers. Free-text questions show a sample answer for self-checking |

Resource mode makes **no external calls of any kind**. Both modes use the same local index, and every link shown to a learner is a page from that index.

## How it fits together

```
Browser (Ask Nisha panel, components/assistant)
   │  same-origin requests only
   ▼
Next.js route /api/assistant/*  (app/api/assistant/[...path]/route.ts)
   │  adds ASSISTANT_PROXY_SECRET and the visitor IP; hides the service URL
   ▼
Python service (this folder)  POST /v1/session, POST /v1/chat (server-sent events), POST /v1/chat/stop
   │
   ├─ LangGraph turn: validate → classify intent → retrieve (local BM25) → choose mode
   │                  → AI explanation | resource answer | practice → validate links → save session
   ├─ AiGateway: every paid call passes config, kill switch, circuit breaker, visitor limits
   │             and an atomic budget reservation first, and is settled from reported usage after
   └─ SQLite on a persistent disk: budget ledger, usage, breaker, rate limits, sessions
```

Files:

- `nisha_assistant/graph.py`: the LangGraph graph (one graph, deterministic routing, recursion limit 12).
- `nisha_assistant/gateway.py`: the only path to OpenAI: reservations, bounded retries, breaker, Stop.
- `nisha_assistant/llm.py`: OpenAI client, error classification, cost from usage.
- `nisha_assistant/storage.py`: shared durable state (SQLite, WAL, `BEGIN IMMEDIATE` for atomic reservations).
- `nisha_assistant/content.py`, `questions.py`: local search, question banks and deterministic grading.
- `nisha_assistant/prompts.py`: server-side prompts (never sent to the browser).
- `nisha_assistant/api.py`, `admin.py`: HTTP API and administrator commands.
- `data/content-index.json`, `data/question-bank.json`: generated from the site (see "Rebuild the content index").

## Local setup

Requirements: Node 20+, and [uv](https://docs.astral.sh/uv/) (it installs Python 3.12 for you).

```bash
# 1. Python service (from the repository root)
cd assistant
uv sync                       # creates .venv with the pinned dependencies
uv run pytest                 # 43 tests, all with a fake model: no OpenAI calls, network blocked

# Start it. Without OPENAI_API_KEY it runs in resource mode.
ASSISTANT_PROXY_SECRET=dev-proxy-secret uv run uvicorn nisha_assistant.main:app --port 8001
```

PowerShell equivalent of the last line:

```powershell
$env:ASSISTANT_PROXY_SECRET = "dev-proxy-secret"; uv run uvicorn nisha_assistant.main:app --port 8001
```

```bash
# 2. Next.js site, in a second terminal (repository root). Put these in .env.local:
#    NEXT_PUBLIC_ASSISTANT_ENABLED=true
#    ASSISTANT_SERVICE_URL=http://127.0.0.1:8001
#    ASSISTANT_PROXY_SECRET=dev-proxy-secret
npm install
npm run dev                    # open http://localhost:3000 and click "Ask Nisha"
```

To try AI mode locally, also set `OPENAI_API_KEY` and `AI_TOTAL_ALLOWANCE_USD` (for example `0.50`) for the Python service. **This spends real API credit.**

## Configuration

Python service (see `.env.example`). The service reads environment variables only; it does not load `.env` files itself.

| Variable | Default | Meaning |
|---|---|---|
| `OPENAI_API_KEY` | unset | Secret key. Unset means resource mode. Never use a `NEXT_PUBLIC_` name for it. |
| `OPENAI_MODEL` | `gpt-5.6-luna` | Low-cost text model. Check it is available to your project. A model not in the built-in price list needs `AI_PRICE_*`, otherwise AI mode stays off. |
| `OPENAI_REASONING_EFFORT` | unset | Optional, only for models that accept `reasoning_effort` (for example `low`). |
| `AI_ENABLED` | `true` | `false` turns AI mode off everywhere (needs a restart; the admin switch below does not). |
| `AI_MONTHLY_BUDGET_USD` | `4` | Spending limit per calendar month (UTC). |
| `AI_DAILY_BUDGET_USD` | `0.25` | Spending limit per day (UTC). |
| `AI_TOTAL_ALLOWANCE_USD` | `0` | Non-renewing total, **applied once** on first start (see below). `0` means resource mode. |
| `AI_PRICE_INPUT_PER_MTOK`, `AI_PRICE_CACHED_INPUT_PER_MTOK`, `AI_PRICE_OUTPUT_PER_MTOK` | built-in list | USD per 1M tokens. Built-in prices were taken from OpenAI's pricing page in November 2026; check them. |
| `AI_ESTIMATE_SAFETY_FACTOR` | `1.25` | Multiplies the worst-case cost reserved before each call. |
| `AI_MAX_INPUT_TOKENS` | `3000` | Upper bound on a request's input (estimated high: 1 token per 2 bytes). Context is trimmed to fit. |
| `AI_MAX_OUTPUT_TOKENS` | `700` | `max_completion_tokens` for each call (includes reasoning tokens). |
| `AI_MAX_MODEL_CALLS_PER_TURN` | `2` | All model calls in one turn, retries included. |
| `AI_MAX_RETRIES` | `1` | Retries for 5xx or connection failures before any text is shown. Never for timeouts, billing, auth or rate limits. |
| `AI_REQUEST_TIMEOUT_SECONDS` / `AI_STREAM_DEADLINE_SECONDS` | `30` / `60` | Provider timeout and the whole-answer deadline. |
| `AI_MAX_CONCURRENT_REQUESTS` | `3` | Paid calls in flight at once, across all workers. |
| `AI_SESSION_MESSAGE_LIMIT` | `20` | AI calls per chat; after that the chat continues in resource mode. |
| `AI_IP_HOURLY_LIMIT` | `30` | AI calls per visitor IP per hour (stored as a keyed hash). |
| `ASSISTANT_IP_REQUESTS_PER_MINUTE` | `40` | All requests per visitor IP per minute. |
| `AI_TRANSIENT_COOLDOWN_SECONDS` / `AI_RATE_LIMIT_COOLDOWN_SECONDS` | `120` / `60` | Shared pause after a temporary provider failure / a 429 rate limit (a `Retry-After` header is honoured, 5–600 s). |
| `ASSISTANT_SESSION_TTL_MINUTES` | `60` | A chat expires after this long without messages. |
| `AI_HISTORY_MESSAGES` | `6` | Earlier messages sent with a question, as context. |
| `ASSISTANT_DB_PATH` | `assistant/var/assistant.db` | SQLite file. **Must be on a persistent disk in production.** |
| `ASSISTANT_ENV` | `development` | `production` requires the two secrets below and turns off `/docs`. |
| `ASSISTANT_SECRET` | random per start | Key for hashing visitor IPs. Required in production. |
| `ASSISTANT_PROXY_SECRET` | unset | Shared with the Next.js proxy; requests without it are refused. Required in production. |
| `ASSISTANT_ADMIN_TOKEN` | unset | Enables `/v1/admin/*` (bearer token). Unset means the admin HTTP API is off; the CLI still works. |
| `ASSISTANT_ALLOWED_ORIGINS` | unset | CORS origins, only if a browser calls the service directly. Not needed with the proxy. CORS is not authentication. |

Next.js site (root `.env.example`): `NEXT_PUBLIC_ASSISTANT_ENABLED` (shows the button; not secret), `ASSISTANT_SERVICE_URL` and `ASSISTANT_PROXY_SECRET` (server only).

## Budget and cost protection

Before every model call (including a retry) the service atomically reserves the call's **maximum** cost: the estimated input tokens plus `AI_MAX_OUTPUT_TOKENS`, at the configured prices, times the safety factor. A call goes ahead only if the reservation fits the **lowest** remaining amount of:

- today's budget (`AI_DAILY_BUDGET_USD`),
- this month's budget (`AI_MONTHLY_BUDGET_USD`),
- the total allowance (everything ever added, minus everything ever spent).

After the call, the reservation is replaced by the cost from the provider's reported usage (uncached input, cached input, and output including reasoning tokens). If usage is unknown (timeout, dropped connection, interrupted stream, a learner pressing Stop or closing the page), the **full reservation stays counted**. A rejected request (401, 403, 404, billing 429) is not billed by OpenAI, so its reservation is released. The concurrency limit counts reservations in flight across all workers.

**The total allowance is a ledger, not a setting.** `AI_TOTAL_ALLOWANCE_USD` is added to it exactly once, the first time the service starts with that database. Restarting or redeploying, with the same or a different value, never adds it again and never resets what has been spent, because usage is stored in the database. Changing the variable later has no effect: `status` shows a note when it differs. The allowance only grows through the audited `add-allowance` command. It never renews monthly.

Suggested setting for a $5 credit purchase: leave a margin for other use of the account, for example `AI_TOTAL_ALLOWANCE_USD=4`, monthly `4`, daily `0.25`.

**What this cannot do, honestly:**

- The service counts only its own calls. It does not know your OpenAI credit balance: other apps or people using the same account or key are not counted, and there is no OpenAI endpoint it uses to read the balance.
- OpenAI API billing is separate from a ChatGPT subscription. Creating an API key does not mean you have free credits.
- OpenAI budget alerts are notifications and may not stop spending. When prepaid credit runs out, enforcement can lag slightly, so a few requests may still be billed.
- If the key is stolen, these limits do not apply to whoever uses it directly. Only provider-side controls and rotating the key help.
- Prices change. Keep `AI_PRICE_*` in line with the pricing page.
- So this reduces risk a lot but **does not guarantee an exact $5 maximum charge**.

## Automatic fallback

| What happens | Effect | Comes back |
|---|---|---|
| No key, `AI_ENABLED=false`, unknown model price, admin switch off, allowance used up | Resource mode, no call made | When configuration, allowance or the switch changes |
| Database unavailable | Resource mode (accounting impossible); chats kept in this worker's memory | When the database is reachable at start |
| 401/403 (bad or revoked key), billing or quota 429 (`credit_balance_exhausted`, `insufficient_quota`, spend or usage limit), 404 or unsupported model | **Persistent** shared circuit breaker: every visitor gets resource mode, no further calls or probes | Only `reset-breaker`, or a new key or model (the breaker records a fingerprint of key + model, never the key) |
| 429 rate limit (`rate_limit_exceeded`, `slow_down`) | Temporary shared breaker for the `Retry-After` time (or 60 s); not retried in the turn | Automatically after the cooldown |
| 5xx, overloaded, connection error | One retry with backoff if no text has been shown yet (each attempt is reserved separately); then a temporary breaker (120 s) | Automatically after the cooldown |
| Timeout | Not retried (it may have been billed); temporary breaker | Automatically after the cooldown |
| Per-chat or per-IP limit | Resource mode for that visitor only | Next hour / a new chat |

If a failure happens before any AI text is shown, the same question is answered in resource mode in that turn. If it happens after text was shown, the partial answer stays, marked "Interrupted", with related pages listed separately below it. It is never silently replaced and never regenerated automatically. Learners see only the resource-mode message, never provider errors, balances or configuration.

## Practice

- Questions come from the site's own banks: AI course lesson quizzes, the AI skills, IELTS, TOEFL and aviation practice sets (choice questions, including short reading texts), and the AI interview questions.
- Choice questions are graded from the stored answer, also when AI is unavailable. The answer, explanation and sample answer stay on the server until the learner answers.
- AI interview questions are free text: the learner sees the stored sample answer and marks their own answer. The score shows these separately as "self-checked". They are never presented as automatically graded.
- An AI-written question (only when no stored question matches the topic and AI mode is available) is labelled "AI-generated practice question … Not an official exam question". Its answer is stored server-side, so it is graded deterministically even if AI becomes unavailable afterwards. Later questions then come from the stored banks, and the score is kept.

## Privacy, retention and deletion

- The browser keeps the chat in memory only: nothing is written to localStorage, sessionStorage or cookies.
- The server keeps a chat session (preferences, the last 12 messages, practice state, AI-call count) under an opaque random token, stored only as a SHA-256 hash. It is deleted on **New chat** and when the page is closed, and expires after `ASSISTANT_SESSION_TTL_MINUTES` without activity. Expired sessions are purged as new ones are created (or run `purge-sessions`).
- Logs record error categories only, never messages, answers or IP addresses. Rate-limit counters store a keyed hash of the IP for up to a day.
- In AI mode the learner's question, recent messages and site excerpts are sent to OpenAI with `store=false`. OpenAI's API data-usage policies apply.
- **Before switching the assistant on publicly, the privacy policy should describe this.** (The site's legal pages are only changed by the owner.)

## Rebuild the content index

The index is generated from the site, so it always matches what is published. Run this after content changes, from the repository root:

```bash
npm run build              # pages without a data file are read from the prerendered HTML
npm run assistant:index    # writes assistant/data/content-index.json and question-bank.json
```

Then commit both JSON files and redeploy the service. Only sitemap pages are indexed. Practice answers go only into `question-bank.json`, which the browser never receives. `npm test` fails if the index links to a page that is no longer published.

## Deployment (not done yet)

The service needs a host that runs a long-lived Python process **with a persistent disk** for the SQLite file: for example a small VM, or Render, Railway or Fly.io with a volume. Vercel's serverless functions are not suitable, because the database must persist and be shared.

1. Deploy this folder (a `Dockerfile` is included: `docker build -t nisha-assistant assistant/`). Mount a persistent volume at `/data`. The Dockerfile has not been built on this machine.
2. Set `ASSISTANT_ENV=production`, `ASSISTANT_DB_PATH=/data/assistant.db`, `ASSISTANT_SECRET` (random), `ASSISTANT_PROXY_SECRET` (random), optionally `ASSISTANT_ADMIN_TOKEN`, then the OpenAI variables and limits. Use 1–2 workers on one host. SQLite is shared safely between workers on the same disk, but not across hosts; for several hosts, move storage to Postgres first.
3. Serve it over HTTPS, and expose it only to the Next.js proxy if your host allows that.
4. In Vercel (Project → Settings → Environment Variables) add `ASSISTANT_SERVICE_URL` and `ASSISTANT_PROXY_SECRET` (the same value), then `NEXT_PUBLIC_ASSISTANT_ENABLED=true`, and redeploy the site. Leaving `NEXT_PUBLIC_ASSISTANT_ENABLED` unset hides the button.

## Administration

Run on the server (from this folder, with the same environment variables):

```bash
uv run python -m nisha_assistant.admin status                 # budget, spent, breaker, switches (never the key)
uv run python -m nisha_assistant.admin add-allowance 2 --note "Bought $5 credit on 2026-11-10"
uv run python -m nisha_assistant.admin ai off                 # kill switch, takes effect immediately
uv run python -m nisha_assistant.admin ai on
uv run python -m nisha_assistant.admin reset-breaker          # after fixing billing, key or model
uv run python -m nisha_assistant.admin purge-sessions
```

Or over HTTP with `Authorization: Bearer $ASSISTANT_ADMIN_TOKEN`: `GET /v1/admin/status`, `POST /v1/admin/allowance {"amount_usd": 2, "note": "..."}`, `POST /v1/admin/ai {"enabled": false}`, `POST /v1/admin/breaker/reset`. These routes are not reachable through the website's proxy.

**Rotate the key:** create a new key in the OpenAI project, set `OPENAI_API_KEY` on the service and restart. The circuit breaker clears automatically for a new key. Then revoke the old key in OpenAI.

## OpenAI account settings to review (manually)

1. Use a dedicated **project** and key for this site. Restrict the key's permissions to model requests, and limit the project to the model you configured.
2. Turn **auto-recharge (auto top-up) off**, so spending cannot exceed the credit you bought.
3. Set the project's monthly **budget** and **email alerts**. Treat them as warnings, not a hard cap.
4. If your plan offers an IP allowlist for the project, allow only the service's outbound IP.
5. Check the usage dashboard regularly against `admin status`.
6. Never paste the key into the website's code, the browser or a chat. If it leaks, revoke it at once.
