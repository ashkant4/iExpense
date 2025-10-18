const CACHE_NAME = 'iexpense-static-v1';
const OFFLINE_URL = './index.html';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// install — pre-cache app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
    .then(cache => cache.addAll(ASSETS_TO_CACHE))
    .then(() => self.skipWaiting())
  );
});

// activate — cleanup old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => {
        if (key !== CACHE_NAME) return caches.delete(key);
      }))
    ).then(() => self.clients.claim())
  );
});

// fetch — cache-first for app shell, network-fallback for others
self.addEventListener('fetch', event => {
  // we only want to handle GET requests
  if (event.request.method !== 'GET') return;
  
  const requestURL = new URL(event.request.url);
  
  // For navigation requests (page loads), try network then cache fallback (freshness)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then(res => {
        // put a copy in cache
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        return res;
      }).catch(async () => {
        const cached = await caches.match(OFFLINE_URL);
        return cached || Response.error();
      })
    );
    return;
  }
  
  // For other requests: try cache first, then network, then cache fallback
  event.respondWith(
    caches.match(event.request).then(cachedResp => {
      if (cachedResp) return cachedResp;
      return fetch(event.request).then(networkResp => {
        // optionally cache the new resource
        return caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, networkResp.clone()).catch(() => { /* ignore quota errors */ });
          return networkResp;
        });
      }).catch(() => {
        // fallback for images or others (could return a placeholder)
        if (event.request.destination === 'image') {
          return new Response('', { status: 404 });
        }
        return caches.match(OFFLINE_URL);
      });
    })
  );
});