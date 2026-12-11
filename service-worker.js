const CACHE_NAME = "zefir-respiracion-v2";
const APP_SHELL = [
  "./",
  "./index.html",
  "./tts-config.js",
  "./app.js?v=7",
  "./styles.css?v=6",
  "./manifest.json"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  /* Navegación: red primero y caché como respaldo offline. */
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

  /* Resto de los recursos del shell: caché primero, red como respaldo. */
  event.respondWith(
    caches.match(event.request).then(function (cacheado) {
      return cacheado || fetch(event.request);
    })
  );
});
