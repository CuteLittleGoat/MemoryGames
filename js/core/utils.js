/*
 * utils.js — wspólne funkcje pomocnicze.
 * Tworzy globalną przestrzeń nazw MG (Memory Games), z której korzystają wszystkie pozostałe pliki.
 * Brak modułów ES jest celowy: skrypty klasyczne działają też z file:// i w WebView Androida.
 */
(function () {
  'use strict';

  var MG = (window.MG = window.MG || {});

  /* ---------- Losowanie ---------- */

  // Losowa liczba całkowita z przedziału [min, max] (oba końce włącznie)
  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  // Losowy element tablicy
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Tasowanie Fishera–Yatesa; zwraca NOWĄ tablicę (oryginał bez zmian)
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Zakres liczb [0, 1, ..., n-1]
  function range(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    return a;
  }

  // Ograniczenie wartości do przedziału [min, max]
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /* ---------- Timery z możliwością zbiorowego anulowania ---------- */

  /*
   * Każda uruchomiona gra dostaje własny zestaw timerów.
   * Gdy gracz wraca do menu lub zmienia ustawienia, wywoływane jest cancelAll():
   * wszystkie oczekujące setTimeout są czyszczone, a obietnice z sleep() już nigdy się nie rozwiązują.
   * Dzięki temu funkcje async (np. prezentacja sekwencji w Simon) po prostu „zamierają”
   * i nie modyfikują planszy, która już nie istnieje — bez ręcznego sprawdzania flag.
   */
  function createTimers() {
    var ids = new Set();
    return {
      // Odczekanie ms milisekund (do użycia z await)
      sleep: function (ms) {
        return new Promise(function (resolve) {
          var id = setTimeout(function () {
            ids.delete(id);
            resolve();
          }, ms);
          ids.add(id);
        });
      },
      // Jednorazowe wywołanie funkcji po ms milisekundach; zwraca id do ewentualnego anulowania
      after: function (ms, fn) {
        var id = setTimeout(function () {
          ids.delete(id);
          fn();
        }, ms);
        ids.add(id);
        return id;
      },
      // Anulowanie pojedynczego timera
      cancel: function (id) {
        clearTimeout(id);
        ids.delete(id);
      },
      // Anulowanie wszystkich timerów danej gry
      cancelAll: function () {
        ids.forEach(function (id) { clearTimeout(id); });
        ids.clear();
      }
    };
  }

  /* ---------- Polska odmiana liczebników ---------- */

  // plural(5, 'pole', 'pola', 'pól') → 'pól'; zgodnie z regułami języka polskiego
  function plural(n, one, few, many) {
    if (n === 1) return one;
    var d = n % 10, h = n % 100;
    if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return few;
    return many;
  }

  // Liczba z odmienionym rzeczownikiem, np. "5 cyfr"
  function countLabel(n, one, few, many) {
    return n + ' ' + plural(n, one, few, many);
  }

  // Czy użytkownik prosi system o ograniczenie animacji
  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  MG.utils = {
    randInt: randInt,
    pick: pick,
    shuffle: shuffle,
    range: range,
    clamp: clamp,
    createTimers: createTimers,
    plural: plural,
    countLabel: countLabel,
    reducedMotion: reducedMotion
  };

  // Rejestr gier — wypełniany przez pliki js/games/*.js
  MG.games = MG.games || [];
  MG.registerGame = function (def) {
    MG.games.push(def);
  };
})();
