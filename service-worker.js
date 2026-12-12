const CACHE_NAME = "zefir-v13";

const VOCES = ["elena", "tomas"];
const CLIPS = [
  "inicio.mp3", "inhala.mp3", "un_poco_mas.mp3", "sostene.mp3", "exhala.mp3",
  "cambia.mp3", "normal.mp3", "fin.mp3", "muestra.mp3"
];
const AUDIO = [];
VOCES.forEach(function (voz) {
  CLIPS.forEach(function (clip) { AUDIO.push("./assets/audio/voices/" + voz + "/" + clip); });
});

const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=15",
  "./app.js?v=15",
  "./manifest.json"
];
const PRECACHE = APP_SHELL.concat(AUDIO);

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
        if (respuesta && respuesta.ok) {
          const copia = respuesta.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copia); });
        }
        return respuesta;
      });
    })
  );
});
