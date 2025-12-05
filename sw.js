// Service Worker MacroDiet PWA v1.0
const CACHE_NAME = 'macrodiet-v1.0.3';
const urlsToCache = [
  '/',
  'https://52db725e92f5c096ad70dff011138393.cdn.bubble.io/f1764266787554x846390791503570700/192.png',
  'https://52db725e92f5c096ad70dff011138393.cdn.bubble.io/f1764266798658x461434605296241900/512.png'
];

// Installation
self.addEventListener('install', (event) => {
  console.log('✅ SW: Installation en cours...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ SW: Cache ouvert');
        return cache.addAll(urlsToCache).catch((err) => {
          console.warn('⚠️ SW: Certaines ressources non cachées', err);
        });
      })
  );
  self.skipWaiting();
});

// Activation
self.addEventListener('activate', (event) => {
  console.log('✅ SW: Activation');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ SW: Suppression ancien cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch (Network First, fallback Cache)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('stripe.com')) return;
  if (event.request.url.includes('googleapis.com')) return;
  if (event.request.url.includes('bubble.io/api')) return;
  
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});

// Messages
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('✅ Service Worker MacroDiet chargé');
