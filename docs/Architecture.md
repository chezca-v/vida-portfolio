# System Architecture

> A high-level technical overview of the system design, components, and data flow for **Vida Portfolio (`vida-portfolio`)**.

**Status:** Wave 0 (Pre-Scaffold Architecture Spec — Next.js, CI/CD, and tests are planned for Wave 1+)  
**Target Budget:** `$0/month` (free-tier APIs & storage; see Vercel Hobby ToS caveat in Section 6)

---

## 📐 1. System Overview

Vida Portfolio is a server-first, database-driven personal portfolio, stealth mobile/desktop CMS PWA (`/vida-console`), custom client proposal engine (`/for/[slug]`), and grounded AI career assistant (`VIDA`). Every public view, dynamic PDF CV track, proposal page, and AI response reads from a single relational PostgreSQL database hosted on Neon.

- **Architecture Style:** **Modular Monolith + Serverless / BaaS Hybrid** (Next.js App Router combining React Server Components, Route Handlers, and Server Actions with Neon as the managed backend).
- **Core Purpose:**
  - Fast, low-bandwidth, SEO-friendly public delivery via server rendering.
  - Single-source-of-truth content updates from mobile or desktop without redeploying code.
  - Strict access isolation (owner-only admin access, database roles and server-only secrets) despite a zero-cost stack.
  - Graceful degradation across external API rate limits via caching, multi-provider AI fallback, and offline summaries.
  - Theme-decoupled styling (`src/styles/tokens.css` + `// DESIGN_SLOT:`) so visual identity can be finalized independently of engineering.

```text
  [Public Visitor / Owner PWA]
              │
              ▼
  [Next.js App Router (RSC / Layouts / Client Overlays)]
              │
              ▼
  [Route Handlers (/api/*) & Server Actions + Zod Validation]
       │               │                    │
       ▼               ▼                    ▼
  [Neon]           [$0 AI Fallback]   [External Services]
  (Auth / PG RLS   (Gemini → Groq →   (Telegram, GitHub,
   / 6 Buckets)     OpenRouter →       Cal.com, PostHog,
                    Offline Fallback)  Turnstile)
```

```mermaid
flowchart TB
    Visitor["Public Visitor / Recruiter / Client"]
    Owner["Owner (Mobile / Desktop PWA)"]

    subgraph NextApp["Next.js App Router (src/)"]
        PublicRSC["Public SSR Routes<br/>(/, /logs/[slug], /case-study/[slug], /vouch/[token], /for/[slug])"]
        Console["Stealth Admin CMS PWA<br/>(/vida-console/* + /vida-console/vault)"]
        API["Route Handlers & Server Actions<br/>(/api/vida, /api/analyze-fit, /api/github, /api/metrics, /api/webhooks/*)"]
    end

    subgraph Neon["Neon ($0 Free Tier)"]
        Auth["Managed Better Auth<br/>(Single owner, sign-ups disabled)"]
        PG[("PostgreSQL (17 Tables)<br/>RLS by role + Daily Aggregates")]
        Storage["Storage (6 Buckets)<br/>5 Public + 1 Private Signed (proposal-assets)"]
    end

    subgraph External["External Free-Tier Services"]
        AI["$0 LLM Fallback Chain<br/>Gemini API → Groq → OpenRouter → Offline Fallback"]
        TG["Telegram Bot API<br/>(Forum Topics Webhook)"]
        GH["GitHub REST API<br/>(@chezca-v Telemetry)"]
        Cal["Cal.com<br/>(Booking + Webhook)"]
        PH["PostHog Cloud<br/>(Lightweight Events)"]
    end

    Visitor --> PublicRSC
    Visitor --> PH
    Owner --> Console
    Console --> Auth
    PublicRSC --> PG
    PublicRSC --> Storage
    Console --> API
    PublicRSC --> API
    API --> PG
    API --> AI
    API --> TG
    API --> GH
    Cal -->|Verified Webhook| API
```

---

