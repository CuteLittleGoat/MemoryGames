/*
 * sw.js — service worker: pozwala korzystać z aplikacji bez internetu po pierwszym otwarciu strony.
 *
 * Strategia „najpierw sieć”: przy dostępie do internetu zawsze pobierana jest najnowsza wersja
 * plików (i odświeżana kopia w pamięci podręcznej). Bez internetu pliki są brane z pamięci podręcznej.
 * Service worker przechowuje WYŁĄCZNIE pliki aplikacji — żadnych postępów ani ustawień gracza.
 *
 * Przy dodawaniu nowych plików do aplikacji należy dopisać je do listy APP_FILES
 * i zwiększyć numer w CACHE_NAME.
 */
'use strict';

var CACHE_NAME = 'memory-games-v1';

var APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/base.css',
  './css/games/simon.css',
  './css/games/memory.css',
  './css/games/lights-out.css',
  './css/games/visual-memory.css',
  './css/games/chimp-test.css',
  './css/games/odd-one-out.css',
  './css/games/number-memory.css',
  './css/games/flow-free.css',
  './js/core/utils.js',
  './js/core/shapes.js',
  './js/core/audio.js',
  './js/core/ui.js',
  './js/games/simon.js',
  './js/games/memory.js',
  './js/games/lights-out.js',
  './js/games/visual-memory.js',
  './js/games/chimp-test.js',
  './js/games/odd-one-out.js',
  './js/games/number-memory.js',
  './js/games/flow-free.js',
  './js/app.js',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png'
];

// Instalacja: zapisanie wszystkich plików aplikacji w pamięci podręcznej
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(APP_FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

// Aktywacja: usunięcie starych wersji pamięci podręcznej
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Pobieranie: najpierw sieć, w razie braku połączenia — kopia z pamięci podręcznej
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('./index.html');
      });
    })
  );
});
