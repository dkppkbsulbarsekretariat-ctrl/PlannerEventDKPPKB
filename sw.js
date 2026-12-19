const CACHE_NAME = "planner-event-v4";

// File LOKAL yang di-cache saat install
const urlsToCache = [
  "./",
  "./index.html",
  "./config.js",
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

  const url = new URL(req.url);

  // Request non-GET, API Supabase (REST/Realtime/Auth) dan GAS selalu langsung ke jaringan
  if (req.method !== "GET" || url.hostname.endsWith("supabase.co") || url.hostname.includes("script.google")) return;

  // File milik aplikasi sendiri (HTML, config.js, manifest, dll): network-first
  // agar versi terbaru selalu tampil, fallback ke cache saat offline
  if (url.origin === self.location.origin) {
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

// Klik notifikasi pengingat: fokuskan / buka aplikasi
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      const client = list.find(c => "focus" in c);
      return client ? client.focus() : self.clients.openWindow("./");
    })
  );
});
