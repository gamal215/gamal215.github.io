var C = "esma-v3";
var ASSETS = ["./", "index.html",
  "audio/a-alef.m4a", "audio/a-baa.m4a", "audio/a-taa.m4a", "audio/a-thaa.m4a", "audio/a-jeem.m4a",
  "audio/good.m4a", "audio/again.m4a"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET"){ return; }
  e.respondWith(
    caches.match(e.request).then(function(hit){
      return hit || fetch(e.request).then(function(res){
        if(res && res.ok && e.request.url.indexOf("?") === -1){
          var copy = res.clone();
          caches.open(C).then(function(c){ c.put(e.request, copy); }).catch(function(){});
        }
        return res;
      }).catch(function(){ return caches.match("index.html"); });
    })
  );
});
