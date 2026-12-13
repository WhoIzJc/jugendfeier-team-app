/* ==========================================================
   Datenschicht: Supabase (live) oder Platzhalterdaten (Demo)
   Alle Funktionen liefern dieselbe Datenform, egal welcher Modus.
   ========================================================== */
window.API = (function () {
  const cfg = window.APP_CONFIG || {};
  const live = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const sb = live && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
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

  // Magic Link: nur bereits angelegte Teamer bekommen einen Link (shouldCreateUser: false)
  async function sendLoginLink(email) {
    const res = await needClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname },
    });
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
    const [teamer, events, assignments, news] = await Promise.all([
      c.from("teamer").select("*").eq("id", user.id).maybeSingle().then(check),
      c.from("events").select("*").order("date").then(check),
      c.from("event_assignments").select("event_id, teamer_id").then(check),
      c.from("news").select("*").order("pinned", { ascending: false }).order("published_at", { ascending: false }).then(check),
    ]);

    const t = teamer || {};
    return {
      me: {
        id: user.id,
        email: user.email,
        firstName: t.first_name || "",
        lastName: t.last_name || "",
        role: t.role || "Teamer",
        since: t.since || new Date().getFullYear(),
        phone: t.phone || "",
        shirt: t.shirt_size || "",
        skills: t.skills || [],
        isAdmin: Boolean(t.is_admin),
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
    };
  }

  function loadDemo() {
    return JSON.parse(JSON.stringify({ me: demo.me, events: demo.events, news: demo.news }));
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
      shirt_size: p.shirt || null,
      skills: p.skills,
    }).eq("id", user.id));
  }

  return { live, getUser, sendLoginLink, signOut, onAuthChange, load, join, leave, updateProfile };
})();