## 🛠️ 2. Technology Stack & Components

Detail the key technologies powering each tier of the application.

| Tier                          | Technology                                                                                                                                                | Purpose / Rationale                                                                                                                                                                                                                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**                  | Next.js (App Router, `src/`), React, TypeScript (strict), Tailwind CSS, shadcn/ui, Framer Motion, Zustand, React Hook Form, TanStack Query _(admin only)_ | Server Components keep public pages fast and SEO-ready; accessible UI primitives via shadcn/ui; restrained motion wrapped in `<MotionConfig reducedMotion="user">`; Zustand handles UI-only toggles; TanStack Query manages optimistic CRUD mutations strictly inside `/vida-console/*`.              |
| **Backend**                   | Next.js Route Handlers (`/api/*`) & Server Actions, Zod                                                                                                   | Co-located serverless endpoints remove the need to host/maintain a separate Node/Express or FastAPI server. Zod provides one shared validation layer across forms, Server Actions, API routes, webhooks, AI JSON outputs, and startup env checks (`src/lib/env.ts`).                                  |
| **Database**                  | Neon (PostgreSQL, Auth, Object Storage, RLS)                                                                                                                 | Relational integrity across 17 tables, Row-Level Security with separate visitor and admin roles, cookie-based Auth (`@neon/auth`), and 6 storage buckets (5 public media buckets + 1 private `proposal-assets` bucket served via signed URLs).                                                                            |
| **Caching / Queue**           | Next.js Data Cache (`revalidatePath`), Cached JSON AI Context Snapshot, Request Throttling _(no Redis)_                                                   | Avoids paid Redis/queue infrastructure on a `$0` budget: public telemetry and compact JSON context for VIDA AI cache for ~1 hour (manually invalidated from CMS settings), and `proposal_viewed` Telegram alerts throttle to first view or once per hour per slug.                           |
| **AI & Applied Intelligence** | Gemini API (`@google/genai`) → Groq → OpenRouter → Deterministic Offline Fallback                                                                         | `$0` server-side provider fallback chain over compact cached JSON context (no paid vector DB/RAG); guarantees responses even during `429` rate limits or upstream outages.                                                                                                                            |
| **Notifications & Analytics** | Telegram Bot API (Forum Topics), PostHog Cloud, `project_metrics` table                                                                                | Telegram routes alerts into `#leads`, `#bookings`, `#proposal-views`, `#system-errors`, and `#vida-core-inbox` (no Discord webhooks). PostHog tracks funnels/referrers; server-side daily aggregated `project_metrics` counters stay immune to ad blockers and well under Neon Free's 1 GB cap. |
| **Integrations & Anti-Bot**   | Cal.com, GitHub REST API, Cloudflare Turnstile                                                                                                            | Embedded discovery booking gated by Exam Shield + verified booking webhook; cached live GitHub stats (`/api/github`) and auth-only CMS draft prefill (`/api/github-sync`); Turnstile/honeypot protects public forms.                                                                                  |
| **Infrastructure**            | Vercel, GitHub, GitHub Actions _(planned)_                                                                                                                | Managed serverless hosting with preview deployments on PRs and automated checks on `main` _(see commercial-use Hobby ToS caveat in Section 6)_.                                                                                                                                                       |

---

## 🗂️ 3. Directory & Module Structure

Codebase layout planned for Wave 1+ (`*` = exists today in Wave 0; remaining folders scaffold in Waves 1–2):

