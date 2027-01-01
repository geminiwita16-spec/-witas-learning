/* Wita's Learning V4.42 - Service Worker offline
   Tugasnya cuma satu: simpan file aplikasinya sendiri di HP,
   jadi dibuka mode pesawat tetap masuk, tidak berhenti di ikon.
   Data Supabase TIDAK di-cache di sini. Nilai offline diurus
   antrean di dalam aplikasi, soal baru tetap lewat tombol cloud. */
var CACHE = "witas-learning-v4-1";
var FILE_APLIKASI = [
  "./",
  "./Index.html",
  "./manifest.json",
  "./ikon-sistem-ajar.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* satu-satu, biar 1 file hilang tidak menggagalkan semuanya */
      return Promise.all(FILE_APLIKASI.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);

  /* Supabase & situs lain: lewat saja, jangan disimpan */
  if (url.origin !== self.location.origin) return;
  if (e.request.method !== "GET") return;

  /* Halaman aplikasi: coba internet dulu (biar versi baru kepakai),
     kalau gagal/offline pakai simpanan di HP. */
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var salinan = res.clone();
        caches.open(CACHE).then(function (c) { c.put("./Index.html", salinan); });
        return res;
      }).catch(function () {
        return caches.match("./Index.html").then(function (r) {
          return r || caches.match("./");
        });
      })
    );
    return;
  }

  /* File lain (ikon, manifest): pakai simpanan, sambil perbarui diam-diam */
  e.respondWith(
    caches.match(e.request).then(function (simpanan) {
      var dariInternet = fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var salinan = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, salinan); });
        }
        return res;
      }).catch(function () { return simpanan; });
      return simpanan || dariInternet;
    })
  );
});
