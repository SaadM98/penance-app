-- Penance 002: roles + real permissions (previously every member could change everything).
-- Roles:  owner (court creator, moderator) | per-debt: creditor (claimant), debtor (accused) | other members (bystanders).
-- Rules:  nobody approves their own forfeit; debtors can only lower what they owe; bystanders are read-only;
--         the owner moderates (can fix/remove things) but is bound by the same fairness rule on their own debts.
-- Run once in the Supabase SQL editor. Safe to re-run.
begin;

-- 1. Owner role ---------------------------------------------------------------------------------------
alter table public.members add column if not exists role text not null default 'player';
alter table public.members drop constraint if exists members_role_check;
alter table public.members add constraint members_role_check check (role in ('owner','player'));

-- Backfill: the earliest member of each existing court is its owner.
update public.members m set role = 'owner'
where m.id in (select distinct on (court_id) id from public.members order by court_id, created_at asc)
  and m.role <> 'owner';

create or replace function public.create_court(p_name text, p_mode text, p_nickname text, p_emoji text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_court uuid;
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  insert into public.courts (name, code, mode)
    values (p_name, public.gen_court_code(), p_mode)
    returning id into v_court;
  insert into public.members (court_id, user_id, nickname, emoji, role)
    values (v_court, auth.uid(), p_nickname, coalesce(nullif(p_emoji, ''), '🙂'), 'owner');
  insert into public.events (court_id, type, text)
    values (v_court, 'court_created', p_nickname || ' opened the court "' || p_name || '"');
  return v_court;
end $$;

-- 2. Helpers (SECURITY DEFINER so they can read members without RLS recursion) ---------------------------
create or replace function public.is_court_owner(p_court uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m
    where m.court_id = p_court and m.user_id = auth.uid() and m.role = 'owner');
$$;

-- My role on one debt: 'creditor' | 'debtor' | 'owner' | 'member' | null (not in the court).
-- Party roles win over owner so nobody can approve or shrink their own debt.
create or replace function public.debt_role(p_debt uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when m.id is null then null
    when m.id = d.creditor_id then 'creditor'
    when m.id = d.debtor_id then 'debtor'
    when m.role = 'owner' then 'owner'
    else 'member' end
  from public.debts d
  left join public.members m on m.court_id = d.court_id and m.user_id = auth.uid()
  where d.id = p_debt;
$$;

create or replace function public.can_file_debt(p_court uuid, p_debtor uuid, p_creditor uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_debtor <> p_creditor
    and (select count(*) from public.members where court_id = p_court and id in (p_debtor, p_creditor)) = 2
    and exists (select 1 from public.members me
      where me.court_id = p_court and me.user_id = auth.uid()
        and (me.id in (p_debtor, p_creditor) or me.role = 'owner'));
$$;

-- 3. Policies: replace the blanket "members can do anything" ------------------------------------------------
drop policy if exists members_member on public.members;
drop policy if exists members_select on public.members;
drop policy if exists members_update_self on public.members;
drop policy if exists members_delete on public.members;
create policy members_select on public.members for select using (public.is_court_member(court_id));
create policy members_update_self on public.members for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Players may leave; the owner may remove others. (Joining happens only through the join_court RPC.)
create policy members_delete on public.members for delete using (
  (user_id = auth.uid() and role <> 'owner') or (user_id <> auth.uid() and public.is_court_owner(court_id)));

drop policy if exists debts_member on public.debts;
drop policy if exists debts_select on public.debts;
drop policy if exists debts_insert on public.debts;
drop policy if exists debts_update on public.debts;
drop policy if exists debts_delete on public.debts;
create policy debts_select on public.debts for select using (public.is_court_member(court_id));
create policy debts_insert on public.debts for insert with check (public.can_file_debt(court_id, debtor_id, creditor_id));
create policy debts_update on public.debts for update
  using (public.debt_role(id) in ('creditor','debtor','owner'))
  with check (public.debt_role(id) in ('creditor','debtor','owner'));
create policy debts_delete on public.debts for delete using (public.debt_role(id) in ('creditor','owner'));

drop policy if exists forfeits_member on public.forfeits;
drop policy if exists forfeits_select on public.forfeits;
drop policy if exists forfeits_insert on public.forfeits;
drop policy if exists forfeits_update on public.forfeits;
drop policy if exists forfeits_delete on public.forfeits;
create policy forfeits_select on public.forfeits for select using (public.is_debt_member(debt_id));
create policy forfeits_insert on public.forfeits for insert with check (
  public.debt_role(debt_id) in ('creditor','debtor','owner') and status = 'offered' and proof_url is null);
create policy forfeits_update on public.forfeits for update
  using (public.debt_role(debt_id) in ('creditor','debtor','owner'))
  with check (public.debt_role(debt_id) in ('creditor','debtor','owner'));
create policy forfeits_delete on public.forfeits for delete using (public.debt_role(debt_id) in ('creditor','owner'));

drop policy if exists pleas_member on public.pleas;
drop policy if exists pleas_select on public.pleas;
drop policy if exists pleas_insert on public.pleas;
drop policy if exists pleas_update on public.pleas;
create policy pleas_select on public.pleas for select using (public.is_debt_member(debt_id));
-- Only the accused pleads their own case.
create policy pleas_insert on public.pleas for insert with check (public.debt_role(debt_id) = 'debtor');
create policy pleas_update on public.pleas for update
  using (public.debt_role(debt_id) = 'debtor') with check (public.debt_role(debt_id) = 'debtor');

drop policy if exists rulings_member on public.rulings;
drop policy if exists rulings_select on public.rulings;
drop policy if exists rulings_insert on public.rulings;
create policy rulings_select on public.rulings for select using (public.is_court_member(court_id));
create policy rulings_insert on public.rulings for insert with check (public.is_court_member(court_id));

drop policy if exists events_member on public.events;
drop policy if exists events_select on public.events;
drop policy if exists events_insert on public.events;
create policy events_select on public.events for select using (public.is_court_member(court_id));
create policy events_insert on public.events for insert with check (public.is_court_member(court_id));

-- 4. Column-level rules (RLS cannot see old vs new values; triggers can). auth.uid() is null for SQL-editor/admin work. --
create or replace function public.guard_member_update() returns trigger language plpgsql as $$
begin
  if auth.uid() is null then return new; end if;
  if new.role <> old.role or new.user_id <> old.user_id or new.court_id <> old.court_id then
    raise exception 'Roles and membership cannot be changed';
  end if;
  return new;
end $$;
drop trigger if exists guard_member_update on public.members;
create trigger guard_member_update before update on public.members for each row execute function public.guard_member_update();

create or replace function public.guard_debt_update() returns trigger language plpgsql as $$
declare r text;
begin
  if auth.uid() is null then return new; end if;
  if new.id <> old.id or new.court_id <> old.court_id or new.debtor_id <> old.debtor_id or new.creditor_id <> old.creditor_id then
    raise exception 'The parties to a case cannot be changed';
  end if;
  r := public.debt_role(old.id);
  if r = 'debtor' then
    if new.title <> old.title or new.amount <> old.amount or new.unit <> old.unit then
      raise exception 'Only the claimant can edit the case details';
    end if;
    if new.remaining > old.remaining then
      raise exception 'The accused cannot increase what they owe';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_debt_update on public.debts;
create trigger guard_debt_update before update on public.debts for each row execute function public.guard_debt_update();

create or replace function public.guard_forfeit_update() returns trigger language plpgsql as $$
declare r text;
begin
  if auth.uid() is null then return new; end if;
  if new.id <> old.id or new.debt_id <> old.debt_id or new.description <> old.description or new.source <> old.source then
    raise exception 'A forfeit''s wording cannot be changed';
  end if;
  r := public.debt_role(old.debt_id);
  if r = 'debtor' then
    if new.value <> old.value then
      raise exception 'Only the claimant can change a forfeit''s value';
    end if;
    -- The accused may accept/submit. approve/reject only as an AI-judged result (which carries the Judge's comment).
    if new.status in ('approved','rejected') and new.status <> old.status and coalesce(new.judge_comment, '') = '' then
      raise exception 'Only the Judge or the claimant can approve or reject proof';
    end if;
    if old.status = 'approved' and new.status <> 'approved' then
      raise exception 'An approved forfeit cannot be undone by the accused';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_forfeit_update on public.forfeits;
create trigger guard_forfeit_update before update on public.forfeits for each row execute function public.guard_forfeit_update();

commit;
