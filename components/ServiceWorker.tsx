"use client";

import { useEffect } from "react";

/** Registriert den Service Worker (nur im Produktions-Build, damit die Entwicklung nicht gecacht wird). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* ohne Service Worker läuft die Demo trotzdem */
    });
  }, []);
  return null;
}
