-- ==========================================================
-- Update 5: Nur Admins tragen Teamer bei Terminen ein oder aus
-- (Teamer können sich nicht mehr selbst eintragen.)
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen. Mehrfaches Ausführen ist unschädlich.
-- ==========================================================

drop policy if exists "selbst eintragen" on public.event_assignments;
drop policy if exists "admins tragen ein" on public.event_assignments;
create policy "admins tragen ein" on public.event_assignments
  for insert to authenticated with check (public.is_admin());

drop policy if exists "selbst austragen" on public.event_assignments;
drop policy if exists "admins tragen aus" on public.event_assignments;
create policy "admins tragen aus" on public.event_assignments
  for delete to authenticated using (public.is_admin());
