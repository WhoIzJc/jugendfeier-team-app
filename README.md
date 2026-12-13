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
5. Unter **Authentication → URL Configuration** die *Site URL* auf `https://whoizjc.github.io/jugendfeier-team-app/` setzen
   (lokal `http://localhost:5173`, später die Hosting-Adresse) und sie bei *Redirect URLs* eintragen.
6. **Authentication → Sign In / Providers**: „Allow new users to sign up“ ausschalten – so können sich nur eingeladene Teamer anmelden.

### Anmelde-Code in der E-Mail

Die App meldet per **Code** an (nicht per Link), damit es auch in der App auf dem Home-Bildschirm klappt.
Dafür muss der Code in den E-Mail-Vorlagen stehen: **Authentication → Emails → Templates**, bei **Magic Link** *und* **Confirm sign up** den Inhalt ersetzen durch:

```html
<h2>Dein Anmelde-Code für die JugendFEIER Team-App</h2>
<p>Gib diesen Code in der App ein:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>Der Code gilt nur kurz und nur einmal.</p>
```

### Teamer hinzufügen

**Authentication → Users → Invite user** und die E-Mail-Adresse eintragen. Beim ersten Login wird automatisch ein Profil in der Tabelle `teamer` angelegt.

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
