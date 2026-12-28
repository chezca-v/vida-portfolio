# PRD — Vida Portfolio (`vida-portfolio`)

**Owner:** Franchezca Natividad Z. Banayad (`github.com/chezca-v`)  
**Status:** In Development (Phase: Setup / FlyRank Front-End AI Engineering Capstone)  
**Target Live URL:** TBD (Pending Deployment — do NOT invent live URLs)  
**Repository:** https://github.com/chezca-v/vida-portfolio  
**Contact:** franchezca.z.bnyd@gmail.com | LinkedIn: https://www.linkedin.com//in/franchezca-banayad/

---

## 1. Product Positioning & README Copy Seed

- **Logo Path (Planned):** `public/brand/logo.png` _(placeholder until final visual identity is locked)_
- **Project Name & Subtitle:** `Vida Portfolio: AI-Assisted Career Hub, Stealth CMS & Proposal Engine`
- **Tagline:** A database-driven engineering portfolio, mobile-ready stealth CMS, custom client proposal engine, and grounded AI assistant built on a `$0/month` free-tier architecture.
- **Project Description (for README intro):**
  Vida Portfolio is the personal engineering hub and live career operating system for **Franchezca Natividad Z. Banayad** — a BS Computer Engineering student (DOST-SEI R.A. 7687 Scholar) building across full-stack web engineering, applied AI systems, IoT/embedded prototyping, and technical leadership. Rather than serving a static resume page, every section, case study, downloadable CV track, proposal page, and AI response reads from a single relational source of truth in Neon PostgreSQL.

  Designed for **recruiters, technical hiring managers, hackathon/event organizers, and prospective clients**, it pairs fast, server-rendered public proof-of-work with interactive exploration (Cmd+K Spotlight Search, deep-dive System Architecture drawers, a grounded **VIDA** AI assistant, and a **Predictive Partner & Fit Analyzer**). Behind the scenes, an unlinked, owner-only **Stealth Admin CMS PWA** (`/vida-console`) lets the owner publish projects, moderate Magic-Link testimonials, generate private client proposals (`/for/[slug]`), and monitor first-party metrics from phone or desktop — with zero hardcoded edits and zero paid AI subscriptions.

---

## 2. Core Motivation ("Why It Matters")

1. **Multi-track identity without UI bloat:** Static resumes flatten a builder working across software/AI, embedded hardware/IoT, and executive leadership. Dynamic filtering (Projects & Experience) and a role-tailored CV generator let each audience find relevant proof in seconds — without switching global website themes.
2. **Single-source-of-truth maintenance:** Publishing one award, build log, or project via the mobile PWA automatically updates the public site, the dynamic PDF CV tracks, the VIDA AI knowledge context, and the Predictive Fit Analyzer.
3. **Conversion without friction:** Prospective clients and recruiters move smoothly from architecture case studies → skill-fit analysis → Cal.com discovery booking or custom `/for/[slug]` proposals, protected by **Exam Shield** scheduling controls during university exam weeks.
4. **Honest, cost-conscious AI engineering:** Runs on a `$0` multi-provider LLM fallback chain over compact cached JSON context (no paid vector DB), explicitly separating live production apps from scaffolded prototypes or forked team repositories.

---

## 3. Target Users & Core Capabilities ("What Users Can Do")

### A. Public Visitors, Recruiters & Founders (Screens 1–18)

- **Unified Hero & Interactive 3D Digital ID Card (Screen 1):** Inspect credentials, live availability badge (auto-controlled by Exam Shield), and a flippable ID card displaying a PCB circuit motif, quick stats, and QR code.
- **Ecosystem Strip & Live Proof-of-Work (Screens 2–3):** View partner/org affiliations, categorized skills matrix, education/scholarships, and cached live **GitHub Telemetry** (`@chezca-v`).
- **Ventures vs. Filterable Projects Engine (Screens 4–5):** Browse flagship builds separately from hackathons/academic builds using **4 category pills** (`All`, `Software & AI`, `IoT & Hardware`, `Research & Data`), uptime indicators, and a **3-stage hardware pipeline bar** (`Sensors & MCUs → Edge Logic → Cloud & Alert UI`) for IoT systems.
- **Dual-Track Journey, Awards, Talks, Services & Build Logs (Screens 6–10, 18):** Filter experience across `All`, `Work & Engineering`, and `Leadership & Orgs`; inspect awards/published research, talks/slides, productized service offerings, and markdown technical post-mortems at `/logs/[slug]`.
- **Deep-Dive System Architecture Drawer (Screen 13 + v2 `/case-study/[slug]`):** Review every project via `Problem → System Architecture → Key Trade-offs → Measurable Impact`, schematics/media, and a one-click **"Ask VIDA about this build"** action.
- **VIDA AI Chat Assistant (Screen 14):** Ask grounded questions about skills, hardware/software builds, leadership roles, and availability with inline citations linking directly back to portfolio records.
- **Predictive AI Partner & Fit Analyzer (Screen 12):** Select engagement intent (`Hire for a Role`, `Build a Product/MVP`, `Collaborate/Sponsor`, `Consulting`), paste a role/brief (with explicit non-confidentiality warning), receive a Zod-validated skill match + matching project IDs + 3-step roadmap, and submit the brief directly to the owner's inbox.
- **Role-Tailored Dynamic CV Modal (Screen 17):** Pick a track (`Full-Stack & AI`, `Hardware, IoT & Embedded`, or `Product & Leadership`), preview a 1-page ATS layout generated live from the database, and export via `$0` client-side Print-to-PDF.
- **Spotlight Search & VidaOS (Screens 15–16):** Jump instantly across sections/stacks/actions via `Cmd+K` / `Ctrl+K` (or mobile search pill); optional lazy-loaded **VidaOS** mini-desktop (v3) featuring draggable project folders and an interactive **IoT Flood Telemetry Simulator**.
- **Verified Vouch Wall & Discovery Booking (Screens 11–12):** Read moderated testimonials and book a discovery call directly via embedded Cal.com (automatically gated during Exam Shield).

