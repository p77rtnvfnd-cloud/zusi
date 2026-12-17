"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
/** Öffentlicher Schlüssel (anon / publishable) – darf im Browser stehen, Rechte regelt die Datenbank */
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const LIVE_CONFIGURED = Boolean(url && key);

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!LIVE_CONFIGURED) throw new Error("Supabase ist nicht eingerichtet");
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "zusi-auth" },
    });
  }
  return client;
}
