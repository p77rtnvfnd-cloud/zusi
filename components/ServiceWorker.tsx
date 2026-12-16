"use client";

import { useEffect } from "react";
import { BASE } from "@/lib/base";

/** Registriert den Service Worker (nur im Produktions-Build, damit die Entwicklung nicht gecacht wird). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(`${BASE}/sw.js`, { scope: `${BASE}/` }).catch(() => {
      /* ohne Service Worker läuft die Demo trotzdem */
    });
  }, []);
  return null;
}
