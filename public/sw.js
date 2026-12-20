/* Ritazzo service worker.
 *
 * Rule: never cache anything personal. Pages, RSC payloads, server actions,
 * /api/* (auth, product images) and admin all go straight to the network.
 * The worker only:
 *   - shows the precached /offline page when a page navigation fails,
 *   - caches hashed build assets (/_next/static, cache-first) and public
 *     icons/images (stale-while-revalidate).
 *
 * Bump VERSION whenever this file changes; old caches are deleted on activate.
 * Served with Cache-Control: no-store (next.config.ts) so updates land fast.
 */
const VERSION = 'v1';
const OFFLINE_CACHE = `offline-${VERSION}`;
const STATIC_CACHE = `static-${VERSION}`;
const OFFLINE_URL = '/offline';

// Everything the offline page needs to render: the page plus the CSS/JS/font
// files its HTML references.
async function precacheOfflinePage() {
  const cache = await caches.open(OFFLINE_CACHE);
  const response = await fetch(OFFLINE_URL, { cache: 'reload' });
  if (!response.ok) throw new Error(`Offline page returned ${response.status}`);
  const html = await response.clone().text();
  await cache.put(OFFLINE_URL, response);

  const assets = new Set(['/images/brand/logo.svg', '/icons/icon-192.png']);
  for (const match of html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+)"/g)) {
    assets.add(match[1]);
  }
  const staticCache = await caches.open(STATIC_CACHE);
  await Promise.all(
    [...assets].map((url) => staticCache.add(url).catch(() => undefined))
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheOfflinePage().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  const keep = new Set([OFFLINE_CACHE, STATIC_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// Build output: file names change with the content, so a cached copy is
// always right
function isHashedAsset(url) {
  return url.pathname.startsWith('/_next/static/');
}

// public/ files keep their names when replaced, so refresh them in the
// background
function isPublicAsset(url) {
  return (
    url.pathname.startsWith('/icons/') || url.pathname.startsWith('/images/')
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(event.request);
  const refresh = fetch(event.request).then((response) => {
    if (response.ok) cache.put(event.request, response.clone());
    return response;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => undefined));
    return cached;
  }
  return refresh;
}

async function networkOrOffline(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const offline = await caches.match(OFFLINE_URL, { cacheName: OFFLINE_CACHE });
    if (offline) return offline;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return; // server actions, forms
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    // Network only; the response is never stored
    event.respondWith(networkOrOffline(request));
    return;
  }

  if (isHashedAsset(url)) {
    event.respondWith(cacheFirst(request));
  } else if (isPublicAsset(url)) {
    event.respondWith(staleWhileRevalidate(event));
  }
  // Anything else (RSC fetches, prefetches, _next/image) passes through
});
