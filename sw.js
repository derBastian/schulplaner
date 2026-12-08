// Schulplaner: Programm offline bereithalten. Daten liegen NICHT hier, sondern im Browser-Speicher.
const CACHE = 'schulplaner-ef11e9e2a6';
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('schulplaner-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // Dropbox, Moodle usw. nie zwischenspeichern
  if (r.mode === 'navigate') {   // Programm: erst Netz (Neuerungen sofort), ohne Netz die gespeicherte Fassung
    e.respondWith(fetch(r).then(res => { const k = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', k)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(x => x || fetch(r)));
});
