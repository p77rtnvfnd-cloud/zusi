// Löschfristen umsetzen (siehe datenschutz/DATENSCHUTZ-PAKET.md).
// Läuft täglich als GitHub Action. Braucht SUPABASE_URL und SUPABASE_SERVICE_KEY (geheim!).
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;
const INACTIVE_DAYS = Number(process.env.INACTIVE_DAYS ?? 365);

if (!url || !key) {
  console.log("SUPABASE_URL oder SUPABASE_SERVICE_KEY fehlt – nichts zu tun.");
  process.exit(0);
}

const db = createClient(url, key, { auth: { persistSession: false } });

// 1. Alte Chats, Pläne, Absagen und erledigte Meldungen
const { data: counts, error } = await db.rpc("cleanup_old_data");
if (error) throw error;
console.log("Gelöscht:", counts);

// 2. Konten ohne Anmeldung seit INACTIVE_DAYS Tagen – inklusive Foto
const cutoff = Date.now() - INACTIVE_DAYS * 864e5;
let removed = 0;
for (let page = 1; ; page++) {
  const { data, error: listErr } = await db.auth.admin.listUsers({ page, perPage: 1000 });
  if (listErr) throw listErr;
  for (const u of data.users) {
    const last = new Date(u.last_sign_in_at ?? u.created_at).getTime();
    if (last >= cutoff) continue;
    const { data: files } = await db.storage.from("avatars").list(u.id);
    if (files?.length) await db.storage.from("avatars").remove(files.map((f) => `${u.id}/${f.name}`));
    const { error: delErr } = await db.auth.admin.deleteUser(u.id);
    if (delErr) console.error("Konnte Konto nicht löschen:", u.id, delErr.message);
    else removed++;
  }
  if (data.users.length < 1000) break;
}
console.log(`Inaktive Konten gelöscht: ${removed}`);
