// Keeps the LPG app itself on the phone so it opens without internet.
// Data comes from Google (script.google.com) and is never cached here – the page keeps its own last copy.
const CACHE = 'lpg-app-v1';
const APP = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /google(usercontent)?\.com$/.test(u.hostname) && !/fonts\.g/.test(u.hostname)) return;
  // app files and fonts: use the network when online (so updates arrive), fall back to the saved copy offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(m => m || caches.match('./index.html'))));
});
