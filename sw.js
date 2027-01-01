/* Wita's Learning V4.42 - service worker offline */
var CACHE="witas-learning-v4-42";
self.addEventListener("install",function(e){ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(["./","./Index.html"]).catch(function(){}); })); });
self.addEventListener("activate",function(e){ e.waitUntil(caches.keys().then(function(keys){ return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);})); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("fetch",function(e){
  var req=e.request; if(req.method!=="GET") return;
  var url=new URL(req.url);
  /* Supabase jangan pernah di-cache: nilai/soal selalu langsung ke server */
  if(url.hostname.indexOf("supabase.co")!==-1) return;
  if(req.mode==="navigate"){
    e.respondWith(fetch(req).then(function(res){ var salin=res.clone(); caches.open(CACHE).then(function(c){c.put("./Index.html",salin);}); return res; }).catch(function(){ return caches.match("./Index.html").then(function(r){ return r||caches.match("./"); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(cached){
    var jaringan=fetch(req).then(function(res){ if(res&&res.ok){ var salin=res.clone(); caches.open(CACHE).then(function(c){c.put(req,salin);}); } return res; }).catch(function(){ return cached; });
    return cached||jaringan;
  }));
});
