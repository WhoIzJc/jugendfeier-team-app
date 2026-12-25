-- ==========================================================
-- Update 8: Echte Fotos statt Platzhalter, Fotos in besserer Qualität
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen. Mehrfaches Ausführen ist unschädlich.
--
-- Die App zeigt die neuen Fotos auch ohne dieses Update schon an (alte Bildnamen werden
-- in js/app.js umgeleitet). Dieses Update räumt die Namen in der Datenbank auf und gibt
-- zwei Terminen ein Foto, die bisher nur das allgemeine Bild hatten:
--   - C-12 Berlin – Dungeon & Madame Tussauds
--   - alle Festveranstaltungen
-- Selbst gewählte Bilder (alles außer dem allgemeinen Bild) bleiben unangetastet.
-- ==========================================================

-- 1) Alte Bildnamen → neue Fotos
update public.events e set image_url = m.neu
from (values
  ('intern.svg',              'team.webp'),
  ('offener-treff.svg',       'offener-treff.webp'),
  ('ddr-museum.svg',          'berlin-ddr.webp'),
  ('disneyland.svg',          'disneyland.webp'),
  ('praesentation.svg',       'laptops.webp'),
  ('ki-kurs.svg',             'laptops.webp'),
  ('parkour.svg',             'parkour.webp'),
  ('schauspiel.svg',          'schauspiel.webp'),
  ('harry-potter.svg',        'harry-potter.webp'),
  ('tanzkurs.png',            'tanzkurs.webp'),
  ('beauty-night.png',        'beauty-night.webp'),
  ('buchenwald-fahrt.png',    'buchenwald.webp'),
  ('mariokart.png',           'mariokart.webp'),
  ('fifa.png',                'fifa.webp'),
  ('gesellschaftsspiele.png', 'gesellschaftsspiele.webp'),
  ('cosplay.png',             'cosplay.webp'),
  ('buchmesse.png',           'buchmesse.webp')
) as m(alt, neu)
where e.image_url = m.alt;

-- 2) Termine, die bisher nur das allgemeine Bild hatten
update public.events set image_url = 'berlin-dungeon.webp'
where title like 'C-12 Berlin%' and (image_url is null or image_url = 'standard.svg');

update public.events set image_url = 'feier.webp'
where type = 'Festveranstaltung' and (image_url is null or image_url = 'standard.svg');

-- Kontrolle: welches Bild hat welcher Termin?
select image_url, count(*) as termine, string_agg(distinct regexp_replace(title, ' \(.*$', ''), ' | ') as beispiele
from public.events group by image_url order by image_url;