### B. External Vouch Contributors & Invited Clients (Screens 19, 24)

- **Single-Use Magic-Link Testimonials (`/vouch/[token]` — Screen 19):** Teammates, co-officers, mentors, or clients submit a 30-second quote without creating an account. Tokens atomically mark as redeemed and land in the private moderation queue (`is_approved = false`).
- **Custom Proposal Engine (`/for/[slug]` — Screen 24, v2):** Private, unindexed (`noindex, nofollow`), expiring, and optionally passcode-protected pitch pages displaying custom client greetings, curated projects, deliverables/timeline, pricing tiers, private signed attachments, and a booking/acceptance CTA.

### C. Portfolio Owner / Admin (Screens 20–23, 25–26)

- **Stealth Mobile & Desktop CMS PWA (`/vida-console/*`):** Unlinked admin console triggered via **5 rapid taps on the 3D ID Card** (mobile) or **`Ctrl + Shift + L`** (desktop), routing to `/vida-console/vault` (login gate).
- **Full CRUD & GitHub Auto-Sync (Screen 22):** Manage profile, skills, partners, projects (including IoT pipeline & media uploads), experiences, awards, talks, services, and build logs — plus an auth-only GitHub repo fetcher to prefill drafts.
- **Inbox, Vouch Queue & Prompt Intelligence (Screen 21):** Review contact/analyzer leads, approve/hide pending vouches with one tap, and inspect anonymized VIDA query trends.
- **Proposal Builder, Vouch Generator, Analytics & Settings (Screens 23, 25, 26):** Generate `/vouch/[token]` links, build/track `/for/[slug]` proposals, monitor exact ad-blocker-immune counts in `/vida-console/analytics`, toggle **Exam Shield**, revalidate cache, and send Telegram test pings.

---

## 4. Non-Negotiable Product Rules

1. **Unified Hero (No Theme Switcher):** Do NOT implement a global 3-persona (`engineer | leader | academic`) color/theme switcher. Filtering exists ONLY inside Projects (4 pills) and Experience (3 tabs).
2. **Design Placeholder Mode:** Visual design is deferred while moodboarding continues. Use semantic CSS tokens in `src/styles/tokens.css` (obsidian editorial baseline direction) and mark skinnable surfaces with `// DESIGN_SLOT:`.
3. **Prototype Honesty & Attribution:**
   - **ReGrade:** Document as capstone hardware/software scaffold; ESP32 firmware currently remains fail-closed pending calibration.
   - **LinawAI (`appcon2026-lumiere-linawai`) & LingapLink (`carmen-the-parasight`):** Explicitly label forked team repositories and personal contribution boundaries.
   - **Solace.ai:** Distinguish native SQLite (`sqflite`) offline architecture from the deployed in-memory web demo.
   - **Verify before public launch:** custom LinkedIn slug.
   - **Figures that change over time:** GWA, the MSC Intramuros member count and similar figures are editable records in `portfolio_facts`, each with an "as of" date. They stay hidden until the owner enters and publishes a current value. Never hardcode them in UI copy, the CV or AI context.
4. **No Fake Metrics or Live URLs:** Do not fabricate deployed URLs, screenshot files, uptime stats, or benchmark numbers in documentation or UI copy.

---

## 5. Phased Delivery Plan

**Current order:** the Wave 2 database and backend come first, before the Wave 1 screens.

