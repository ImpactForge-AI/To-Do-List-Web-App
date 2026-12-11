-- To Do List — persisted manual ordering.
-- Both RPCs are SECURITY INVOKER, subject to RLS, and re-check ownership.
-- Positions are rewritten 1..n in one statement.

create or replace function public.reorder_lists(ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if ids is null or cardinality(ids) = 0 then
    raise exception 'ids must be a non-empty array';
  end if;

  if (select count(distinct id) from unnest(ids) as u(id)) <> cardinality(ids) then
    raise exception 'duplicate list id';
  end if;

  -- The submitted array must be exactly the current user's set of lists.
  if (select count(*) from unnest(ids) as u(id)) <>
     (select count(*) from public.lists where user_id = auth.uid()) then
    raise exception 'ids must contain all of the current user''s lists';
  end if;

  if exists (
    select 1 from unnest(ids) as u(id)
    where not exists (
      select 1 from public.lists l where l.id = u.id and l.user_id = auth.uid()
    )
  ) then
    raise exception 'list does not belong to the current user';
  end if;

  update public.lists l
     set position = u.ord, updated_at = now()
    from unnest(ids) with ordinality as u(id, ord)
   where l.id = u.id and l.user_id = auth.uid();
end;
$$;

create or replace function public.reorder_tasks(list_id uuid, ids uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_list_id uuid := list_id;
begin
  if v_list_id is null then
    raise exception 'list_id is required';
  end if;

  if ids is null or cardinality(ids) = 0 then
    raise exception 'ids must be a non-empty array';
  end if;

  if not exists (
    select 1 from public.lists l
    where l.id = v_list_id and l.user_id = auth.uid()
  ) then
    raise exception 'list does not belong to the current user';
  end if;

  if (select count(distinct id) from unnest(ids) as u(id)) <> cardinality(ids) then
    raise exception 'duplicate task id';
  end if;

  if exists (
    select 1 from unnest(ids) as u(id)
    where not exists (
      select 1 from public.tasks t
      where t.id = u.id and t.list_id = v_list_id
    )
  ) then
    raise exception 'task does not belong to the given list';
  end if;

  update public.tasks t
     set position = u.ord, updated_at = now()
    from unnest(ids) with ordinality as u(id, ord)
   where t.id = u.id and t.list_id = v_list_id;
end;
$$;

-- The anon role must not execute reorder RPCs; only signed-in users may.
revoke all on function public.reorder_lists(uuid[]) from public, anon;
revoke all on function public.reorder_tasks(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_lists(uuid[]) to authenticated;
grant execute on function public.reorder_tasks(uuid, uuid[]) to authenticated;
