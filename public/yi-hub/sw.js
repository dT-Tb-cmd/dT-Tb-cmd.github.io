/* =============================================================
   Project : Yi Hub
   What it does: service worker so Android lets the hub install as an app.
     Network first; if offline, falls back to the last copy it saw.
   Made by : Shadow
   Last edited: 2026-12-06
   ============================================================= */
const CACHE = 'yihub-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request)));
});
