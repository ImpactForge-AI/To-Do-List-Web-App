# Supabase backend

This directory contains Supabase configuration and SQL only. There is no Express/FastAPI server: the frontend uses `@supabase/supabase-js` with the public anon key, and row-level security (RLS) is the only access control.

## Planned contents

| Path | Purpose |
| --- | --- |
| `config.toml` | Local Supabase project configuration |
| `migrations/` | SQL migrations for `profiles`, `lists` and `tasks`, RLS policies, the profile trigger and reorder functions |
| `seed.sql` | Local-only fixture data for development and tests |

Migrations are written after the design-system and domain foundations are in place; no migration is generated during Phase 1.

## Security

- Never commit a Supabase service-role key, database password or other secret.
- Local Supabase state and local environment files are ignored by Git.
- The judge account is provisioned outside the repository; its credentials are supplied through CI secrets for tests.

## Local workflow

Once migrations exist:

```bash
supabase start
supabase db push
```

Apply schema changes locally first and verify RLS with two test users before pushing anything to a hosted project.
