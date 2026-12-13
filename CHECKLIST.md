# To Do List — Requirements Checklist

For the ATF AI Challenge.

Status values: `Pending`, `In Progress`, `Completed`. A requirement becomes `Completed` only when it has been implemented and successfully tested. Every requirement starts as `Pending`.

| # | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 1 | User registration, login and logout | Completed | Existing Session module and auth pages; session provider/callback tests. |
| 2 | Persistent authentication sessions | Completed | Existing Supabase client (persistSession/autoRefreshToken) and session tests. |
| 3 | List creation, renaming and deletion | Completed | `CreateListDialog`, `ListDetails`, `workspace-flows.test.tsx`, `supabase.test.ts`. |
| 4 | Task creation, editing, completion, reopening and deletion | Completed | `TaskComposer`, `TaskRow`, `workspace-flows.test.tsx`, `supabase.test.ts`. |
| 5 | Task descriptions and deadlines | Completed | `TextArea`/`DateInput` in `TaskRow`; `modules/format` tests. |
| 6 | List and task ordering | Completed | Up/down controls; complete ID arrays asserted in provider and adapter tests. |
| 7 | Dashboard, open task counts, Today and Upcoming | Completed | `Dashboard`, `TasksView`, `modules/workspace/selectors.test.ts`. |
| 8 | User-specific data and database persistence | In Progress | Reads/writes wired to Supabase via `modules/workspace/supabase.ts`; live hosted smoke test not performed. |
| 9 | RLS and user data isolation | In Progress | Policies reviewed; `backend/supabase/tests/verify.sql` covers cross-user cases but was not run (no Supabase CLI/MCP). |
| 10 | Responsive mobile and desktop layouts | Completed | Existing `globals.css` and AppShell mobileNav retained; Astryx doctor passes; login rendered in browser. |
| 11 | Deployment and README | Pending | README present; no new Vercel deployment made in this task. |
| 12 | Judge test account | Pending | Documented as pre-created; not verified here (credentials unavailable). |
| 13 | Profile and settings (name, theme, password) | Completed | `modules/profile`, `modules/preferences`, `modules/theme/provider`, `pages/Profile`, `pages/Settings`; 19 new tests passing. |
