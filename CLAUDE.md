# CLAUDE.md — Vida Portfolio

## Project Overview

Personal portfolio, stealth mobile/desktop CMS PWA, custom proposal engine (`/for/[slug]`), and AI-assisted career hub for Franchezca Natividad Z. Banayad (`github.com/chezca-v`). Built to satisfy the FlyRank Front-End AI Engineering capstone alongside a 23-screen blueprint (+ Screens 24–26).

## Tech Stack

- **Framework:** Next.js (App Router, `src/` dir), TypeScript (strict), Tailwind CSS
- **UI & Motion:** shadcn/ui, Framer Motion (wrapped in `<MotionConfig reducedMotion="user">`)
- **State & Forms:** Zustand (UI-only state), React Hook Form, Zod (shared validation + env checks), TanStack Query (admin `/vida-console/*` only — keep public pages in Server Components)
- **Backend (Wave 2):** Neon (PostgreSQL with RLS, Managed Better Auth, Object Storage). Server-only access: `app_visitor` for public pages, `app_admin` after an owner check. See `docs/DATABASE.md`
- **Notifications (Wave 2):** Telegram Bot API with Forum Topics (NO Discord webhooks)
- **Analytics (Wave 2):** PostHog Cloud (lightweight event mode) + daily aggregated `project_metrics` (NO raw event spam)
- **AI (Wave 2):** `$0` provider fallback chain via compact cached JSON context from the database (Gemini free tier → Groq → OpenRouter → deterministic offline fallback; no paid vector DB)

## Non-Negotiable Architecture Rules

- **Unified Hero:** Do NOT add a global 3-persona (`engineer | leader | academic`) theme/color switcher. Filter ONLY inside Projects (4 pills incl. `IoT & Hardware`) and Experience (3 tabs).
- **Stealth Admin Route:** Every CMS route lives under `/vida-console/*` (login at `/vida-console/vault`). NEVER create `/admin/*` routes, public admin links, or sitemap entries for `/vida-console`, `/vouch/*`, or `/for/*`.
- **Design Placeholder Mode:** Do NOT hardcode final brand colors inside components. Use semantic tokens in `src/styles/tokens.css` so the final visual design can be swapped in later. Mark key skinnable surfaces with `// DESIGN_SLOT:`.
- **Prototype Honesty:** Represent project states accurately (e.g., ReGrade firmware remains fail-closed; Solace.ai web demo is in-memory vs. native SQLite; forked repos clearly note personal contribution).

## Security & Conventions

- Never prefix server secrets (all `DATABASE_*` URLs, `NEON_AUTH_COOKIE_SECRET`, `AWS_SECRET_ACCESS_KEY`, AI keys, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `GITHUB_TOKEN`, `TURNSTILE_SECRET_KEY`, `CAL_WEBHOOK_SECRET`) with `NEXT_PUBLIC_`.
- Never commit `.env` / `.env.local` files.
- Validate all inputs, Server Actions, AI JSON outputs, and env vars with Zod.
- Keep commits small and strictly formatted with **Conventional Commits 1.0.0** (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Always run `npm run lint`, typecheck, and `npm run build` after app code changes (once Next.js is scaffolded).
