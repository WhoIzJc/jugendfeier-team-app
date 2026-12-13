-- ==========================================================
-- Termine aus dem Katalog „JugendFEIER 2027“ (Bildung & Freizeit)
-- Im Supabase-Dashboard unter "SQL Editor" einfügen und ausführen.
-- Mehrfaches Ausführen ist unschädlich: schon vorhandene Termine
-- (gleicher Titel + gleiches Datum) werden übersprungen.
--
-- Nicht im Katalog und deshalb NICHT enthalten: die Festveranstaltungen
-- selbst sowie Uhrzeit/Ort der „Letzten Fete“ und des Wiedersehenstreffens.
-- "Aufgabe" und "Teamer gebraucht" sind leer – bitte in der App ergänzen.
--
-- ACHTUNG – Wochentag passt im Katalog nicht zum Datum (bitte prüfen):
--   E-2 Glück | Mentale Gesundheit: Katalog sagt Mo, 2026-10-23 ist aber Fr
--   G-5 Aus Alt mach Neu: Katalog sagt Sa, 2027-03-07 ist aber So
-- ==========================================================

-- Optional: die Platzhalter-Termine aus seed.sql vorher entfernen
-- (die beiden Striche vor "delete" entfernen, um es auszuführen):
-- delete from public.events where (title, date) in (
--   ('Teamer-Treffen Winter','2026-12-17'), ('Kennenlern-Nachmittag','2027-01-16'),
--   ('Bowling & Lasertag','2027-01-30'), ('Kochkurs','2027-02-13'),
--   ('Fahrt: Freizeitpark','2027-03-20'), ('Generalprobe JugendFEIER','2027-04-23'),
--   ('JugendFEIER 2027 – Tag 1','2027-04-24'), ('JugendFEIER 2027 – Tag 2','2027-04-25'));

