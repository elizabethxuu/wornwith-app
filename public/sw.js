// Worn With Care service worker: makes the site installable and keeps the
// passports you have already opened readable without a connection.
//
// Pages: network first, so a new release shows as soon as you are online;
// the last copy is used when offline. Built files (/assets, hashed): cache
// first. Pictures and fonts: served from cache, refreshed in the background.
// Never cached: the AI and other /api calls, videos, and analytics.

const VERSION = "ww-1";
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;
const MEDIA = `${VERSION}-media`;
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(PAGES).then((c) => c.addAll([OFFLINE, "/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_vercel/") || /\.(mp4|webm|mov)$/i.test(url.pathname) || req.headers.has("range")) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)).then(() => trim(PAGES, 40)); }
          return res;
        })
        .catch(async () => (await caches.match(req, { ignoreSearch: false })) || (await caches.match(req, { ignoreSearch: true })) || (await caches.match(OFFLINE)))
    );
    return;
  }

  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(ASSETS).then((c) => c.put(req, copy)).then(() => trim(ASSETS, 120)); }
        return res;
      }))
    );
    return;
  }

  if (/\.(webp|png|jpe?g|svg|woff2?|json)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(MEDIA).then(async (c) => {
        const hit = await c.match(req);
        const fresh = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()).then(() => trim(MEDIA, 150)); return res; }).catch(() => hit);
        return hit || fresh;
      })
    );
  }
});
