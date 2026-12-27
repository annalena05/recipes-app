const CACHE_NAME = 'rezepte-app-v7';
const APP_SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/main.js',
  './js/state.js',
  './js/labels.js',
  './js/api/recipesApi.js',
  './js/ui/renderList.js',
  './js/ui/filters.js',
  './js/ui/recipeForm.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
    .then((cache) => cache.addAll(APP_SHELL))
    .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
        .then((keys) =>
            Promise.all(
                keys
                .filter((k) => k !== CACHE_NAME)
                .map((k) => caches.delete(k))
            )
        )
        .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {

  const request = event.request;
  const url = new URL(request.url);

  // Nur GET-Requests behandeln
  if (request.method !== 'GET') return;

  // Andere Domains nicht cachen
  if (url.origin !== self.location.origin) return;

  // Supabase immer direkt aus dem Netzwerk
  if (url.hostname.includes('supabase.co')) {
    event.respondWith(fetch(request));
    return;
  }

  // HTML, CSS und JavaScript: Network First
  event.respondWith(
    fetch(request, { cache: 'no-store' })
      .then((response) => {

        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => cache.put(request, copy));
        }

        return response;
      })
      .catch(async () => {

        const cached = await caches.match(request);

        if (cached) return cached;

        // Offline-Fallback für HTML
        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }

        return new Response('Offline - Datei nicht verfügbar', {
          status: 503,
          headers: {
            'Content-Type': 'text/plain'
          }
        });
      })
  );
});
