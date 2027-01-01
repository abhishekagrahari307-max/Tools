/* Offline cache for the New Year 2027 greeting page only.
 *
 * This service worker is registered by new-year.html; its scope is the
 * repository root on GitHub Pages, so the fetch handler below deliberately
 * only intercepts requests for this page's own assets (network-first, so
 * updates appear immediately when online) and lets every other request —
 * including all other ToolKit Pro pages — go straight to the network.
 */
const CACHE = 'toolkit-new-year-v13';
const ASSETS = [
  './new-year.html',
  './new-year.css',
  './new-year.js',
  './vendor/qrcode-generator.js',
  './vendor/qrcode-generator-utf8.js',
  './new-year-preview.jpg',
  './new-year.webmanifest',
  './new-year-icon-192.png',
  './new-year-icon-512.png',
  './occasion-studio.html',
  './occasion-studio.css',
  './occasion-studio.js',
  './occasion-studio.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('toolkit-new-year') && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const file = url.pathname.split('/').pop();
  const isAsset = ASSETS.some((asset) => asset.endsWith('/' + file));
  const isNavigation =
    request.mode === 'navigate' && (file === 'new-year.html' || file === 'occasion-studio.html');
  if (!isAsset && !isNavigation) return; // passthrough: default network handling

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const hit = await caches.match(request, { ignoreSearch: true });
        if (hit) return hit;
        if (isNavigation) {
          const page = await caches.match('./' + file, { ignoreSearch: true });
          if (page) return page;
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      }),
  );
});