```text
vida-portfolio/
├── .github/
│   └── workflows/           # Planned CI/CD pipeline (lint, typecheck, build, tests)
├── docs/
│   ├── PRD.md *             # Product requirements, user journeys & scope
│   ├── Architecture.md *    # System architecture, lifecycle, DB & security spec
│   └── screenshots/         # Walkthrough GIF & screenshots (Wave 1–4)
├── public/
│   ├── brand/               # Logo & favicon assets (planned)
│   └── images/              # Avatars & static placeholders (planned)
├── db/
│   └── migrations/          # Versioned SQL schema & RLS policies
├── neon.ts                  # Neon login settings & storage buckets
├── scripts/                 # Database role setup
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx                  # Screens 1–12 (single-scroll homepage)
│   │   │   ├── case-study/[slug]/        # v2 SEO mirror of Screen 13 drawer
│   │   │   ├── logs/[slug]/              # Screen 18 (Build Logs reader)
│   │   │   ├── vouch/[token]/            # Screen 19 (single-use vouch form)
│   │   │   └── for/[slug]/               # Screen 24 (Custom Proposal Engine, noindex)
│   │   ├── vida-console/                 # Stealth PWA (robots Disallow + noindex — NEVER /admin/*)
│   │   │   ├── vault/page.tsx            # Screen 20 (login gate)
│   │   │   ├── page.tsx                  # Screen 21 (overview, leads, vouch queue, VIDA logs)
│   │   │   ├── content/[entity]/         # Screen 22 (CRUD + GitHub Auto-Sync)
│   │   │   ├── proposals/                # Screen 25 (proposal builder & status tracker)
│   │   │   ├── analytics/                # Screen 26 (project_metrics + PostHog deep-links)
│   │   │   ├── vouch-links/              # Screen 23 (single-use token generator)
│   │   │   └── settings/                 # site_config (Exam Shield, cache sync, Telegram ping)
│   │   ├── api/
│   │   │   ├── vida/route.ts             # Screen 14 (rate-limited chat + prompt logger)
│   │   │   ├── analyze-fit/route.ts      # Screen 12 Fit Analyzer → leads + Telegram
│   │   │   ├── github/route.ts           # Cached public @chezca-v telemetry
│   │   │   ├── github-sync/route.ts      # Auth-only draft prefill for CMS
│   │   │   ├── metrics/route.ts          # Server-side daily counter writer
│   │   │   ├── webhooks/cal/route.ts     # Verified Cal.com webhook → Telegram #bookings
│   │   │   └── webhooks/telegram/route.ts# v2 shared Bot API webhook (VIDA Core)
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── ui/              # shadcn/ui primitives
│   │   ├── sections/        # Homepage screens (marked // DESIGN_SLOT:)
│   │   ├── overlays/        # Case Study Drawer, VIDA Chat, Cmd+K, Dynamic CV, VidaOS
│   │   └── admin/           # /vida-console components
│   ├── lib/
│   │   ├── env.ts           # Zod startup environment validation
│   │   ├── database/        # Visitor and admin database clients
│   │   ├── auth/            # Neon Auth server helper and owner check
│   │   ├── ai/              # Compact JSON context builder + provider fallback router
│   │   ├── notifications/   # Telegram Bot API helper + throttling logic
│   │   └── validators/      # Shared Zod schemas
│   ├── store/               # Zustand UI-only store (never server data or theme swap)
│   └── styles/
│       └── tokens.css       # Swappable semantic design tokens (DESIGN_SLOT baseline)
├── tests/                   # Planned unit/schema tests & RLS access checks (Wave 2+)
├── .env.example             # Template for required env vars (no secrets)
├── .gitignore *
├── CLAUDE.md *              # AI assistant rules & architecture guardrails
├── LICENSE *                # MIT License
├── package.json             # Dependencies & scripts (Wave 1 scaffold)
└── README.md *
```

---

## 🔄 4. Data Flow & Request Lifecycle

How a typical request flows through the system (example: visitor submits a brief to `POST /api/analyze-fit` or asks a question via `POST /api/vida`):

