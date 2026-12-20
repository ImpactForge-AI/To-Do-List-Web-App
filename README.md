# To Do List

A multi-user to-do application built for the ATF AI Challenge. Each signed-in user gets a private workspace of lists and tasks backed by Supabase, with a dashboard, Today and Upcoming views, and dark/light/system appearance.

## JUDGE SUMMARY

Built by ImpactForge AI for ATF AI Challenge warm up.

Live app: https://to-do-list-web-app-bice-one.vercel.app/

Stack: React, Vite, TypeScript, Supabase PostgreSQL and Supabase Auth.

Hosting: Vercel.

Local run: See Local setup section.

Known issues: See Known issues section.

Test account: Shared privately in submission form only.

## Features

### Authentication and sessions

Email/password signup with confirmation, login, logout, persistent sessions across refresh, password reset/recovery (email request, recovery callback and new-password form), and a first-sign-in welcome route.

### Dashboard

A greeting with the user's full saved profile name, task statistics (total, active, completed, overdue), list cards with progress, up-next tasks, quick task creation, and clear empty states.

![Dashboard showing task overview statistics and list progress](screenshots/dashboard.png)

### Lists and tasks

Lists can be created, renamed, given a description, reordered with accessible up/down controls, and deleted with confirmation. Each list shows task counts, progress and a percentage.

![Work list detail page showing list progress, the task composer, filters and task rows](screenshots/list-detail.png)

The list detail page also displays a derived open-task count alongside completion progress. Tasks can be created, edited (title, description and due date), completed, reopened, reordered and deleted. Completed tasks are visually distinguished with secondary text and strikethrough without reducing readability, and reopening restores the open appearance. Destructive actions require explicit confirmation:

![Delete confirmation dialog for a task](screenshots/delete-confirmation.png)

### Task organisation

Tasks can be filtered by all, active, completed and overdue within a list. Dedicated Today (open tasks due today) and Upcoming (open tasks due after today) views are derived from real deadlines.

### Profile

The profile page reads the user's `profiles` row from Supabase, lets them edit and save their display name, and shows their read-only authentication email.

![Profile page showing account details and the edit profile action](screenshots/profile.png)

### Settings

Dark, light and system appearance options apply immediately and persist locally. Settings also shows account information and provides password change through Supabase Auth for the signed-in user, plus sign-out.

![Settings page showing account details and the password change form](screenshots/settings.png)

### Responsive design

A persistent sidebar at ≥1024px, mobile navigation drawer below it, two-column phone stats, touch-friendly controls, reduced-motion support, and both built Astryx themes.

### Data isolation

All lists and tasks are read and written through Supabase under row-level security (RLS) policies defined in `backend/supabase/migrations`; no demo data or mock account is used in the application. The hosted Supabase project is configured with RLS enabled and ownership policies enforcing per-user data isolation.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript, React Router 7 |
| Design system | Astryx 0.7.22 (`@astryxdesign/core`, CLI, Matcha theme), Lucide icons |
| Backend | Supabase PostgreSQL, Supabase Auth, `@supabase/supabase-js` |
| Tests | Vitest, Testing Library, jsdom, oxlint |
| Hosting | Vercel (SPA rewrite to `/index.html`) |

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
├── screenshots/                     screenshots used in this README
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
cp .env.example .env.local   # on PowerShell: Copy-Item .env.example .env.local
npm run dev
```

Then fill in the two values described below in `frontend/.env.local` and restart Vite. Open the URL printed by Vite (normally `http://localhost:5173`). For a fresh database, apply the SQL in `backend/supabase/migrations/` and complete the dashboard configuration in `backend/supabase/README.md`.

Verification commands are listed under Testing. These local setup steps have not yet been independently tested by a second developer; independent setup verification is still pending.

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

Email confirmation is enabled for normal signup. The production Site URL and localhost/Vercel preview redirect URLs (including `/auth/callback` and `/auth/reset-password`) are configured in Supabase Auth. Password recovery and judge account sign-in have been verified. Judge test credentials are shared privately in the submission form only and are kept outside the repository.

## Testing

Run these from `frontend/`:

```bash
npm test                         # Vitest unit and component tests (jsdom)
npx tsc -b                       # TypeScript project references check
npm run lint                     # oxlint
npm run build                    # TypeScript check + production Vite build
npx astryx doctor --built src    # design-system and theme guard
```

`npm test` covers pure helpers, provider seams, Supabase adapters, dialogs and page behaviour with test doubles.

GitHub Actions (`.github/workflows/ci.yml`) runs these checks on pushes and pull requests targeting `main`: Node.js 22 with npm caching, `npm ci`, `npm test`, `npx tsc -b`, `npm run lint`, and `npm run build`, all from `frontend/`.

## KNOWN ISSUES

No end to end test suite is present in this repository.

Independent local setup verification by a second developer is still pending.

## Production deployment

Vercel is configured with root directory `frontend`, framework preset Vite, build command `npm run build`, and output directory `dist`. `frontend/vercel.json` rewrites all paths to `/index.html` so React Router handles direct navigation. The Production environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are configured, and the corresponding Supabase Auth redirect URLs are set for the deployment. Environment values are kept out of the repository.

## Project status and development

Implementation status is recorded in [CHECKLIST.md](./CHECKLIST.md). Keep changes behind the existing provider interfaces, prefer Astryx components and tokens over raw elements or hard-coded colours, and run the checks above before handing work over. Do not commit `.env.local`, credentials, or private documentation; leave unrelated untracked files alone.
