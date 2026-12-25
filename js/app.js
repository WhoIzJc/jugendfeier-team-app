/* ==========================================================
   JugendFEIER Team-App – Seiten, Navigation, Login
   #/start · #/veranstaltungen · #/neuigkeiten · #/profil
   Daten kommen aus js/api.js (Supabase oder Demo).
   ========================================================== */
(function () {
  const CATALOG = window.APP_DATA.catalogUrl;
  const view = document.getElementById("view");
  let D = null; // { me, events, news }

  const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
  const MONTHS_LONG = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const WEEKDAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

  const ICON = {
    clock: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.4 3.5 2.1-.8 1.3L11 13V6h2v6.4Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 3v2h10V5H7Zm0 4v2h10V9H7Zm0 4v2h6v-2H7Z"/></svg>',
    arrow: '<svg class="arrow" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6-1.4-1.4 4.6-4.6-4.6-4.6L9 6Z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6-1.4-1.4 4.6-4.6-4.6-4.6L9 6Z"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 7h14v11H5V9Z"/></svg>',
    news: '<svg viewBox="0 0 24 24"><path d="M4 4h13v3h3v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4Zm3 3v4h7V7H7Zm0 6v1.5h7V13H7Zm0 2.5V17h5v-1.5H7Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M3 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 0-2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18v14H3V5Zm2 2v.5l7 4.5 7-4.5V7H5Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8Z"/></svg>',
    shirt: '<svg viewBox="0 0 24 24"><path d="M8 3 2 6l2 5 3-1v11h10V10l3 1 2-5-6-3a3 3 0 0 1-8 0Z"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2Z"/></svg>',
    logout: '<svg viewBox="0 0 24 24"><path d="M10 3H4v18h6v-2H6V5h4V3Zm6 4-1.4 1.4 2.6 2.6H9v2h8.2l-2.6 2.6L16 17l5-5-5-5Z"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M6 2h8l6 6v14H6V2Zm7 1.5V9h5.5L13 3.5Z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m9 16.2-3.5-3.5L4 14.2l5 5 11-11-1.5-1.4L9 16.2Z"/></svg>',
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const parse = (iso) => new Date(iso + "T00:00:00");
  const daysUntil = (iso) => Math.round((parse(iso) - today()) / 86400000);
  const fmtLong = (iso) => { const d = parse(iso); return `${WEEKDAYS[d.getDay()]}, ${d.getDate()}. ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtShort = (iso) => { const d = parse(iso); return `${d.getDate()}. ${MONTHS_LONG[d.getMonth()]}`; };
  const upcoming = () => D.events.filter((e) => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const mine = () => upcoming().filter((e) => e.assigned);
  const isAdmin = () => Boolean(D && D.me.isAdmin);
  const pendingCount = () => (isAdmin() ? D.teamers.filter((t) => t.hasAccount && !t.approved && t.active).length : 0);
  const person = (id) => D.teamers.find((t) => t.id === id);
  const firstNameOf = (id) => { const t = person(id); return t ? t.firstName || t.name : "Unbekannt"; };
  const isPast = (e) => daysUntil(e.date) < 0;
  // wie viele Teamer bis zur Mindestzahl noch fehlen (needed = Mindestzahl)
  const missing = (e) => (e.needed && !e.teamHidden ? Math.max(0, e.needed - (e.team || []).length) : 0);
  // Leitung zuerst, dann alphabetisch
  const teamSorted = (e) => [...e.team].sort((x, y) => (y === e.lead) - (x === e.lead) || nameOf(x).localeCompare(nameOf(y), "de"));
  const TYPES = ["Intern", "Bildung & Freizeit", "Fahrt", "Festveranstaltung"];
  // Bilder für Termine (assets/events/) – Fotos und gestaltete Bilder
  const IMAGES = [
    ["fete.webp", "Fete / Party"], ["letzte-fete.png", "Letzte Fete"], ["feier.webp", "Festveranstaltung"], ["team.webp", "Team / Intern"],
    ["tropical-islands.webp", "Tropical Islands"], ["italien.webp", "Italien / Rom"], ["disneyland.webp", "Disneyland Paris"],
    ["berlin-ddr.webp", "Berlin – DDR-Museum"], ["berlin-dungeon.webp", "Berlin – Dungeon & Tussauds"],
    ["buchenwald.webp", "Fahrt nach Buchenwald"], ["buchenwald-vorbereitung.png", "Vorbereitung Buchenwald"],
    ["anime.png", "Anime"], ["fifa.webp", "FIFA"], ["mariokart.webp", "Mario Kart"], ["gesellschaftsspiele.webp", "Gesellschaftsspiele"],
    ["avengers.png", "Avengers"], ["cosplay.webp", "Cosplay"], ["buchmesse.webp", "Buchmesse"], ["tanzkurs.webp", "Tanzkurs"],
    ["kpop.webp", "K-Pop"], ["beauty-night.webp", "Beauty-Night"], ["sk8ertour.webp", "Sk8ertour"], ["alt-zu-neu.png", "Aus Alt mach Neu"],
    ["offener-treff.webp", "Offener Treff"], ["laptops.webp", "Laptop-Kurs (KI, Präsentieren)"], ["parkour.webp", "Parkour / Sport"],
    ["schauspiel.webp", "Schauspiel"], ["harry-potter.webp", "Filmnacht (Zauberei)"],
    ["fotoreporter.svg", "Fotoreporter"], ["nachwuchsautoren.svg", "Schreiben"], ["disney-filme.svg", "Filmnacht (Schloss)"],
    ["panem.svg", "Filmnacht (Bogen)"], ["escape.svg", "Escape Room"], ["glueck.svg", "Glück"], ["social-media.svg", "Social Media"],
    ["liebe.svg", "Aufklärung"], ["striezelmarkt.svg", "Weihnachtsmarkt"], ["heidepark.svg", "Heide Park"], ["halloween.svg", "Halloween"],
    ["standard.svg", "JugendFEIER allgemein"],
  ];
  // Alte Bildnamen (noch in der Datenbank) → neue Fotos
  const IMG_ALIAS = {
    "intern.svg": "team.webp", "offener-treff.svg": "offener-treff.webp", "ddr-museum.svg": "berlin-ddr.webp", "disneyland.svg": "disneyland.webp",
    "praesentation.svg": "laptops.webp", "ki-kurs.svg": "laptops.webp", "parkour.svg": "parkour.webp", "schauspiel.svg": "schauspiel.webp",
    "harry-potter.svg": "harry-potter.webp", "tanzkurs.png": "tanzkurs.webp", "beauty-night.png": "beauty-night.webp",
    "buchenwald-fahrt.png": "buchenwald.webp", "mariokart.png": "mariokart.webp", "fifa.png": "fifa.webp",
    "gesellschaftsspiele.png": "gesellschaftsspiele.webp", "cosplay.png": "cosplay.webp", "buchmesse.png": "buchmesse.webp",
  };
  // Foto-Galerien (assets/gallery/<Ordner>/01.webp …, Vorschau 01-t.webp) – je Termin-Bild
  const GALLERY = {
    "italien.webp": ["rom", 14], "disneyland.webp": ["disneyland", 6], "berlin-dungeon.webp": ["berlin-dungeon", 6],
    "fete.webp": ["fete", 7], "letzte-fete.png": ["fete", 7], "tanzkurs.webp": ["tanzkurs", 3], "tropical-islands.webp": ["tropical-islands", 2],
    "mariokart.webp": ["mariokart", 2], "gesellschaftsspiele.webp": ["gesellschaftsspiele", 2], "cosplay.webp": ["cosplay", 2],
    "buchmesse.webp": ["cosplay", 2], "buchenwald.webp": ["buchenwald", 2], "feier.webp": ["feier", 2], "sk8ertour.webp": ["sk8ertour", 2],
  };
  const imgName = (f) => IMG_ALIAS[f] || f;
  const imgSrc = (e) => e.image ? (/^https?:/.test(e.image) || e.image.includes("/") ? e.image : "assets/events/" + imgName(e.image)) : "assets/events/standard.svg";
  const galleryOf = (e) => {
    const g = GALLERY[imgName(e.image || "standard.svg")];
    return g ? Array.from({ length: g[1] }, (_, i) => `assets/gallery/${g[0]}/${String(i + 1).padStart(2, "0")}`) : [];
  };
  const nameOf = (id) => (D.teamers.find((t) => t.id === id) || {}).name || "Unbekannt";
  const initials = (m) => ((m.firstName[0] || "") + (m.lastName[0] || "")).toUpperCase() || "?";

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function catalogBanner() {
    return `
      <a class="catalog" href="${esc(CATALOG)}" target="_blank" rel="noopener">
        <div class="cat-icon">${ICON.book}</div>
        <div><b>Katalog 2027</b><small>Alle Angebote & Termine als PDF</small></div>
        ${ICON.arrow}
      </a>`;
  }

  function eventCard(e) {
    const d = parse(e.date);
    const past = isPast(e);
    const blue = e.type === "Festveranstaltung" ? " blue" : "";
    const status = past
      ? (e.assigned ? '<span class="tag green">Warst dabei</span>' : "")
      : e.assigned ? '<span class="tag green">Eingeteilt</span>' : "";
    const hide = e.teamHidden;
    const noLead = !past && !e.lead && !hide ? '<span class="tag red">Leitung fehlt</span>' : "";
    const short = !past ? missing(e) : 0;
    const need = hide ? (isAdmin() ? '<span class="tag">🔒 Betreuung verborgen</span>' : "")
      : short ? `<span class="tag red">Noch ${short} Teamer fehl${short === 1 ? "t" : "en"}</span>`
      : e.slots ? `<span class="tag blue">${esc(e.slots)} Teamer</span>` : "";
    const names = hide ? [] : teamSorted(e).map((id) => (id === e.lead ? `<b>${esc(firstNameOf(id))}</b>` : esc(firstNameOf(id))));
    const shown = names.length > 7 ? names.slice(0, 6).join(", ") + ` +${names.length - 6}` : names.join(", ");
    return `
      <div class="event-wrap">
      ${isAdmin() ? `<button class="card-edit" data-action="edit-event" data-id="${esc(e.id)}" aria-label="Termin bearbeiten">✎ Bearbeiten</button>` : ""}
      <button class="event has-img${blue}${past ? " past" : ""}" data-event="${esc(e.id)}">
        <img class="event-img" src="${esc(imgSrc(e))}" alt="" loading="lazy">
        <div class="date-chip"><span class="d">${d.getDate()}</span><span class="m">${MONTHS[d.getMonth()]}</span></div>
        <div class="event-body">
          <h3>${esc(e.title)}</h3>
          <div class="meta">${WEEKDAYS[d.getDay()]} · ${esc(e.time)}</div>
          <div class="meta">${esc(e.place)}</div>
          ${names.length ? `<div class="meta team-line">👥 ${shown}</div>` : ""}
          <div class="tags">${hide ? "" : status}${noLead}<span class="tag">${esc(e.type)}</span>${need}</div>
        </div>
      </button>
      </div>`;
  }

  function demoNote() {
    return API.live ? "" : `<div class="placeholder-note"><b>Demo-Modus:</b> Es werden Platzhalterdaten angezeigt. Trage in <code>js/config.js</code> deine Supabase-Daten ein, um echte Daten zu nutzen.</div>`;
  }

  /* ---------------- Seiten ---------------- */

  // 1) Deine kommenden Veranstaltungen
  function pageStart() {
    const list = mine();
    const next = list[0];
    const rest = list.slice(1, 4);
    const n = next ? daysUntil(next.date) : 0;
    const countdown = !next ? "" : n === 0 ? "Heute!" : n === 1 ? "Morgen" : `Noch ${n} Tage`;
    const allCount = upcoming().length;

    return `
      <h1 class="page-title">Hallo ${esc(D.me.firstName || "Teamer")}! <em>👋</em></h1>
      <p class="page-lead">Deine kommenden Veranstaltungen auf einen Blick.</p>
      ${pendingCount() ? `<button class="admin-alert" data-action="manage-teamer">${ICON.bell}<span><b>${pendingCount()} neue${pendingCount() === 1 ? "r" : ""} Teamer wartet auf Freischaltung</b><small>Tippen zum Freischalten</small></span></button>` : ""}

      ${next ? `
      <section class="hero">
        <div class="hero-kicker">Dein nächster Einsatz</div>
        <h3>${esc(next.title)}</h3>
        <div>${esc(next.task)}</div>
        <div class="hero-meta">
          <span>${ICON.cal}${fmtLong(next.date)}</span>
          ${next.time ? `<span>${ICON.clock}${esc(next.time)}</span>` : ""}
          ${next.place ? `<span>${ICON.pin}${esc(next.place)}</span>` : ""}
        </div>
        <span class="hero-countdown">${countdown}</span>
        <div class="hero-actions">
          <button class="btn btn-white" data-event="${esc(next.id)}">Details</button>
          <button class="btn btn-ghost" data-placeholder="Kalender-Export">In Kalender</button>
        </div>
      </section>` : `<div class="empty">Du bist aktuell für keine Veranstaltung eingeteilt.<br><a class="link-btn" href="#/veranstaltungen">Termine ansehen</a></div>`}

      <div class="section-head"><h2>Danach</h2><a class="link-btn" href="#/veranstaltungen">Alle Termine</a></div>
      <div class="list">${rest.length ? rest.map(eventCard).join("") : '<div class="empty">Keine weiteren Einsätze.</div>'}</div>

      <div class="quick">
        <a class="quick-tile" href="#/veranstaltungen"><span class="qi">${ICON.cal}</span><span><b>Alle Termine</b><small>${allCount} kommende Termine</small></span></a>
        <a class="quick-tile blue" href="#/neuigkeiten"><span class="qi">${ICON.news}</span><span><b>Neuigkeiten</b><small>${D.news.length} Beiträge</small></span></a>
      </div>

      ${catalogBanner()}
      ${demoNote()}
    `;
  }

  // 2) Veranstaltungen
  let filter = "Alle";
  function pageEvents() {
    if (filter === "Offen") filter = "Alle";
    const types = ["Alle", ...new Set(D.events.map((e) => e.type))];
    let list = upcoming();
    if (filter !== "Alle") list = list.filter((e) => e.type === filter);
    let past = D.events.filter(isPast).sort((x, y) => y.date.localeCompare(x.date));
    if (filter !== "Alle") past = past.filter((e) => e.type === filter);

    const groups = {};
    list.forEach((e) => {
      const d = parse(e.date);
      const key = `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
      (groups[key] = groups[key] || []).push(e);
    });

    return `
      <h1 class="page-title">Veranstaltungen</h1>
      <p class="page-lead">Alle Termine des Vereins – wer dabei ist und wer leitet.</p>
      ${isAdmin() ? `<button class="btn btn-primary btn-block admin-add" data-action="new-event">+ Neuer Termin</button>` : ""}
      <div class="chips">
        ${types.map((t) => `<button class="chip${t === filter ? " active" : ""}" data-filter="${esc(t)}">${esc(t)}</button>`).join("")}
      </div>
      ${Object.keys(groups).length
        ? Object.entries(groups).map(([m, evs]) => `<div class="month-label">${m}</div><div class="list">${evs.map(eventCard).join("")}</div>`).join("")
        : '<div class="empty">Keine Veranstaltungen für diesen Filter.</div>'}
      ${past.length ? `
        <details class="past-block">
          <summary>Vergangene Termine (${past.length})</summary>
          <div class="list">${past.map(eventCard).join("")}</div>
        </details>` : ""}
      ${catalogBanner()}
    `;
  }

  // 3) Neuigkeiten
  function pageNews() {
    if (!D.news.length) {
      return `<h1 class="page-title">Neuigkeiten</h1>${isAdmin() ? `<button class="btn btn-primary btn-block admin-add" data-action="new-news">+ Neuer Beitrag</button>` : ""}<div class="empty">Noch keine Beiträge.</div>${catalogBanner()}`;
    }
    const [feature, ...rest] = [...D.news].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date));
    return `
      <h1 class="page-title">Neuigkeiten</h1>
      <p class="page-lead">Infos aus dem Verein und dem Team.</p>
      ${isAdmin() ? `<button class="btn btn-primary btn-block admin-add" data-action="new-news">+ Neuer Beitrag</button>` : ""}

      <article class="news-feature" data-news="${esc(feature.id)}">
        ${feature.image ? `<img src="${esc(feature.image)}" alt="">` : ""}
        <div class="nf-body">
          <span class="tag orange">${feature.pinned ? "📌 " : ""}${esc(feature.tag)}</span>
          <h3>${esc(feature.title)}</h3>
          <p>${esc(feature.text)}</p>
          ${/katalog/i.test(feature.tag + feature.title) ? `<div style="margin-top:14px"><a class="btn btn-primary" href="${esc(CATALOG)}" target="_blank" rel="noopener">${ICON.book} Katalog öffnen</a></div>` : ""}
        </div>
      </article>

      ${rest.length ? `<div class="section-head"><h2>Weitere Beiträge</h2></div>` : ""}
      <div class="list">
        ${rest.map((n) => `
          <button class="news-item" data-news="${esc(n.id)}">
            ${n.image ? `<img class="news-thumb" src="${esc(n.image)}" alt="">` : `<div class="news-thumb">${ICON.news}</div>`}
            <div>
              <div class="news-date">${fmtShort(n.date)} · ${esc(n.tag)}</div>
              <h3>${esc(n.title)}</h3>
              <p>${esc(n.text)}</p>
            </div>
          </button>`).join("")}
      </div>
    `;
  }

  // 4) Dein Teamer-Profil
  function pageProfile() {
    const m = D.me;
    const assigned = D.events.filter((e) => e.assigned);
    const past = assigned.filter((e) => daysUntil(e.date) < 0).length;
    const planned = assigned.length - past;
    const trips = assigned.filter((e) => e.type === "Fahrt").length;
    const row = (icon, label, value, attrs) => `
      <button class="panel-row" ${attrs}>
        <span class="pi">${icon}</span>
        <span class="pl"><small>${esc(label)}</small><span>${esc(value)}</span></span>
        ${ICON.chev}
      </button>`;
    return `
      <section class="profile-head">
        <div class="avatar">${esc(initials(m))}</div>
        <h2>${esc(m.firstName)} ${esc(m.lastName)}</h2>
        <div class="role">${esc(m.role)} · dabei seit ${esc(m.since)}</div>
        ${m.isAdmin ? '<span class="tag blue" style="margin-top:8px;display:inline-block">Admin</span>' : ""}
        <div class="stats">
          <div class="stat"><b>${past}</b><small>Einsätze</small></div>
          <div class="stat"><b>${planned}</b><small>Geplant</small></div>
          <div class="stat"><b>${trips}</b><small>Fahrten</small></div>
        </div>
        <div style="margin-top:16px"><button class="btn btn-outline btn-block" data-action="edit-profile">Profil bearbeiten</button></div>
      </section>

      <div class="section-head"><h2>Kontakt</h2></div>
      <div class="panel">
        ${row(ICON.mail, "E-Mail (Login)", m.email, 'data-placeholder="E-Mail ändern"')}
        ${row(ICON.phone, "Telefon", m.phone || "– noch nicht eingetragen –", 'data-action="edit-profile"')}
      </div>

      <div class="section-head"><h2>Qualifikationen</h2></div>
      <div class="skills">${m.skills.length
        ? m.skills.map((s) => `<span class="tag orange" style="font-size:13px;padding:6px 12px">${esc(s)}</span>`).join("")
        : '<span class="tag">Noch keine eingetragen</span>'}</div>

      <div class="section-head"><h2>Einstellungen</h2></div>
      <div class="panel">
        ${row(ICON.bell, "Benachrichtigungen", "Push & E-Mail", 'data-placeholder="Benachrichtigungen"')}
        ${row(ICON.doc, "Dokumente", "Führungszeugnis, Juleica …", 'data-placeholder="Dokumente"')}
        ${isAdmin() ? row(ICON.check, "Verwaltung", `Teamer freischalten${pendingCount() ? ` (${pendingCount()} wartend)` : ""}`, 'data-action="manage-teamer"') : ""}
        ${API.live ? row(ICON.doc, "Passwort", "Passwort ändern", 'data-action="change-password"') : ""}
        ${API.live ? row(ICON.logout, "Konto", "Abmelden", 'data-action="logout"') : ""}
      </div>
      ${demoNote()}
    `;
  }

  // Login bzw. Konto erstellen (nur im Live-Modus ohne Sitzung)
  let loginMode = "login";
  function pageLogin() {
    const reg = loginMode === "register";
    return `
      <div class="login">
        <div class="login-lino"><img src="assets/lino/lino-hallo.png" alt="Lino"><span class="lino-say">${reg ? "Schön, dass du dabei bist!" : "Hey! Schön, dich zu sehen."}</span></div>
        <h1 class="page-title">Jugend<em>FEIER</em> Team</h1>
        <div class="seg">
          <button class="seg-btn${reg ? "" : " active"}" data-action="mode-login">Anmelden</button>
          <button class="seg-btn${reg ? " active" : ""}" data-action="mode-register">Konto erstellen</button>
        </div>
        ${reg ? `
        <p class="page-lead">Erstelle dein Teamer-Konto. Ein Admin schaltet es danach frei.</p>
        <form id="register-form" class="form">
          <div class="form-row">
            <label>Vorname<input name="firstName" required autocomplete="given-name"></label>
            <label>Nachname<input name="lastName" required autocomplete="family-name"></label>
          </div>
          <label>E-Mail<input type="email" name="email" required autocomplete="username" placeholder="vorname@beispiel.de"></label>
          <label>Passwort <small>(mindestens 8 Zeichen)</small><input type="password" name="pw" minlength="8" required autocomplete="new-password"></label>
          <label>Passwort wiederholen<input type="password" name="pw2" minlength="8" required autocomplete="new-password"></label>
          <button class="btn btn-primary btn-block" type="submit">Konto erstellen</button>
        </form>` : `
        <p class="page-lead">Melde dich mit deiner E-Mail-Adresse und deinem Passwort an.</p>
        <form id="login-form" class="form">
          <label>E-Mail<input type="email" name="email" required autocomplete="username" placeholder="vorname@beispiel.de"></label>
          <label>Passwort<input type="password" name="password" required autocomplete="current-password"></label>
          <button class="btn btn-primary btn-block" type="submit">Anmelden</button>
        </form>
        <p class="login-hint">Passwort vergessen? Wende dich an das Team der JugendFEIER.</p>`}
      </div>`;
  }

  // Angemeldet, aber noch nicht freigeschaltet
  function pagePending() {
    return `
      <div class="login">
        <div class="login-lino"><img src="assets/lino/lino-liegt-schlaeft.png" alt="Lino"><span class="lino-say">Ich warte mit dir …</span></div>
        <h1 class="page-title">Fast geschafft, ${esc(D.me.firstName || "")}!</h1>
        <p class="page-lead">Dein Konto (${esc(D.me.email)}) ist erstellt und wartet auf die Freischaltung durch das JugendFEIER-Team. Danach siehst du hier alle Termine und Neuigkeiten.</p>
        <button class="btn btn-primary btn-block" data-action="recheck">Neu prüfen</button>
        <button class="btn btn-outline btn-block" data-action="logout" style="margin-top:10px">Abmelden</button>
      </div>`;
  }

  /* ---------------- Sheets (Detail / Formular) ---------------- */
  function openSheet(html) {
    closeSheet();
    const bd = document.createElement("div");
    bd.className = "sheet-backdrop";
    bd.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    bd.addEventListener("click", (ev) => { if (ev.target === bd || ev.target.closest("[data-close]")) closeSheet(); });
    document.body.appendChild(bd);
    return bd;
  }
  function closeSheet() { document.querySelector(".sheet-backdrop")?.remove(); }

  function openEvent(id) {
    const e = D.events.find((x) => x.id === id);
    if (!e) return;
    const past = daysUntil(e.date) < 0;
    const hide = e.teamHidden;
    const short = past ? 0 : missing(e);
    const gallery = galleryOf(e);
    const bd = openSheet(`
      <img class="sheet-img${gallery.length ? " zoomable" : ""}" src="${esc(imgSrc(e))}" alt=""${gallery.length ? ' data-gallery="0"' : ""}>
      ${gallery.length ? `<div class="gallery" aria-label="Fotos">
        ${gallery.map((g, i) => `<button class="gallery-thumb" data-gallery="${i}" aria-label="Foto ${i + 1} von ${gallery.length}"><img src="${g}-t.webp" alt="" loading="lazy"></button>`).join("")}
      </div>
      <p class="gallery-note">${gallery.length} Fotos von früheren Fahrten und Veranstaltungen · tippen zum Vergrößern</p>` : ""}
      <div class="tags" style="margin:0 0 8px">${e.assigned && !hide ? '<span class="tag green">Du bist eingeteilt</span>' : ""}<span class="tag">${esc(e.type)}</span></div>
      <h2>${esc(e.title)}</h2>
      ${isAdmin() ? `<div class="admin-bar admin-top">
        <button class="btn btn-outline" data-action="edit-event" data-id="${esc(e.id)}">Bearbeiten</button>
        <button class="btn btn-outline" data-action="team-event" data-id="${esc(e.id)}">Einteilen</button>
        <button class="btn btn-danger" data-action="delete-event" data-id="${esc(e.id)}">Löschen</button>
      </div>` : ""}
      <dl>
        <dt>Datum</dt><dd>${fmtLong(e.date)}</dd>
        ${e.time ? `<dt>Zeit</dt><dd>${esc(e.time)}</dd>` : ""}
        ${e.place ? `<dt>Ort</dt><dd>${esc(e.place)}</dd>` : ""}
        ${e.task ? `<dt>Aufgabe</dt><dd>${esc(e.task)}</dd>` : ""}
        ${hide ? "" : e.needed ? `<dt>Besetzung</dt><dd>${e.team.length} von mind. ${e.needed} Teamern${short ? ` · <span class="tag red">noch ${short} fehl${short === 1 ? "t" : "en"}</span>` : ""}</dd>` : e.slots ? `<dt>Besetzung</dt><dd>${esc(e.slots)} Teamer</dd>` : ""}
        ${hide ? "" : `<dt>Leitung</dt><dd>${e.lead ? esc(nameOf(e.lead)) : past ? "–" : '<span class="tag red">fehlt noch</span>'}</dd>`}
      </dl>
      <p style="color:var(--muted);font-size:14px;margin:0;white-space:pre-line">${esc(e.description || "Weitere Infos zu Ablauf, Treffpunkt und Packliste folgen.")}</p>
      ${hide ? (isAdmin() ? '<p class="hint-muted">🔒 Wer hier betreut, ist für alle ausgeblendet. Über „Einteilen“ kannst du trotzdem Leute eintragen.</p>' : "")
        : e.team && e.team.length
        ? `<div class="team-list"><b>Eingetragen (${e.team.length})</b><div class="skills">${teamSorted(e).map((id) => `<span class="tag${id === D.me.id ? " green" : ""}${id === e.lead ? " lead" : ""}">${esc(nameOf(id))}${id === e.lead ? " · Leitung" : ""}</span>`).join("")}</div></div>`
        : '<div class="team-list"><b>Eingetragen</b><p style="margin:6px 0 0;color:var(--muted);font-size:14px">Noch niemand.</p></div>'}
      <button class="btn btn-outline btn-block" data-close style="margin-top:14px">Schließen</button>`);
    if (gallery.length) bd.addEventListener("click", (ev) => {
      const g = ev.target.closest("[data-gallery]");
      if (g) openLightbox(gallery, +g.dataset.gallery);
    });
  }

  // Vollbild-Galerie: wischen (Handy) oder Pfeile/Tasten (PC)
  function openLightbox(list, start) {
    document.querySelector(".lightbox")?.remove();
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = `
      <div class="lb-track">${list.map((g) => `<div class="lb-slide"><img src="${g}.webp" alt="" loading="lazy" decoding="async"></div>`).join("")}</div>
      <div class="lb-count"></div>
      <button class="lb-close" aria-label="Schließen">✕</button>
      ${list.length > 1 ? `<button class="lb-nav lb-prev" aria-label="Vorheriges Foto">‹</button><button class="lb-nav lb-next" aria-label="Nächstes Foto">›</button>` : ""}`;
    document.body.appendChild(lb);
    const track = lb.querySelector(".lb-track"), count = lb.querySelector(".lb-count");
    const cur = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i, smooth = true) => track.scrollTo({ left: Math.max(0, Math.min(list.length - 1, i)) * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
    const upd = () => { count.textContent = `${cur() + 1} / ${list.length}`; };
    track.addEventListener("scroll", upd, { passive: true });
    requestAnimationFrame(() => { go(start, false); upd(); });
    const close = () => { lb.remove(); document.removeEventListener("keydown", key, true); };
    const key = (ev) => {
      if (ev.key === "Escape") { ev.stopPropagation(); close(); }
      if (ev.key === "ArrowRight") go(cur() + 1);
      if (ev.key === "ArrowLeft") go(cur() - 1);
    };
    document.addEventListener("keydown", key, true); // vor dem Escape des Sheets
    lb.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (ev.target.closest(".lb-close") || ev.target.classList.contains("lb-slide")) close();
      else if (ev.target.closest(".lb-prev")) go(cur() - 1);
      else if (ev.target.closest(".lb-next")) go(cur() + 1);
    });
  }

  function openNews(id) {
    const n = D.news.find((x) => x.id === id);
    if (!n) return;
    openSheet(`
      ${n.image ? `<img src="${esc(n.image)}" alt="" style="border-radius:14px;margin-bottom:14px;max-height:220px;width:100%;object-fit:cover">` : ""}
      <div class="news-date">${fmtShort(n.date)} · ${esc(n.tag)}</div>
      <h2 style="margin:4px 0 10px">${esc(n.title)}</h2>
      <p style="line-height:1.5;white-space:pre-line">${esc(n.text)}</p>
      ${isAdmin() ? `<div class="admin-bar">
        <button class="btn btn-outline" data-action="edit-news" data-id="${esc(n.id)}">Bearbeiten</button>
        <button class="btn btn-danger" data-action="delete-news" data-id="${esc(n.id)}">Löschen</button>
      </div>` : ""}
      <button class="btn btn-outline btn-block" data-close style="margin-top:12px">Schließen</button>`);
  }

  function openProfileForm() {
    const m = D.me;
    const bd = openSheet(`
      <h2>Profil bearbeiten</h2>
      <form id="profile-form" class="form" style="margin-top:14px">
        <div class="form-row">
          <label>Vorname<input name="firstName" value="${esc(m.firstName)}" required></label>
          <label>Nachname<input name="lastName" value="${esc(m.lastName)}"></label>
        </div>
        <label>Telefon<input name="phone" type="tel" value="${esc(m.phone)}" autocomplete="tel"></label>
        <label>Qualifikationen <small>(mit Komma trennen)</small><input name="skills" value="${esc(m.skills.join(", "))}" placeholder="z. B. Erste Hilfe, Juleica"></label>
        <div class="sheet-actions">
          <button class="btn btn-outline" type="button" data-close>Abbrechen</button>
          <button class="btn btn-primary" type="submit">Speichern</button>
        </div>
      </form>`);
    bd.querySelector("form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = new FormData(ev.target);
      const p = {
        firstName: f.get("firstName").trim(),
        lastName: f.get("lastName").trim(),
        phone: f.get("phone").trim(),
        skills: f.get("skills").split(",").map((s) => s.trim()).filter(Boolean),
      };
      await run(() => API.updateProfile(p), "Profil gespeichert");
    });
  }

  function personRow(t) {
    const tags = [
      t.id === D.me.id ? '<span class="tag green">Du</span>' : "",
      t.isAdmin ? '<span class="tag blue">Admin</span>' : "",
      t.over18 ? '<span class="tag">18+</span>' : '<span class="tag orange">U18</span>',
    ].join("");
    return `
      <button class="panel-row person-row" data-action="person" data-id="${esc(t.id)}">
        <span class="pl"><span>${esc(t.name)}</span><small>${t.hasAccount ? esc(t.email) : "noch kein Konto"}</small></span>
        <span class="tags">${tags}</span>${ICON.chev}
      </button>`;
  }

  function openTeamerAdmin() {
    const byName = (x, y) => x.name.localeCompare(y.name, "de");
    const pending = D.teamers.filter((t) => t.hasAccount && !t.approved && t.active).sort(byName);
    const team = D.teamers.filter((t) => t.active && (t.approved || !t.hasAccount)).sort(byName);
    const gone = D.teamers.filter((t) => !t.active).sort(byName);
    const names = D.teamers.filter((t) => !t.hasAccount && t.active).sort(byName);
    const guess = (t) => names.find((n) => n.firstName && n.firstName.toLowerCase() === (t.firstName || "").toLowerCase());
    openSheet(`
      <h2>Teamer verwalten</h2>
      ${pending.length ? `
        <h3 class="sheet-sub">Warten auf Freischaltung</h3>
        <div class="panel">
          ${pending.map((t) => `
            <div class="panel-row pending-row">
              <span class="pl"><span>${esc(t.name)}</span><small>${esc(t.email)}</small></span>
              <label class="link-pick">Ist auf der Liste als
                <select data-link-for="${esc(t.id)}">
                  <option value="">– neu, nicht auf der Liste –</option>
                  ${names.map((n) => `<option value="${esc(n.id)}"${guess(t) === n ? " selected" : ""}>${esc(n.name)}${n.isAdmin ? " (Admin)" : ""}</option>`).join("")}
                </select>
              </label>
              <button class="btn btn-primary btn-sm" data-action="approve" data-id="${esc(t.id)}" data-ok="1">Freischalten</button>
            </div>`).join("")}
        </div>
        <p class="sheet-note">Wählst du einen Namen aus der Liste, bekommt das Konto dessen Einteilungen, „über 18“ und ggf. Admin-Rechte.</p>` : ""}

      <button class="btn btn-primary btn-block" data-action="new-person" style="margin-top:14px">+ Person hinzufügen</button>
      <h3 class="sheet-sub">Team (${team.length}) · tippen zum Bearbeiten</h3>
      <div class="panel">${team.map(personRow).join("")}</div>
      ${gone.length ? `
        <h3 class="sheet-sub">Nicht mehr dabei (${gone.length})</h3>
        <div class="panel gone">${gone.map(personRow).join("")}</div>` : ""}
      <button class="btn btn-outline btn-block" data-close style="margin-top:14px">Schließen</button>`);
  }

  // Person anlegen/bearbeiten inkl. ihrer Einsätze
  function openPersonForm(id) {
    const t = id ? person(id) : { active: true, hasAccount: false, over18: false, isAdmin: false };
    if (!t) return;
    const self = id === D.me.id;
    const evs = upcoming();
    const mineNow = evs.filter((e) => id && e.team.includes(id));
    const others = evs.filter((e) => !(id && e.team.includes(id)));
    const evRow = (e, on) => `<label class="check"><input type="checkbox" name="ev" value="${esc(e.id)}"${on ? " checked" : ""}><span>${fmtShort(e.date)} · ${esc(e.title)}${e.lead === id ? " <b>(Leitung)</b>" : ""}</span></label>`;
    openForm(id ? t.name : "Person hinzufügen", `
      <div class="form-row">
        <label>Vorname<input name="firstName" value="${esc(t.firstName)}" required></label>
        <label>Nachname<input name="lastName" value="${esc(t.lastName)}"></label>
      </div>
      ${id ? `<p class="sheet-note" style="margin:0">${t.hasAccount ? "Konto: " + esc(t.email) : "Hat noch kein Konto – wird beim Freischalten verknüpft."}</p>` : ""}
      <label class="check"><input type="checkbox" name="over18"${t.over18 ? " checked" : ""}><span>Über 18 – darf Termine leiten</span></label>
      <label class="check"><input type="checkbox" name="isAdmin"${t.isAdmin ? " checked" : ""}${self ? " disabled" : ""}><span>Admin-Rechte</span></label>
      <label class="check"><input type="checkbox" name="active"${t.active ? " checked" : ""}${self ? " disabled" : ""}><span>Aktiv im Team</span></label>
      <p class="sheet-note" style="margin:-6px 0 0">Nicht aktiv = arbeitet nicht mehr bei uns: kein Zugang zur App, wird aus künftigen Terminen ausgetragen.</p>
      ${id ? `
        <h3 class="sheet-sub" style="margin-top:6px">Eingetragen bei (${mineNow.length})</h3>
        <div class="check-list">${mineNow.map((e) => evRow(e, true)).join("") || '<p class="sheet-note">Noch bei keinem kommenden Termin.</p>'}</div>
        <details class="more-events"><summary>Bei weiterem Termin eintragen</summary>
          <div class="check-list">${others.map((e) => evRow(e, false)).join("")}</div>
        </details>
        ${!t.hasAccount ? `<button type="button" class="btn btn-danger btn-block" data-action="delete-name" data-id="${esc(id)}">Ganz von der Liste löschen</button>` : ""}` : ""}`,
      (f, btn) => {
        const p = {
          id, firstName: f.get("firstName").trim(), lastName: f.get("lastName").trim(),
          over18: f.has("over18"),
          isAdmin: self ? true : f.has("isAdmin"),
          active: self ? true : f.has("active"),
        };
        const chosen = new Set(f.getAll("ev"));
        run(async () => {
          await API.saveTeamer(p);
          if (!id || !p.active) return; // Inaktive trägt der Server selbst aus
          for (const e of evs) {
            const was = e.team.includes(id), now = chosen.has(e.id);
            if (was === now && (p.over18 || e.lead !== id)) continue;
            const ids = now ? [...new Set([...e.team, id])] : e.team.filter((x) => x !== id);
            const lead = e.lead === id && (!now || !p.over18) ? null : e.lead;
            await API.setTeam(e.id, ids, lead);
          }
        }, id ? "Gespeichert" : "Person hinzugefügt", btn).then(() => { if (D && isAdmin()) openTeamerAdmin(); });
      });
  }

  function openPasswordForm() {
    const bd = openSheet(`
      <h2>Passwort ändern</h2>
      <form class="form" style="margin-top:14px">
        <input type="email" name="username" value="${esc(D.me.email)}" autocomplete="username" hidden>
        <label>Neues Passwort <small>(mindestens 8 Zeichen)</small><input type="password" name="pw" minlength="8" required autocomplete="new-password"></label>
        <label>Neues Passwort wiederholen<input type="password" name="pw2" minlength="8" required autocomplete="new-password"></label>
        <div class="sheet-actions">
          <button class="btn btn-outline" type="button" data-close>Abbrechen</button>
          <button class="btn btn-primary" type="submit">Speichern</button>
        </div>
      </form>`);
    bd.querySelector("form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const f = new FormData(ev.target);
      if (f.get("pw") !== f.get("pw2")) { toast("Die beiden Passwörter sind nicht gleich."); return; }
      ev.submitter.disabled = true;
      run(() => API.changePassword(f.get("pw")), "Passwort geändert", ev.submitter);
    });
  }

  /* ---------------- Admin-Formulare ---------------- */
  function openForm(title, fieldsHtml, onSubmit) {
    const bd = openSheet(`
      <h2>${esc(title)}</h2>
      <form class="form" style="margin-top:14px">
        ${fieldsHtml}
        <div class="sheet-actions">
          <button class="btn btn-outline" type="button" data-close>Abbrechen</button>
          <button class="btn btn-primary" type="submit">Speichern</button>
        </div>
      </form>`);
    bd.querySelector("form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      ev.submitter && (ev.submitter.disabled = true);
      onSubmit(new FormData(ev.target), ev.submitter);
    });
  }

  function openEventForm(id) {
    const e = D.events.find((x) => x.id === id) || { type: "Bildung & Freizeit" };
    openForm(id ? "Termin bearbeiten" : "Neuer Termin", `
      <label>Titel<input name="title" value="${esc(e.title)}" required></label>
      <div class="form-row">
        <label>Datum<input name="date" type="date" value="${esc(e.date)}" required></label>
        <label>Uhrzeit<input name="time" value="${esc(e.time)}" placeholder="14:00 – 18:00"></label>
      </div>
      <label>Art<select name="type">${TYPES.map((t) => `<option${t === e.type ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label>Ort<input name="place" value="${esc(e.place)}"></label>
      <div class="form-row">
        <label>Aufgabe<input name="task" value="${esc(e.task)}" placeholder="z. B. Betreuung"></label>
        <label>Mind. Teamer<input name="needed" type="number" min="0" value="${esc(e.needed)}" placeholder="Übernachtung: 3"></label>
      </div>
      <label>Beschreibung<textarea name="description" rows="4" placeholder="Ablauf, Treffpunkt, Packliste …">${esc(e.description)}</textarea></label>
      <label>Bild
        <select name="image" data-img-preview>
          ${IMAGES.map(([f, l]) => `<option value="${f}"${imgName(e.image || "standard.svg") === f ? " selected" : ""}>${esc(l)}</option>`).join("")}
          ${e.image && !IMAGES.some(([f]) => f === imgName(e.image)) ? `<option value="${esc(e.image)}" selected>Eigenes Bild</option>` : ""}
        </select>
      </label>
      <img class="form-img" src="${esc(imgSrc(e))}" alt="">
      <label class="check"><input type="checkbox" name="teamHidden"${e.teamHidden ? " checked" : ""}><span>Betreuung für alle ausblenden (z. B. Romreise)</span></label>`,
      (f, btn) => {
        const data = Object.fromEntries(f);
        data.teamHidden = f.has("teamHidden");
        run(() => API.saveEvent({ ...data, id }), id ? "Termin gespeichert" : "Termin angelegt", btn);
      });
  }

  function openTeamForm(id) {
    const e = D.events.find((x) => x.id === id);
    if (!e) return;
    const list = D.teamers.filter((t) => t.active || e.team.includes(t.id))
      .sort((x, y) => y.over18 - x.over18 || x.name.localeCompare(y.name, "de"));
    openForm(`Einteilen: ${e.title}`, `
      <p style="margin:0;color:var(--muted);font-size:14px">${e.needed ? `<b>Mindestens ${e.needed} Teamer.</b> ` : ""}Häkchen = dabei. Jeder Termin braucht eine <b>Leitung</b> (über 18).</p>
      <div class="check-list team-pick">
        <label class="check lead-none"><input type="radio" name="lead" value=""${e.lead ? "" : " checked"}><span>Noch keine Leitung</span></label>
        ${list.map((t) => `
          <div class="team-row">
            <label class="check"><input type="checkbox" name="t" value="${esc(t.id)}"${e.team.includes(t.id) ? " checked" : ""}><span>${esc(t.name)}${t.over18 ? "" : ' <small class="u18">U18</small>'}</span></label>
            ${t.over18 ? `<label class="lead-pick"><input type="radio" name="lead" value="${esc(t.id)}"${e.lead === t.id ? " checked" : ""}>Leitung</label>` : ""}
          </div>`).join("")}
      </div>`,
      (f, btn) => {
        const lead = f.get("lead") || null;
        const ids = f.getAll("t");
        if (lead && !ids.includes(lead)) ids.push(lead); // Leitung ist automatisch dabei
        const short = e.needed ? e.needed - ids.length : 0;
        const msg = !lead ? "Gespeichert – Leitung fehlt noch" : short > 0 && !e.teamHidden ? `Gespeichert – noch ${short} Teamer fehl${short === 1 ? "t" : "en"}` : "Einteilung gespeichert";
        run(() => API.setTeam(id, ids, lead), msg, btn);
      });
  }

  function openNewsForm(id) {
    const n = D.news.find((x) => x.id === id) || {};
    openForm(id ? "Beitrag bearbeiten" : "Neuer Beitrag", `
      <label>Titel<input name="title" value="${esc(n.title)}" required></label>
      <label>Kategorie<input name="tag" value="${esc(n.tag)}" placeholder="z. B. Intern, Schulung, Zeitung"></label>
      <label>Text<textarea name="text" rows="6" required>${esc(n.text)}</textarea></label>
      <label>Bild-Adresse <small>(optional, Link zu einem Bild)</small><input name="image" type="url" value="${esc(n.image)}" placeholder="https://…"></label>
      <label class="check"><input type="checkbox" name="pinned"${n.pinned ? " checked" : ""}><span>Oben anpinnen</span></label>`,
      (f, btn) => run(() => API.saveNews({ title: f.get("title"), tag: f.get("tag"), text: f.get("text"), image: f.get("image"), pinned: f.has("pinned"), id }),
        id ? "Beitrag gespeichert" : "Beitrag veröffentlicht", btn));
  }

  // Aktion ausführen, Daten neu laden, neu zeichnen
  async function run(fn, okMsg, btn) {
    try {
      await fn();
      D = await API.load();
      closeSheet();
      render();
      if (okMsg) toast(okMsg);
    } catch (err) {
      toast("Fehler: " + err.message);
      if (btn) btn.disabled = false;
    }
  }

  /* ---------------- Router ---------------- */
  const routes = { start: pageStart, veranstaltungen: pageEvents, neuigkeiten: pageNews, profil: pageProfile };

  function render() {
    if (!D || D.pending) {
      document.body.classList.add("logged-out");
      view.innerHTML = D ? pagePending() : pageLogin();
      announce("login", false);
      return;
    }
    document.body.classList.remove("logged-out");
    const key = (location.hash.replace("#/", "") || "start").split("?")[0];
    const page = routes[key] || pageStart;
    view.innerHTML = page();
    view.style.animation = "none"; void view.offsetWidth; view.style.animation = "";
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("active", a.dataset.tab === (routes[key] ? key : "start")));
    announce(routes[key] ? key : "start", true);
  }

  // Lino (js/lino.js) erfährt so, welcher Tab gerade offen ist
  function announce(key, loggedIn) {
    window.AppCtx.last = { key, loggedIn };
    document.dispatchEvent(new CustomEvent("app:render", { detail: { key, loggedIn } }));
  }

  // Schnittstelle für Lino
  window.AppCtx = {
    get D() { return D; },
    CATALOG, esc, upcoming, missing, fmtLong, fmtShort, daysUntil, nameOf, firstNameOf, isAdmin, pendingCount,
    openEvent: (id) => openEvent(id),
    openTeamerAdmin: () => openTeamerAdmin(),
    last: null,
  };

  document.addEventListener("click", (ev) => {
    const ph = ev.target.closest("[data-placeholder]");
    if (ph) { toast(`„${ph.dataset.placeholder}“ – kommt bald`); return; }
    const act = ev.target.closest("[data-action]");
    if (act) {
      const a = act.dataset.action;
      if (a === "edit-profile") openProfileForm();
      if (a === "new-event") openEventForm(null);
      if (a === "edit-event") openEventForm(act.dataset.id);
      if (a === "team-event") openTeamForm(act.dataset.id);
      if (a === "delete-event" && confirm("Diesen Termin wirklich löschen? Die Einteilungen gehen dabei verloren."))
        run(() => API.deleteEvent(act.dataset.id), "Termin gelöscht");
      if (a === "new-news") openNewsForm(null);
      if (a === "edit-news") openNewsForm(act.dataset.id);
      if (a === "delete-news" && confirm("Diesen Beitrag wirklich löschen?"))
        run(() => API.deleteNews(act.dataset.id), "Beitrag gelöscht");
      if (a === "logout") API.signOut().then(() => { D = null; render(); });
      if (a === "change-password") openPasswordForm();
      if (a === "mode-login" || a === "mode-register") { loginMode = a === "mode-register" ? "register" : "login"; render(); }
      if (a === "recheck") boot();
      if (a === "manage-teamer") openTeamerAdmin();
      if (a === "person") openPersonForm(act.dataset.id);
      if (a === "new-person") openPersonForm(null);
      if (a === "approve") {
        const ok = act.dataset.ok === "1";
        const linkTo = ok ? document.querySelector(`[data-link-for="${act.dataset.id}"]`)?.value : "";
        if (ok || confirm("Diesen Teamer sperren? Er sieht dann keine Termine und News mehr."))
          run(() => (linkTo ? API.linkTeamer(act.dataset.id, linkTo) : API.setApproved(act.dataset.id, ok)), ok ? "Freigeschaltet" : "Gesperrt")
            .then(() => { if (D && !D.pending) openTeamerAdmin(); });
      }
      if (a === "delete-name") {
        const t = D.teamers.find((x) => x.id === act.dataset.id);
        if (t && confirm(`${t.name} von der Liste entfernen? Die Einteilungen gehen verloren.`))
          run(() => API.deleteTeamerName(t.id), "Gelöscht").then(() => openTeamerAdmin());
      }
      return;
    }
    const evBtn = ev.target.closest("[data-event]");
    if (evBtn) { openEvent(evBtn.dataset.event); return; }
    if (ev.target.closest("a")) return;
    const nBtn = ev.target.closest("[data-news]");
    if (nBtn) { openNews(nBtn.dataset.news); return; }
    const f = ev.target.closest("[data-filter]");
    if (f) { filter = f.dataset.filter; render(); }
  });

  function loginError(err) {
    return /invalid login credentials/i.test(err.message)
      ? "E-Mail oder Passwort stimmt nicht."
      : /email not confirmed/i.test(err.message)
        ? "Dein Zugang ist noch nicht freigeschaltet. Wende dich an das Team."
        : /rate limit|too many/i.test(err.message)
          ? "Zu viele Versuche – bitte kurz warten und erneut probieren."
          : "Anmeldung fehlgeschlagen: " + err.message;
  }

  document.addEventListener("change", (ev) => {
    if (!ev.target.matches("[data-img-preview]")) return;
    const img = ev.target.closest("form").querySelector(".form-img");
    if (img) img.src = imgSrc({ image: ev.target.value });
  });

  document.addEventListener("submit", async (ev) => {
    if (ev.target.id !== "register-form") return;
    ev.preventDefault();
    const f = new FormData(ev.target);
    if (f.get("pw") !== f.get("pw2")) { toast("Die beiden Passwörter sind nicht gleich."); return; }
    const btn = ev.target.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      const r = await API.signUp(f.get("firstName").trim(), f.get("lastName").trim(), f.get("email").trim(), f.get("pw"));
      if (!r.loggedIn) {
        loginMode = "login";
        render();
        toast("Konto erstellt – bitte bestätige deine E-Mail und melde dich dann an.");
      }
      // sonst: boot() über onAuthChange("SIGNED_IN")
    } catch (err) {
      toast(/already registered|already exists/i.test(err.message)
        ? "Mit dieser E-Mail gibt es schon ein Konto – bitte anmelden."
        : /signups not allowed|signup.*disabled/i.test(err.message)
          ? "Registrieren ist gerade nicht möglich. Wende dich an das Team."
          : /password/i.test(err.message) ? "Das Passwort ist zu schwach – bitte ein längeres wählen."
          : "Konto erstellen fehlgeschlagen: " + err.message);
      btn.disabled = false;
    }
  });

  document.addEventListener("submit", async (ev) => {
    if (ev.target.id !== "login-form") return;
    ev.preventDefault();
    const btn = ev.target.querySelector("button");
    const f = new FormData(ev.target);
    btn.disabled = true;
    try {
      await API.signIn(f.get("email").trim(), f.get("password"));
      // boot() läuft über onAuthChange("SIGNED_IN")
    } catch (err) {
      toast(loginError(err));
      btn.disabled = false;
    }
  });

  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeSheet(); });
  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });

  async function boot() {
    view.innerHTML = '<div class="empty">Lädt …</div>';
    try {
      const user = await API.getUser();
      D = user ? await API.load() : null;
    } catch (err) {
      D = null;
      toast("Fehler: " + err.message);
    }
    render();
  }

  /* ---------------- Automatische Aktualisierung ----------------
     Die App auf dem Home-Bildschirm hält alte Dateien gern fest. Beim Öffnen
     und beim Zurückkehren in die App wird version.json frisch abgefragt;
     gibt es eine neue Version, lädt die App sich mit neuer Adresse neu. */
  const APP_VERSION = document.querySelector('meta[name="app-version"]')?.content || "";
  async function checkForUpdate() {
    if (!APP_VERSION || APP_VERSION === "__VERSION__") return; // lokal: keine Prüfung
    try {
      const res = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
      const { version } = await res.json();
      if (version && version !== APP_VERSION && sessionStorage.getItem("jf-updated-to") !== version) {
        sessionStorage.setItem("jf-updated-to", version); // Schutz vor Endlosschleife
        location.replace(location.pathname + "?v=" + version + location.hash);
      }
    } catch { /* offline – egal */ }
  }
  checkForUpdate();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkForUpdate(); });

  // Nach Anmeldung bzw. nach Abmelden neu laden
  API.onAuthChange((event) => { if (event === "SIGNED_IN" || event === "SIGNED_OUT") boot(); });
  boot();
})();
