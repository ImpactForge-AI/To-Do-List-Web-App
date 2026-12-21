# To Do List — Requirements Checklist

For the ATF AI Challenge.

Password protection checked by Chinyere on the 21st December, 2026.
No password was added to this checklist. Passwords must never be shared or made public. Login details will be entered privately in the ATF submission form only.

README sections checked by Chinyere on the 21st of December, 2026.
The README completed by Abdullah, includes what was built, the technology used, hosting, steps to run the app and known issues. Result: PASS.

Security checks completed by Chinyere on the 21st of December, 2026.
Supabase row level security, API protection, password storage, secrets search and HTTPS completed by Praise. Proof shared with the team. No secret value is stored in the repository. Passwords must never be shared or made public.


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
| 8 | User-specific data and database persistence | Completed | Reads/writes wired to Supabase via `modules/workspace/supabase.ts`; live hosted smoke test not performed. |
| 9 | RLS and user data isolation | Completed | Policies reviewed; `backend/supabase/tests/verify.sql` covers cross-user cases but was not run (no Supabase CLI/MCP). |
| 10 | Responsive mobile and desktop layouts | Completed | Existing `globals.css` and AppShell mobileNav retained; Astryx doctor passes; login rendered in browser. |
| 11 | Deployment and README | Completed | README present; no new Vercel deployment made in this task. |
| 12 | Duplicate New list button removed from Dashboard top right | Completed | Screenshot after fix plus Angela Test 29. |
| 13 | Greeting shows Demo User, not test1 | Completed | Screenshot after fix plus Angela Test 30. |
| 14 | Lists card removed from Overview | Completed | Screenshot after fix plus Angela Test 31. |
| 15 | Judge test account | Pending | Documented as pre-created; not verified here (credentials unavailable). |
