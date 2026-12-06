/*
 * sw.js — service worker: pozwala korzystać z aplikacji bez internetu po pierwszym otwarciu strony.
 *
 * Strategia „najpierw sieć”: przy dostępie do internetu zawsze pobierana jest najnowsza wersja
 * plików z serwera (z pominięciem pamięci podręcznej HTTP przeglądarki) i odświeżana kopia
 * w pamięci podręcznej service workera. Bez internetu pliki są brane z tej kopii.
 * Service worker przechowuje WYŁĄCZNIE pliki aplikacji — żadnych postępów ani ustawień gracza.
 *
 * Przy dodawaniu nowych plików do aplikacji należy dopisać je do listy APP_FILES
 * i zwiększyć numer w CACHE_NAME.
 */
'use strict';

var CACHE_NAME = 'memory-games-v4';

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
  './css/games/water-sort.css',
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
  './js/games/water-sort.js',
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

// Kopia odpowiedzi z nagłówkiem „Cache-Control: no-cache”. Bez tego Chrome przy odświeżeniu
// strony bierze pliki CSS/JS z pamięci karty (max-age=600 z GitHub Pages) i w ogóle nie pyta
// service workera — po aktualizacji widać by było starą wersję jeszcze przez 10 minut.
function revalidateEachTime(res) {
  var headers = new Headers(res.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: headers });
}

// Pobieranie: najpierw sieć, w razie braku połączenia — kopia z pamięci podręcznej
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // cache: 'no-cache' — przeglądarka zawsze pyta serwer, czy plik się zmienił (zwykle krótka
  // odpowiedź 304). Bez tego GitHub Pages (Cache-Control: max-age=600) pozwala przeglądarce
  // przez 10 minut używać starych plików, więc po aktualizacji widać było poprzednią wersję.
  // Żądania nawigacji (strona) nie można skopiować z nowymi opcjami — pobieramy je po adresie.
  var fresh = req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(req, { cache: 'no-cache' });
  event.respondWith(
    fresh.then(function (res) {
      if (!res || !res.ok || res.type !== 'basic') return res;
      var copy = res.clone();
      caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
      return revalidateEachTime(res);
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || caches.match('./index.html');
      });
    })
  );
});
