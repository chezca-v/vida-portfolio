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

## Learned Rules (FE-03)

Each rule comes from a real difference between the two FE-03 builds and can fail a review.

- **Model state explicitly:** when a spec names a state (for example `availabilityMode`: open | limited | closed), the schema must be a Zod enum for it. Free text standing in for a state fails review.
- **Cross-field rules live in the schema:** when one field's validity depends on another (an empty booking link is valid only when the mode is `closed`), put it in `superRefine` and add one passing and one failing test. A rule that only the UI enforces fails review.
- **Admin routes must not soft-404:** a `/vida-console/*` page that is not available to the user must return a real 404 or redirect in a production build. Run `npm run build`, then `next start`, and confirm the status code. A `200` response with a "not found" body fails review.
- **Run lint before declaring a form done:** use `useWatch({ control, name })`, not `watch()`, with react-hook-form (the React Compiler lint flags `watch`). `npm run lint` must exit 0.
- **Keep new test config out of the existing glob:** vitest config is `vitest.config.mts` and includes only `tests/**/*.test.ts`, so it does not collect the `node:test` `.mts` files that `npm test` runs.
- **Do not trust a regex over the DOM:** when checking rendered HTML for `disabled`, `aria-*` or similar, read the element's real attributes, not a substring match against class names.
