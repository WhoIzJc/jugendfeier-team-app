-- Update 7: Betreuung ausblenden + Mindestbesetzung für Übernachtungen
-- Im Supabase SQL-Editor ausführen.

-- Bei manchen Terminen (z. B. Romreise) soll noch niemand sehen, wer betreut.
-- Admins können trotzdem einteilen.
alter table public.events add column if not exists team_hidden boolean not null default false;

update public.events set team_hidden = true
where title like 'S-1 %' or title like 'Sommerreise Rom%';

-- "needed" gilt ab jetzt als Mindestzahl an Teamern.
-- Übernachtungen brauchen immer mindestens 3 Personen.
update public.events set needed = 3
where not team_hidden
  and coalesce(needed, 0) < 3
  and (description ilike '%übernachtung%' or description ilike '%matratzenlager%'
       or description ilike '%hotelnacht%' or title ilike '%nacht%' or title ilike '%night%'
       or title ilike '%filmmarathon%');
