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
5. **Authentication → Sign In / Providers**: „Allow new users to sign up“ ausschalten – so können sich nur Teamer anmelden, die ihr selbst anlegt.

### Anmeldung: E-Mail + Passwort

Es wird keine E-Mail verschickt – also kein SMTP und keine Mail-Vorlagen nötig.

**Neuen Teamer anlegen:** **Authentication → Users → Add user → Create new user**,
E-Mail und Start-Passwort eintragen, **Auto Confirm User** anhaken. Das Start-Passwort der Person mitteilen;
in der App unter *Profil → Passwort ändern* kann sie es selbst ändern. Beim ersten Login wird automatisch ein Profil in der Tabelle `teamer` angelegt.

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
