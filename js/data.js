/* ==========================================================
   PLATZHALTER-DATEN
   Diese Datei wird später durch Abfragen an Supabase ersetzt
   (Tabellen z. B.: teamer, events, event_assignments, news).
   ========================================================== */
window.APP_DATA = {
  catalogUrl: "https://jugendfeier-magdeburg.de/fileadmin/JUGENDFEIER/PDF-DATEIN/Jugendfeier_Katalog_2027_Online.pdf",

  // Der eingeloggte Teamer (später: supabase.auth + Tabelle "teamer")
  me: {
    id: "t-001",
    firstName: "Max",
    lastName: "Mustermann",
    role: "Teamer · Bildung & Freizeit",
    since: 2023,
    email: "max.mustermann@example.org",
    phone: "0170 0000000",
    shirt: "L",
    skills: ["Erste Hilfe", "Moderation", "Fahrtenbegleitung", "Bühne & Technik"],
  },

  // Alle Veranstaltungen (später: Tabelle "events")
  // assigned = Teamer ist eingeteilt, open = Teamer werden noch gesucht
  events: [
    { id: "e0", title: "Herbst-Fahrt Berlin", type: "Fahrt", date: "2026-10-17", time: "07:00 – 21:00", place: "Abfahrt ZOB Magdeburg", assigned: true, slots: "8/8", task: "Fahrtenbegleitung" },
    { id: "e1", title: "Teamer-Treffen Winter", type: "Intern", date: "2026-12-17", time: "18:00 – 20:00", place: "Vereinsräume, Olvenstedter Chaussee 30", assigned: true, slots: null, task: "Teilnahme" },
    { id: "e2", title: "Kennenlern-Nachmittag", type: "Bildung & Freizeit", date: "2027-01-16", time: "14:00 – 18:00", place: "Magdeburg (Ort folgt)", assigned: true, slots: "6/8", task: "Gruppenleitung" },
    { id: "e3", title: "Bowling & Lasertag", type: "Bildung & Freizeit", date: "2027-01-30", time: "15:00 – 19:00", place: "Magdeburg (Ort folgt)", assigned: false, slots: "3/6", task: "Betreuung" },
    { id: "e4", title: "Kochkurs", type: "Bildung & Freizeit", date: "2027-02-13", time: "10:00 – 14:00", place: "Ort folgt", assigned: true, slots: "4/4", task: "Betreuung" },
    { id: "e5", title: "Fahrt: Freizeitpark", type: "Fahrt", date: "2027-03-20", time: "06:30 – 22:00", place: "Abfahrt ZOB Magdeburg", assigned: false, slots: "5/10", task: "Fahrtenbegleitung" },
    { id: "e6", title: "Generalprobe JugendFEIER", type: "Festveranstaltung", date: "2027-04-23", time: "16:00 – 21:00", place: "Johanniskirche Magdeburg", assigned: true, slots: "20/25", task: "Einlass & Ablauf" },
    { id: "e7", title: "JugendFEIER 2027 – Tag 1", type: "Festveranstaltung", date: "2027-04-24", time: "09:00 – 18:00", place: "Johanniskirche Magdeburg", assigned: true, slots: "38/43", task: "Gästebetreuung" },
    { id: "e8", title: "JugendFEIER 2027 – Tag 2", type: "Festveranstaltung", date: "2027-04-25", time: "09:00 – 18:00", place: "Johanniskirche Magdeburg", assigned: false, slots: "30/43", task: "Gästebetreuung" },
  ],

  // Neuigkeiten (später: Tabelle "news")
  news: [
    { id: "n1", pinned: true, date: "2026-12-10", title: "Der Katalog 2027 ist da!", text: "Alle Termine, Fahrten und Angebote für das JugendFEIER-Jahr 2027 – jetzt online als PDF.", image: "assets/collage.webp", tag: "Katalog" },
    { id: "n2", date: "2026-12-05", title: "Rückblick: JugendFEIER 2025 in Zahlen", text: "8 Veranstaltungstage, 1532 Teilnehmer und 43 Personen hinter den Kulissen – danke an alle Teamer!", image: "assets/zeitung-2025.webp", tag: "Zeitung" },
    { id: "n3", date: "2026-11-28", title: "Erste-Hilfe-Kurs für Teamer", text: "Platzhalter: Für alle Teamer ohne gültigen Nachweis bieten wir im Januar einen Kurs an.", tag: "Schulung" },
    { id: "n4", date: "2026-11-15", title: "Neue Teamer-Shirts", text: "Platzhalter: Bitte trage deine Größe im Profil ein, damit wir richtig bestellen.", tag: "Intern" },
  ],
};
