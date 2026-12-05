const CACHE_NAME = "planner-event-v2";

// File LOKAL yang di-cache saat install
const urlsToCache = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function putInCache(request, response) {
  if (!response || response.status !== 200 || (response.type !== "basic" && response.type !== "cors")) return;
  const copy = response.clone();
  caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
}

self.addEventListener("fetch", event => {
  const req = event.request;

  // API Google Apps Script & request non-GET selalu langsung ke jaringan
  if (req.method !== "GET" || req.url.includes("script.google.com")) return;

  // Halaman HTML: network-first agar versi terbaru selalu tampil, fallback ke cache saat offline
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req)
        .then(res => { putInCache(req, res); return res; })
        .catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
    );
    return;
  }

  // Aset lain (CDN, ikon, font): cache-first
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req)
        .then(res => { putInCache(req, res); return res; })
        .catch(() => cached);
    })
  );
});
