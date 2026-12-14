/* ==========================================================
   Datenschicht: Supabase (live) oder Platzhalterdaten (Demo)
   Alle Funktionen liefern dieselbe Datenform, egal welcher Modus.
   ========================================================== */
window.API = (function () {
  const cfg = window.APP_CONFIG || {};
  const live = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  // Sitzung im Gerät speichern, damit man in der App (Home-Bildschirm) angemeldet bleibt
  const sb = live && window.supabase
    ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "jf-team-auth" },
      })
    : null;
  const demo = window.APP_DATA;

  function check(res) {
    if (res.error) throw new Error(res.error.message);
    return res.data;
  }
  function needClient() {
    if (!sb) throw new Error("Supabase-Bibliothek konnte nicht geladen werden (keine Internetverbindung?).");
    return sb;
  }

  /* ---------- Anmeldung ---------- */

  async function getUser() {
    if (!live) return { id: demo.me.id, email: demo.me.email };
    const { data } = await needClient().auth.getSession();
    return data.session ? data.session.user : null;
  }

  async function signIn(email, password) {
    const res = await needClient().auth.signInWithPassword({ email, password });
    if (res.error) throw new Error(res.error.message);
  }

  // Konto erstellen. Ist in Supabase "Confirm email" aus, ist man danach direkt angemeldet.
  async function signUp(firstName, lastName, email, password) {
    const res = await needClient().auth.signUp({
      email, password,
      options: { data: { first_name: firstName, last_name: lastName } },
    });
    if (res.error) throw new Error(res.error.message);
    return { loggedIn: Boolean(res.data.session) };
  }

  async function changePassword(password) {
    const res = await needLive().auth.updateUser({ password });
    if (res.error) throw new Error(res.error.message);
  }

  async function signOut() {
    if (!live) return;
    await needClient().auth.signOut();
  }

  function onAuthChange(cb) {
    if (sb) sb.auth.onAuthStateChange((event) => cb(event));
  }

  /* ---------- Daten laden ---------- */

  async function load() {
    if (!live) return loadDemo();
    const c = needClient();
    const user = await getUser();
    const [allTeamer, events, assignments, news] = await Promise.all([
      c.from("teamer").select("*").order("first_name").then(check),
      c.from("events").select("*").order("date").then(check),
      c.from("event_assignments").select("*").then(check),
      c.from("news").select("*").order("pinned", { ascending: false }).order("published_at", { ascending: false }).then(check),
    ]);

    const t = allTeamer.find((x) => x.id === user.id) || {};
    // Noch nicht freigeschaltet? (Fehlt die Spalte "approved" – altes Schema –, gilt man als freigegeben.)
    if (t.approved === false) {
      return { pending: true, me: { id: user.id, email: user.email, firstName: t.first_name || "", lastName: t.last_name || "" } };
    }
    return {
      me: {
        id: user.id,
        email: user.email,
        firstName: t.first_name || "",
        lastName: t.last_name || "",
        role: t.role || "Teamer",
        since: t.since || new Date().getFullYear(),
        phone: t.phone || "",
        skills: t.skills || [],
        isAdmin: Boolean(t.is_admin),
        over18: Boolean(t.over18),
      },
      events: events.map((e) => {
        const team = assignments.filter((a) => a.event_id === e.id);
        return {
          id: e.id,
          title: e.title,
          type: e.type,
          date: e.date,
          time: e.time_text || "",
          place: e.place || "",
          task: e.task || "",
          description: e.description || "",
          image: e.image_url || "",
          needed: e.needed,
          teamHidden: !!e.team_hidden,
          team: team.map((a) => a.teamer_id),
          lead: (team.find((a) => a.lead) || {}).teamer_id || null,
          assigned: team.some((a) => a.teamer_id === user.id),
          slots: e.needed ? `${team.length}/${e.needed}` : null,
        };
      }),
      news: news.map((n) => ({
        id: n.id,
        pinned: n.pinned,
        date: n.published_at.slice(0, 10),
        title: n.title,
        text: n.body,
        image: n.image_url,
        tag: n.tag || "Info",
      })),
      teamers: allTeamer.map((x) => ({
        id: x.id,
        name: `${x.first_name} ${x.last_name}`.trim() || "Ohne Namen",
        email: x.email || "",
        firstName: x.first_name || "",
        lastName: x.last_name || "",
        approved: x.approved !== false,
        isAdmin: Boolean(x.is_admin),
        hasAccount: x.has_account !== false,
        over18: Boolean(x.over18),
        active: x.active !== false,
      })),
    };
  }

  function loadDemo() {
    const d = JSON.parse(JSON.stringify({ me: demo.me, events: demo.events, news: demo.news }));
    d.events.forEach((e) => { e.team = e.assigned ? [d.me.id] : []; });
    d.teamers = [{ id: d.me.id, name: `${d.me.firstName} ${d.me.lastName}`, email: d.me.email, firstName: d.me.firstName, lastName: d.me.lastName, approved: true, isAdmin: false, hasAccount: true, over18: true, active: true }];
    d.events.forEach((e) => { e.lead = null; });
    return d;
  }

  /* ---------- Aktionen ---------- */

  function demoSlots(e, delta) {
    if (!e.slots) return;
    const [have, need] = e.slots.split("/").map(Number);
    e.slots = `${have + delta}/${need}`;
  }

  async function join(eventId) {
    if (!live) {
      const e = demo.events.find((x) => x.id === eventId);
      if (e && !e.assigned) { e.assigned = true; demoSlots(e, 1); }
      return;
    }
    const user = await getUser();
    check(await needClient().from("event_assignments").insert({ event_id: eventId, teamer_id: user.id }));
  }

  async function leave(eventId) {
    if (!live) {
      const e = demo.events.find((x) => x.id === eventId);
      if (e && e.assigned) { e.assigned = false; demoSlots(e, -1); }
      return;
    }
    const user = await getUser();
    check(await needClient().from("event_assignments").delete().eq("event_id", eventId).eq("teamer_id", user.id));
  }

  async function updateProfile(p) {
    if (!live) {
      Object.assign(demo.me, p);
      return;
    }
    const user = await getUser();
    check(await needClient().from("teamer").update({
      first_name: p.firstName,
      last_name: p.lastName,
      phone: p.phone || null,
      skills: p.skills,
    }).eq("id", user.id));
  }

  /* ---------- Admin (nur mit is_admin, sonst blockt die Datenbank) ---------- */

  function needLive() {
    if (!live) throw new Error("Im Demo-Modus nicht verfügbar");
    return needClient();
  }

  async function saveEvent(e) {
    const c = needLive();
    const row = {
      title: e.title, type: e.type, date: e.date,
      time_text: e.time || null, place: e.place || null, task: e.task || null,
      needed: e.needed ? Number(e.needed) : null, description: e.description || null,
      image_url: e.image || null,
      team_hidden: !!e.teamHidden,
    };
    check(e.id ? await c.from("events").update(row).eq("id", e.id) : await c.from("events").insert(row));
  }

  async function deleteEvent(id) {
    check(await needLive().from("events").delete().eq("id", id));
  }

  // Einteilung eines Termins komplett setzen, inkl. Leitung (nur Admins)
  async function setTeam(eventId, ids, leadId) {
    check(await needLive().rpc("set_event_team", { p_event: eventId, p_ids: ids, p_lead: leadId || null }));
  }

  // Person anlegen (id leer) oder ändern (nur Admins)
  async function saveTeamer(p) {
    const { data, error } = await needLive().rpc("admin_save_teamer", {
      p_id: p.id || null, p_first: p.firstName, p_last: p.lastName || "",
      p_over18: Boolean(p.over18), p_admin: Boolean(p.isAdmin), p_active: p.active !== false,
    });
    if (error) throw new Error(error.message);
    return data;
  }

  async function saveNews(n) {
    const c = needLive();
    const row = { title: n.title, body: n.text, tag: n.tag || null, image_url: n.image || null, pinned: Boolean(n.pinned) };
    check(n.id ? await c.from("news").update(row).eq("id", n.id) : await c.from("news").insert(row));
  }

  // Konto mit einem Namen ohne Konto verknüpfen (übernimmt Einteilungen + Admin-Rechte) und freischalten
  async function linkTeamer(accountId, placeholderId) {
    check(await needLive().rpc("link_teamer", { account_id: accountId, placeholder_id: placeholderId }));
  }

  async function addTeamerName(firstName, lastName) {
    check(await needLive().rpc("add_teamer_name", { first_name: firstName, last_name: lastName || "" }));
  }

  async function deleteTeamerName(id) {
    check(await needLive().from("teamer").delete().eq("id", id).eq("has_account", false));
  }

  async function setApproved(teamerId, ok) {
    check(await needLive().rpc("set_teamer_approved", { teamer_id: teamerId, ok }));
  }

  async function deleteNews(id) {
    check(await needLive().from("news").delete().eq("id", id));
  }

  return { live, saveEvent, deleteEvent, setTeam, saveNews, deleteNews, getUser, signIn, signUp, setApproved, linkTeamer, addTeamerName, deleteTeamerName, saveTeamer, changePassword, signOut, onAuthChange, load, join, leave, updateProfile };
})();
