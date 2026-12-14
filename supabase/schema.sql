-- ==========================================================
-- JugendFEIER Team-App – Datenbankschema für Supabase
-- Einmal komplett im Supabase-Dashboard unter "SQL Editor" ausführen.
-- DANACH auch update-2-registrierung.sql, update-3-teamer-ohne-konto.sql, update-4-leitung-und-personen.sql, update-5-nur-admins-teilen-ein.sql update-6-bilder.sql und update-7-betreuung.sql ausführen.
-- ==========================================================

-- ---------- Tabellen ----------

-- Ein Eintrag pro Teamer, verknüpft mit dem Supabase-Login (auth.users)
create table if not exists public.teamer (
  id          uuid primary key references auth.users (id) on delete cascade,
  first_name  text not null default '',
  last_name   text not null default '',
  role        text not null default 'Teamer',
  since       int  not null default extract(year from now())::int,
  phone       text,
  shirt_size  text,
  skills      text[] not null default '{}',
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  type        text not null default 'Bildung & Freizeit',  -- z. B. Intern, Bildung & Freizeit, Fahrt, Festveranstaltung
  date        date not null,
  time_text   text,                                        -- z. B. "14:00 – 18:00"
  place       text,
  task        text,                                        -- Aufgabe der Teamer, z. B. "Betreuung"
  needed      int,                                         -- wie viele Teamer gebraucht werden
  description text,
  created_at  timestamptz not null default now()
);

-- Welcher Teamer ist für welche Veranstaltung eingeteilt
create table if not exists public.event_assignments (
  event_id    uuid not null references public.events (id) on delete cascade,
  teamer_id   uuid not null references public.teamer (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (event_id, teamer_id)
);

create table if not exists public.news (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  body         text not null default '',
  tag          text,
  image_url    text,
  pinned       boolean not null default false,
  published_at timestamptz not null default now()
);

create index if not exists events_date_idx on public.events (date);
create index if not exists assignments_teamer_idx on public.event_assignments (teamer_id);

-- ---------- Teamer-Profil automatisch beim ersten Login anlegen ----------

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.teamer (id, first_name, last_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'last_name', '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Hilfsfunktion: ist der eingeloggte Nutzer Admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.teamer where id = auth.uid()), false);
$$;

-- ---------- Zugriffsrechte (Row Level Security) ----------

alter table public.teamer            enable row level security;
alter table public.events            enable row level security;
alter table public.event_assignments enable row level security;
alter table public.news              enable row level security;

-- Nur eingeloggte Teamer sehen etwas; nicht eingeloggte Besucher sehen nichts.
drop policy if exists "teamer lesen" on public.teamer;
create policy "teamer lesen" on public.teamer
  for select to authenticated using (true);

drop policy if exists "eigenes profil bearbeiten" on public.teamer;
create policy "eigenes profil bearbeiten" on public.teamer
  for update to authenticated using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Normale Teamer dürfen nur diese Spalten ändern (nicht is_admin, role, since)
revoke update on public.teamer from authenticated;
grant update (first_name, last_name, phone, shirt_size, skills) on public.teamer to authenticated;

drop policy if exists "events lesen" on public.events;
create policy "events lesen" on public.events
  for select to authenticated using (true);

drop policy if exists "events verwalten" on public.events;
create policy "events verwalten" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "einteilungen lesen" on public.event_assignments;
create policy "einteilungen lesen" on public.event_assignments
  for select to authenticated using (true);

-- Teamer tragen sich selbst ein bzw. aus; Admins dürfen alle einteilen
drop policy if exists "selbst eintragen" on public.event_assignments;
create policy "selbst eintragen" on public.event_assignments
  for insert to authenticated with check (teamer_id = auth.uid() or public.is_admin());

drop policy if exists "selbst austragen" on public.event_assignments;
create policy "selbst austragen" on public.event_assignments
  for delete to authenticated using (teamer_id = auth.uid() or public.is_admin());

drop policy if exists "news lesen" on public.news;
create policy "news lesen" on public.news
  for select to authenticated using (true);

drop policy if exists "news verwalten" on public.news;
create policy "news verwalten" on public.news
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