insert into public.events (title, type, date, time_text, place, description)
select v.title, v.type, v.date::date, v.time_text, v.place, v.description
from (values
  ('A-1 Offener Treff (1/10)', 'Bildung & Freizeit', '2026-09-07', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (2/10)', 'Bildung & Freizeit', '2026-10-05', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (3/10)', 'Bildung & Freizeit', '2026-11-02', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (4/10)', 'Bildung & Freizeit', '2026-12-07', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (5/10)', 'Bildung & Freizeit', '2027-01-11', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (6/10)', 'Bildung & Freizeit', '2027-02-08', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (7/10)', 'Bildung & Freizeit', '2027-03-01', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (8/10)', 'Bildung & Freizeit', '2027-04-05', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (9/10)', 'Bildung & Freizeit', '2027-05-03', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-1 Offener Treff (10/10)', 'Bildung & Freizeit', '2027-06-07', '17:00 – ca. 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Monatlicher offener Treff in der Villa der Schauspielschule: chillen, erzählen, essen, Teamer kennenlernen.'),
  ('A-2 Fotoreporter – erstes Treffen', 'Bildung & Freizeit', '2026-10-05', '17:00 (ca. 1 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Zeitungsprojekt: Reporter berichten über die Veranstaltungen. 1–2 Folgetermine. Teilnehmer: 1–4. Kostenlos.'),
  ('Kennenlernparty', 'Bildung & Freizeit', '2026-11-06', 'Einlass 16:00', null, 'Erste große gemeinsame Party aller JugendFEIER-Teilnehmer mit DJ und Lichtshow. Wer nach 17:30 kommt, muss von den Eltern „abgegeben“ werden. Karten nur im Vorverkauf.'),
  ('B-1 Vorbereitung Buchenwaldfahrt', 'Bildung & Freizeit', '2027-04-03', 'Sa 11:00 – So 09:30', 'Schauspielschule, Olvenstedter Chaussee 30', 'Übernachtung mit Rollenspielen, Filmen und Gesprächsrunden zur NS-Zeit. Pflicht für B-2 (12–16 J.). Isomatte, Schlafsack mitbringen. Teilnehmer: 20–45. 34 EUR.'),
  ('B-2 Fahrt nach Buchenwald', 'Fahrt', '2027-04-04', '09:30 – ca. 18:00', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Gedenkstätte Buchenwald mit Tonbandführung und Film. Auch Eltern/Verwandte können mit. Ausweis nötig. Teilnehmer: 25–50. 39 EUR.'),
  ('B-3 Berlin – DDR-Museum & Fernsehturm', 'Fahrt', '2027-03-06', '07:45 – ca. 20:00', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Fernsehturm mit VR-Experience, DDR-Museum mit Führung. Ankunft Berlin ca. 10 Uhr, Rückfahrt ca. 18 Uhr ab Rotes Rathaus. Auch für Familien. Teilnehmer: 25–50.'),
  ('C-1 Anime – Lese- und Filmnacht', 'Bildung & Freizeit', '2026-11-20', '19:00 – 09:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Studio-Ghibli-Nacht mit Übernachtung. Abendessen, Frühstück, Mitternachtsüberraschung. Teilnehmer: 8–20.'),
  ('C-2 FIFA Soccer-Night', 'Bildung & Freizeit', '2027-02-12', '19:00 – 09:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'FC27-Turnier auf PS5 mit Übernachtung und Siegerehrung. Zusatztermin Sa 13.02.2027. Teilnehmer: 20–25.'),
  ('C-3 Mariokart-Night', 'Bildung & Freizeit', '2027-02-19', '19:00 – 09:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Mariokart auf der Switch 2 mit Übernachtung und Siegerehrung. Zusatztermin Sa 20.02.2027. Teilnehmer: 8–20.'),
  ('C-4 Nacht der Gesellschaftsspiele', 'Bildung & Freizeit', '2026-12-11', '19:00 – 09:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Brett-, Karten- und Strategiespiele mit Übernachtung. Teilnehmer: 8–20.'),
  ('C-5 Tribute von Panem Filmmarathon', 'Bildung & Freizeit', '2026-11-13', '19:00 – 11:00 (Folgetag)', 'Bürgerhaus, J.-R.-Becher-Straße 57', 'Alle fünf Panem-Filme mit Matratzenlager. Zusatztermin Sa 14.11.2026. Teilnehmer: 20–25.'),
  ('C-6 Harry Potter Filmmarathon', 'Bildung & Freizeit', '2027-01-09', '14:00 – 17:00 (Folgetag)', 'Bürgerhaus, J.-R.-Becher-Straße 57', 'Acht Filme, Häuser-Einteilung, Trivia und trimagisches Turnier. Teilnehmer: 20–25.'),
  ('C-7 Avengers Filmmarathon', 'Bildung & Freizeit', '2026-12-04', '19:00 – 11:00 (Folgetag)', 'Bürgerhaus, J.-R.-Becher-Straße 57', 'Alle vier Avengers-Filme vor dem Kinostart von „Avengers: Doomsday“. Zusatztermin Sa 05.12.2026, ggf. weitere. Teilnehmer: 20–25.'),
  ('C-8 Escape Nacht', 'Bildung & Freizeit', '2027-03-12', '19:00 – 09:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Von Teamern gebauter Escape Room mit Übernachtung. Zusatztermin Sa 13.03.2027. Teilnehmer: 16–25.'),
  ('C-9 Cosplaynacht', 'Bildung & Freizeit', '2027-03-20', '19:00 – 08:30 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Manga, Comics, Cosplay – am nächsten Tag optional mit zur Buchmesse (C-10). Teilnehmer: 8–20.'),
  ('C-10 Buchmesse Leipzig & Manga-Comic-Con', 'Fahrt', '2027-03-21', '08:30 – ca. 18:00', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Jugendprogramm, Lesungen, Comic-Con-Bühne. Auch für Familien. Ausweis nötig. Teilnehmer: 25–45.'),
  ('C-11 Nachwuchsautoren – von der Idee zum Buch', 'Bildung & Freizeit', '2027-03-08', '16:30 (3 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Workshop mit Autorin Anne Herzel. Teilnehmer: 7–15.'),
  ('C-12 Berlin – Dungeon & Madame Tussauds', 'Fahrt', '2027-01-16', '08:30 – ca. 19:30', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Berlin Dungeon und Madame Tussauds, Bummel Unter den Linden. Auch für Familien. Ausweis nötig. Teilnehmer: 30–45.'),
  ('C-13 Disney-Filmmarathon', 'Bildung & Freizeit', '2026-12-12', '17:00 – 17:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Disney-Klassiker mit Insiderwissen von Laurin, Übernachtung. Teilnehmer: 20–25.'),
  ('C-14 Disneyland® Paris', 'Fahrt', '2027-02-02', 'Di 19:00 – Fr 05.02.', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Winterferien-Fahrt: 2 Tage Park (Hopper), 1 Hotelnacht. Personaldokument nötig. 45–55 je Bus, max. 3 Busse (140 TN).'),
  ('D-1 Tanzkurs – Kurs 1 (1/4)', 'Bildung & Freizeit', '2026-11-05', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Standard- und Lateintänze. Wechselschuhe mitbringen. Teilnehmer: 18–22.'),
  ('D-1 Tanzkurs – Kurs 1 (2/4)', 'Bildung & Freizeit', '2026-11-12', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Standard- und Lateintänze. Wechselschuhe mitbringen. Teilnehmer: 18–22.'),
  ('D-1 Tanzkurs – Kurs 1 (3/4)', 'Bildung & Freizeit', '2026-11-19', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Standard- und Lateintänze. Wechselschuhe mitbringen. Teilnehmer: 18–22.'),
  ('D-1 Tanzkurs – Kurs 1 (4/4)', 'Bildung & Freizeit', '2026-11-26', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Standard- und Lateintänze. Wechselschuhe mitbringen. Teilnehmer: 18–22.'),
  ('D-1 Tanzkurs – Kurs 2 (1/4)', 'Bildung & Freizeit', '2027-02-11', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Zusatzkurs – findet nur statt, wenn Kurs 1 ausgelastet ist.'),
  ('D-1 Tanzkurs – Kurs 2 (2/4)', 'Bildung & Freizeit', '2027-02-18', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Zusatzkurs – findet nur statt, wenn Kurs 1 ausgelastet ist.'),
  ('D-1 Tanzkurs – Kurs 2 (3/4)', 'Bildung & Freizeit', '2027-02-25', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Zusatzkurs – findet nur statt, wenn Kurs 1 ausgelastet ist.'),
  ('D-1 Tanzkurs – Kurs 2 (4/4)', 'Bildung & Freizeit', '2027-03-04', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Zusatzkurs – findet nur statt, wenn Kurs 1 ausgelastet ist.'),
  ('D-2 K-Pop-Tanzwochenende', 'Bildung & Freizeit', '2027-02-27', 'Sa 15:00 – So 17:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'K-Pop-Workshop mit Übernachtung. Teilnehmer: 6–16.'),
  ('D-3 Schauspielkurs – Tag 1', 'Bildung & Freizeit', '2027-02-09', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Schnupperkurs Schauspiel & Sprecherziehung (2 Termine). Teilnehmer: 6–14.'),
  ('D-3 Schauspielkurs – Tag 2', 'Bildung & Freizeit', '2027-02-10', '17:00 – 19:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Zweiter Termin des Schauspielkurses.'),
  ('E-1 Präsentationen in 17 Minuten', 'Bildung & Freizeit', '2026-11-09', '16:30 (3 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'PowerPoint-Kurs, eigener Laptop nötig. Weiterer Termin Mo 16.11.2026, falls ausgelastet. Teilnehmer: 7–10.'),
  ('E-2 Glück | Mentale Gesundheit', 'Bildung & Freizeit', '2026-10-23', '16:30 (3 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Workshop zu Glücks- und Motivationsmanagement. Weiterer Termin „Mo 30.10.2026“, falls ausgelastet. Teilnehmer: 10–15.'),
  ('E-3 Social Media | Fake News | In-Game-Käufe', 'Bildung & Freizeit', '2027-01-18', '16:30 (3 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Peer-Scout-Workshop mit Trainer der Verbraucherzentrale. Weiterer Termin Mo 25.01.2027, falls ausgelastet. Teilnehmer: 10–15.'),
  ('E-4 KI-Kurs', 'Bildung & Freizeit', '2027-02-15', '16:30 (3 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Praxis-Workshop zu KI-Tools, eigener Laptop nötig. Weiterer Termin Mo 22.02.2027, falls ausgelastet. Teilnehmer: 7–10.'),
  ('G-1 Liebe, Sexualität … und Aids', 'Bildung & Freizeit', '2027-03-15', '16:30 (ca. 3 Std.)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Offene Gesprächsrunde zur Sexualität. Teilnehmer: 7–20.'),
  ('G-2 Parkour – Tag 1', 'Bildung & Freizeit', '2026-11-03', '17:30 – 19:30', 'Werk4, Brauereistraße 4', 'Parkour-Grundkurs (2 Termine). Ggf. Zusatztermine 17.11. / 24.11.2026. Teilnehmer: 12–30.'),
  ('G-2 Parkour – Tag 2', 'Bildung & Freizeit', '2026-11-10', '17:30 – 19:30', 'Werk4, Brauereistraße 4', 'Zweiter Termin Parkour-Grundkurs.'),
  ('G-3 Beauty-Night', 'Bildung & Freizeit', '2027-01-22', '19:00 – 09:00 (Folgetag)', 'Schauspielschule, Olvenstedter Chaussee 30', 'Maniküre, Masken, Styling mit Übernachtung. Zusatztermin Sa 23.01.2027. Teilnehmer: 8–20.'),
  ('G-4 Sk8ertour', 'Bildung & Freizeit', '2026-10-04', '10:00 – ca. 16:00', 'Sternbrücke', 'Skate-Tour durch Magdeburg. Teilnehmer: 5–15.'),
  ('G-5 Aus Alt mach Neu', 'Bildung & Freizeit', '2027-03-07', '11:00 – ca. 18:00', 'Schauspielschule, Olvenstedter Chaussee 30', 'Upcycling-Workshop (Cropping, Batik, Tie-Dye). Teilnehmer: 5–10.'),
  ('H-1 Tropical Islands', 'Fahrt', '2026-11-22', '07:00 – ca. 21:00', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Badeausflug. Ausweis nötig. Teilnehmer: 25–45.'),
  ('H-2 Dresdner Striezelmarkt', 'Fahrt', '2026-11-28', '10:00 – ca. 22:00', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Weihnachtsmarkt, Ankunft Dresden ca. 13 Uhr. Auch für Familien. Teilnehmer: 22–45.'),
  ('H-3 Heidepark Soltau', 'Fahrt', '2027-04-11', '08:00 – ca. 19:00', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', 'Freizeitpark. Auch für Familien. Ausweis nötig. Teilnehmer: 30–45.'),
  ('Letzte Fete', 'Bildung & Freizeit', '2027-04-16', null, null, 'Abschlussparty mit DJ, ohne Eltern. Karten nur im Vorverkauf. Uhrzeit und Ort stehen nicht im Katalog.'),
  ('Sommerreise Rom – Infotreffen für Eltern', 'Intern', '2027-06-10', '18:00', null, 'Informationstreffen zur Sommerreise S-1.'),
  ('S-1 Sommerreise Italien – Rom', 'Fahrt', '2027-07-11', 'So 19:00 – Di 20.07.', 'Abfahrt Schauspielschule, Olvenstedter Chaussee 30', '10 Tage Rom, Camp mit Bungalows, Ausflug nach Florenz. Personaldokument nötig. 40–45 je Bus, max. 2 Busse (90 TN).'),
  ('S-1 Rom – Wiedersehenstreffen', 'Bildung & Freizeit', '2027-08-22', null, null, 'Wiedersehenstreffen der Rom-Fahrer am letzten Ferientag. 6 EUR.')
) as v(title, type, date, time_text, place, description)
where not exists (
  select 1 from public.events e where e.title = v.title and e.date = v.date::date
);
