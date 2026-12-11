# Supabase backend

To Do List uses Supabase PostgreSQL and Supabase Auth only. There is no Express/FastAPI server: the frontend uses `@supabase/supabase-js` with the **publishable (anon) key**, and row-level security (RLS) is the only access control. The service-role key must never appear in frontend code or in any committed file.

## Files

| Path | Purpose |
| --- | --- |
| `migrations/0001_initial_schema.sql` | Tables, indexes, timestamp and profile triggers, RLS policies |
| `migrations/0002_reorder_functions.sql` | `reorder_lists` and `reorder_tasks` RPCs with ownership checks |
| `tests/verify.sql` | Transactional verification script (rolled back; creates no persistent data) |

The three tables keep exactly the agreed fields: `profiles(id, name, created_at, updated_at)`, `lists(id, user_id, name, description, position, created_at, updated_at)` and `tasks(id, list_id, title, description, is_completed, position, due_at, completed_at, created_at, updated_at)`. Bio, avatar and preferences have no columns and stay client-side.

## Applying migrations

Local (requires the Supabase CLI and Docker on the developer machine):

```bash
supabase start
supabase db reset          # applies all migrations in this directory
supabase db execute < backend/supabase/tests/verify.sql
```

Hosted project: apply the same SQL through the Supabase SQL editor or `supabase db push` after linking the project. Verify locally before applying to the hosted project.

## Verification script coverage

`tests/verify.sql` asserts: table/column/index existence, profile creation from auth metadata, RLS enabled on all tables, owner read access, persisted reordering of lists and tasks, `updated_at` triggers, cross-user read/write/reorder rejection, and cascading deletion of tasks when a list is deleted. It creates two temporary auth users inside a transaction and rolls everything back.

## Dashboard configuration still required

These settings are **not** changed by migrations and must be configured manually in the Supabase dashboard for both local and hosted projects:

1. **Authentication → Providers → Email:** enable email/password sign-in and keep **email confirmation enabled** for normal registration.
2. **Authentication → URL Configuration — Site URL:** set the production site URL (Vercel deployment).
3. **Authentication → URL Configuration — Redirect URLs:** allow local and production callback URLs, including:
   - `http://localhost:5173/**`
   - `http://localhost:5173/auth/callback`
   - `http://localhost:5173/auth/reset-password`
   - the production domain plus its `/auth/callback` and `/auth/reset-password` paths
   - the Vercel preview wildcard pattern used by the project
4. **Password recovery:** confirm the recovery link redirects to `/auth/reset-password`; the recovery template must use `{{ .ConfirmationURL }}` (or `{{ .RedirectTo }}`) with that allowlisted path.
5. **Email delivery:** configure SMTP for the hosted project; local development can inspect confirmation and recovery emails in the local Supabase inbox.
6. **Judge account:** pre-create one user in Authentication → Users with a known email/password and an already-confirmed email (`email_confirmed_at` set, or use "Auto Confirm User"). The `handle_new_user` trigger creates its `profiles` row. Store credentials outside the repository and pass them to E2E tests as CI secrets. The account is an ordinary RLS-scoped user.

Frontend environment variables (in `frontend/.env.local`, which is gitignored):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

`frontend/.env.example` contains the same placeholders with empty values. No service-role key belongs in the frontend.
