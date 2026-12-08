const cacheName = 'sanjeevani-app-shell-v2';

async function cacheShell(response) {
  const cache = await caches.open(cacheName);
  const markup = await response.clone().text();
  const assets = [...markup.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1]);
  if (!assets.length) return;
  const missing = [];
  for (const asset of assets) if (!(await cache.match(asset))) missing.push(asset);
  if (missing.length) await cache.addAll(missing);
  await cache.put('/', response);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const response = await fetch('/', { cache: 'reload' });
    if (!response.ok) throw new Error('Could not load application shell.');
    await cacheShell(response);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('sanjeevani-app-shell-') && key !== cacheName) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET' || url.pathname.startsWith('/api/')) return;
  if (event.request.mode === 'navigate') {
    const refresh = fetch(event.request).then((response) => ({
      response, cached: response.ok ? cacheShell(response.clone()).catch(() => {}) : Promise.resolve(),
    }));
    event.waitUntil(refresh.then(({ cached }) => cached).catch(() => {}));
    event.respondWith(refresh.then(({ response }) => response).catch(async () => (await caches.match('/')) || Response.error()));
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const stored = await cache.match(event.request);
      if (stored) return stored;
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone()).catch(() => {});
      return response;
    })());
  }
});