1. **Client Request:** The user triggers an action on the frontend (e.g., submitting a role/project brief in the Predictive Fit Analyzer, clicking a project card, redeeming `/vouch/[token]`, or saving an edit inside `/vida-console`).
2. **Routing & Validation:** Next.js routes the request to the matching Server Component, Server Action, or Route Handler. Cookie session refresh runs for protected `/vida-console/*` routes; public mutations check Turnstile/honeypot and rate limits; webhook endpoints verify HMAC/secret headers (`CAL_WEBHOOK_SECRET`, `X-Telegram-Bot-Api-Secret-Token`); **Zod** strictly validates incoming JSON payloads and rejects malformed inputs (`400 Bad Request`).
3. **Business Logic Layer:** Domain helpers under `src/lib/` execute rules — loading the cached compact JSON portfolio context, running the `$0` AI fallback router (`Gemini → Groq → OpenRouter → offline summary`) with Zod validation on the structured output, checking `Exam Shield` state, stripping PII before logging `vida_prompt_logs`, or throttling `proposal_viewed` notifications.
4. **Data Access:** Server code queries PostgreSQL under **Row-Level Security**. Public pages use the `app_visitor` role, which reads published content only. The `app_admin` role is used after an owner check for CMS edits, and inside trusted Route Handlers/Server Actions for writes like validated leads, `project_metrics` daily counter increments and atomic `vouch_tokens` redemption. It also dispatches external calls (Telegram Bot API, GitHub REST API).
5. **Response:** Typed HTML (Server Components) or validated JSON returns to the client with safe fallback UI if upstream services degrade. Successful CMS mutations trigger `revalidatePath()` (and invalidate the AI context snapshot) so public pages, Dynamic CV exports, and VIDA AI stay synchronized automatically.

_(For public read routes like `/`, `/logs/[slug]`, and `/for/[slug]`, steps 2–4 run entirely on the server via React Server Components — keeping client JavaScript bundles small and avoiding TanStack Query on public pages.)_

---

## 🔒 5. Security & Authentication

- **Authentication:** Managed by **Neon Managed Better Auth** (`@neon/auth` cookie sessions verified server-side). Only the owner has an account, **public sign-ups are disabled** in `neon.ts`, and server code also checks that the session belongs to `OWNER_USER_ID`. Hidden entry triggers (**5 rapid taps on the 3D ID Card** on mobile or **`Ctrl + Shift + L`** on desktop) route to `/vida-console/vault` for convenience — stealth is _not_ treated as security.
- **Authorization:** **PostgreSQL Row-Level Security (RLS)** on every table, with two restricted database logins: `app_visitor` and `app_admin`. The browser never connects to the database. File uploads go through the server, which must check the owner, file type and size. Search engines are also blocked via `robots.ts` Disallow, `noindex, nofollow` metadata, and `sitemap.ts` exclusions on `/vida-console/*`, `/vouch/*`, and `/for/[slug]`.

  | Access Group                    | Tables (17 Total)                                                                                                                      | Visitor (`app_visitor`) Access                                                                                                                                                              | Admin (`app_admin`) |
  | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
  | **Public Portfolio (12)**       | `profile`, `site_config`, `skills`, `partners`, `projects`, `experiences`, `portfolio_facts`, `awards`, `talks`, `services`, `build_logs`, `testimonials` | `SELECT` published/approved rows only (`testimonials`: `is_approved = true`; `site_config`: safe public fields only)                                                                    | Full CRUD                |
  | **Tokens, Leads & AI Logs (3)** | `vouch_tokens`, `leads`, `vida_prompt_logs`                                                                                            | None. `leads`: written by the server after bot checks; `vouch_tokens`: redeemed atomically via Server Action only; `vida_prompt_logs`: server write only                                               | Full CRUD / Read         |
  | **Proposals & Metrics (2)**     | `client_proposals`, `project_metrics`                                                                                                  | None (`client_proposals` served server-side strictly by valid, active, unexpired slug + optional passcode check; `project_metrics` incremented daily server-side) | Full CRUD / Read         |

  _Storage Buckets (6):_ `project-media`, `schematics`, `certificates`, `logos`, `avatars` (public read, admin write) + **`proposal-assets`** (private bucket — served strictly via short-lived signed URLs). Dynamic PDF CVs compile client-side (`$0`, no `resume-exports` bucket).

