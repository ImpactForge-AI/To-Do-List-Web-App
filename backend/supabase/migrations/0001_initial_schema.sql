-- To Do List — initial database schema.
-- Fields are exactly the agreed fields from the architecture and specification.
-- No columns for bio, avatar or preferences: those remain client-side only.

-- ---------------------------------------------------------------- schema

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name varchar(100) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name varchar(100) not null,
  description text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  title varchar(255) not null,
  description text,
  is_completed boolean not null default false,
  position integer not null default 0,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ordered reads and fast ownership checks. No unique constraint on position:
-- reordering rewrites positions in a single statement.
create index lists_user_id_position_idx on public.lists (user_id, position);
create index tasks_list_id_position_idx on public.tasks (list_id, position);

-- -------------------------------------------------------------- timestamps

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger lists_set_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- --------------------------------------------------------------- profile

-- Creates a profile row for every new auth user. Used by normal signup and by
-- the pre-created judge account. Clients never insert into public.profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, created_at, updated_at)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(new.email, '@', 1), ''),
      'User'
    ),
    now(),
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------- RLS

alter table public.profiles enable row level security;
alter table public.lists enable row level security;
alter table public.tasks enable row level security;

-- Profiles: owner-only. No client INSERT or DELETE policy; the trigger inserts.
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid());

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Lists: every operation is restricted to the owner.
create policy lists_select_own on public.lists
  for select to authenticated
  using (user_id = auth.uid());

create policy lists_insert_own on public.lists
  for insert to authenticated
  with check (user_id = auth.uid());

create policy lists_update_own on public.lists
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy lists_delete_own on public.lists
  for delete to authenticated
  using (user_id = auth.uid());

-- Tasks: tasks have no user_id, so ownership is always checked through the
-- parent list, including on INSERT and UPDATE (WITH CHECK blocks moving a task
-- into another user's list).
create policy tasks_select_own on public.tasks
  for select to authenticated
  using (
    exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

create policy tasks_insert_own on public.tasks
  for insert to authenticated
  with check (
    exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

create policy tasks_update_own on public.tasks
  for update to authenticated
  using (
    exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

create policy tasks_delete_own on public.tasks
  for delete to authenticated
  using (
    exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

-- Explicit privileges for the authenticated role. RLS still decides access.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.lists, public.tasks to authenticated;
grant select, update on public.profiles to authenticated;
