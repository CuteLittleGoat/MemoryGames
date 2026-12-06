/*
 * water-sort.js — Water Sort Puzzle (G09): sortowanie kolorowych płynów między fiolkami.
 *
 * Zasady (wg Water_Sort_Puzzle_dokumentacja.md, wariant klasyczny):
 *  - fiolki mają stałe miejsca i jednakową pojemność; każdego koloru jest tyle jednostek, ile mieści
 *    jedna fiolka; na starcie są 2 (lub 3) puste fiolki;
 *  - ruch: wybór fiolki źródłowej, potem docelowej. Cel musi mieć wolne miejsce i być pusty albo mieć
 *    na wierzchu ten sam kolor. Przelewa się maksymalną mieszczącą się część górnej, jednolitej grupy;
 *  - ponowne dotknięcie źródła anuluje wybór; niedozwolony cel zostawia źródło zaznaczone
 *    (neutralna informacja); pusta fiolka bez wybranego źródła nie zaczyna ruchu;
 *  - koniec: każda niepusta fiolka jest pełna i jednokolorowa, pozostałe są puste;
 *  - cofanie bez limitu (dokładne przywrócenie stanu), „Rozpocznij od nowa” (ten sam układ),
 *    „Nowe zadanie” (inny układ). Bez punktów, limitów ruchów i czasu.
 *
 * Generator losuje pełne, przemieszane fiolki i przyjmuje tylko układy, dla których solver znajdzie
 * rozwiązanie (każde zadanie jest rozwiązywalne). Solver (DFS z kanonicznym zbiorem odwiedzonych
 * stanów) służy też do podpowiedzi i do rzetelnego stwierdzenia, że z bieżącego układu nie da się
 * już ukończyć zadania (gdy przeszuka wszystkie osiągalne stany).
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  // 12 dobrze rozróżnialnych kolorów (na ciemnym tle) z nazwami i symbolami dla czytelności
  var COLORS = [
    { fill: '#e53935', name: 'czerwony', ink: '#fff', shape: 'circle' },
    { fill: '#1e88e5', name: 'niebieski', ink: '#fff', shape: 'square' },
    { fill: '#43a047', name: 'zielony', ink: '#fff', shape: 'triangle' },
    { fill: '#fdd835', name: 'żółty', ink: '#3b3000', shape: 'star' },
    { fill: '#8e24aa', name: 'fioletowy', ink: '#fff', shape: 'plus' },
    { fill: '#fb8c00', name: 'pomarańczowy', ink: '#3a1d00', shape: 'diamond' },
    { fill: '#f06292', name: 'różowy', ink: '#3d0a1d', shape: 'heart' },
    { fill: '#26c6da', name: 'turkusowy', ink: '#003840', shape: 'hexagon' },
    { fill: '#8d6e63', name: 'brązowy', ink: '#fff', shape: 'ring' },
    { fill: '#c0ca33', name: 'oliwkowy', ink: '#2d3000', shape: 'cross' },
    { fill: '#b0bec5', name: 'szary', ink: '#1d2a30', shape: 'bars' },
    { fill: '#f5f5f5', name: 'biały', ink: '#333', shape: 'pentagon' }
  ];

  // Symbole spoza wspólnego zestawu kształtów (pole 0..100)
  var EXTRA_SHAPES = {
    ring: '<circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="16"/>',
    cross: '<path d="M22 34 L34 22 L50 38 L66 22 L78 34 L62 50 L78 66 L66 78 L50 62 L34 78 L22 66 L38 50 Z"/>',
    bars: '<rect x="14" y="24" width="72" height="17" rx="4"/><rect x="14" y="59" width="72" height="17" rx="4"/>'
  };
  function symbolSvg(c) {
    var s = COLORS[c].shape;
    var inner = EXTRA_SHAPES[s] || MG.shapes.inner(s);
    return '<svg viewBox="0 0 100 100" aria-hidden="true" class="ws-sym" style="color:' + COLORS[c].ink + '" fill="currentColor">' + inner + '</svg>';
  }

  /* ---------- Logika (stan jako tablica napisów: jeden znak = jedna jednostka koloru) ---------- */

  function ch(c) { return String.fromCharCode(97 + c); }
  function uniform(t) {
    for (var i = 1; i < t.length; i++) if (t[i] !== t[0]) return false;
    return true;
  }
  // Rozmiar górnej, jednolitej grupy
  function topGroup(t) {
    var c = t[t.length - 1], g = 1;
    while (g < t.length && t[t.length - 1 - g] === c) g++;
    return g;
  }
  function isSolved(s, cap) {
    for (var i = 0; i < s.length; i++) {
      if (s[i].length && (s[i].length !== cap || !uniform(s[i]))) return false;
    }
    return true;
  }
  // Ocena ruchu: 'ok' + ilość albo powód odmowy
  function check(s, cap, i, j) {
    var a = s[i], b = s[j];
    if (!a.length) return { ok: false, why: 'empty' };
    if (b.length >= cap) return { ok: false, why: 'full' };
    if (b.length && b[b.length - 1] !== a[a.length - 1]) return { ok: false, why: 'color' };
    return { ok: true, n: Math.min(topGroup(a), cap - b.length) };
  }
  function apply(s, i, j, n) {
    var ns = s.slice();
    ns[j] = s[j] + s[i].slice(s[i].length - n);
    ns[i] = s[i].slice(0, s[i].length - n);
    return ns;
  }
  // Czy istnieje jakikolwiek dozwolony ruch
  function anyMove(s, cap) {
    for (var i = 0; i < s.length; i++) {
      for (var j = 0; j < s.length; j++) if (i !== j && check(s, cap, i, j).ok) return true;
    }
    return false;
  }

  // Ruchy dla solvera — bez ruchów niczego niezmieniających (przelanie jednolitej fiolki do pustej,
  // ruszanie ukończonej fiolki, kilka równoważnych pustych celów), posortowane heurystycznie
  function solverMoves(s, cap) {
    var list = [], firstEmpty = -1, i, j;
    for (j = 0; j < s.length; j++) if (!s[j].length) { firstEmpty = j; break; }
    for (i = 0; i < s.length; i++) {
      var a = s[i];
      if (!a.length) continue;
      var uni = uniform(a);
      if (uni && a.length === cap) continue;
      var c = a[a.length - 1], g = topGroup(a);
      for (j = 0; j < s.length; j++) {
        if (j === i) continue;
        var b = s[j];
        if (!b.length) {
          if (j === firstEmpty && !uni) list.push({ i: i, j: j, n: g, score: 0 });
        } else if (b.length < cap && b[b.length - 1] === c) {
          var n = Math.min(g, cap - b.length), bu = uniform(b);
          var score = 2 + (bu ? 2 : 0) + (n === g ? 1 : 0) + (bu && b.length + n === cap ? 3 : 0);
          list.push({ i: i, j: j, n: n, score: score });
        }
      }
    }
    list.sort(function (x, y) { return y.score - x.score; });
    return list;
  }

  /*
   * Solver: przeszukiwanie w głąb (iteracyjne) ze zbiorem odwiedzonych stanów w postaci kanonicznej
   * (posortowane fiolki — położenie fiolek nie wpływa na rozwiązywalność).
   * Wynik: { path: [[z, do], ...] | null, exhausted: true, gdy przeszukano wszystko bez sukcesu }.
   */
  function solve(start, cap, limit) {
    if (isSolved(start, cap)) return { path: [], exhausted: false };
    var key = function (s) { return s.slice().sort().join('|'); };
    var visited = new Set([key(start)]);
    var stack = [{ s: start, ms: solverMoves(start, cap), k: 0 }];
    var path = [], nodes = 0;
    while (stack.length) {
      var top = stack[stack.length - 1];
      if (top.k >= top.ms.length) { stack.pop(); path.pop(); continue; }
      var m = top.ms[top.k++];
      var ns = apply(top.s, m.i, m.j, m.n);
      var k = key(ns);
      if (visited.has(k)) continue;
      visited.add(k);
      path.push([m.i, m.j]);
      if (isSolved(ns, cap)) return { path: path.slice(), exhausted: false };
      if (++nodes > limit) return { path: null, exhausted: false };
      stack.push({ s: ns, ms: solverMoves(ns, cap), k: 0 });
    }
    return { path: null, exhausted: true };
  }

  // Nowe zadanie: przemieszane pełne fiolki + puste; tylko układy z potwierdzonym rozwiązaniem,
  // bez fiolek już ukończonych na starcie
  function generate(colors, cap, empty) {
    var units = [];
    for (var c = 0; c < colors; c++) for (var k = 0; k < cap; k++) units.push(ch(c));
    for (var attempt = 0; attempt < 400; attempt++) {
      var mixed = U.shuffle(units).join('');
      var s = [];
      for (var t = 0; t < colors; t++) s.push(mixed.slice(t * cap, (t + 1) * cap));
      if (s.some(uniform)) continue;
      for (var e = 0; e < empty; e++) s.push('');
      var r = solve(s, cap, 60000);
      if (r.path) return s;
    }
    return null;
  }

  /* ---------- Ustawienia ---------- */

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '3 kolory · pojemność 3', values: { colors: 3, capacity: 3, empty: 2 } },
      { id: 'easy', label: 'Łatwy', hint: '4 kolory', values: { colors: 4, capacity: 4, empty: 2 } },
      { id: 'medium', label: 'Średni', hint: '6 kolorów', values: { colors: 6, capacity: 4, empty: 2 } },
      { id: 'hard', label: 'Trudny', hint: '8 kolorów', values: { colors: 8, capacity: 4, empty: 2 } },
      { id: 'advanced', label: 'Zaawansowany', hint: '11 kolorów', values: { colors: 11, capacity: 4, empty: 2 } },
      { id: 'extended', label: 'Rozszerzony', hint: '8 kolorów · pojemność 5', values: { colors: 8, capacity: 5, empty: 2 } }
    ],
    fields: [
      {
        id: 'colors', label: 'Liczba kolorów', type: 'stepper', min: 2, max: 12,
        format: function (n) { return U.countLabel(n, 'kolor', 'kolory', 'kolorów'); }
      },
      {
        id: 'capacity', label: 'Pojemność fiolki', type: 'choice',
        options: [3, 4, 5, 6].map(function (n) {
          return { value: n, label: String(n), hint: n === 4 ? 'klasyczna' : (n === 3 ? 'niższe fiolki' : 'wyższe fiolki') };
        })
      },
      {
        id: 'empty', label: 'Puste fiolki na start', type: 'choice',
        options: [{ value: 2, label: '2', hint: 'standard' }, { value: 3, label: '3', hint: 'więcej miejsca' }]
      },
      {
        id: 'symbols', label: 'Oznaczenia kolorów', type: 'choice',
        options: [{ value: 'off', label: 'Tylko kolory' }, { value: 'on', label: 'Kolory i symbole', hint: 'łatwiej rozróżnić' }]
      },
      {
        id: 'targets', label: 'Wskazywanie możliwych celów', type: 'choice',
        options: [{ value: 'off', label: 'Nie' }, { value: 'on', label: 'Tak', hint: 'po wybraniu fiolki' }]
      }
    ],
    defaults: { colors: 6, capacity: 4, empty: 2, symbols: 'off', targets: 'off' },
    normalize: function (v) {
      v.colors = U.clamp(v.colors, 2, 12);
      if ([3, 4, 5, 6].indexOf(v.capacity) < 0) v.capacity = 4;
      if ([2, 3].indexOf(v.empty) < 0) v.empty = 2;
      return v;
    },
    summary: function (v) {
      var n = v.colors + v.empty;
      return U.countLabel(v.colors, 'kolor', 'kolory', 'kolorów') + ' · ' + U.countLabel(n, 'fiolka', 'fiolki', 'fiolek') +
        (v.capacity !== 4 ? ' · pojemność ' + v.capacity : '');
    }
  };

  var help = [
    '<p>W fiolkach są warstwy kolorowego płynu. Przelewaj płyn tak, aby <b>każdy kolor znalazł się w osobnej fiolce</b>. Kolory się nie mieszają.</p>',
    '<h3>Jak przelewać</h3>',
    '<ol><li>Dotknij fiolki, <b>z której</b> chcesz przelać (uniesie się).</li>',
    '<li>Dotknij fiolki, <b>do której</b> chcesz przelać. Ponowne dotknięcie wybranej fiolki anuluje wybór.</li></ol>',
    '<p>Przelać można tylko do fiolki, która ma wolne miejsce i jest <b>pusta</b> albo ma <b>na wierzchu ten sam kolor</b>. Przelewa się cała górna warstwa jednego koloru — tyle, ile się zmieści. Kolory głębiej nie mają znaczenia.</p>',
    '<p>Zadanie jest ukończone, gdy każda niepusta fiolka jest <b>pełna i jednokolorowa</b>. Ukończona fiolka ma zielony znaczek ✓ pod spodem.</p>',
    '<h3>Przyciski</h3>',
    '<ul><li><b>Cofnij</b> — cofa ostatnie przelanie (dowolnie wiele razy).</li>',
    '<li><b>Podpowiedź</b> — wskazuje ruch prowadzący do rozwiązania albo informuje, że z tego układu nie da się już ukończyć zadania.</li>',
    '<li><b>Rozpocznij od nowa</b> — ten sam układ od początku.</li>',
    '<li><b>Nowe zadanie</b> — inny układ.</li></ul>',
    '<p>Każde zadanie ma rozwiązanie. Nie ma limitu ruchów ani czasu — niekorzystny ruch zawsze można cofnąć.</p>',
    '<p class="note">W ustawieniach: liczba kolorów, pojemność fiolek, liczba pustych fiolek, symbole na kolorach oraz wskazywanie fiolek, do których można przelać.</p>'
  ].join('');

  /* ---------- Gra ---------- */

  function mount(shell, v) {
    var board = shell.board;
    var cap = v.capacity;
    var n = v.colors + v.empty;
    var initial = null;   // układ początkowy (do „Rozpocznij od nowa”)
    var tubes = [];       // bieżący stan
    var history = [];     // poprzednie stany (cofanie)
    var selected = -1;
    var solved = false;
    var hint = null;      // [z, do] — wskazany ruch
    var poured = null;    // { j, n } — ostatnio dolane jednostki (animacja)
    var actions = {};
    var plan = null;      // zapamiętany plan podpowiedzi: { states: [układ...], moves: [[z, do]...] }

    var perRow = n <= 7 ? n : Math.ceil(n / 2);
    board.classList.add('ws-board');
    board.style.setProperty('--per-row', perRow);
    board.style.setProperty('--rows', Math.ceil(n / perRow));
    board.style.setProperty('--cap', cap);

    var tubeEls = [];
    var row = null;
    for (var i = 0; i < n; i++) {
      if (i % perRow === 0) row = board.appendChild(el('div', { class: 'ws-row' }));
      (function (idx) {
        var b = el('button', { class: 'ws-tube', type: 'button' },
          el('span', { class: 'ws-glass' }),
          el('span', { class: 'ws-num', text: String(idx + 1) }));
        b.addEventListener('click', function () { onTube(idx); });
        tubeEls.push(b);
        row.appendChild(b);
      })(i);
    }

    function colorName(code) { return COLORS[code.charCodeAt(0) - 97].name; }

    function render() {
      var legal = v.targets === 'on' && selected >= 0;
      tubes.forEach(function (t, idx) {
        var b = tubeEls[idx];
        var glass = b.firstChild;
        glass.innerHTML = '';
        for (var k = 0; k < t.length; k++) {
          var c = t.charCodeAt(k) - 97;
          var u = el('span', { class: 'ws-unit', style: { '--c': COLORS[c].fill } });
          if (v.symbols === 'on') u.innerHTML = symbolSvg(c);
          if (poured && poured.j === idx && k >= t.length - poured.n) u.classList.add('ws-in');
          glass.appendChild(u);
        }
        var done = t.length === cap && uniform(t);
        b.classList.toggle('selected', idx === selected);
        b.classList.toggle('done', done);
        b.classList.toggle('can-drop', legal && idx !== selected && check(tubes, cap, selected, idx).ok);
        b.classList.toggle('hint-from', !!hint && hint[0] === idx);
        b.classList.toggle('hint-to', !!hint && hint[1] === idx);
        b.disabled = solved;
        b.setAttribute('aria-pressed', idx === selected ? 'true' : 'false');
        var content = t.length
          ? 'od dołu: ' + t.split('').map(colorName).join(', ') + '; wolne miejsca: ' + (cap - t.length)
          : 'pusta';
        b.setAttribute('aria-label', 'Fiolka ' + (idx + 1) + ', ' + content + (done ? ', ukończona' : '') + (idx === selected ? ', wybrana' : ''));
      });
      poured = null;
      renderActions();
    }

    function baseStatus(title) {
      shell.setStatus(title || 'Posortuj kolory', 'Wybierz fiolkę, z której chcesz przelać.', 'go');
    }

    function onTube(idx) {
      if (solved) return;
      hint = null;
      if (selected < 0) {
        if (!tubes[idx].length) {
          shell.setStatus('Ta fiolka jest pusta', 'Najpierw wybierz fiolkę z płynem.', 'info');
          render();
          return;
        }
        selected = idx;
        MG.audio.tap();
        shell.setStatus('Wybrano fiolkę ' + (idx + 1), 'Wskaż fiolkę docelową lub dotknij tej samej, aby anulować.', 'go');
        render();
        return;
      }
      if (selected === idx) {
        selected = -1;
        baseStatus();
        render();
        return;
      }
      var r = check(tubes, cap, selected, idx);
      if (!r.ok) {
        // Niedozwolony cel: plansza bez zmian, źródło zostaje wybrane
        shell.setStatus('Ruch niemożliwy', r.why === 'full' ? 'Brak wolnego miejsca w fiolce ' + (idx + 1) + '.' : 'Kolory górnych warstw są różne.', 'info');
        render();
        return;
      }
      history.push(tubes);
      tubes = apply(tubes, selected, idx, r.n);
      poured = { j: idx, n: r.n };
      selected = -1;
      MG.audio.tap();
      afterMove(idx);
      render();
    }

    function afterMove(target) {
      if (isSolved(tubes, cap)) {
        solved = true;
        board.classList.add('is-solved');
        MG.audio.success();
        shell.setStatus('Zadanie ukończone', 'Wszystkie kolory posortowane.', 'ok');
      } else if (!anyMove(tubes, cap)) {
        shell.setStatus('Brak możliwych ruchów', 'Cofnij ruch lub rozpocznij od nowa.', 'info');
      } else if (target >= 0 && tubes[target].length === cap && uniform(tubes[target])) {
        shell.setStatus('Kolor posortowany', 'Fiolka ' + (target + 1) + ' zawiera już cały kolor.', 'ok');
      } else {
        baseStatus();
      }
    }

    function undo() {
      if (!history.length) return;
      tubes = history.pop();
      selected = -1;
      hint = null;
      solved = false;
      board.classList.remove('is-solved');
      MG.audio.tap();
      if (!anyMove(tubes, cap)) afterMove(-1);
      else baseStatus('Cofnięto ruch');
      render();
    }

    // Ruch z zapamiętanego planu, jeśli bieżący układ leży na jego drodze
    function planMove() {
      if (!plan) return null;
      var k = plan.states.indexOf(tubes.join('|'));
      return k >= 0 && k < plan.moves.length ? plan.moves[k] : null;
    }

    function showHint() {
      if (solved) return;
      selected = -1;
      // Plan rozwiązania jest zapamiętywany: dopóki gracz jest na jego drodze (także po cofnięciu),
      // kolejne podpowiedzi prowadzą tą samą drogą — podążanie za nimi zawsze kończy zadanie
      var move = planMove();
      var r = move ? { path: [move] } : solve(tubes, cap, 150000);
      if (!move && r.path && r.path.length) {
        var s = tubes, states = [s.join('|')];
        r.path.forEach(function (m) { s = apply(s, m[0], m[1], check(s, cap, m[0], m[1]).n); states.push(s.join('|')); });
        plan = { states: states, moves: r.path };
      }
      if (r.path && r.path.length) {
        hint = r.path[0];
        shell.setStatus('Podpowiedź', 'Przelej z fiolki ' + (hint[0] + 1) + ' do fiolki ' + (hint[1] + 1) + '.', 'info');
      } else if (r.exhausted) {
        // Stwierdzono brak rozwiązania — ile ruchów cofnąć, by wrócić do układu, który je ma
        hint = null;
        var back = 0;
        for (var k = history.length - 1; k >= 0; k--) {
          if (solve(history[k], cap, 150000).path) { back = history.length - k; break; }
        }
        shell.setStatus('Bez wyjścia', back
          ? 'Z tego układu nie da się ukończyć zadania. Cofnij ' + U.countLabel(back, 'ruch', 'ruchy', 'ruchów') + '.'
          : 'Z tego układu nie da się ukończyć zadania. Rozpocznij od nowa.', 'info');
      } else {
        hint = null;
        shell.setStatus('Brak podpowiedzi', 'Nie udało się jej znaleźć. Spróbuj cofnąć kilka ruchów.', 'info');
      }
      render();
    }

    function start(fresh) {
      if (fresh || !initial) {
        // generate() praktycznie zawsze trafia w kilku próbach; pętla chroni przed teoretycznym brakiem
        do { initial = generate(v.colors, cap, v.empty); } while (!initial);
        plan = null;
      }
      tubes = initial.slice();
      history = [];
      selected = -1;
      hint = null;
      solved = false;
      board.classList.remove('is-solved');
      if (fresh) baseStatus();
      else baseStatus('Układ początkowy');
      render();
    }

    function renderActions() {
      actions = shell.setActions([
        { id: 'undo', label: 'Cofnij', disabled: !history.length, onClick: undo },
        { id: 'hint', label: 'Podpowiedź', disabled: solved, onClick: showHint },
        { id: 'reset', label: 'Rozpocznij od nowa', disabled: !history.length, onClick: function () { start(false); } },
        { id: 'new', label: 'Nowe zadanie', primary: solved, onClick: function () { start(true); } }
      ]);
    }

    start(true);

    return {
      // Dostęp diagnostyczny dla testów automatycznych
      get tubes() { return tubes.slice(); },
      get initial() { return initial.slice(); },
      get selected() { return selected; },
      get solved() { return solved; },
      get hint() { return hint; },
      plan: function () { var r = solve(tubes, cap, 200000); return r.path; }
    };
  }

  MG.registerGame({
    id: 'water-sort',
    title: 'Water Sort',
    subtitle: 'Sortowanie kolorów',
    short: 'Przelewaj kolorowe płyny, aż każdy kolor trafi do osobnej fiolki.',
    accent: '#4fc3f7',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#cfe3ff" stroke-width="2" fill="none"><path d="M7 8v28a5 5 0 0 0 10 0V8"/><path d="M19 8v28a5 5 0 0 0 10 0V8"/><path d="M31 8v28a5 5 0 0 0 10 0V8"/></g><path d="M8 26h8v10a4 4 0 0 1-8 0z" fill="#e53935"/><path d="M8 18h8v8H8z" fill="#1e88e5"/><path d="M20 30h8v6a4 4 0 0 1-8 0z" fill="#1e88e5"/><path d="M20 22h8v8h-8z" fill="#e53935"/><path d="M32 24h8v12a4 4 0 0 1-8 0z" fill="#fdd835"/></svg>',
    help: help,
    settings: settings,
    logic: { solve: solve, generate: generate, isSolved: isSolved, check: check, apply: apply },
    mount: mount
  });
})();
