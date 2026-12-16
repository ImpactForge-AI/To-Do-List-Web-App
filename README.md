# To Do List

A multi-user to-do application built for the ATF AI Challenge. Each signed-in user gets a private workspace of lists and tasks backed by Supabase, with a dashboard, Today and Upcoming views, and dark/light/system appearance.

## Features

- **Authentication and sessions** — email/password signup with confirmation, login, logout, persistent sessions across refresh, password reset/recovery, and a first-sign-in welcome route.
- **Dashboard** — greeting with the user's full saved profile name, task statistics (total, active, completed, overdue), list cards with progress, up-next tasks, quick task creation, and clear empty states.
- **Lists** — create, rename, edit description, delete with confirmation, show task counts/progress, and reorder with accessible up/down controls.
- **Tasks** — create, edit title/description/due date, mark complete, reopen, delete with confirmation, reorder, and view completion status and due-date labels.
- **Task organisation** — filter by all, active, completed and overdue, plus dedicated Today and Upcoming views derived from real deadlines.
- **Profile** — read the user's `profiles` row from Supabase, edit and save the display name, and see read-only auth email.
- **Settings** — dark, light and system appearance applied immediately and persisted locally; account information, real password change via Supabase Auth, and sign-out.
- **Responsive design** — persistent sidebar at ≥1024px, mobile navigation drawer below, two-column phone stats, touch-friendly controls, reduced-motion support, and both built Astryx themes.
- **Data isolation** — all lists and tasks are read and written through Supabase under row-level security (RLS); no demo data or mock account is used in the application.

## Screenshots

No application screenshots are committed in this repository at present. Captures should be added here when available; this document does not link to or invent assets that do not exist in the project.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript, React Router 7 |
| Design system | Astryx 0.7.22 (`@astryxdesign/core`, CLI, Matcha theme), Lucide icons |
| Backend | Supabase PostgreSQL, Supabase Auth, `@supabase/supabase-js` |
| Tests | Vitest, Testing Library, jsdom, oxlint |
| Hosting target | Vercel (SPA rewrite to `/index.html`) |

There is no separate Express/FastAPI server. The browser talks to Supabase with the public publishable (anon) key; the service-role key is never shipped to the frontend.

## Architecture overview

The React app is composed in `frontend/src/app/App.tsx`. Providers are nested as `ThemeProvider → BrowserRouter → SessionProvider → ProfileProvider → WorkspaceProvider`; protected and guest-only routes are guarded by `RequireAuth` / `GuestOnly`.

Business logic sits in small modules under `frontend/src/modules/`:

- `session` — Supabase Auth, callback code exchange and password recovery.
- `profile` — reads and updates only the signed-in user's `profiles.name`.
- `workspace` — the only reader/writer of `lists` and `tasks`, including row↔model mapping and the reorder RPCs.
- `preferences` and `theme` — device-local theme mode and the two built Astryx themes.
- `selectors`, `ordering`, `format`, `validation` — pure helpers for counts/filters, positions, labels and field validation.

Pages render through Astryx components and the shared `AppLayout`. Dashboard counts are derived from loaded task rows, and Today/Upcoming are filtered views over the same rows, not stored flags.

## Repository structure

```text
To-Do-List-Web-App/
├── frontend/
│   ├── public/                      favicon and icon sprite
│   ├── src/
│   │   ├── app/                     composition root and route table
│   │   ├── components/              auth guards, layout, lists, tasks, shared UI
│   │   ├── lib/supabase/            single Supabase client
│   │   ├── modules/                 session, profile, workspace, theme, pure helpers
│   │   ├── pages/                   Dashboard, Today/Upcoming, list details, auth, profile, settings
│   │   ├── styles/                  token-only custom surface layer
│   │   └── themes/                  built dark and light Astryx themes
│   ├── .env.example                 variable names and empty placeholders
│   ├── vercel.json                  SPA history fallback
│   ├── vitest.config.ts             jsdom test configuration
│   └── package.json                 scripts and pinned dependencies
├── backend/supabase/
│   ├── README.md                    dashboard configuration and local setup notes
│   └── migrations/                  schema, RLS policies, triggers and reorder RPCs
├── CHECKLIST.md                     requirements and verification status
├── README.md                        this document
├── AGENTS.md                        project guidance for AI agents
├── .editorconfig / .gitattributes / .gitignore
```

A transactional SQL verification script exists locally at `backend/supabase/tests/verify.sql` when that directory is present; it is not part of `npm test`.

## Local setup

Prerequisites: **Node.js 22.13+** (Astryx CLI requirement) and npm. For database work you also need a Supabase project and, for local database verification, the Supabase CLI with Docker.

```bash
cd frontend
npm install
cp .env.example .env.local   # then fill in the two values described below
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). For a fresh database, apply the SQL in `backend/supabase/migrations/` and complete the dashboard configuration in `backend/supabase/README.md`.

### Environment variables

`frontend/.env.local` is gitignored and must never be committed. Only these two names are used:

```text
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-or-anon-key>
```

`frontend/.env.example` contains the same names with empty values. No service-role key, secret, or judge account credential belongs in frontend code or environment files.

## Supabase setup and security

The schema has exactly three tables: `profiles`, `lists` and `tasks`. `lists.user_id` and `tasks.list_id` are the ownership links; task ownership is always checked through the parent list because `tasks` has no `user_id` column.

RLS is enabled on all three tables. Policies restrict every read and write to `auth.uid()`: profiles are owner-only, lists require `user_id = auth.uid()`, and tasks require an owning list via `EXISTS (...)` with `WITH CHECK`. The `reorder_lists(ids uuid[])` and `reorder_tasks(list_id uuid, ids uuid[])` RPCs are `SECURITY INVOKER`, re-check ownership, and rewrite positions `1..n`. A database trigger creates a profile row for each new auth user.

Email confirmation should stay enabled for normal signup. Configure the production Site URL and the localhost/Vercel preview redirect URLs (including `/auth/callback` and `/auth/reset-password`) in Supabase Auth. A pre-created, already-confirmed judge account is documented separately; its credentials are kept outside the repository.

## Testing

Run these from `frontend/`:

```bash
npm test                         # Vitest unit and component tests (jsdom)
npx tsc -b                       # TypeScript project references check
npm run lint                     # oxlint
npm run build                    # TypeScript check + production Vite build
npx astryx doctor --built src    # design-system and theme guard
```

`npm test` covers pure helpers, provider seams, Supabase adapters, dialogs and page behaviour with test doubles. There is no Playwright/E2E suite in `package.json`, and no CI workflow in this repository. Hosted Supabase and RLS verification remain manual steps: see `backend/supabase/README.md` and `CHECKLIST.md`.

## Production deployment

The Vercel project should use `frontend` as its root directory, Framework Vite, build command `npm run build`, and output directory `dist`. `frontend/vercel.json` rewrites all paths to `/index.html` so React Router handles direct navigation. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for both Production and Preview, and allow the corresponding Supabase Auth redirect URLs.

Deployment and live smoke testing are performed by the maintainer; this document does not assert that a particular live URL is currently up to date.

## Project status and development

Implementation status, including items still awaiting hosted verification, is recorded in [CHECKLIST.md](./CHECKLIST.md). Keep changes behind the existing provider interfaces, prefer Astryx components and tokens over raw elements or hard-coded colours, and run the checks above before handing work over. Do not commit `.env.local`, credentials, or private documentation; leave unrelated untracked files alone.
