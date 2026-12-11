# To Do List

A multi-user to-do application built for the ATF AI Challenge. The app gives each user a private workspace of lists and tasks, with a dashboard, Today and Upcoming views, and dark/light appearance preferences.

**Current status:** Supabase foundation (design system complete; database schema, RLS and RPCs added). Functional requirements are tracked in [CHECKLIST.md](./CHECKLIST.md); none are marked complete until implemented and tested.

## Features

- Registration, login, logout and persistent sessions.
- Lists: create, rename, delete and reorder.
- Tasks: create, edit, complete, reopen, delete and reorder, with optional descriptions and deadlines.
- Dashboard with open-task counts, progress, Today and Upcoming views, and empty states.
- User-specific data in Supabase PostgreSQL, isolated by row-level security (RLS).
- Responsive layouts for desktop, tablet and mobile; dark, light and system appearance.
- A pre-created, verified judge account for evaluation.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, React Router 7 |
| Design system | Astryx 0.7.22 (core, CLI, Matcha theme), Lucide icons |
| Backend | Supabase PostgreSQL and Supabase Auth |
| Hosting | Vercel (frontend), GitHub (source) |

There is no separate Express/FastAPI server: the frontend talks to Supabase with the public publishable (anon) key, and RLS is the only access control. The service-role key is never shipped to the browser.

## Repository layout

```
To-Do-List-Web-App/
├── frontend/                 React + Vite + TypeScript application
│   ├── public/               static assets (favicon, icon sprite)
│   └── src/                  app entry, modules, components, themes, styles
├── backend/supabase/         Supabase config and SQL migrations
├── README.md                 this document
├── CHECKLIST.md              challenge requirements and status
├── .gitignore
├── .gitattributes
└── .editorconfig
```

## Setup

Requirements: Node.js 20+ and npm.

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

Useful scripts:

```bash
npm run build        # TypeScript check + production build
npm run preview      # serve the production build locally
npm run lint         # oxlint
npm run theme:build  # regenerate Astryx theme CSS/JS from theme sources
```

Copy `frontend/.env.example` to `frontend/.env.local` and enter your Supabase project URL and publishable key locally. The client validates both variables and fails with a clear message if they are missing. SQL migrations and the database verification script live in `backend/supabase/`; dashboard-only settings (email confirmation, redirect URLs, judge account) are documented in `backend/supabase/README.md`. No credentials are committed.

## Testing

Unit and component tests use Vitest and Testing Library; end-to-end tests use Playwright against a local Supabase instance. Test commands are documented as each suite is added. The checklist is the record of which requirements have been implemented and verified.

## Deployment

- Vercel project: Root Directory `frontend`, Framework Vite, build `npm run build`, output `dist`.
- `frontend/vercel.json` rewrites SPA routes to `/index.html`.
- Two environment variables are used in Production and Preview: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Copy `frontend/.env.example` to `frontend/.env.local` for local development.
- Supabase Auth redirect URLs include the production site URL and a wildcard allowlist for Vercel preview deployments; email confirmation is enabled for normal signup.
- A judge account is pre-created and verified in the target Supabase Auth project. Its credentials are delivered outside the repository and are only used by end-to-end tests via CI secrets.
