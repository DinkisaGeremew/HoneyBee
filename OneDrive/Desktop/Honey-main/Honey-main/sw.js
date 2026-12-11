/* HoneyBee Service Worker cleanup — unregisters any previously cached SW and purges caches */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    } catch (_) {}
    try {
      await self.clients.claim();
    } catch (_) {}
    try {
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      await self.registration.unregister();
      for (const client of clients) {
        if (client && typeof client.navigate === 'function') {
          client.navigate(client.url).catch(() => {});
        }
      }
    } catch (_) {}
  })());
});
