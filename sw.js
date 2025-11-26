const CACHE_STATIC = 'primos-static-v12'; // Nueva versión
const CACHE_DYNAMIC = 'primos-dynamic-v2';

const FILES = [
  './',
  './index.html',
  './home.html',
  './leccion.html', 
  './ejemplo.html',
  './preguntas.html',
  './manifest.json',
  './styles.css',
  './script.js',
  './sw.js',
  './assets/icon-512.png',
  './assets/icon-192.png',
  './data/leccion-primos.json'
];

self.addEventListener('install', e => {
  console.log('🔄 Service Worker: Instalando...');
  e.waitUntil(
    caches.open(CACHE_STATIC)
      .then(cache => {
        console.log('📦 Cacheando archivos estáticos');
        return cache.addAll(FILES);
      })
      .then(() => {
        console.log('✅ Todos los archivos cacheados');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('❌ Fallo al cachear:', error);
      })
  );
});

self.addEventListener('activate', e => {
  console.log('🎯 Service Worker: Activado');
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_STATIC && key !== CACHE_DYNAMIC) {
            console.log('🗑️ Eliminando cache viejo:', key);
            return caches.delete(key);
          }
        })
      )
    ).then(() => {
      console.log('🚀 Service Worker listo');
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cacheRes => {
      // Si está en cache, devolverlo
      if (cacheRes) {
        console.log('📂 Sirviendo desde cache:', e.request.url);
        return cacheRes;
      }
      
      // Si no está en cache, hacer fetch y cachear
      return fetch(e.request)
        .then(fetchRes => {
          // Solo cachear requests GET exitosas
          if (fetchRes.status === 200 && e.request.method === 'GET') {
            return caches.open(CACHE_DYNAMIC).then(cache => {
              cache.put(e.request, fetchRes.clone());
              console.log('💾 Cacheado dinámicamente:', e.request.url);
              return fetchRes;
            });
          }
          return fetchRes;
        })
        .catch(() => {
          // Fallback para páginas HTML
          if (e.request.destination === 'document' || 
              e.request.headers.get('accept').includes('text/html')) {
            return caches.match('./home.html');
          }
        });
    })
  );
});