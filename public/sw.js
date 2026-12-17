/* Zusi Service Worker – macht die Demo offline nutzbar.
   Seiten: erst Netz, sonst Cache. Statische Dateien: erst Cache. */
const VERSION = "zusi-v6";
// Basis-Pfad aus dem eigenen Speicherort ableiten ("" lokal, "/zusi" auf GitHub Pages)
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const PAGES = ["/", "/entdecken/", "/runde/", "/treffen/", "/plan-erstellen/", "/profil/", "/live/", "/live/entdecken/", "/live/runden/", "/live/runde/", "/live/plan-erstellen/", "/live/profil/"].map((p) => BASE + p);
const ASSETS = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png"].map(
  (p) => BASE + p,
);

/** Lädt alle Seiten und die darin verlinkten Skripte/Styles/Schriften in den Cache. */
async function precache() {
  const cache = await caches.open(VERSION);
  await cache.addAll(ASSETS);
  const assetUrls = new Set();
  for (const page of PAGES) {
    const res = await fetch(page, { cache: "reload" });
    if (!res.ok) continue;
    const html = await res.clone().text();
    await cache.put(page, res);
    for (const m of html.matchAll(/(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/g)) assetUrls.add(m[1]);
  }
  await cache.addAll([...assetUrls]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Seitenaufrufe: Netz zuerst, offline aus dem Cache
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(url.pathname, copy));
          return res;
        })
        .catch(async () => {
          const path = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
          return (
            (await caches.match(url.pathname)) || (await caches.match(path)) || (await caches.match(BASE + "/"))
          );
        }),
    );
    return;
  }

  // Statische Dateien (JS, CSS, Schriften, Icons): Cache zuerst
  if (url.pathname.startsWith(BASE + "/_next/static/") || url.pathname.startsWith(BASE + "/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
            return res;
          }),
      ),
    );
    return;
  }

  // Sonstiges (z. B. Daten für Seitenwechsel): Netz, sonst Cache
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || Response.error())),
  );
});
