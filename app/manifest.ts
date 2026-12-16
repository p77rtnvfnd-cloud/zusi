import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Zusi – Kommst du mit?",
    short_name: "Zusi",
    description: "Zu dritt kleine Pläne in der Stadt machen – für Bewohnerinnen im Wohnheim (Demo).",
    lang: "de",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FBF1F1",
    theme_color: "#FBF1F1",
    categories: ["social", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Pläne entdecken", url: "/entdecken" },
      { name: "Plan erstellen", url: "/plan-erstellen" },
    ],
  };
}
