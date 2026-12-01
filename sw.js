// Service worker mínimo: hace que la página se pueda instalar como app.
// No guarda pedidos ni datos: todo se pide siempre en vivo a la planilla.
const CACHE = 'jerky-v1';
const BASICOS = ['./', 'index.html', 'panel.html', 'icono-cliente-192.png', 'icono-admin-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Red primero (así siempre ves la última versión); si no hay internet, lo guardado.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {});
      return r;
    }).catch(() => caches.match(req))
  );
});
