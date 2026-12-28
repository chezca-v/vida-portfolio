<div align="center">
  <!-- Logo placeholder: replace with the project logo once the asset is committed. -->
  <img src="https://img.shields.io/badge/logo-coming%20soon-lightgrey?style=for-the-badge" alt="Logo placeholder"/>
</div>

<h1 align="center">vida-portfolio</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-blueviolet.svg" alt="Status: In development">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
</p>

<p align="center"><strong>A database-driven portfolio with a grounded AI career assistant, designed to run at $0/month.</strong></p>

vida-portfolio is the personal portfolio of Franchezca Natividad Z. Banayad and a Front-End AI Engineering capstone. It is designed for recruiters, collaborators and clients, and combines a public portfolio, a private content management console, custom client proposal pages and **VIDA**, an AI assistant that answers from the portfolio's own data. All of them read from one PostgreSQL database hosted on Neon. When a free AI provider fails or hits its rate limit, the request moves to the next one, and finally to an offline summary.

**The backend is being built first.** The Next.js app is scaffolded with a temporary homepage, and the database, access rules, login service and file storage are set up on Neon. The app does not use them yet. The features described below are planned and do not work yet.

[Live Demo](#live-app) · [PRD](docs/PRD.md) · [Architecture](docs/Architecture.md) · [Security & Privacy](#-security--data-privacy) · [MIT License](LICENSE)

---

## 📌 Product Overview

### What users can do

All of these are planned:

- **Explore the portfolio:** browse projects, experience and build logs on fast, server-rendered pages.
- **Ask VIDA:** chat with an AI assistant grounded in the portfolio's published content.
- **Check the fit:** submit a role or project brief to the Predictive Fit Analyzer and get a structured result.
- **Export a CV:** generate a PDF CV from the current portfolio data.
- **Book or view a proposal:** schedule a discovery call through Cal.com, or open a custom proposal page.
- **Manage content (owner only):** update the site from mobile or desktop without redeploying.

### Why it matters

Portfolios go out of date when each edit needs a code change, and recruiters rarely have time to match a long project list to a role. Here, one content update reaches the public pages, the CV and VIDA together, and the Fit Analyzer addresses the matching problem directly.

The $0 budget is also an engineering constraint. Free AI tiers have rate limits and outages, so the interface has to validate AI output, handle provider failure and stay useful when no AI provider is available.

---

<a id="live-app"></a>

## 🚀 Live App

**Pending Deployment — Wave 1/2.** There is no live URL yet. The link will be added here after the first deployment.

---

## 📸 Screenshots

No screenshots exist yet because only a temporary homepage has been built. They will be stored in `docs/screenshots/` and shown here once there are real screens to capture.

---

## 🛠️ Tech Stack

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Zustand and Zod are installed. The database schema is written. The Neon connection and login, TanStack Query, the AI providers, Telegram and PostHog will be added in Wave 2.

| Technology                                                                                                       | Category      | Planned role                                                                 |
| ---------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------- |
| ![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)                | Framework     | App Router pages, layouts and server-side code                               |
| ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)         | Language      | Static typing across client and server                                       |
| ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)    | Styling       | Utility-first, responsive styling                                            |
| ![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=flat&logo=shadcnui&logoColor=white)           | UI components | Component source that lives in the repository                                |
| ![Zustand](https://img.shields.io/badge/Zustand-443E38?style=flat)                                               | Client state  | Interface-only state, never server data                                      |
| ![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat&logo=zod&logoColor=white)                              | Validation    | Runtime checks on forms, APIs, webhooks, AI output and environment variables |
| ![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat&logo=reactquery&logoColor=white) | Server state  | Data fetching and updates, **admin console only**                            |
| ![Neon](https://img.shields.io/badge/Neon-00E599?style=flat&logo=neon&logoColor=black)               | Database      | PostgreSQL with Row Level Security (RLS), authentication and file storage    |
| ![AI fallback chain](https://img.shields.io/badge/AI_Fallback_Chain-%240-6E56CF?style=flat)                      | AI            | Gemini → Groq → OpenRouter → offline fallback                                |
| ![Telegram](https://img.shields.io/badge/Telegram_Bot_API-26A5E4?style=flat&logo=telegram&logoColor=white)       | Notifications | Alerts to the owner for leads, bookings, proposal views and errors           |
| ![PostHog](https://img.shields.io/badge/PostHog_Cloud-000000?style=flat&logo=posthog&logoColor=white)            | Analytics     | Lightweight usage events                                                     |

---

## 🏗️ System Architecture

This is a simplified view of the planned design.

```mermaid
flowchart LR
    Visitor([Visitor]) --> Public
    Owner([Owner]) --> Admin

    subgraph App["Next.js App Router"]
        Public["Public pages<br/>Server Components, Zustand for UI state"]
        Admin["Private admin console<br/>TanStack Query"]
        API["Route Handlers and Server Actions<br/>Zod validation"]
    end

    Public --> API
    Admin --> API
    Public --> DB[("Neon PostgreSQL<br/>RLS")]
    API --> DB
    API --> Telegram["Telegram Bot API"]
    Visitor -. "usage events" .-> PostHog["PostHog Cloud"]

    subgraph AI["$0 AI fallback chain"]
        Gemini["Gemini"] -. "on failure" .-> Groq["Groq"]
        Groq -. "on failure" .-> OpenRouter["OpenRouter"]
        OpenRouter -. "on failure" .-> Offline["Offline fallback"]
    end

    API --> Gemini
```

See [docs/Architecture.md](docs/Architecture.md) for the full design, including the request lifecycle, access policies and deployment plan.

---

## 🔒 Security & Data Privacy

**In place now**

- `.gitignore` excludes every `.env` file except `.env.example`, which contains no secrets.
- Zod validates environment variables in a server-only module, `src/lib/env.ts`.

**Planned**

- **Database access:** RLS on every table. Public pages use a database login that can only read published content. A separate admin login is used by server code after it checks the owner's session or validates a public form.
- **Authentication:** Neon's managed login with public sign-ups disabled and sessions verified on the server.
- **Server-only secrets:** AI keys, the Telegram bot token and database passwords never reach the browser.
- **Input protection:** Zod validation, rate limits and bot checks on public forms, plus signature or secret checks on webhooks.
- **AI privacy:** free AI providers may process submitted text under their own terms. The interface will warn visitors not to enter passwords, confidential documents or sensitive personal data, and personal data will be removed before prompts are logged.

---

## ⚙️ Getting Started & Local Setup

Commands are written for PowerShell. Run them one line at a time.

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 24 (the version in `.nvmrc`) and npm

### Installation

```powershell
git clone https://github.com/chezca-v/vida-portfolio.git
Set-Location vida-portfolio
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. No API keys are needed yet; the integration variables in `.env.local` can stay empty until you connect each service. To connect a database, follow [docs/DATABASE.md](docs/DATABASE.md).

---

## 🧪 Testing

Run these before committing app changes. GitHub Actions is set up to run them on pushes and pull requests to `main` and `develop`.

| Check      | Command            | Purpose                                    |
| ---------- | ------------------ | ------------------------------------------ |
| Lint       | `npm run lint`     | Find code quality problems                 |
| Type check | `npm run typecheck` | Find TypeScript errors                     |
| Build      | `npm run build`    | Confirm that the production build succeeds |
| Database tests | `npm test` | Check migrations and access rules |

`npm test` applies the migrations to an in-memory PostgreSQL database and checks who can read and change each kind of data. Unit tests for the AI fallback and validation code are planned.

---

## 🗂️ Repository Structure

✅ exists · 🚧 started · 🔜 planned

```text
vida-portfolio/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── bug_report.yml          ✅ Bug report form
│   ├── workflows/
│   │   └── ci.yml                  ✅ Lint, type check and build
│   └── pull_request_template.md    ✅ Pull request template
├── docs/
│   ├── AGENTS.md                   ✅ Guidelines for AI coding agents
│   ├── Architecture.md             ✅ System architecture
│   ├── DATABASE.md                 ✅ Database setup and editing guide
│   ├── PRD.md                      ✅ Product requirements
│   └── screenshots/                🔜 Interface screenshots
├── public/                         🔜 Static assets
├── src/
│   ├── app/                        🚧 Temporary homepage; more routes planned
│   ├── components/                 🚧 shadcn/ui button and motion settings
│   ├── lib/                        🚧 Environment validation; services planned
│   ├── store/                      🔜 Zustand interface state
│   └── styles/                     🚧 Placeholder design tokens
├── db/
│   └── migrations/                 ✅ Database schema and access rules
├── scripts/                        ✅ Database login setup
├── tests/                          ✅ Database access tests
├── .env.example                    ✅ Environment variable template
├── .gitignore                      ✅ Git ignore rules
├── .nvmrc                          ✅ Node.js version
├── AGENTS.md                       ✅ Next.js guidance for AI agents
├── CLAUDE.md                       ✅ Project guidance for Claude Code
├── LICENSE                         ✅ MIT License
├── components.json                 ✅ shadcn/ui settings
├── neon.ts                         ✅ Neon login settings and storage buckets
├── package.json                    ✅ Dependencies and scripts
└── README.md                       ✅ This file
```

---

## 🤝 Contributing

This is a solo capstone project, but suggestions and bug reports are welcome through [GitHub Issues](https://github.com/chezca-v/vida-portfolio/issues).

To propose a change:

1. Fork the repository and clone your fork.
2. Create a branch: `git checkout -b feature/short-description`
3. Commit your work: `git commit -m "Describe the change"`
4. Push the branch: `git push origin feature/short-description`
5. Open a pull request and complete the template.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for the full text.

---

## 🧑‍💻 Meet the Builder

<table align="center">
  <tr>
    <td align="center">
      <strong>Franchezca Natividad Z. Banayad</strong><br>
      <sub>Designer and developer of vida-portfolio</sub><br><br>
      <a href="https://www.linkedin.com/in/franchezca-banayad/"><img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
      <a href="https://github.com/chezca-v"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub profile"></a>
    </td>
  </tr>
</table>