- **Data Protection:**
  - **Secret Hygiene:** `.env` and `.env.local` are excluded via `.gitignore`; all required keys are validated at startup via Zod (`src/lib/env.ts`). **Never** prefix server secrets with `NEXT_PUBLIC_` (every `DATABASE_*` URL, `NEON_AUTH_COOKIE_SECRET`, `AWS_SECRET_ACCESS_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `GITHUB_TOKEN`, `TURNSTILE_SECRET_KEY`, `CAL_WEBHOOK_SECRET`).
  - **Transport & Storage:** HTTPS/TLS enforced in transit across Vercel, Neon, and webhooks; encryption at rest managed by Neon.
  - **Webhook & Free-Tier LLM Safety:** External webhooks verify secret tokens/signatures before processing. Because free-tier LLM APIs may process submitted text under provider terms, the UI displays an explicit warning not to paste NDAs, passwords, or sensitive PII into VIDA Chat or the Fit Analyzer.

---

## 🚀 6. Deployment & Infrastructure

- **CI/CD Pipeline:** Planned via **GitHub Actions** (`.github/workflows/ci.yml`, added in Wave 1+) to run automated checks on every Pull Request and push to `main`:
  1. `npm ci`
  2. `npm run lint`
  3. `npx tsc --noEmit`
  4. `npm run build`
  5. Automated unit/Zod/RLS test suite _(added in Wave 2+)_
- **Environments:**
  - `development` — Local workstation (`D:\CODES\vida-portfolio`), running `npm run dev` on `http://localhost:3000` with local `.env.local` secrets and a development Neon branch.
  - `staging` — Automated **Vercel Preview Deployments** generated per Pull Request / feature branch (or merges to a `develop` branch once introduced), used to verify layout, responsiveness, and migrations before merging.
  - `production` — Automated deployment triggered by merges to `main` (strictly following Conventional Commits 1.0.0), serving the live site over HTTPS.
- **Free-Tier Operational Guardrails:**
  - **Neon Free** sleeps after 5 minutes of inactivity and wakes on the next query, so it needs no keep-awake job. Each project gets 100 compute hours and 5 GB of data transfer a month, and restore covers only 6 hours — schedule periodic `pg_dump` backups.
  - **Vercel Hobby** permits personal, non-commercial use only. If actively selling commercial services or processing paid client engagements for Vida Tech Services on the production domain, verify hosting ToS or switch to a commercial-friendly host/tier before launch.

---

## Appendix: Planned `.env.example` & Local Verification

```env
# Copy to .env.local and fill in values as each integration is added.
# Everything except NEXT_PUBLIC_SITE_URL is optional until Wave 2.

# Public (safe for the browser bundle)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=

# Server-only secrets (NEVER add the NEXT_PUBLIC_ prefix)
# Database logins used by the app. "npm run db:roles" fills these in.
DATABASE_VISITOR_URL=
DATABASE_ADMIN_URL=
# Login: generate your own cookie secret of at least 32 characters.
NEON_AUTH_BASE_URL=
NEON_AUTH_COOKIE_SECRET=
OWNER_USER_ID=
# Neon Object Storage
AWS_ENDPOINT_URL_S3=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
# Other integrations
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
TELEGRAM_WEBHOOK_SECRET=
GITHUB_TOKEN=
TURNSTILE_SECRET_KEY=
CAL_WEBHOOK_SECRET=

# Full-access database logins for migrations ONLY. Keep them on your computer
# and never add them to the hosted site.
DATABASE_URL=
DATABASE_URL_UNPOOLED=
```

- **Wave 0 (Now):** Verify Conventional Commits (`git log --oneline`) and confirm zero secrets are tracked (`git status`).
- **Wave 1+ (Post-scaffold):** Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before committing app changes.
- **Wave 2+ (Planned tests):** Unit tests for Zod schemas, AI fallback router, and atomic `vouch_tokens` redemption, plus RLS tests confirming `app_visitor` cannot `SELECT` private tables or mutate portfolio data.
