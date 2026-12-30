// Rețeaua întâi, copia salvată când nu e internet.
const PREFIX = "anul-nou-";
const CACHE = PREFIX + "v1";
const ASSETS = ["./", "./style.css", "./app.js", "./manifest.webmanifest", "./fonts/bs-latin.woff2", "./fonts/bs-latin-ext.woff2",
  "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
// Șterge doar versiunile vechi proprii: cache-ul e comun cu celelalte aplicații de pe domeniu.
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (res.ok) e.waitUntil(cache.put(e.request.url.split("?")[0], res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
