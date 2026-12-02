// Chemie-Labor – Offline-Cache. Bei Updates VERSION erhöhen.
const VERSION = 'chemielabor-v24';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Seite: erst Netz (für Updates), sonst Cache
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(r => {
        // Nur einwandfreie Seiten merken – sonst startet die App offline mit einer Fehlerseite
        if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
        return r;
      })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Alles andere (Icons, Google Fonts): Cache zuerst, im Hintergrund auffrischen
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => {
      if (r && (r.ok || r.type === 'opaque')) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
