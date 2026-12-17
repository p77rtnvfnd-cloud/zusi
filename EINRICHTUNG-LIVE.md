# Zusi live schalten – Schritt für Schritt

Die echte Version läuft unter `/live/` (online: https://p77rtnvfnd-cloud.github.io/zusi/live/).
Die Demo unter `/` bleibt zum Herzeigen erhalten.

Was die echte Version kann:

- **Anmeldung per 6-stelligem Code** aus einer E-Mail, ohne Passwort. Das funktioniert auch in der installierten App.
- **Beitritt nur mit Einladungscode** des Wohnheims, mit Bestätigung der Volljährigkeit. Wer keinen Code hat, sieht nichts.
- **Pinnwand:** Pläne des eigenen Wohnheims, wischen oder tippen. „Bin dabei“ reißt einen Streifen ab, beim dritten ist die Runde voll.
- **Runde:** Treffen bestätigen („2 von 3 bestätigt“), Gruppenchat in Echtzeit (öffnet, sobald die Runde voll ist), Melden, Blockieren, Streifen zurückgeben.
- **„Nochmal mit der Runde?“** ist möglich, sobald alle drei bestätigt haben. Nur die drei sehen den Vorschlag.
- **Profil:** Vorname, optional Foto, Alter und Hobbys. Alter und Hobbys sehen nur Mitglieder der eigenen Runde, das Foto standardmäßig erst, wenn alle bestätigt haben. Fotos liegen in einem privaten Speicher.
- **Konto löschen** entfernt Profil, Foto, Streifen und Nachrichten.

Die Regeln, wer was sehen darf, prüft die **Datenbank selbst** (Row Level Security), nicht nur die App. 60 automatische Tests prüfen das.

---

## 1. Supabase-Projekt anlegen (ca. 10 Minuten)

1. Konto auf **supabase.com** anlegen und **New project** wählen.
   - Name: `zusi`
   - Region: **Central EU (Frankfurt)**
   - Datenbank-Passwort: sicher speichern (Passwort-Manager), nicht weitergeben.
2. Links **SQL Editor → New query** öffnen. Den kompletten Inhalt von
   `supabase/migrations/20261217080000_zusi_live.sql` einfügen und **Run** klicken.
   Es sollte „Success. No rows returned“ erscheinen.

## 2. Anmelde-Mail mit Code einrichten

1. **Authentication → Emails → Templates**
   - **Magic Link**: Betreff `Dein Zusi-Code`, Inhalt aus `supabase/templates/magic_link.html`
   - **Confirm signup**: Betreff `Dein Zusi-Code`, Inhalt aus `supabase/templates/confirmation.html`
2. **Wichtig – eigener Mail-Versand (SMTP):** Der eingebaute Versand von Supabase ist nur zum Testen gedacht.
   Er schickt nur wenige Mails pro Stunde. Für den Pilot unter **Authentication → Emails → SMTP Settings**
   einen Mail-Dienst eintragen, am besten mit Servern in der EU (z. B. Brevo).
   Absender z. B. `hallo@deine-domain.de`.
3. **Authentication → URL Configuration → Site URL:** `https://p77rtnvfnd-cloud.github.io/zusi/live/`

## 3. Wohnheim und Einladungscode anlegen

Im **SQL Editor** ausführen und dabei Name, Stadt und Code anpassen:

```sql
with d as (
  insert into public.dorms (name, city) values ('Wohnheim Musterstraße', 'Stuttgart') returning id
)
insert into public.invite_codes (code, dorm_id, max_uses, expires_at)
select 'LINDE-2027', id, 300, now() + interval '6 months' from d;
```

- Den Code verteilt das Wohnheim, z. B. per Aushang oder Rundmail.
- Codes immer in GROSSBUCHSTABEN anlegen. Beim Eintippen ist die Schreibweise egal.
- Code sperren: `update public.invite_codes set active = false where code = 'LINDE-2027';`

## 4. App mit der Datenbank verbinden

1. In Supabase: **Project Settings → API Keys**. Dort den **Publishable key** (`sb_publishable_…`)
   oder den „anon public“ Key kopieren, außerdem unter **Data API** die **Project URL**.
   Beide sind öffentlich und dürfen in der App stehen. Den **Secret key / service_role** niemals weitergeben.
2. Auf GitHub im Repo: **Settings → Secrets and variables → Actions → Tab „Variables“ → New repository variable**
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_ANON_KEY` = Publishable key
3. **Actions → „Auf GitHub Pages veröffentlichen“ → Run workflow.** Danach ist `/live/` aktiv, und die
   installierte App startet direkt in der echten Version.

## 5. Löschfristen automatisch umsetzen

GitHub → **Settings → Secrets and variables → Actions → Tab „Secrets“ → New repository secret**
- `SUPABASE_SERVICE_KEY` = **Secret key** aus Supabase (Project Settings → API Keys)

Dieser Schlüssel ist geheim: nur dort eintragen, nie in Chats, Mails oder Code.
Der Workflow „Daten nach Löschfristen aufräumen“ läuft dann jede Nacht. Er löscht alte Chats und Pläne
sowie Konten ohne Anmeldung seit 12 Monaten samt Foto.

## 6. Betrieb

**Meldungen ansehen** (SQL Editor):

```sql
select r.created_at, r.reason, rep.first_name as von, rp.first_name as gemeldet, r.status
from public.reports r
left join public.profiles rep on rep.id = r.reporter
left join public.profiles rp on rp.id = r.reported_user
order by r.created_at desc;
```

- **Meldung erledigen:** `update public.reports set status = 'done' where id = …;`
- **Person sperren:** **Authentication → Users** → Person suchen → **Ban user** oder **Delete user**.

---

## Vor dem Start mit echten Personen (Checkliste)

Ausführlich in **[datenschutz/DATENSCHUTZ-PAKET.md](datenschutz/DATENSCHUTZ-PAKET.md)**. Die Rechtstexte in der App
stehen unter `/datenschutz`, `/impressum` und `/nutzungsbedingungen`; Platzhalter sind gelb markiert.

- [ ] **Impressum und Datenschutzerklärung** in der App verlinken: Mail-Adresse, Vorname, Alter, Hobbys,
      Foto, Chat, Speicherort EU (Frankfurt), Löschung auf Wunsch.
- [ ] **Auftragsverarbeitungsvertrag (AVV/DPA)** mit Supabase und dem Mail-Dienst abschließen
      (bei Supabase unter Organization → Legal Documents).
- [ ] **Einwilligung für Fotos** und den Hinweis „nur Bewohnerinnen ab 18“ in den Nutzungsbedingungen.
- [ ] Festlegen, wer Meldungen liest und wie schnell (z. B. innerhalb von 24 Stunden).
- [ ] Datenschutz einmal prüfen lassen, z. B. über die Gründungsberatung der Hochschule.
- [ ] Supabase-Tarif prüfen: Der kostenlose Tarif pausiert Projekte nach einer Woche ohne Nutzung.
      Für den laufenden Pilot den **Pro-Tarif** einplanen (ca. 25 $ pro Monat).

## Lokal entwickeln und testen

```bash
npx supabase start      # lokale Datenbank, Login und Test-Postfach (braucht Docker)
npx supabase db reset   # Schema und Testwohnheim neu anlegen (Code: ZUSI-TEST)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=<Publishable key aus supabase start> npm run dev
```

Die Login-Codes landen lokal im Test-Postfach unter http://127.0.0.1:54324.
