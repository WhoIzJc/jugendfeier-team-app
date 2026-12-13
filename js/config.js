/* ==========================================================
   Supabase-Zugang
   Werte stehen im Supabase-Dashboard unter
   Project Settings → API (bzw. "Connect"):
     - Project URL           → supabaseUrl
     - anon / publishable key → supabaseAnonKey
   Der anon-Key ist für den Browser gedacht und darf öffentlich sein;
   geschützt werden die Daten durch die Regeln in supabase/schema.sql.
   NIEMALS den "service_role"/"secret"-Key hier eintragen!

   Solange die Felder leer sind, läuft die App im Demo-Modus
   mit den Platzhalterdaten aus js/data.js.
   ========================================================== */
window.APP_CONFIG = {
  supabaseUrl: "https://ampacgjqfzlvnfoxsoyt.supabase.co",
  supabaseAnonKey: "sb_publishable_JLIXKfVAXPIEJvoZLGvgDg_szGKSFwT",
};
