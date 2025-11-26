const CACHE_STATIC = 'MAT-static-v10';
const CACHE_DYNAMIC = 'MAT-dynamic-v1';

const BASE = '/MAT';

const FILES = [
  `${BASE}/index.html`,
  `${BASE}/home.html`,
  `${BASE}/leccion.html`,
  `${BASE}/ejemplo.html`,
  `${BASE}/preguntas.html`,
  `${BASE}/manifest.json`,
  `${BASE}/assets/icon-512.png`, 
  `${BASE}/assets/icon-192.png`, 
  `${BASE}/styles.css`
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_STATIC)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
      .catch(error => {
        console.error('Fallo al cachear archivos:', error);
      })
  );
});

self.addEventListener('activate', e => {
  const whitelist = [CACHE_STATIC, CACHE_DYNAMIC];
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (!whitelist.includes(key)) {
            return caches.delete(key);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cacheRes => {
      return (
        cacheRes ||
        fetch(e.request)
          .then(fetchRes => {
            return caches.open(CACHE_DYNAMIC).then(cache => {
              const isHttp = e.request.url.startsWith('http');
              if (fetchRes.status === 200 && e.request.method === 'GET' && isHttp) {
                cache.put(e.request, fetchRes.clone());
              }
              return fetchRes;
            });
          })
          .catch(() => {
            if (e.request.headers.get('accept').includes('text/html')) {
              return caches.match(`${BASE}/home.html`);
            }
          })
      );
    })
  );
});
