-- ==========================================================
-- Update 3: Teamer ohne Konto (Namensliste) + Verknüpfen beim Freischalten
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen.
-- Mehrfaches Ausführen ist unschädlich.
--
-- Danach gilt:
--   * Admins können Teamer schon eintragen und einteilen, bevor die Person
--     ein Konto hat ("noch kein Konto").
--   * Erstellt die Person später ein Konto, wählt der Admin beim Freischalten
--     ihren Namen aus. Einteilungen und Admin-Rechte gehen dann auf das Konto über.
-- ==========================================================

-- Teamer-Zeilen müssen nicht mehr zu einem Konto gehören
alter table public.teamer drop constraint if exists teamer_id_fkey;
alter table public.teamer add column if not exists has_account boolean not null default true;

-- Wird ein Konto gelöscht, verschwindet auch das Profil (ersetzt das frühere "on delete cascade")
create or replace function public.handle_deleted_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.teamer where id = old.id;
  return old;
end $$;

drop trigger if exists on_auth_user_deleted on auth.users;
create trigger on_auth_user_deleted
  after delete on auth.users
  for each row execute function public.handle_deleted_user();

-- Admin: Namen ohne Konto anlegen
create or replace function public.add_teamer_name(first_name text, last_name text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid := gen_random_uuid();
begin
  if not public.is_admin() then
    raise exception 'Nur Admins dürfen Teamer anlegen';
  end if;
  insert into public.teamer (id, first_name, last_name, has_account, approved)
  values (new_id, trim(first_name), trim(coalesce(last_name, '')), false, true);
  return new_id;
end $$;

-- Admin: Konto mit einem Namen ohne Konto verknüpfen und freischalten
create or replace function public.link_teamer(account_id uuid, placeholder_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare p public.teamer;
begin
  if not public.is_admin() then
    raise exception 'Nur Admins dürfen Konten verknüpfen';
  end if;
  select * into p from public.teamer where id = placeholder_id and not has_account;
  if not found then
    raise exception 'Name nicht gefunden oder schon verknüpft';
  end if;
  if not exists (select 1 from public.teamer where id = account_id and has_account) then
    raise exception 'Konto nicht gefunden';
  end if;

  insert into public.event_assignments (event_id, teamer_id)
    select event_id, account_id from public.event_assignments where teamer_id = placeholder_id
    on conflict do nothing;
  delete from public.event_assignments where teamer_id = placeholder_id;

  update public.teamer t
     set approved = true,
         is_admin = t.is_admin or p.is_admin,
         role     = coalesce(nullif(p.role, 'Teamer'), t.role),
         phone    = coalesce(t.phone, p.phone)
   where t.id = account_id;

  delete from public.teamer where id = placeholder_id;
end $$;

revoke execute on function public.add_teamer_name(text, text) from public, anon;
grant execute on function public.add_teamer_name(text, text) to authenticated;
revoke execute on function public.link_teamer(uuid, uuid) from public, anon;
grant execute on function public.link_teamer(uuid, uuid) to authenticated;

-- Admins dürfen Namen ohne Konto auch wieder löschen
drop policy if exists "namen ohne konto loeschen" on public.teamer;
create policy "namen ohne konto loeschen" on public.teamer
  for delete to authenticated using (not has_account and public.is_admin());
