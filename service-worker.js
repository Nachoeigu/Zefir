const CACHE_NAME = "zefir-v31";

// Las voces (assets/audio/voices/...) ya no se precachean todas (son cientos de clips):
// se guardan la primera vez que se usan y quedan disponibles sin conexión.
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=20",
  "./app.js?v=29",
  "./manifest.json",
  "./data/guiones.json?v=23"
];
const PRECACHE = APP_SHELL;

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(url).catch(function () {});
      }));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(function () {
        return caches.match(event.request).then(function (r) {
          return r || caches.match("./index.html");
        });
      })
    );
    return;
  }

  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.match(event.request).then(function (cacheado) {
      if (cacheado) return cacheado;
      return fetch(event.request).then(function (respuesta) {
        if (respuesta && respuesta.status === 200) {
          const copia = respuesta.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copia); });
        }
        return respuesta;
      });
    })
  );
});
