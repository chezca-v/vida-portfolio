# API

Route handlers under `src/app/api/`. All validate input with Zod, answer with fixed error codes, and write through the `app_admin` database login only after validation.

| Route | Purpose | Protection |
|---|---|---|
| `POST /api/vida` | VIDA chat. Gemini, then Groq, then OpenRouter, then an offline answer. Stores a redacted prompt. | 10 requests a minute per IP |
| `POST /api/analyze-fit` | Fit analysis for a brief. Stores nothing but a redacted prompt. | 5 a minute, Turnstile, honeypot |
| `POST /api/contact` | Saves a lead (with the analysis if there is one) and alerts Telegram `leads`. | 3 per 10 minutes, Turnstile, honeypot |
| `GET/POST /api/vouch` | Checks a vouch link, then redeems it atomically into an unapproved testimonial. | 10 per 10 minutes. Unknown, expired and used links all return the same 404. |
| `POST /api/metrics` | Adds one to a daily counter (`project_view`, `architecture_open`, `cv_download`, `cta_click`, `booking_click`). | 60 a minute |
| `GET /api/github` | Cached `@chezca-v` stats. Serves the last good copy, marked `stale`, if GitHub fails. | 30 a minute |
| `POST /api/webhooks/cal` | Cal.com booking webhook. Saves the booking once, alerts Telegram `bookings`. | HMAC-SHA256 signature (`CAL_WEBHOOK_SECRET`) |

## Behaviour to know

- **Turnstile** is skipped only outside production when `TURNSTILE_SECRET_KEY` is unset. In production a missing secret returns `503`.
- **Telegram** alerts are sent only when `site_config.telegram_alerts_enabled` is true (it starts false). Edit it on the Neon **Tables** page until the settings screen exists. Set the `TELEGRAM_TOPIC_*` ids to route alerts to forum topics.
- **Rate limits** are counted in memory per server instance, so they slow abuse but are not an exact global cap.
- **AI context** is a compact JSON snapshot of published rows, cached for an hour. `invalidateAiContext()` clears it.
- AI model names live in `src/lib/ai/providers.ts`. Free-tier models change, so check them when a provider starts failing.
