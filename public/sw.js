/* Jamea offline: the network always comes first, so an update is seen at once.
   The saved copy is used only when there is no internet.
   Never touched here: anything that is not a GET, the database, and the recitation
   (quran-track.js keeps that itself, only for the surahs the family listened to). */
const CACHE = 'jamea-site-1';
const LIBRARIES = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('jamea-site-') && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

const isLibrary = url => LIBRARIES.includes(url.hostname);
const mine = url => url.origin === self.location.origin || isLibrary(url);

async function keep(request, response) {
  if (response.status !== 200) return;
  const cache = await caches.open(CACHE), url = new URL(request.url);
  await cache.put(request.url, response);
  if (isLibrary(url) || !url.search) return;
  // an older version of the same file (?v=…) is no longer needed
  for (const old of await cache.keys()) {
    const o = new URL(old.url);
    if (o.origin === url.origin && o.pathname === url.pathname && o.search !== url.search) await cache.delete(old);
  }
}
// Libraries are asked for with CORS, so the saved copy is a normal, readable one.
const get = request => isLibrary(new URL(request.url)) ? fetch(request.url, { mode: 'cors', credentials: 'omit' })
  // the page itself is always checked with the server: a stored copy would name last week's files
  : fetch(request.mode === 'navigate' ? new Request(request, { cache: 'no-cache' }) : request);

self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('range') || !mine(url)) return;
  event.respondWith((async () => {
    try {
      const response = await get(request);
      event.waitUntil(keep(request, response.clone()));
      return response;
    } catch (error) {
      const cache = await caches.open(CACHE);
      const saved = await cache.match(request.url) || (request.mode === 'navigate' ? await cache.match('/') : null);
      if (saved) return saved;
      throw error;
    }
  })());
});

// The first visit loads before this worker is ready: the page sends the list of what it used.
self.addEventListener('message', event => {
  if (!event.data || !Array.isArray(event.data.keep)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const address of event.data.keep) {
      const url = new URL(address, self.location.origin);
      if (!mine(url) || await cache.match(url.href)) continue;
      try { const request = new Request(url.href); await keep(request, await get(request)); } catch (e) { /* tried again next visit */ }
    }
  })());
});
