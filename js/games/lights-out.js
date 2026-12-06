/*
 * lights-out.js — Lights Out (G03): wygaszanie pól.
 * Dotknięcie pola przełącza je oraz sąsiadów w pionie i poziomie (krzyż, bez zawijania krawędzi).
 * Cel: zgasić wszystkie światła (lub w wariancie „Lights On” — zapalić wszystkie).
 *
 * Plansze są generowane jako zbiór losowych dotknięć wykonanych od stanu docelowego,
 * więc ZAWSZE istnieje rozwiązanie. Podpowiedź wylicza rozwiązanie metodą eliminacji Gaussa
 * w ciele GF(2) (arytmetyka modulo 2) i wskazuje jedno pole z najkrótszego rozwiązania.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '3 × 3 · 1–2 ruchy', values: { size: 3, depth: 'simple' } },
      { id: 'easy', label: 'Łatwy', hint: '3 × 3 · kilka ruchów', values: { size: 3, depth: 'mixed' } },
      { id: 'medium', label: 'Średni', hint: '4 × 4', values: { size: 4, depth: 'mixed' } },
      { id: 'classic', label: 'Klasyczny', hint: '5 × 5', values: { size: 5, depth: 'random' } },
      { id: 'advanced', label: 'Zaawansowany', hint: '6 × 6', values: { size: 6, depth: 'random' } },
      { id: 'extended', label: 'Rozszerzony', hint: '7 × 7', values: { size: 7, depth: 'random' } }
    ],
    fields: [
      { id: 'size', label: 'Plansza', type: 'choice', options: [3, 4, 5, 6, 7].map(function (n) { return { value: n, label: n + ' × ' + n }; }) },
      {
        id: 'depth', label: 'Charakter układu', type: 'choice',
        options: [
          { value: 'simple', label: 'Prosty', hint: '1–2 ruchy' },
          { value: 'mixed', label: 'Kilka ruchów', hint: 'nakładające się krzyże' },
          { value: 'random', label: 'Losowy', hint: 'dowolny rozwiązywalny' }
        ]
      },
      {
        id: 'goal', label: 'Cel', type: 'choice',
        options: [{ value: 'off', label: 'Lights Out', hint: 'zgaś wszystkie' }, { value: 'on', label: 'Lights On', hint: 'zapal wszystkie' }]
      }
    ],
    defaults: { size: 4, depth: 'mixed', goal: 'off' },
    summary: function (v) {
      return v.size + ' × ' + v.size + (v.goal === 'on' ? ' · zapal wszystkie' : ' · zgaś wszystkie');
    }
  };

  var help = [
    '<p>Plansza składa się ze świateł. Dotknięcie pola <b>zmienia jego stan</b> (zapalone ↔ zgaszone) oraz stan <b>sąsiadów: nad, pod, z lewej i z prawej</b>. Pola po przekątnej się nie zmieniają.</p>',
    '<p>Cel: <b>zgasić wszystkie światła</b>.</p>',
    '<h3>Warto wiedzieć</h3>',
    '<ul><li>Każde dotknięcie jest dozwolone — także zgaszonego pola.</li>',
    '<li>Dwa dotknięcia tego samego pola znoszą się nawzajem.</li>',
    '<li>Kolejność dotknięć nie zmienia wyniku końcowego.</li>',
    '<li>Czasem trzeba chwilowo zapalić więcej świateł, aby potem zgasić wszystkie.</li>',
    '<li>Każda plansza ma rozwiązanie.</li></ul>',
    '<h3>Przyciski</h3>',
    '<ul><li><b>Cofnij</b> — cofa ostatnie dotknięcie.</li>',
    '<li><b>Podpowiedź</b> — zaznacza pole, które warto dotknąć (bez żadnej kary).</li>',
    '<li><b>Układ początkowy</b> — przywraca planszę z początku zadania.</li>',
    '<li><b>Nowa plansza</b> — losuje nowy układ.</li></ul>',
    '<h3>Strategia „przesuwania w dół”</h3>',
    '<p class="note">Zgaś światła w wierszu, dotykając pól bezpośrednio pod nimi, i przechodź tak wiersz po wierszu w dół. Jeśli w ostatnim wierszu coś zostanie, zmień dotknięcia w pierwszym wierszu i spróbuj ponownie.</p>',
    '<p class="note">W ustawieniach jest też wariant <b>Lights On</b> — cel odwrotny: zapalić wszystkie pola.</p>'
  ].join('');

  /* ---------- Matematyka planszy ---------- */

  // Indeksy pól przełączanych przez dotknięcie pola i (krzyż, bez zawijania)
  function crossOf(i, n) {
    var r = Math.floor(i / n), c = i % n;
    var out = [i];
    if (r > 0) out.push(i - n);
    if (r < n - 1) out.push(i + n);
    if (c > 0) out.push(i - 1);
    if (c < n - 1) out.push(i + 1);
    return out;
  }

  /*
   * Rozwiązanie układu A·x = b nad GF(2), gdzie A[j][i] = 1, gdy dotknięcie i przełącza pole j.
   * b[j] = 1 dla pól, które trzeba przełączyć, by osiągnąć cel.
   * Zwraca najkrótsze rozwiązanie (tablica 0/1 długości n²) albo null, gdy brak rozwiązania.
   * Przy macierzy osobliwej (np. 4 × 4, 5 × 5) przeszukujemy przestrzeń zerową (maks. 2^4 kombinacji).
   */
  function solve(b, n) {
    var N = n * n;
    var M = [];
    for (var j = 0; j < N; j++) {
      var row = new Uint8Array(N + 1);
      crossOf(j, n).forEach(function (i) { row[i] = 1; }); // macierz symetryczna
      row[N] = b[j];
      M.push(row);
    }
    var pivotCols = [];
    var r = 0;
    for (var c = 0; c < N && r < N; c++) {
      var p = -1;
      for (var k = r; k < N; k++) if (M[k][c]) { p = k; break; }
      if (p < 0) continue;
      var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
      for (k = 0; k < N; k++) {
        if (k !== r && M[k][c]) {
          for (var t = c; t <= N; t++) M[k][t] ^= M[r][t];
        }
      }
      pivotCols.push(c);
      r++;
    }
    // Sprzeczność → brak rozwiązania
    for (k = r; k < N; k++) if (M[k][N]) return null;

    var isPivot = new Uint8Array(N);
    pivotCols.forEach(function (c) { isPivot[c] = 1; });
    var free = [];
    for (c = 0; c < N; c++) if (!isPivot[c]) free.push(c);

    var best = null, bestW = Infinity;
    var combos = Math.min(1 << free.length, 1 << 10);
    for (var mask = 0; mask < combos; mask++) {
      var x = new Uint8Array(N);
      free.forEach(function (f, fi) { x[f] = (mask >> fi) & 1; });
      for (var pr = pivotCols.length - 1; pr >= 0; pr--) {
        var pc = pivotCols[pr];
        var val = M[pr][N];
        free.forEach(function (f) { if (M[pr][f]) val ^= x[f]; });
        x[pc] = val;
      }
      var w = 0;
      for (c = 0; c < N; c++) w += x[c];
      if (w < bestW) { bestW = w; best = x; }
    }
    return best;
  }

  function mount(shell, v) {
    var n = v.size;
    var N = n * n;
    var board = shell.board;
    var goalVal = v.goal === 'on' ? 1 : 0;

    var initial;      // stan początkowy (Uint8Array)
    var lights;       // stan bieżący
    var history = []; // indeksy dotkniętych pól (do cofania)
    var solved = false;
    var hintIdx = -1;
    var cells = [];
    var actions = {};

    board.classList.add('grid', 'lo-board');
    board.style.setProperty('--cols', n);
    board.style.setProperty('--grid-gap', n >= 6 ? '6px' : '8px');

    for (var i = 0; i < N; i++) {
      (function (idx) {
        var c = el('button', { class: 'cell lo-cell', type: 'button' }, el('span', { class: 'lo-dot', 'aria-hidden': 'true' }));
        c.addEventListener('click', function () { press(idx, true); });
        cells.push(c);
        board.appendChild(c);
      })(i);
    }

    // Losowanie układu: dotknięcia wykonane od stanu docelowego (gwarancja rozwiązywalności)
    function generate() {
      for (var attempt = 0; attempt < 200; attempt++) {
        var s = new Uint8Array(N).fill(goalVal);
        var presses;
        if (v.depth === 'simple') {
          presses = U.shuffle(U.range(N)).slice(0, U.randInt(1, 2));
        } else if (v.depth === 'mixed') {
          presses = U.shuffle(U.range(N)).slice(0, U.randInt(3, Math.max(4, n + 1)));
        } else {
          presses = U.range(N).filter(function () { return Math.random() < 0.5; });
        }
        presses.forEach(function (p) { crossOf(p, n).forEach(function (j) { s[j] ^= 1; }); });
        if (!isGoal(s)) return s;
      }
      // Awaryjnie: jedno dotknięcie środka
      var f = new Uint8Array(N).fill(goalVal);
      crossOf(Math.floor(N / 2), n).forEach(function (j) { f[j] ^= 1; });
      return f;
    }

    function isGoal(s) {
      for (var k = 0; k < N; k++) if (s[k] !== goalVal) return false;
      return true;
    }

    function render() {
      for (var k = 0; k < N; k++) {
        var on = lights[k] === 1;
        cells[k].classList.toggle('on', on);
        cells[k].classList.toggle('hint', k === hintIdx);
        cells[k].setAttribute('aria-label', 'Pole ' + (Math.floor(k / n) + 1) + '-' + (k % n + 1) + ', ' + (on ? 'zapalone' : 'zgaszone'));
        cells[k].disabled = solved;
      }
      if (actions.undo) actions.undo.disabled = solved || history.length === 0;
      if (actions.hint) actions.hint.disabled = solved;
      if (actions.reset) actions.reset.disabled = history.length === 0 && !solved;
    }

    // Dotknięcie pola; record=false używane przy cofaniu
    function press(idx, record) {
      if (solved) return;
      crossOf(idx, n).forEach(function (j) { lights[j] ^= 1; });
      if (record) history.push(idx); else history.pop();
      hintIdx = -1;
      MG.audio.tap();
      cells[idx].classList.remove('pressed');
      void cells[idx].offsetWidth; // restart animacji
      cells[idx].classList.add('pressed');
      if (isGoal(lights)) {
        solved = true;
        MG.audio.success();
        shell.setStatus(goalVal ? 'Wszystkie światła zapalone. Zadanie ukończone!' : 'Wszystkie światła zgaszone. Zadanie ukończone!', 'ok');
        renderActions();
      } else {
        baseStatus();
      }
      render();
    }

    function baseStatus() {
      shell.setStatus(goalVal
        ? 'Zapal wszystkie pola. Dotknięcie zmienia pole i jego sąsiadów.'
        : 'Zgaś wszystkie światła. Dotknięcie zmienia pole i jego sąsiadów.', 'go');
    }

    function showHint() {
      var target = new Uint8Array(N);
      for (var k = 0; k < N; k++) target[k] = lights[k] ^ goalVal;
      var x = solve(target, n);
      if (!x) return;
      for (k = 0; k < N; k++) if (x[k]) { hintIdx = k; break; }
      var moves = 0;
      for (k = 0; k < N; k++) moves += x[k];
      shell.setStatus('Podpowiedź: dotknij zaznaczonego pola. Do celu brakuje co najmniej ' + U.countLabel(moves, 'ruchu', 'ruchów', 'ruchów') + '.', 'info');
      render();
    }

    function start(fresh) {
      if (fresh) initial = generate();
      lights = new Uint8Array(initial);
      history = [];
      solved = false;
      hintIdx = -1;
      baseStatus();
      renderActions();
      render();
    }

    function renderActions() {
      actions = shell.setActions([
        { id: 'undo', label: 'Cofnij', onClick: function () { if (history.length) press(history[history.length - 1], false); } },
        { id: 'hint', label: 'Podpowiedź', onClick: showHint },
        { id: 'reset', label: 'Układ początkowy', onClick: function () { start(false); } },
        { id: 'new', label: 'Nowa plansza', primary: solved, onClick: function () { start(true); } }
      ]);
    }

    start(true);

    return {
      // Dostęp diagnostyczny: bieżący stan i rozwiązanie (testy automatyczne)
      get lights() { return Array.from(lights); },
      solution: function () {
        var t = new Uint8Array(N);
        for (var k = 0; k < N; k++) t[k] = lights[k] ^ goalVal;
        var x = solve(t, n);
        return x ? Array.from(x) : null;
      }
    };
  }

  MG.registerGame({
    id: 'lights-out',
    title: 'Lights Out',
    subtitle: 'Wygaszanie pól',
    short: 'Zgaś wszystkie światła — każde dotknięcie zmienia też sąsiadów.',
    accent: '#ffd166',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#3d4c86"><rect x="5" y="5" width="11" height="11" rx="2.5"/><rect x="32" y="5" width="11" height="11" rx="2.5"/><rect x="5" y="32" width="11" height="11" rx="2.5"/><rect x="32" y="32" width="11" height="11" rx="2.5"/></g><g fill="#ffd166"><rect x="18.5" y="5" width="11" height="11" rx="2.5"/><rect x="5" y="18.5" width="11" height="11" rx="2.5"/><rect x="18.5" y="18.5" width="11" height="11" rx="2.5"/><rect x="32" y="18.5" width="11" height="11" rx="2.5"/><rect x="18.5" y="32" width="11" height="11" rx="2.5"/></g></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
