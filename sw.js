const CACHE_NAME = 'stayperfit-v4';
const urlsToCache = ['./', './index.html', './manifest.json', './icon-192x192.png', './icon-512x512.png', './intro-logo.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const nav = event.request.mode === 'navigate';
  event.respondWith(fetch(event.request, nav ? { cache: 'no-store' } : undefined).catch(() => caches.match(event.request).then(r => r || caches.match('./index.html'))));
});

// Notificações push (mensagens do chat)
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'StayPerfit', {
    body: d.body || 'Tens uma nova mensagem.',
    icon: './icon-192x192.png',
    badge: './icon-192x192.png',
    tag: d.tag || 'stayperfit',
    renotify: true,
    data: { url: d.url || './?chat=1' }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || './?chat=1';
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.postMessage({ type: 'open-chat' }); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
