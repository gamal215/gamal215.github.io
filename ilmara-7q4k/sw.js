/* إلمارا — خدمة أوفلاين. كل BUILD جديد بياخد كاش جديد ويمسح اللي قبله. */
var V = 'ilmara-2026-12-25-1';
var SHELL = ['./', './index.html', './app.css', './assets/kufi-black.ttf'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === V ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function put(req, res) {
  if (!res || res.status !== 200 || res.type === 'opaque') return res;
  var copy = res.clone();
  caches.open(V).then(function (c) { c.put(req, copy); }).catch(function () {});
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/ilmara-7q4k/') !== 0) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      Promise.race([
        fetch(req).then(function (r) { return put(req, r); }),
        new Promise(function (_, no) { setTimeout(function () { no(new Error('slow')); }, 3500); })
      ]).catch(function () {
        return caches.match('./index.html').then(function (r) {
          return r || caches.match('./') || new Response('أوفلاين', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) {
        fetch(req).then(function (r) { put(req, r); }).catch(function () {});
        return hit;
      }
      return fetch(req).then(function (r) { return put(req, r); });
    })
  );
});
