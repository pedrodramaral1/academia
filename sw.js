// Rede primeiro, para nunca prender na versão antiga; 2 s sem resposta (sinal ruim da academia), usa a guardada.
const CACHE = 'academia-4';
const BASE = ['./', 'manifest.webmanifest', 'fonts/funnel-display-latin.woff2', 'icones/icone-180.png',
  ...['back', 'chest', 'legs', 'shoulders', 'arms', 'core', 'gear'].map(n => `esculturas/${n}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
// Só limpa o que é deste app: outros apps no mesmo endereço dividem os caches.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(l => Promise.all(l.filter(k => k.startsWith('academia-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const rede = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    const guardada = await cache.match(e.request, { ignoreSearch: true });
    if (!guardada) return rede;
    rede.catch(() => {});
    return Promise.race([rede.catch(() => guardada), new Promise(ok => setTimeout(ok, 2000, guardada))]);
  })());
});
