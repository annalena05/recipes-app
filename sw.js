const CACHE_NAME = 'rezepte-app-v6';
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
  const url = new URL(event.request.url);

  // Supabase-Daten immer frisch aus dem Netz (Network-First)
  if (url.hostname.includes('supabase.co')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

    // App-Dateien (Network-First mit Cache-Fallback)
    event.respondWith(
    fetch(event.request)
        .then((response) => {
        if (response.ok && event.request.method === 'GET') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
        })
        .catch(() => caches.match(event.request))
    );

});
