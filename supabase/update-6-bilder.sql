-- ==========================================================
-- Update 6: Bild pro Termin
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen. Mehrfaches Ausführen ist unschädlich.
-- Die Bilder liegen in der App unter assets/events/. Admins können sie beim Bearbeiten ändern.
-- Bereits gesetzte Bilder werden nicht überschrieben.
-- ==========================================================

alter table public.events add column if not exists image_url text;

update public.events e set image_url = m.img
from (values
  ('Kennenlernparty%',            'fete.webp'),
  ('Letzte Fete%',                'letzte-fete.png'),
  ('B-2 Fahrt nach Buchenwald%',  'buchenwald-fahrt.png'),
  ('B-1 Vorbereitung Buchenwald%','buchenwald-vorbereitung.png'),
  ('C-1 Anime%',                  'anime.png'),
  ('C-2 FIFA%',                   'fifa.png'),
  ('C-3 Mariokart%',              'mariokart.png'),
  ('C-4 Nacht der Gesellschaftsspiele%', 'gesellschaftsspiele.png'),
  ('C-7 Avengers%',               'avengers.png'),
  ('C-9 Cosplaynacht%',           'cosplay.png'),
  ('C-10 Buchmesse%',             'buchmesse.png'),
  ('D-1 Tanzkurs%',               'tanzkurs.png'),
  ('D-2 K-Pop%',                  'kpop.webp'),
  ('G-3 Beauty-Night%',           'beauty-night.png'),
  ('G-4 Sk8ertour%',              'sk8ertour.webp'),
  ('G-5 Aus Alt mach Neu%',       'alt-zu-neu.png'),
  ('H-1 Tropical Islands%',       'tropical-islands.webp'),
  ('S-1 %',                       'italien.webp'),
  ('Sommerreise Rom%',            'italien.webp'),
  -- gestaltete Bilder
  ('A-1 Offener Treff%',          'offener-treff.svg'),
  ('A-2 Fotoreporter%',           'fotoreporter.svg'),
  ('B-3 Berlin%',                 'ddr-museum.svg'),
  ('C-11 Nachwuchsautoren%',      'nachwuchsautoren.svg'),
  ('C-13 Disney%',                'disney-filme.svg'),
  ('C-14 Disneyland%',            'disneyland.svg'),
  ('C-5 Tribute von Panem%',      'panem.svg'),
  ('C-6 Harry Potter%',           'harry-potter.svg'),
  ('C-8 Escape Nacht%',           'escape.svg'),
  ('D-3 Schauspielkurs%',         'schauspiel.svg'),
  ('E-1 Präsentationen%',         'praesentation.svg'),
  ('E-2 Glück%',                  'glueck.svg'),
  ('E-3 Social Media%',           'social-media.svg'),
  ('E-4 KI-Kurs%',                'ki-kurs.svg'),
  ('G-1 Liebe%',                  'liebe.svg'),
  ('G-2 Parkour%',                'parkour.svg'),
  ('H-2 Dresdner Striezelmarkt%', 'striezelmarkt.svg'),
  ('H-3 Heidepark%',              'heidepark.svg'),
  ('Halloween%',                  'halloween.svg')
) as m(pattern, img)
where e.title like m.pattern and e.image_url is null;

-- Alles Übrige: interne Termine bekommen das Team-Bild, sonst das allgemeine
update public.events set image_url = case when type = 'Intern' then 'intern.svg' else 'standard.svg' end
where image_url is null;

-- Kontrolle: welches Bild hat welcher Termin?
select image_url, count(*) as termine, string_agg(distinct regexp_replace(title, ' \(.*$', ''), ' | ') as beispiele
from public.events group by image_url order by image_url;
