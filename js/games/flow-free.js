/*
 * flow-free.js — Flow Free (G08): łączenie par punktów nieprzecinającymi się ścieżkami.
 *
 * Generowanie planszy (zawsze rozwiązywalnej):
 *  1. Losowa ścieżka Hamiltona przez wszystkie pola siatki — algorytm „backbite”
 *     (start od ścieżki wężykiem, potem tysiące losowych przekształceń).
 *  2. Ścieżka jest cięta na k odcinków (każdy ≥ 3 pola); końce odcinka stają się parą punktów.
 *  Odcinki razem pokrywają całą planszę, więc istnieje rozwiązanie spełniające wszystkie reguły.
 *  Każde poprawne rozwiązanie gracza jest akceptowane (nie musi być identyczne z wygenerowanym).
 *
 * Sterowanie: przeciąganie palcem od punktu końcowego. Powrót po własnej ścieżce ją skraca,
 * wejście na cudzą ścieżkę lub cudzy punkt jest blokowane. Dotknięcie punktu bez przeciągania
 * usuwa trasę tej pary; dotknięcie środka trasy ucina ją w tym miejscu.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  var COLORS = ['#ef5350', '#3f8cff', '#35c46a', '#f6c636', '#ff8a3d', '#27c9cf',
    '#ff6fae', '#a66bff', '#c48a5a', '#e8ecf8', '#a8e05f', '#8f9bb3'];
  var CELL = 100; // rozmiar pola w jednostkach SVG

  function maxPairs(size) { return Math.min(12, Math.floor(size * size / 3)); }

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '4 × 4 · 3 pary', values: { size: 4, pairs: 3 } },
      { id: 'easy', label: 'Łatwy', hint: '5 × 5 · 5 par', values: { size: 5, pairs: 5 } },
      { id: 'medium', label: 'Średni', hint: '6 × 6 · 6 par', values: { size: 6, pairs: 6 } },
      { id: 'hard', label: 'Trudny', hint: '7 × 7 · 8 par', values: { size: 7, pairs: 8 } },
      { id: 'advanced', label: 'Zaawansowany', hint: '8 × 8 · 10 par', values: { size: 8, pairs: 10 } },
      { id: 'expert', label: 'Bardzo trudny', hint: '9 × 9 · 12 par', values: { size: 9, pairs: 12 } }
    ],
    fields: [
      { id: 'size', label: 'Plansza', type: 'choice', options: [4, 5, 6, 7, 8, 9].map(function (n) { return { value: n, label: n + ' × ' + n }; }) },
      { id: 'pairs', label: 'Liczba par', type: 'stepper', min: 2, max: function (v) { return maxPairs(v.size); } },
      {
        id: 'fill', label: 'Warunek ukończenia', type: 'choice',
        options: [
          { value: 'full', label: 'Klasyczny', hint: 'połącz i wypełnij planszę' },
          { value: 'connect', label: 'Uproszczony', hint: 'wystarczy połączyć pary' }
        ]
      }
    ],
    defaults: { size: 6, pairs: 6, fill: 'full' },
    normalize: function (v) {
      v.pairs = U.clamp(v.pairs, 2, maxPairs(v.size));
      return v;
    },
    summary: function (v) {
      return v.size + ' × ' + v.size + ' · ' + U.countLabel(v.pairs, 'para', 'pary', 'par') + (v.fill === 'connect' ? ' · bez wypełniania' : '');
    }
  };

  var help = [
    '<p>Na planszy są pary punktów w tym samym kolorze (i z tym samym numerem). <b>Połącz każdą parę linią</b>.</p>',
    '<h3>Zasady</h3>',
    '<ul><li>Linia biegnie przez sąsiednie pola w pionie i poziomie — nie po skosie.</li>',
    '<li>Linie nie mogą się przecinać ani zajmować tego samego pola.</li>',
    '<li>Linia nie może przechodzić przez punkt innego koloru.</li>',
    '<li>W wariancie klasycznym <b>wszystkie pola planszy</b> muszą być zajęte przez linie.</li></ul>',
    '<h3>Sterowanie</h3>',
    '<ul><li>Połóż palec na punkcie i przeciągnij do drugiego punktu tego samego koloru.</li>',
    '<li>Cofnięcie palca po własnej linii ją skraca.</li>',
    '<li>Dotknięcie środka istniejącej linii ucina ją w tym miejscu — możesz prowadzić dalej w nowym kierunku.</li>',
    '<li>Dotknięcie punktu (bez przeciągania) usuwa całą linię tej pary.</li>',
    '<li>Na cudzą linię nie da się wejść — najpierw ją skróć lub usuń.</li>',
    '<li><b>Cofnij</b> cofa ostatnią zmianę, <b>Wyczyść</b> usuwa wszystkie linie.</li></ul>',
    '<p>Pary można łączyć w dowolnej kolejności. Każda plansza ma rozwiązanie, a liczy się każde rozwiązanie zgodne z zasadami.</p>',
    '<p class="note">Wskazówka: zacznij od par przy krawędziach i w narożnikach; pilnuj, by nie odciąć pustego obszaru, którego żadna linia nie zdoła wypełnić.</p>'
  ].join('');

  /* ---------- Generator ---------- */

  function neighborsOf(i, n) {
    var r = Math.floor(i / n), c = i % n, out = [];
    if (r > 0) out.push(i - n);
    if (r < n - 1) out.push(i + n);
    if (c > 0) out.push(i - 1);
    if (c < n - 1) out.push(i + 1);
    return out;
  }

  function adjacent(a, b, n) {
    var ra = Math.floor(a / n), ca = a % n, rb = Math.floor(b / n), cb = b % n;
    return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
  }

  // Losowa ścieżka Hamiltona metodą „backbite”
  function hamiltonianPath(n) {
    var N = n * n;
    var path = [];
    for (var r = 0; r < n; r++) {
      for (var k = 0; k < n; k++) path.push(r * n + (r % 2 === 0 ? k : n - 1 - k));
    }
    var pos = new Int32Array(N);
    function reindex(from, to) { for (var q = from; q <= to; q++) pos[path[q]] = q; }
    reindex(0, N - 1);
    var iterations = 3000 + N * 60;
    for (var it = 0; it < iterations; it++) {
      if (Math.random() < 0.5) { path.reverse(); reindex(0, N - 1); }
      var last = N - 1;
      var end = path[last];
      var nbs = neighborsOf(end, n).filter(function (x) { return x !== path[last - 1]; });
      if (!nbs.length) continue;
      var nb = nbs[Math.floor(Math.random() * nbs.length)];
      var i = pos[nb];
      // Koniec łączy się z sąsiadem; odcinek za sąsiadem zostaje odwrócony
      var a = i + 1, b = last;
      while (a < b) { var t = path[a]; path[a] = path[b]; path[b] = t; a++; b--; }
      reindex(i + 1, last);
    }
    return path;
  }

  // Podział ścieżki na k odcinków o długości ≥ minLen (losowe długości)
  function cut(path, k, minLen) {
    var N = path.length;
    var lens = [];
    for (var i = 0; i < k; i++) lens.push(minLen);
    var rest = N - k * minLen;
    while (rest > 0) {
      var chunk = Math.min(rest, U.randInt(1, 3));
      lens[U.randInt(0, k - 1)] += chunk;
      rest -= chunk;
    }
    var segs = [], start = 0;
    lens.forEach(function (len) { segs.push(path.slice(start, start + len)); start += len; });
    return segs;
  }

  function generate(n, k) {
    var best = null;
    for (var attempt = 0; attempt < 60; attempt++) {
      var path = hamiltonianPath(n);
      var minLen = n * n >= k * 3 ? 3 : 2;
      for (var c = 0; c < 8; c++) {
        var segs = cut(path, k, minLen);
        // Odrzucamy plansze, w których końce pary sąsiadują (trywialne, mylące połączenie)
        var bad = segs.some(function (s) { return adjacent(s[0], s[s.length - 1], n); });
        if (!bad) return segs;
        best = segs;
      }
    }
    return best;
  }

  /* ---------- Gra ---------- */

  function mount(shell, v) {
    var n = v.size, N = n * n, K = v.pairs;
    var board = shell.board;
    var solution;        // odcinki wygenerowanego rozwiązania (dla testów)
    var ends;            // ends[p] = [a, b] — punkty pary p
    var endAt;           // endAt[cell] = p lub -1
    var paths;           // paths[p] = tablica pól trasy (zaczyna się w punkcie pary) lub []
    var undoStack = [];
    var active = null;   // { p, pointerId, snapshot, changed }
    var solved = false;
    var actions = {};

    board.classList.add('flow-board');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + n * CELL + ' ' + n * CELL);
    svg.setAttribute('class', 'flow-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Plansza Flow ' + n + ' na ' + n);
    board.appendChild(svg);

    function center(i) {
      return [(i % n) * CELL + CELL / 2, Math.floor(i / n) * CELL + CELL / 2];
    }

    function newPuzzle() {
      solution = generate(n, K);
      ends = [];
      endAt = new Int16Array(N).fill(-1);
      U.shuffle(solution).forEach(function (seg, p) {
        ends.push([seg[0], seg[seg.length - 1]]);
        endAt[seg[0]] = p;
        endAt[seg[seg.length - 1]] = p;
      });
      clearAll(false);
    }

    function clearAll(record) {
      if (record) pushUndo();
      paths = [];
      for (var p = 0; p < K; p++) paths.push([]);
      solved = false;
      update();
    }

    function snapshot() { return paths.map(function (a) { return a.slice(); }); }
    function pushUndo() {
      undoStack.push(snapshot());
      if (undoStack.length > 200) undoStack.shift();
    }

    // Właściciel pola: indeks pary, której trasa przez nie przechodzi, albo -1
    function ownerMap() {
      var own = new Int16Array(N).fill(-1);
      paths.forEach(function (path, p) { path.forEach(function (c) { own[c] = p; }); });
      return own;
    }

    function isComplete(p) {
      var path = paths[p];
      if (path.length < 2) return false;
      var a = ends[p][0], b = ends[p][1];
      var s = path[0], e = path[path.length - 1];
      return (s === a && e === b) || (s === b && e === a);
    }

    /* --- Rysowanie --- */
    function render() {
      var own = ownerMap();
      var parts = [];
      // Tło pól
      for (var i = 0; i < N; i++) {
        var xy = [(i % n) * CELL, Math.floor(i / n) * CELL];
        var o = own[i];
        // Pole zajęte przez trasę dostaje półprzezroczysty kolor tej trasy
        parts.push('<rect class="flow-cell" x="' + xy[0] + '" y="' + xy[1] + '" width="' + CELL + '" height="' + CELL + '"' +
          (o >= 0 ? ' fill="' + COLORS[o] + '" fill-opacity="0.22"' : ' fill="#1a2450"') + '/>');
      }
      // Linie tras
      paths.forEach(function (path, p) {
        if (path.length < 2) return;
        var pts = path.map(function (c) { return center(c).join(','); }).join(' ');
        parts.push('<polyline class="flow-line" points="' + pts + '" stroke="' + COLORS[p] + '"/>');
      });
      // Punkty końcowe z numerami (numer = druga, niezależna od koloru wskazówka)
      ends.forEach(function (pair, p) {
        var done = isComplete(p);
        pair.forEach(function (c) {
          var ctr = center(c);
          parts.push('<circle class="flow-end' + (done ? ' done' : '') + '" cx="' + ctr[0] + '" cy="' + ctr[1] + '" r="34" fill="' + COLORS[p] + '"/>');
          parts.push('<text class="flow-label" x="' + ctr[0] + '" y="' + (ctr[1] + 1) + '">' + (p + 1) + '</text>');
        });
      });
      svg.innerHTML = parts.join('');
    }

    function update() {
      render();
      var connected = 0;
      for (var p = 0; p < K; p++) if (isComplete(p)) connected++;
      var own = ownerMap();
      var filled = 0;
      for (var i = 0; i < N; i++) if (own[i] >= 0) filled++;
      var allConnected = connected === K;
      var wasSolved = solved;
      solved = allConnected && (v.fill === 'connect' || filled === N);
      if (solved) {
        if (!wasSolved) MG.audio.success();
        shell.setStatus('Zadanie ukończone', 'Łamigłówka rozwiązana.', 'ok');
      } else if (allConnected) {
        shell.setStatus('Wypełnij wszystkie pola', 'Wszystkie pary są połączone.', 'info');
      } else {
        shell.setStatus('Połącz pary kolorów', 'Połączono ' + connected + ' z ' + K + ' par.', 'go');
      }
      board.classList.toggle('is-solved', solved);
      renderActions();
    }

    /* --- Obsługa dotyku --- */

    // Pole pod palcem (lub -1 poza planszą)
    function cellFromEvent(e) {
      var r = svg.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (x < 0 || y < 0 || x >= 1 || y >= 1) return -1;
      return Math.floor(y * n) * n + Math.floor(x * n);
    }

    function onDown(e) {
      if (solved || active) return;
      var c = cellFromEvent(e);
      if (c < 0) return;
      var p = -1;
      var snap = snapshot();
      if (endAt[c] >= 0) {
        // Punkt końcowy: nowa trasa tej pary od tego punktu (stara trasa jest usuwana)
        p = endAt[c];
        paths[p] = [c];
      } else {
        var own = ownerMap();
        if (own[c] < 0) return;
        // Środek istniejącej trasy: ucinamy ją za tym polem i prowadzimy dalej
        p = own[c];
        paths[p] = paths[p].slice(0, paths[p].indexOf(c) + 1);
      }
      e.preventDefault();
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignorujemy */ }
      active = { p: p, pointerId: e.pointerId, snapshot: snap };
      MG.audio.tap();
      render();
    }

    // Jeden krok trasy aktywnej pary na sąsiednie pole; zwraca false, gdy ruch jest zablokowany
    function stepTo(next) {
      var p = active.p;
      var path = paths[p];
      var head = path[path.length - 1];
      if (!adjacent(head, next, n)) return false;
      var idx = path.indexOf(next);
      if (idx >= 0) {
        // Powrót po własnej trasie — skrócenie (także przy cofaniu się o jedno pole)
        paths[p] = path.slice(0, idx + 1);
        return true;
      }
      if (isComplete(p)) return false;                 // trasa zakończona — dalej się nie da
      if (endAt[next] >= 0 && endAt[next] !== p) return false; // cudzy punkt
      var own = ownerMap();
      if (own[next] >= 0 && own[next] !== p) return false;     // cudza trasa — blokada
      path.push(next);
      return true;
    }

    function onMove(e) {
      if (!active || e.pointerId !== active.pointerId) return;
      e.preventDefault();
      var target = cellFromEvent(e);
      if (target < 0) return;
      var own = paths[active.p];
      if (own[own.length - 1] === target) return;
      // Palec wrócił na pole własnej trasy — skracamy trasę do tego pola
      var back = own.indexOf(target);
      if (back >= 0) {
        paths[active.p] = own.slice(0, back + 1);
        render();
        return;
      }
      var changed = false;
      // Szybki ruch palca może „przeskoczyć” pola — idziemy krok po kroku w stronę celu
      for (var guard = 0; guard < 2 * N; guard++) {
        var path = paths[active.p];
        var head = path[path.length - 1];
        if (head === target) break;
        var hr = Math.floor(head / n), hc = head % n, tr = Math.floor(target / n), tc = target % n;
        var vert = tr !== hr ? head + (tr > hr ? n : -n) : -1;
        var horiz = tc !== hc ? head + (tc > hc ? 1 : -1) : -1;
        // Najpierw oś z większą odległością; gdy zablokowana — druga oś
        var order = Math.abs(tr - hr) >= Math.abs(tc - hc) ? [vert, horiz] : [horiz, vert];
        var moved = false;
        for (var o = 0; o < 2 && !moved; o++) {
          if (order[o] >= 0 && stepTo(order[o])) moved = true;
        }
        if (!moved) break;
        changed = true;
      }
      if (changed) render();
    }

    function onUp(e) {
      if (!active || e.pointerId !== active.pointerId) return;
      // Pojedyncze dotknięcie punktu = usunięcie trasy tej pary
      if (paths[active.p].length === 1) paths[active.p] = [];
      // Do historii cofania trafia tylko rzeczywista zmiana
      var same = JSON.stringify(active.snapshot) === JSON.stringify(paths);
      if (!same) {
        undoStack.push(active.snapshot);
        if (undoStack.length > 200) undoStack.shift();
      }
      active = null;
      update();
    }

    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);

    function renderActions() {
      actions = shell.setActions([
        { id: 'undo', label: 'Cofnij', disabled: undoStack.length === 0, onClick: function () {
          if (!undoStack.length) return;
          paths = undoStack.pop();
          solved = false;
          update();
        } },
        { id: 'clear', label: 'Wyczyść', disabled: paths.every(function (pa) { return pa.length === 0; }), onClick: function () { clearAll(true); } },
        { id: 'new', label: 'Nowa plansza', primary: solved, onClick: function () { undoStack = []; newPuzzle(); } }
      ]);
    }

    newPuzzle();

    return {
      // Dostęp diagnostyczny (testy automatyczne): wygenerowane rozwiązanie i stan
      get ends() { return ends.map(function (e) { return e.slice(); }); },
      get solution() {
        return ends.map(function (pair) {
          var seg = solution.filter(function (s) { return s[0] === pair[0] || s[s.length - 1] === pair[0]; })[0];
          return seg[0] === pair[0] ? seg.slice() : seg.slice().reverse();
        });
      },
      get solved() { return solved; },
      get paths() { return paths.map(function (a) { return a.slice(); }); }
    };
  }

  MG.registerGame({
    id: 'flow-free',
    title: 'Flow Free',
    subtitle: 'Łączenie par punktów',
    short: 'Połącz pary kolorów liniami, które się nie przecinają.',
    accent: '#ef5350',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 10 H30 V24" fill="none" stroke="#ef5350" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 24 V38 H38 V12" fill="none" stroke="#3f8cff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="10" r="5.5" fill="#ef5350"/><circle cx="30" cy="24" r="5.5" fill="#ef5350"/><circle cx="10" cy="24" r="5.5" fill="#3f8cff"/><circle cx="38" cy="12" r="5.5" fill="#3f8cff"/></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
