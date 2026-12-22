// PrintEasy service worker: network first, falls back to cache. Never touches Supabase calls.
// Bump VERSION on every release: installed apps then update themselves automatically.
const VERSION = '12';
const CACHE = 'printeasy-v' + VERSION;
const ASSETS = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request))
  );
});

self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (_) {}
  e.waitUntil(clients.matchAll({ type: 'window' }).then(list => {
    if (list.some(c => c.visibilityState === 'visible')) return; // app is open: it alerts by itself
    return self.registration.showNotification(d.title || 'PrintEasy Shop', {
      body: d.body || 'New update', icon: 'merchant-192.png', badge: 'merchant-192.png',
      tag: 'job', renotify: true, vibrate: [200, 100, 200]
    });
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.includes('merchant.html')) return c.focus();
    return clients.openWindow('merchant.html');
  }));
});
