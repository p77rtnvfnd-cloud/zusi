import type { MetadataRoute } from "next";
import { BASE } from "@/lib/base";

const LIVE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${BASE}/`,
    name: "Zusi – Kommst du mit?",
    short_name: "Zusi",
    description: "Zu dritt kleine Pläne in der Stadt machen – für Bewohnerinnen im Wohnheim.",
    lang: "de",
    // Mit eingerichteter Datenbank startet die installierte App direkt in der echten Version
    start_url: LIVE ? `${BASE}/live/` : `${BASE}/`,
    scope: `${BASE}/`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7E6E4",
    theme_color: "#F7E6E4",
    categories: ["social", "lifestyle"],
    icons: [
      { src: `${BASE}/icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${BASE}/icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${BASE}/icons/maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Pinnwand", url: LIVE ? `${BASE}/live/entdecken/` : `${BASE}/entdecken/` },
      { name: "Plan aushängen", url: LIVE ? `${BASE}/live/plan-erstellen/` : `${BASE}/plan-erstellen/` },
    ],
  };
}
