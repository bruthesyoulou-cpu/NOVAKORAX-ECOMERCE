const CACHE_NAME = 'novakorax-static-v1';

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Installation du Service Worker et mise en cache initiale
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Mise en cache statique réussie');
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activation et nettoyage des anciens caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Stratégie d'interception : Stale-While-Revalidate
self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes d'API (Supabase, Stripe, etc.) et WebSocket
  if (
    event.request.url.includes('/supabase') || 
    event.request.url.includes('/api') || 
    event.request.url.includes('socket.io') ||
    event.request.url.includes('/_next/webpack-hmr') // Ne pas bloquer le HMR en dev
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        // Mettre en cache la nouvelle version (si c'est une requête valide GET)
        if (event.request.method === 'GET' && networkResponse.status === 200) {
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
          });
        }
        return networkResponse;
      }).catch(() => {
        // En cas de coupure 4G totale et si aucun cache n'existe pour cette page
        if (event.request.mode === 'navigate') {
          return caches.match('/');
        }
      });

      // Retourne le cache immédiatement (Stale), puis met à jour en arrière-plan (Revalidate)
      return cachedResponse || fetchPromise;
    })
  );
});
