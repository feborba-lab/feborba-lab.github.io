// Service worker do Bora (gerado no build). Guarda o app inteiro para funcionar sem internet.
// Atualizar o app NÃO mexe nos dados: eles ficam no IndexedDB, que o service worker nunca toca.
const VERSAO = '__VERSAO__';
const BASE = '__BASE__';
const CACHE = `bora-${VERSAO}`;
const ARQUIVOS = __ARQUIVOS__.map((f) => BASE + f);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
});

self.addEventListener('message', (e) => {
  if (e.data === 'pular-espera') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('bora-') && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // sites de fora (ex.: Open Food Facts) não passam por aqui
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const achou = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
      if (achou) return achou;
      if (req.mode === 'navigate') {
        const home = await cache.match(BASE);
        if (home) return home;
      }
      try { return await fetch(req); } catch { return new Response('Sem conexão', { status: 503 }); }
    })(),
  );
});
