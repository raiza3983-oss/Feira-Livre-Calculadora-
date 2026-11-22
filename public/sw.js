/**
 * Service Worker para Funcionamento Offline
 * Aplicação de Identificação de Espécies Aquáticas e Calculadora de Pescados
 */

const CACHE_NAME = 'especies-offline-v2';

const STATIC_ASSETS_TO_PRECACHE = [
  '/index.html',
  '/manifest.json',
  '/dados/peixes.json',
  '/models/aquatic-species/model.json',
  '/models/aquatic-species/weights.bin',
  '/models/aquatic-species/labels.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Pré-carregando arquivos essenciais para modo offline...');
      return cache.addAll(STATIC_ASSETS_TO_PRECACHE).catch((err) => {
        console.warn('[ServiceWorker] Falha em algum recurso do pré-cache:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keyList = await caches.keys();
      let hadLegacyCache = false;

      await Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            if (key === 'especies-offline-v1') {
              hadLegacyCache = true;
            }
            console.log('[ServiceWorker] Removendo cache antigo:', key);
            return caches.delete(key);
          }
          return Promise.resolve();
        })
      );

      await self.clients.claim();

      if (hadLegacyCache) {
        const windowClients = await self.clients.matchAll({ type: 'window' });
        await Promise.all(
          windowClients.map(async (client) => {
            try {
              await client.navigate(client.url);
            } catch {
              // Ignora caso o cliente já esteja recarregando
            }
          })
        );
      }
    })()
  );
});

self.addEventListener('fetch', (event) => {
  // Ignora requisições não-GET
  if (event.request.method !== 'GET') return;

  // Em ambiente de desenvolvimento do Vite, nunca intercepta para evitar cache defasado de chunks
  if (
    self.location.hostname === 'localhost' ||
    self.location.hostname === '127.0.0.1' ||
    self.location.hostname.startsWith('ais-dev-')
  ) {
    return;
  }

  const url = new URL(event.request.url);

  // Não intercepta chamadas de API de terceiros ou websockets
  if (url.origin !== self.origin && !url.hostname.includes('inaturalist') && !url.hostname.includes('gbif')) {
    return;
  }

  // Nunca intercepta rotas de API, arquivos-fonte ou dependências otimizadas do Vite
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.endsWith('.ts') ||
    url.pathname.endsWith('.tsx') ||
    url.searchParams.has('v') ||
    url.searchParams.has('t') ||
    url.searchParams.has('import')
  ) {
    return;
  }

  // Navegação HTML: Network-First com fallback para cache offline
  if (event.request.mode === 'navigate' || event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put('/index.html', responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Ativos estáticos de produção e modelos offline: Stale-While-Revalidate
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse.clone());
              });
            }
          })
          .catch(() => {});

        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          return new Response('Offline: Recurso não disponível em cache local.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
    })
  );
});