| Wave                                       | Scope                                                                                                                                                                                                                                                                                 | Status          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **Wave 0 (Ass 1 — Setup)**                 | Toolchain check, repo scaffolding, `README.md`, `LICENSE`, `.gitignore`, `CLAUDE.md`, `docs/PRD.md`, `docs/Architecture.md`, first Conventional Commits, AI README critique                                                                                                           | **In Progress** |
| **Wave 1 (Core UI + Placeholder Tokens)**  | Next.js App Router scaffold, `src/styles/tokens.css`, core public homepage sections (Screens 1–12), Case Study Drawer (13), Spotlight Search (16), Dynamic CV modal (17) using typed seed data                                                                                        | Planned         |
| **Wave 2 (Backend, CMS & AI)**             | Neon 17-table schema + RLS with visitor/admin roles + 6 buckets, `/vida-console/*` PWA (Screens 20–23), `/vouch/[token]` (19), VIDA AI & Predictive Fit Analyzer `$0` fallback chain, GitHub telemetry, Telegram Forum Topic alerts, PostHog + `project_metrics`, Cal.com webhook + Exam Shield | Planned         |
| **Wave 3 (Client Growth & Deep Content)**  | Custom Proposal Engine `/for/[slug]` (Screen 24), Proposal Builder (25), Analytics Dashboard (26), Build Logs `/logs/[slug]` (18), SEO `/case-study/[slug]`                                                                                                                           | Planned         |
| **Wave 4 (Signature Polish & Final Skin)** | Final brand theme tokens swapped into `DESIGN_SLOT`s, 3D ID Card physics, lazy-loaded **VidaOS** + IoT Flood Telemetry Simulator (Screen 15), full walkthrough GIF + screenshots, production launch                                                                                   | Planned         |

---

## 6. Seed Project Inventory (Honest Status Summary)

| Project             | Category                    | Repo / Live (Verified)                                                                 | Key Truth Note                                                                                                |
| ------------------- | --------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **ReGrade**         | IoT & Hardware / Full-Stack | `github.com/chezca-v/regrade` · `regrade-dashboard.vercel.app`                         | Capstone (6-member team). ESP32 firmware scaffold fails closed pending hardware validation.                   |
| **LinawAI**         | Software & AI               | `github.com/chezca-v/appcon2026-lumiere-linawai` · `appcon-lumiere-linawai.vercel.app` | Forked team repo (AppCon 2026). Provider-agnostic `adapt()`, Meaning Maps, FastAPI DeBERTa NLI, Vitest evals. |
| **Solace.ai**       | Software & AI / Mobile      | `github.com/chezca-v/solace.ai` · `solace-ai-delta.vercel.app`                         | Flutter/Dart (4-member team). Native SQLite local-first + `flutter_gemma`/fallback; web demo is in-memory.    |
| **ScholarLink**     | Software & AI               | `github.com/chezca-v/scholarlink` · `scholarlink-lzj5.onrender.com`                    | Laravel 12, MySQL, Alpine.js, Gemini API blind screening & Document Wallet.                                   |
| **LingapLink**      | Software & AI               | `github.com/chezca-v/carmen-the-parasight` · `lingaplink.vercel.app`                   | Forked from `adr1el-m/LingapLink`. React, Express, Firestore, Gemini API.                                     |
| **BantAI Daluyong** | IoT & Hardware              | Private / Hardware Build                                                               | Robothon Pitching Champion (ICpEP.se NCR 2026), National Rank 6 finalist.                                     |
| **QuietHelp**       | Mobile / Safety             | `github.com/chezca-v/quiethelp`                                                        | Flutter/Dart/Kotlin emergency SOS app (2nd Place, Cambridge Women in Tech Codeathon).                         |
| **Wais Wallet**     | Full-Stack                  | `github.com/chezca-v/Wais-Wallet-Development` · `wais-wallet-development.onrender.com` | Python/Django personal finance app deployed on Render.                                                        |
| **MailMergeVida**   | Automation / Tools          | `github.com/chezca-v/mailmergevida`                                                    | 5★ GitHub open-source Google Apps Script mail merge (adopted by 3 orgs).                                      |

---

## 7. Team / Author Block (For Solo README Adaptation)

- **Name:** Franchezca Natividad Z. Banayad (`chezca-v`)
- **Role:** Creator, Lead Engineer & Product Architect (Solo Builder)
- **Affiliation:** BS Computer Engineering, Pamantasan ng Lungsod ng Maynila (PLM)
- **LinkedIn:** https://www.linkedin.com/in/franchezca-natividad-banayad-25b278261/
- **GitHub:** https://github.com/chezca-v
- **Avatar Placeholder:** `public/images/avatar-chezca.png` _(add when ready)_
