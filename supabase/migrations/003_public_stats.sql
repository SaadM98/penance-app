-- Penance 003: public hero counter. Returns ONLY two aggregate totals; no rows, names, codes or ids are exposed.
-- SECURITY DEFINER is required because courts/members are hidden from signed-out visitors by row-level security.
-- Run once in the Supabase SQL editor. Safe to re-run.
create or replace function public.public_stats()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'courts',  (select count(*) from public.courts),
    'players', (select count(distinct user_id) from public.members)
  );
$$;

revoke all on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated;
