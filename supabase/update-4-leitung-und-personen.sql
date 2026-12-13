-- ==========================================================
-- Update 4: Über 18, Leitung pro Termin, Personen aktiv/nicht mehr dabei
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen.
-- Mehrfaches Ausführen ist unschädlich.
-- ==========================================================

-- Neue Spalten. Beim ersten Ausführen werden sie aus den vorhandenen Daten vorbelegt.
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'teamer' and column_name = 'over18') then
    alter table public.teamer add column over18 boolean not null default false;
    update public.teamer set over18 = true
     where role in ('Teamer (über 18)', 'Team JugendFEIER') or (has_account and is_admin);
  end if;

  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'event_assignments' and column_name = 'lead') then
    alter table public.event_assignments add column lead boolean not null default false;
    -- Ist bei einem Termin genau eine Person über 18 eingeteilt, wird sie die Leitung
    update public.event_assignments a set lead = true
      from public.teamer t
     where t.id = a.teamer_id and t.over18
       and (select count(*) from public.event_assignments a2 join public.teamer t2 on t2.id = a2.teamer_id
             where a2.event_id = a.event_id and t2.over18) = 1;
  end if;
end $$;

alter table public.teamer add column if not exists active boolean not null default true;

-- Höchstens eine Leitung pro Termin
create unique index if not exists one_lead_per_event on public.event_assignments (event_id) where lead;

-- ---------- Admin: Person anlegen oder ändern ----------
-- p_id = null legt eine neue Person (ohne Konto) an.
-- Wer auf "nicht mehr dabei" gesetzt wird, verliert den Zugang und wird aus künftigen Terminen ausgetragen.
create or replace function public.admin_save_teamer(
  p_id uuid, p_first text, p_last text, p_over18 boolean, p_admin boolean, p_active boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid := p_id; v_has_account boolean;
begin
  if not public.is_admin() then
    raise exception 'Nur Admins dürfen Personen bearbeiten';
  end if;
  if coalesce(trim(p_first), '') = '' then
    raise exception 'Vorname fehlt';
  end if;

  if v_id is null then
    v_id := gen_random_uuid();
    insert into public.teamer (id, first_name, last_name, has_account, approved, over18, is_admin, active)
    values (v_id, trim(p_first), trim(coalesce(p_last, '')), false, p_active, p_over18, p_admin, p_active);
    return v_id;
  end if;

  if v_id = auth.uid() and (not p_admin or not p_active) then
    raise exception 'Du kannst dir selbst nicht die Admin-Rechte nehmen oder dich sperren';
  end if;

  select has_account into v_has_account from public.teamer where id = v_id;
  if not found then
    raise exception 'Person nicht gefunden';
  end if;

  update public.teamer
     set first_name = trim(p_first),
         last_name  = trim(coalesce(p_last, '')),
         over18     = p_over18,
         is_admin   = p_admin,
         active     = p_active,
         approved   = case when not p_active then false
                           when not active then true      -- wieder aktiviert
                           else approved end
   where id = v_id;

  if not p_active then
    delete from public.event_assignments a using public.events e
     where e.id = a.event_id and a.teamer_id = v_id and e.date >= current_date;
  end if;
  if not p_over18 then
    update public.event_assignments set lead = false where teamer_id = v_id and lead;
  end if;
  return v_id;
end $$;

-- ---------- Admin: Einteilung eines Termins inkl. Leitung setzen ----------
create or replace function public.set_event_team(p_event uuid, p_ids uuid[], p_lead uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Nur Admins dürfen einteilen';
  end if;
  if p_lead is not null then
    if not (p_lead = any (coalesce(p_ids, '{}'))) then
      raise exception 'Die Leitung muss auch eingeteilt sein';
    end if;
    if not exists (select 1 from public.teamer where id = p_lead and over18) then
      raise exception 'Die Leitung muss über 18 sein';
    end if;
  end if;

  delete from public.event_assignments
   where event_id = p_event and not (teamer_id = any (coalesce(p_ids, '{}')));
  insert into public.event_assignments (event_id, teamer_id)
    select p_event, x from unnest(coalesce(p_ids, '{}')) as x
    on conflict do nothing;
  -- erst alte Leitung lösen, dann neue setzen (wegen "höchstens eine Leitung")
  update public.event_assignments set lead = false
   where event_id = p_event and lead and teamer_id is distinct from p_lead;
  if p_lead is not null then
    update public.event_assignments set lead = true where event_id = p_event and teamer_id = p_lead;
  end if;
end $$;

revoke execute on function public.admin_save_teamer(uuid, text, text, boolean, boolean, boolean) from public, anon;
grant execute on function public.admin_save_teamer(uuid, text, text, boolean, boolean, boolean) to authenticated;
revoke execute on function public.set_event_team(uuid, uuid[], uuid) from public, anon;
grant execute on function public.set_event_team(uuid, uuid[], uuid) to authenticated;

-- Beim Verknüpfen (update-3) auch "über 18" übernehmen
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

  insert into public.event_assignments (event_id, teamer_id, lead)
    select event_id, account_id, lead from public.event_assignments where teamer_id = placeholder_id
    on conflict do nothing;
  delete from public.event_assignments where teamer_id = placeholder_id;

  update public.teamer t
     set approved = true,
         active   = true,
         is_admin = t.is_admin or p.is_admin,
         over18   = t.over18 or p.over18,
         role     = coalesce(nullif(p.role, 'Teamer'), t.role),
         phone    = coalesce(t.phone, p.phone)
   where t.id = account_id;

  delete from public.teamer where id = placeholder_id;
end $$;
