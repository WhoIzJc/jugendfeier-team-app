-- ==========================================================
-- Beispieldaten (optional) – nach schema.sql im SQL Editor ausführen.
-- Termine sind Platzhalter und sollten durch echte ersetzt werden.
-- ==========================================================

insert into public.events (title, type, date, time_text, place, task, needed, description) values
  ('Teamer-Treffen Winter',      'Intern',            '2026-12-17', '18:00 – 20:00', 'Vereinsräume, Olvenstedter Chaussee 30', 'Teilnahme',         null, 'Platzhalter: Jahresplanung 2027.'),
  ('Kennenlern-Nachmittag',      'Bildung & Freizeit','2027-01-16', '14:00 – 18:00', 'Magdeburg (Ort folgt)',                  'Gruppenleitung',    8,    null),
  ('Bowling & Lasertag',         'Bildung & Freizeit','2027-01-30', '15:00 – 19:00', 'Magdeburg (Ort folgt)',                  'Betreuung',         6,    null),
  ('Kochkurs',                   'Bildung & Freizeit','2027-02-13', '10:00 – 14:00', 'Ort folgt',                              'Betreuung',         4,    null),
  ('Fahrt: Freizeitpark',        'Fahrt',             '2027-03-20', '06:30 – 22:00', 'Abfahrt ZOB Magdeburg',                  'Fahrtenbegleitung', 10,   null),
  ('Generalprobe JugendFEIER',   'Festveranstaltung', '2027-04-23', '16:00 – 21:00', 'Johanniskirche Magdeburg',               'Einlass & Ablauf',  25,   null),
  ('JugendFEIER 2027 – Tag 1',   'Festveranstaltung', '2027-04-24', '09:00 – 18:00', 'Johanniskirche Magdeburg',               'Gästebetreuung',    43,   null),
  ('JugendFEIER 2027 – Tag 2',   'Festveranstaltung', '2027-04-25', '09:00 – 18:00', 'Johanniskirche Magdeburg',               'Gästebetreuung',    43,   null);

insert into public.news (title, body, tag, image_url, pinned, published_at) values
  ('Der Katalog 2027 ist da!', 'Alle Termine, Fahrten und Angebote für das JugendFEIER-Jahr 2027 – jetzt online als PDF.', 'Katalog', 'assets/collage.webp', true, '2026-12-10'),
  ('Rückblick: JugendFEIER 2025 in Zahlen', '8 Veranstaltungstage, 1532 Teilnehmer und 43 Personen hinter den Kulissen – danke an alle Teamer!', 'Zeitung', 'assets/zeitung-2025.webp', false, '2026-12-05'),
  ('Erste-Hilfe-Kurs für Teamer', 'Platzhalter: Für alle Teamer ohne gültigen Nachweis bieten wir im Januar einen Kurs an.', 'Schulung', null, false, '2026-11-28');
