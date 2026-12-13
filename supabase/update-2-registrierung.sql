-- ==========================================================
-- Update 2: Selbst registrieren + Freigabe durch einen Admin
-- Einmal im Supabase-Dashboard unter "SQL Editor" einfügen und ausführen.
-- Mehrfaches Ausführen ist unschädlich.
--
-- Danach gilt:
--   * Jeder kann in der App ein Konto erstellen.
--   * Neue Konten sehen nichts (keine Termine, News, Teamer), bis ein Admin
--     sie in der App freischaltet.
--   * Alle Konten, die es VOR diesem Update schon gab, sind automatisch freigegeben.
-- ==========================================================

-- Neue Spalten; bestehende Teamer beim ersten Ausführen freigeben
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'teamer' and column_name = 'approved') then
    alter table public.teamer add column approved boolean not null default false;
    update public.teamer set approved = true;
  end if;
end $$;

alter table public.teamer add column if not exists email text;
update public.teamer t set email = u.email from auth.users u where u.id = t.id and t.email is null;

-- Profil bei Registrierung anlegen (jetzt mit E-Mail)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.teamer (id, first_name, last_name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'first_name', ''), split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end $$;

-- Ist der eingeloggte Nutzer freigeschaltet?
create or replace function public.is_approved()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select approved from public.teamer where id = auth.uid()), false);
$$;

-- Admins schalten frei bzw. sperren
create or replace function public.set_teamer_approved(teamer_id uuid, ok boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Nur Admins dürfen Teamer freischalten';
  end if;
  if teamer_id = auth.uid() and not ok then
    raise exception 'Du kannst dich nicht selbst sperren';
  end if;
  update public.teamer set approved = ok where id = teamer_id;
end $$;

revoke execute on function public.set_teamer_approved(uuid, boolean) from public, anon;
grant execute on function public.set_teamer_approved(uuid, boolean) to authenticated;

-- ---------- Leserechte nur noch für freigeschaltete Teamer ----------

drop policy if exists "teamer lesen" on public.teamer;
create policy "teamer lesen" on public.teamer
  for select to authenticated using (id = auth.uid() or public.is_approved());

drop policy if exists "events lesen" on public.events;
create policy "events lesen" on public.events
  for select to authenticated using (public.is_approved());

drop policy if exists "einteilungen lesen" on public.event_assignments;
create policy "einteilungen lesen" on public.event_assignments
  for select to authenticated using (public.is_approved());

drop policy if exists "selbst eintragen" on public.event_assignments;
create policy "selbst eintragen" on public.event_assignments
  for insert to authenticated
  with check ((teamer_id = auth.uid() and public.is_approved()) or public.is_admin());

drop policy if exists "news lesen" on public.news;
create policy "news lesen" on public.news
  for select to authenticated using (public.is_approved());

-- "approved", "email" und "is_admin" darf niemand selbst ändern (nur über die Funktion oben bzw. das Dashboard)
revoke update on public.teamer from authenticated;
grant update (first_name, last_name, phone, shirt_size, skills) on public.teamer to authenticated;
