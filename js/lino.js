/* ==========================================================
   Lino (Jugendfeierlino) – das Maskottchen begleitet durch die App.
   Er sitzt in jedem Tab irgendwo am Rand. Antippen = ansprechen:
   alles andere wird unscharf und grau, Lino stellt Fragen zur Auswahl
   und antwortet mit Infos aus der App.
   Daten und Funktionen kommen aus window.AppCtx (js/app.js).
   ========================================================== */
(function () {
  const IMG = (pose) => `assets/lino/lino-${pose}.png`;
  const ctx = () => window.AppCtx;

  // Wo und wie Lino in den einzelnen Tabs sitzt
  // line: an welcher Kante er sitzt ("tab" = Oberkante Tab-Leiste, "top" = Unterkante Kopfleiste)
  // at:   welche Höhe im Bild genau auf dieser Kante liegt (0 = oben, 1 = unten), gemessen an den Bildern
  const SPOTS = {
    start:           { pose: "kante",   cls: "spot-sit",  h: 88,  line: "tab", at: 0.745 }, // Po auf der Kante, Beine baumeln
    veranstaltungen: { pose: "bauch",   cls: "spot-lie",  h: 72,  line: "tab", at: 0.955 }, // liegt auf dem Bauch
    profil:          { pose: "haengen", cls: "spot-hang", h: 100, line: "top", at: 0.09 },  // Fäuste an der Kopfleiste
    // News: vorerst ohne Lino
  };
  const HINTS = {
    start: "Frag mich was!",
    veranstaltungen: "Psst … Fragen?",
    profil: "Brauchst du Hilfe?",
  };

  // ---------- Begleiter ----------
  const layer = document.createElement("div");
  layer.className = "lino-layer";
  layer.innerHTML = `
    <button class="lino-buddy" type="button" aria-label="Lino ansprechen">
      <span class="lino-hint"></span>
      <img alt="Lino">
    </button>`;
  document.body.appendChild(layer);
  const buddy = layer.querySelector(".lino-buddy");
  const buddyImg = buddy.querySelector("img");
  const hint = buddy.querySelector(".lino-hint");
  let route = "start";

  // Lino exakt auf die Kante setzen – gemessen an der echten Lage der Leisten
  function measure() {
    const s = SPOTS[route];
    if (!s || layer.hidden) return;
    const el = document.querySelector(s.line === "tab" ? ".tabbar" : ".topbar");
    if (!el) return;
    const r = el.getBoundingClientRect();
    const y = s.line === "tab" ? r.top : r.bottom;
    buddy.style.height = s.h + "px";
    buddy.style.top = Math.round(y - s.h * s.at) + "px";
  }

  function place(key, loggedIn) {
    route = ["start", "veranstaltungen", "neuigkeiten", "profil"].includes(key) ? key : "start";
    layer.hidden = !loggedIn || !SPOTS[route];
    if (layer.hidden) return;
    const s = SPOTS[route];
    measure();
    requestAnimationFrame(measure);
    buddy.className = "lino-buddy " + s.cls;
    buddyImg.src = IMG(s.pose);
    // kleiner Hinweis, einmal pro Tab und Sitzung
    const k = "lino-hint-" + route;
    if (!sessionStorage.getItem(k)) {
      sessionStorage.setItem(k, "1");
      hint.textContent = HINTS[route];
      buddy.classList.add("show-hint");
      clearTimeout(place._t);
      place._t = setTimeout(() => buddy.classList.remove("show-hint"), 3800);
    }
  }

  document.addEventListener("app:render", (e) => place(e.detail.key, e.detail.loggedIn));
  window.addEventListener("resize", measure);
  window.addEventListener("orientationchange", () => setTimeout(measure, 300));
  if (document.fonts) document.fonts.ready.then(measure);
  buddy.addEventListener("click", () => open());

  // ---------- Gespräch ----------
  const talk = document.createElement("div");
  talk.className = "lino-talk";
  talk.hidden = true;
  talk.innerHTML = `
    <div class="lt-backdrop" data-lt-close></div>
    <div class="lt-stage" role="dialog" aria-label="Lino">
      <button class="lt-close" type="button" data-lt-close aria-label="Schließen">✕</button>
      <div class="lt-bubble"><div class="lt-text"></div><div class="lt-actions"></div></div>
      <img class="lt-lino" alt="Lino">
      <div class="lt-questions"></div>
    </div>`;
  document.body.appendChild(talk);
  const tText = talk.querySelector(".lt-text");
  const tActions = talk.querySelector(".lt-actions");
  const tLino = talk.querySelector(".lt-lino");
  const tQuestions = talk.querySelector(".lt-questions");
  let actions = [];
  let showAll = false;

  function setPose(pose) {
    tLino.classList.remove("pop");
    void tLino.offsetWidth;
    tLino.src = IMG(pose);
    tLino.classList.add("pop");
  }

  function say(pose, html, acts = []) {
    setPose(pose);
    tText.innerHTML = html;
    actions = acts;
    tActions.innerHTML = acts.map((a, i) => `<button class="lt-act${i ? " ghost" : ""}" data-lt-act="${i}">${a.label}</button>`).join("");
    const bubble = talk.querySelector(".lt-bubble");
    bubble.classList.remove("in"); void bubble.offsetWidth; bubble.classList.add("in");
  }

  function renderQuestions(activeId) {
    const qs = questions();
    const list = showAll ? qs : qs.slice(0, 5);
    tQuestions.innerHTML = list.map((q, i) => `
      <button class="lt-q${q.id === activeId ? " active" : ""}" data-lt-q="${q.id}" style="animation-delay:${i * 45}ms">
        <span class="lt-q-ico">${q.icon}</span><span class="lt-q-txt">${q.text}</span><span class="lt-q-go">›</span>
      </button>`).join("") +
      (qs.length > 5 && !showAll ? `<button class="lt-more" data-lt-more>Mehr Fragen …</button>` : "");
  }

  function open(intro) {
    const c = ctx();
    if (!c || !c.D || c.D.pending) return;
    showAll = false;
    talk.hidden = false;
    document.body.classList.add("lino-open");
    requestAnimationFrame(() => talk.classList.add("on"));
    if (intro) {
      say("hallo", `<b>${greeting()}, ${c.esc(c.D.me.firstName || "du")}!</b> Ich bin <b>Lino</b> – eigentlich Jugendfeierlino 🧡<br>Ich wohne hier in der App und helfe dir, wo ich kann. Tipp mich einfach an, wenn du was wissen willst.`);
    } else {
      say("hallo", `${greeting()}, ${c.esc(c.D.me.firstName || "du")}! Was möchtest du wissen?`);
    }
    renderQuestions();
  }

  function close() {
    talk.classList.remove("on");
    document.body.classList.remove("lino-open");
    setTimeout(() => { talk.hidden = true; }, 220);
  }

  talk.addEventListener("click", (ev) => {
    const t = ev.target;
    if (t.closest("[data-lt-close]")) return close();
    if (t.closest("[data-lt-more]")) { showAll = true; return renderQuestions(); }
    const q = t.closest("[data-lt-q]");
    if (q) {
      const item = questions().find((x) => x.id === q.dataset.ltQ);
      if (item) { const r = item.answer(); say(r.pose, r.text, r.actions || []); renderQuestions(item.id); }
      return;
    }
    const a = t.closest("[data-lt-act]");
    if (a) {
      const act = actions[Number(a.dataset.ltAct)];
      close();
      if (act.go) location.hash = act.go;
      if (act.href) window.open(act.href, "_blank", "noopener");
      if (act.run) setTimeout(act.run, 250);
    }
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !talk.hidden) close(); });

  // ---------- Inhalte ----------
  function greeting() {
    const h = new Date().getHours();
    return h < 10 ? "Guten Morgen" : h < 17 ? "Hey" : "Guten Abend";
  }
  const when = (n) => (n === 0 ? "<b>heute</b>" : n === 1 ? "<b>morgen</b>" : `in <b>${n} Tagen</b>`);
  const evLine = (c, e) => `<li><b>${c.fmtShort(e.date)}</b> · ${c.esc(e.title)}</li>`;
  const TIPS = [
    "Lade vor jeder Fahrt dein Handy voll – und nimm eine Powerbank mit. 🔋",
    "Speichere dir die Nummern der Leitung ein, bevor es losgeht. 📞",
    "Bei Übernachtungen: Ohrstöpsel retten Leben. 😴",
    "Sei 10 Minuten früher da – dann bleibt Zeit für ein kurzes Team-Briefing.",
    "Wasserflasche nicht vergessen, gerade bei Fahrten und Partys. 💧",
    "Unsicher? Frag lieber einmal mehr nach – dafür ist das Team da. 🧡",
    "Neue Teilnehmer sind oft schüchtern – ein Hallo von dir macht viel aus. 👋",
  ];

  function questions() {
    const c = ctx();
    const D = c.D;
    const up = c.upcoming();
    const mine = up.filter((e) => e.assigned);
    const next = mine[0];
    const admins = D.teamers.filter((t) => t.isAdmin && t.active).map((t) => t.firstName || t.name);
    const all = [
      { id: "next", icon: "📅", text: "Was ist mein nächster Einsatz?", answer: () => {
        if (!next) return { pose: "denkt", text: "Hmm … du bist gerade bei <b>keinem kommenden Termin</b> eingeteilt. Die Admins teilen ein – schau gern bei den Terminen vorbei!", actions: [{ label: "Zu den Terminen", go: "#/veranstaltungen" }] };
        const n = c.daysUntil(next.date);
        const lead = next.teamHidden ? "" : next.lead ? ` Leitung hat <b>${c.esc(c.nameOf(next.lead))}</b>.` : " Eine Leitung steht noch nicht fest.";
        return { pose: n <= 3 ? "jubel" : "zeigt",
          text: `Dein nächster Einsatz ist <b>${c.esc(next.title)}</b> – ${when(n)}, am ${c.fmtLong(next.date)}${next.time ? `, ${c.esc(next.time)}` : ""}.${next.place ? ` Treffpunkt: ${c.esc(next.place)}.` : ""}${lead}`,
          actions: [{ label: "Details ansehen", run: () => c.openEvent(next.id) }] };
      } },
      { id: "mine", icon: "🗂️", text: "Wo bin ich überall eingeteilt?", answer: () => mine.length
        ? { pose: "stolz", text: `Du bist bei <b>${mine.length} kommenden Termin${mine.length === 1 ? "" : "en"}</b> dabei:<ul>${mine.slice(0, 5).map((e) => evLine(c, e)).join("")}</ul>${mine.length > 5 ? `… und ${mine.length - 5} weitere.` : ""}`, actions: [{ label: "Meine Übersicht", go: "#/start" }] }
        : { pose: "denkt", text: "Aktuell bist du noch nirgends eingeteilt. Sobald dich ein Admin einträgt, siehst du es auf deiner Startseite." } },
      { id: "team", icon: "👥", text: "Mit wem bin ich beim nächsten Mal unterwegs?", answer: () => {
        if (!next) return { pose: "denkt", text: "Dafür müsstest du erst bei einem Termin eingeteilt sein. 😉" };
        if (next.teamHidden) return { pose: "denkt", text: "Wer bei <b>" + c.esc(next.title) + "</b> dabei ist, wird noch nicht verraten. 🤫" };
        const others = next.team.filter((id) => id !== D.me.id).map((id) => c.esc(c.firstNameOf(id)));
        return others.length
          ? { pose: "herz", text: `Bei <b>${c.esc(next.title)}</b> bist du mit ${others.length > 1 ? others.slice(0, -1).join(", ") + " und " + others.slice(-1) : others[0]} unterwegs. Wird bestimmt super!`, actions: [{ label: "Termin öffnen", run: () => c.openEvent(next.id) }] }
          : { pose: "peace", text: `Bei <b>${c.esc(next.title)}</b> ist bisher nur dein Name eingetragen – du bist die Vorhut! 😎` };
      } },
      { id: "month", icon: "🔎", text: "Was ist in den nächsten Wochen los?", answer: () => {
        const soon = up.filter((e) => c.daysUntil(e.date) <= 30);
        return soon.length
          ? { pose: "lupe", text: `In den nächsten 30 Tagen ${soon.length === 1 ? "steht <b>1 Termin</b>" : `stehen <b>${soon.length} Termine</b>`} an:<ul>${soon.slice(0, 6).map((e) => evLine(c, e)).join("")}</ul>`, actions: [{ label: "Alle Termine", go: "#/veranstaltungen" }] }
          : { pose: "chillt", text: "Die nächsten 30 Tage sind ruhig – Zeit zum Durchatmen. 🎶", actions: [{ label: "Alle Termine", go: "#/veranstaltungen" }] };
      } },
      { id: "trip", icon: "🚌", text: "Wann ist die nächste Fahrt?", answer: () => {
        const t = up.find((e) => e.type === "Fahrt");
        return t
          ? { pose: "huepft", text: `Die nächste Fahrt geht ${when(c.daysUntil(t.date))} los: <b>${c.esc(t.title)}</b> am ${c.fmtLong(t.date)}.${t.assigned ? " Und du bist dabei! 🎉" : ""}`, actions: [{ label: "Fahrt ansehen", run: () => c.openEvent(t.id) }] }
          : { pose: "denkt", text: "Gerade ist keine Fahrt geplant." };
      } },
      { id: "howto", icon: "✋", text: "Wie komme ich zu einem Einsatz?", answer: () => ({ pose: "idee",
        text: `Eingeteilt wird von den Admins${admins.length ? ` (<b>${admins.map(c.esc).join(", ")}</b>)` : ""}. Wenn du Lust auf einen Termin hast, sag ihnen einfach Bescheid – sie tragen dich dann ein. Du siehst es danach sofort hier in der App.` }) },
      { id: "news", icon: "📰", text: "Gibt's was Neues?", answer: () => {
        const n = [...D.news].sort((a, b) => b.date.localeCompare(a.date))[0];
        return n
          ? { pose: "handy", text: `Das Neueste vom ${c.fmtShort(n.date)}: <b>${c.esc(n.title)}</b>`, actions: [{ label: "Zu den News", go: "#/neuigkeiten" }] }
          : { pose: "chillt", text: "Noch keine Neuigkeiten – ich halte die Augen offen! 👀" };
      } },
      { id: "catalog", icon: "📖", text: "Wo finde ich den Katalog?", answer: () => ({ pose: "liest",
        text: "Den Katalog 2027 mit allen Angeboten gibt's als PDF. Perfekt, um Teilnehmenden etwas zu zeigen!", actions: [{ label: "Katalog öffnen", href: c.CATALOG }] }) },
      { id: "profile", icon: "⚙️", text: "Wie ändere ich mein Profil oder Passwort?", answer: () => ({ pose: "laptop",
        text: "Unter <b>Profil</b> kannst du über „Profil bearbeiten“ Name, Telefon und Qualifikationen ändern. Weiter unten bei <b>Einstellungen</b> findest du „Passwort ändern“.", actions: [{ label: "Zum Profil", go: "#/profil" }] }) },
      { id: "admin", icon: "🛠️", text: "Was gibt's für mich als Admin zu tun?", cond: () => c.isAdmin(), answer: () => {
        const pend = c.pendingCount();
        const noLead = up.filter((e) => !e.lead && !e.teamHidden);
        const short = up.filter((e) => c.missing(e) > 0);
        const soonNoLead = noLead.filter((e) => c.daysUntil(e.date) <= 21);
        if (!pend && !noLead.length && !short.length) return { pose: "daumen", text: "Alles erledigt! Keine wartenden Konten, jeder Termin hat eine Leitung und genug Teamer. Stark! 💪" };
        const parts = [];
        if (pend) parts.push(`<b>${pend}</b> neue${pend === 1 ? "s Konto wartet" : " Konten warten"} auf Freischaltung.`);
        if (noLead.length) parts.push(`<b>${noLead.length}</b> kommende Termine haben noch keine Leitung${soonNoLead.length ? `, davon bald:<ul>${soonNoLead.slice(0, 4).map((e) => evLine(c, e)).join("")}</ul>` : "."}`);
        if (short.length) parts.push(`<b>${short.length}</b> Termin${short.length === 1 ? " hat" : "e haben"} noch zu wenig Teamer (Übernachtungen brauchen mind. 3):<ul>${short.slice(0, 4).map((e) => evLine(c, e)).join("")}</ul>`);
        const acts = [];
        if (pend) acts.push({ label: "Konten freischalten", run: () => c.openTeamerAdmin() });
        if (soonNoLead[0]) acts.push({ label: "Ersten Termin öffnen", run: () => c.openEvent(soonNoLead[0].id) });
        return { pose: "lupe", text: parts.join(" "), actions: acts };
      } },
      { id: "tip", icon: "💡", text: "Hast du einen Tipp für mich?", answer: () => ({ pose: "idee", text: TIPS[Math.floor(Math.random() * TIPS.length)] }) },
      { id: "lino", icon: "🧡", text: "Wer bist du eigentlich?", answer: () => ({ pose: "peace",
        text: "Ich bin <b>Lino</b>, kurz für Jugendfeierlino – das Maskottchen der JugendFEIER Magdeburg! Ich sitze überall in der App herum und helfe dir, den Überblick zu behalten. ✌️" }) },
    ].filter((q) => !q.cond || q.cond());

    // passende Fragen zum aktuellen Tab nach vorne
    const FIRST = {
      start: ["next", "mine", "team", "admin"],
      veranstaltungen: ["month", "trip", "howto", "next"],
      neuigkeiten: ["news", "catalog", "tip"],
      profil: ["profile", "admin", "mine"],
    }[route] || [];
    return all.sort((a, b) => (FIRST.includes(b.id) ? FIRST.length - FIRST.indexOf(b.id) : 0) - (FIRST.includes(a.id) ? FIRST.length - FIRST.indexOf(a.id) : 0));
  }

  // Beim allerersten Öffnen nach der Anmeldung stellt sich Lino vor
  document.addEventListener("app:render", (e) => {
    const c = ctx();
    if (!e.detail.loggedIn || !c || !c.D) return;
    const k = "lino-hallo-" + c.D.me.id;
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, "1");
    setTimeout(() => open(true), 700);
  });

  // Falls die App schon gezeichnet hat, bevor diese Datei geladen war
  const last = window.AppCtx && window.AppCtx.last;
  if (last) document.dispatchEvent(new CustomEvent("app:render", { detail: last }));

  window.Lino = { open, close };
})();
