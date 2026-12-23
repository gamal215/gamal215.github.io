/* أدوات جمال — service worker: يخلي الأداة تفتح أوفلاين بالكامل */
var CACHE = 'daftar-v10';
var FILES = [
  './daftar.html',
  './sijil.html',
  './assets/style.css',
  './assets/common.js',
  './assets/curriculum.js',
  './assets/curriculum.json',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/img/a-direct.svg',
  './assets/img/a-coop.svg',
  './assets/img/a-flipped.svg',
  './assets/img/a-play.svg',
  './assets/img/a-inquiry.svg',
  './feed/ideas.json',
  './data/book-exercises.json',
  './data/listening.json',
  './data/preps.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES).catch(function () { /* لو ملف ناقص، كمّل الباقي */ });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;

  /* الصفحة وملف البيانات: نجيب الجديد لو فيه نت، وإلا نرجع للمخزّن */
  if (url.pathname.indexOf('curriculum.json') > -1 || url.pathname.indexOf('ideas.json') > -1 || url.pathname.indexOf('book-exercises.json') > -1 || url.pathname.indexOf('listening.json') > -1 || url.pathname.indexOf('preps.json') > -1 || /(daftar|sijil)\.html$/.test(url.pathname)) {
    e.respondWith(
      fetch(e.request).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return r;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }

  /* باقي الملفات: من الكاش الأول، وبعدين النت */
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) {
        if (r && r.status === 200 && url.origin === location.origin) {
          var copy = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return r;
      }).catch(function () { return hit; });
    })
  );
});
