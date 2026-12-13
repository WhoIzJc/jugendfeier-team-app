-- ==========================================================
-- Passwort für einen vorhandenen Teamer setzen
-- (z. B. für Konten, die früher per E-Mail-Link eingeladen wurden,
--  oder wenn jemand sein Passwort vergessen hat)
--
-- 1. Unten E-MAIL und NEUES-PASSWORT ersetzen (Anführungszeichen stehen lassen).
-- 2. Im Supabase-Dashboard unter "SQL Editor" einfügen und auf "Run" klicken.
-- 3. Das Passwort der Person mitteilen – sie kann es in der App unter
--    Profil → Passwort ändern selbst neu setzen.
--
-- Diese Datei mit eingetragenem Passwort NICHT speichern oder hochladen.
-- ==========================================================

update auth.users
set encrypted_password = extensions.crypt('NEUES-PASSWORT', extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(email_confirmed_at, now()),
    updated_at = now()
where email = lower('E-MAIL');

-- Kontrolle: sollte genau eine Zeile mit der E-Mail zeigen
select email, email_confirmed_at is not null as bestaetigt, updated_at
from auth.users
where email = lower('E-MAIL');
