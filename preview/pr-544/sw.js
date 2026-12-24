// fallow-ignore-file unused-file
// Service worker is fetched at runtime by src/registerServiceWorker.ts; no static import exists
// The build-id placeholder is replaced per build by the sw-build-id plugin in vite.config.ts so each deploy drops old caches
// Prefixed by scope so production and /portfolio/preview/* workers never evict each other's caches
const CACHE_PREFIX = `arii-portfolio:${self.registration.scope}:`;
const CACHE_NAME = `${CACHE_PREFIX}1777370cf87c`;
const LEGACY_CACHE_NAME = 'arii-portfolio-v1';

// Preview kill switch: PR previews must never be cached. An old preview
// worker serving stale markup also prevents the new app JS (which would
// unregister it) from ever loading, so the worker itself must self-destruct
// on update: skip waiting, clear this scope's caches, unregister, and reload
// open preview tabs from the network. Production scope is unaffected.
const IS_PREVIEW = self.registration.scope.includes('/preview/');

// Look up only this worker's cache; caches.match() would also return stale copies from other scopes' caches
function matchOwnCache(request) {
  return caches.open(CACHE_NAME).then((cache) => cache.match(request));
}

// Assets that should be cached on service worker installation
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/favicon.ico',
  '/favicon.png',
  '/apple-touch-icon.png',
];

// Helper to determine if a URL represents a static media asset or font
function isStaticAsset(url) {
  return /\.(png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|eot|mp3|ogg|pdf)(\?.*)?$/i.test(url.pathname);
}

// Helper to determine if a request URL points to a hashed immutable bundle
function isHashedAsset(url) {
  return /\/assets\/.*-[A-Za-z0-9_-]{8,}\.(js|css|webp|png|jpe?g|svg|woff2?)(\?.*)?$/i.test(url.pathname);
}

self.addEventListener('install', (event) => {
  if (IS_PREVIEW) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch((err) => {
        console.warn('Pre-caching warning:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  if (IS_PREVIEW) {
    event.waitUntil(
      caches.keys()
        .then((cacheNames) => Promise.all(
          cacheNames
            .filter((cacheName) => cacheName.startsWith(CACHE_PREFIX))
            .map((cacheName) => caches.delete(cacheName))
        ))
        .then(() => self.registration.unregister())
        .then(() => self.clients.matchAll({ type: 'window' }))
        .then((clients) => Promise.all(
          clients.map((client) => client.navigate(client.url).catch(() => null))
        ))
    );
    return;
  }
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName === LEGACY_CACHE_NAME || (cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME)) {
            return caches.delete(cacheName);
          }
          return null;
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (IS_PREVIEW) return;
  const request = event.request;

  // Only handle GET requests
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Skip cross-origin requests unless they are static assets
  if (url.origin !== self.location.origin) {
    return;
  }

  // Strategy 1: HTML Document Navigation -> Network-First with Cache Fallback
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(() => {
          return matchOwnCache(request).then((cachedResponse) => {
            return cachedResponse || matchOwnCache('/index.html');
          });
        })
    );
    return;
  }

  // Strategy 2: Hashed Bundles -> Cache-First
  if (isHashedAsset(url)) {
    event.respondWith(
      matchOwnCache(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Strategy 3: Static Images / Media / Fonts -> Stale-While-Revalidate
  if (isStaticAsset(url) || url.pathname.startsWith('/assets/') || url.pathname.startsWith('/images/')) {
    event.respondWith(
      matchOwnCache(request).then((cachedResponse) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
            }
            return networkResponse;
          })
          .catch(() => cachedResponse);

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Strategy 4: Default -> Network-First with Cache Fallback
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
        }
        return networkResponse;
      })
      .catch(() => matchOwnCache(request))
  );
});
