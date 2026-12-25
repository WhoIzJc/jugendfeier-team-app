# JugendFEIER Magdeburg – Team-App

Mobile-first Web-App (PWA) für Teamer und Mitarbeiter der JugendFEIER Magdeburg.

- **Für dich** – deine kommenden Veranstaltungen
- **Termine** – alle Veranstaltungen, selbst ein- und austragen
- **News** – Neuigkeiten aus dem Verein
- **Profil** – dein Teamer-Profil, bearbeitbar

Ohne Supabase-Zugang läuft die App im **Demo-Modus** mit Platzhalterdaten.

## Online

Die App wird bei jedem Push auf `main` automatisch auf GitHub Pages veröffentlicht:
https://whoizjc.github.io/jugendfeier-team-app/

## Lokal starten

```
node serve.js
```

Danach http://localhost:5173 öffnen.

## Supabase einrichten

1. Auf https://supabase.com ein Projekt anlegen (Region z. B. Frankfurt / `eu-central-1`).
2. Im Dashboard **SQL Editor** öffnen, den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) einfügen und ausführen.
3. Optional: [`supabase/seed.sql`](supabase/seed.sql) ausführen (Beispieltermine und News).
4. Unter **Project Settings → API** die *Project URL* und den *anon/publishable key* kopieren und in [`js/config.js`](js/config.js) eintragen.
   Niemals den `service_role`/`secret`-Key in die App schreiben.

### Anmeldung und Konten

Anmeldung mit **E-Mail + Passwort** – es wird keine E-Mail verschickt.

**Konto erstellen:** Teamer registrieren sich in der App selbst („Konto erstellen“). Neue Konten sehen nichts,
bis ein Admin sie freischaltet (Startseite-Hinweis bzw. *Profil → Verwaltung*).
Dafür in Supabase einstellen – **Authentication → Sign In / Providers → Email**:
- „Allow new users to sign up“: **an**
- „Confirm email“: **aus** (sonst wäre eine Bestätigungs-Mail nötig)

Und einmal [`supabase/update-2-registrierung.sql`](supabase/update-2-registrierung.sql) und danach
[`supabase/update-3-teamer-ohne-konto.sql`](supabase/update-3-teamer-ohne-konto.sql) und
[`supabase/update-4-leitung-und-personen.sql`](supabase/update-4-leitung-und-personen.sql) und
[`supabase/update-5-nur-admins-teilen-ein.sql`](supabase/update-5-nur-admins-teilen-ein.sql) und
[`supabase/update-6-bilder.sql`](supabase/update-6-bilder.sql) im SQL Editor ausführen.

Betreuung ausblenden (z. B. Romreise) und Mindestzahl Teamer: [`supabase/update-7-betreuung.sql`](supabase/update-7-betreuung.sql) ausführen.

Echte Fotos statt Platzhalter: [`supabase/update-8-fotos.sql`](supabase/update-8-fotos.sql) ausführen (optional – die App leitet alte Bildnamen schon selbst um).

**Teamer ohne Konto:** Admins können unter *Profil → Verwaltung* Namen anlegen und diese schon einteilen.
Erstellt die Person später ein Konto, wählt der Admin beim Freischalten ihren Namen aus –
Einteilungen und Admin-Rechte gehen dann auf das Konto über.
Namenslisten (z. B. die Teamerverteilung) gehören **nicht** in dieses öffentliche Repo.

**Passwort vergessen / altes Konto ohne Passwort:** [`supabase/passwort-setzen.sql`](supabase/passwort-setzen.sql) im SQL Editor ausführen (E-Mail und Passwort vorher eintragen).

### Admins

Admins dürfen Termine und News anlegen und andere Teamer einteilen. Im **Table Editor** in der Tabelle `teamer` bei der Person `is_admin` auf `true` setzen.
Admins sehen in der App zusätzlich „+ Neuer Termin“ / „+ Neuer Beitrag“ sowie bei jedem Termin bzw. Beitrag „Bearbeiten“, „Einteilen“ und „Löschen“.

## Datenbank

| Tabelle | Inhalt |
|---|---|
| `teamer` | Profil je Login (Name, Telefon, T-Shirt, Qualifikationen, Admin-Flag) |
| `events` | Veranstaltungen (Datum, Zeit, Ort, Aufgabe, benötigte Teamer) |
| `event_assignments` | Wer ist wo eingeteilt |
| `news` | Neuigkeiten (angepinnt, Bild, Text) |

Row Level Security: nur eingeloggte Teamer sehen Daten, jeder darf nur sich selbst ein-/austragen und sein eigenes Profil ändern.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst, Kopfzeile, untere Navigation |
| `css/styles.css` | Design (Orange `#EC7420` aus dem Logo, Blau `#0055A5` der Website) |
| `js/config.js` | Supabase-Zugang |
| `js/api.js` | Datenschicht: Supabase oder Demo |
| `js/app.js` | Seiten, Navigation, Login |
| `js/data.js` | Platzhalterdaten für den Demo-Modus, Katalog-Link |
| `supabase/` | Datenbankschema und Beispieldaten |
