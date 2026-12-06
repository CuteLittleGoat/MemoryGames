/*
 * visual-memory.js — Visual Memory (G04): pamięć układów przestrzennych.
 * Na siatce na chwilę podświetla się wzór (kilka pól jednocześnie). Po ukryciu gracz wskazuje,
 * KTÓRE pola były podświetlone (kolejność nie ma znaczenia). Czas pokazu to czas ekspozycji,
 * a nie limit na odpowiedź — po ukryciu wzoru można myśleć dowolnie długo.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  var TIMES = [1000, 1500, 2000, 2500, 3000, 4000, 6000];

  function secLabel(ms) { return (ms / 1000).toString().replace('.', ',') + ' s'; }

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '3 × 3 · 2 pola · 4 s', values: { size: 3, count: 2, time: 4000 } },
      { id: 'easy', label: 'Łatwy', hint: '3 × 3 · 3 pola · 3 s', values: { size: 3, count: 3, time: 3000 } },
      { id: 'medium', label: 'Średni', hint: '4 × 4 · 5 pól · 3 s', values: { size: 4, count: 5, time: 3000 } },
      { id: 'hard', label: 'Trudny', hint: '5 × 5 · 8 pól · 2,5 s', values: { size: 5, count: 8, time: 2500 } },
      { id: 'advanced', label: 'Zaawansowany', hint: '6 × 6 · 11 pól · 2 s', values: { size: 6, count: 11, time: 2000 } },
      { id: 'extended', label: 'Rozszerzony', hint: '7 × 7 · 16 pól · 2 s', values: { size: 7, count: 16, time: 2000 } }
    ],
    fields: [
      { id: 'size', label: 'Plansza', type: 'choice', options: [3, 4, 5, 6, 7].map(function (n) { return { value: n, label: n + ' × ' + n }; }) },
      {
        id: 'count', label: 'Pól we wzorze', type: 'stepper', min: 1,
        max: function (v) { return v.size * v.size - 1; },
        format: function (n) { return String(n); }
      },
      {
        id: 'time', label: 'Czas pokazu wzoru', type: 'choice',
        options: TIMES.map(function (t) { return { value: t, label: secLabel(t) }; })
          .concat([{ value: 'manual', label: 'Do dotknięcia', hint: 'sam ukrywasz wzór' }])
      },
      {
        id: 'feedback', label: 'Informacja o odpowiedzi', type: 'choice',
        options: [
          { value: 'end', label: 'Po sprawdzeniu całości', hint: 'zalecane' },
          { value: 'instant', label: 'Od razu przy każdym polu', hint: 'łatwiejszy wariant' }
        ]
      }
    ],
    defaults: { size: 4, count: 5, time: 3000, feedback: 'end' },
    normalize: function (v) {
      v.count = U.clamp(v.count, 1, v.size * v.size - 1);
      return v;
    },
    summary: function (v) {
      return v.size + ' × ' + v.size + ' · ' + U.countLabel(v.count, 'pole', 'pola', 'pól') + ' · ' +
        (v.time === 'manual' ? 'pokaz do dotknięcia' : secLabel(v.time));
    }
  };

  var help = [
    '<p>Na planszy na chwilę podświetli się <b>kilka pól naraz</b>. Zapamiętaj, które to były. Po zgaszeniu wskaż te same pola.</p>',
    '<h3>Jak grać</h3>',
    '<ol><li>Dotknij <b>Start</b>. Nad planszą zobaczysz, ile pól liczy wzór.</li>',
    '<li>Obserwuj wzór. W tym czasie dotknięcia nie są liczone.</li>',
    '<li>Po ukryciu wzoru dotknij zapamiętanych pól. Ponowne dotknięcie odznacza pole.</li>',
    '<li>Gdy zaznaczysz właściwą liczbę pól, dotknij <b>Sprawdź</b>.</li></ol>',
    '<p>Kolejność zaznaczania nie ma znaczenia. Na odpowiedź masz tyle czasu, ile potrzebujesz.</p>',
    '<h3>Wynik sprawdzenia</h3>',
    '<ul><li><b>Zielone z ✓</b> — pole trafione.</li><li><b>Czerwone z ✗</b> — pole wskazane omyłkowo.</li>',
    '<li><b>Obrysowane przerywaną linią</b> — pole ze wzoru, które zostało pominięte.</li></ul>',
    '<p>Po pomyłce możesz obejrzeć <b>ten sam wzór ponownie</b> albo wybrać <b>nowy</b>.</p>',
    '<p class="note">W ustawieniach: wielkość planszy, liczba pól, czas pokazu (także „do dotknięcia” — wzór znika, gdy sam zdecydujesz) oraz łatwiejszy tryb z natychmiastową informacją przy każdym polu.</p>'
  ].join('');

  function mount(shell, v) {
    var n = v.size, N = n * n;
    var board = shell.board;
    var timers = shell.timers;
    var cells = [];
    var pattern = new Set();
    var selected = new Set();
    var phase = 'idle'; // idle | showing | input | result
    var actions = {};

    board.classList.add('grid', 'vm-board');
    board.style.setProperty('--cols', n);
    board.style.setProperty('--grid-gap', n >= 6 ? '6px' : '8px');

    for (var i = 0; i < N; i++) {
      (function (idx) {
        var c = el('button', { class: 'cell vm-cell', type: 'button', 'aria-label': 'Pole ' + (Math.floor(idx / n) + 1) + '-' + (idx % n + 1) });
        c.addEventListener('click', function () { onCell(idx); });
        cells.push(c);
        board.appendChild(c);
      })(i);
    }

    function clearMarks() {
      cells.forEach(function (c) { c.classList.remove('shown', 'selected', 'hit', 'miss', 'missed'); });
    }

    function newPattern() {
      pattern = new Set(U.shuffle(U.range(N)).slice(0, v.count));
    }

    function countText(k) { return U.countLabel(k, 'pole', 'pola', 'pól'); }

    async function present() {
      phase = 'showing';
      selected = new Set();
      clearMarks();
      board.classList.add('is-locked');
      renderActions();
      shell.setStatus('Przygotuj się', 'Za chwilę zobaczysz wzór: ' + countText(v.count) + '.', 'info');
      await timers.sleep(900);
      pattern.forEach(function (k) { cells[k].classList.add('shown'); });
      if (v.time === 'manual') {
        shell.setStatus('Zapamiętaj wzór', 'Gdy będziesz gotowy, dotknij „Ukryj wzór”.', 'info');
        renderActions('manual');
        return;
      }
      shell.setStatus('Zapamiętaj wzór', 'Podświetlone pola: ' + v.count + '.', 'info');
      await timers.sleep(v.time);
      hidePattern();
    }

    function hidePattern() {
      cells.forEach(function (c) { c.classList.remove('shown'); });
      phase = 'input';
      board.classList.remove('is-locked');
      inputStatus();
      renderActions();
    }

    // Komunikat w fazie odpowiadania; title/detail nadpisują domyślną treść (np. po pomyłce)
    function inputStatus(title, detail) {
      if (title) {
        shell.setStatus(title, detail, 'go');
      } else if (v.feedback === 'instant') {
        shell.setStatus('Twoja kolej', 'Wskaż pola ze wzoru. Pozostało: ' + (v.count - countHits()) + '.', 'go');
      } else {
        shell.setStatus('Twoja kolej', 'Zaznacz pola ze wzoru: ' + selected.size + ' z ' + v.count + '.', 'go');
      }
    }

    function countHits() {
      var h = 0;
      selected.forEach(function (k) { if (pattern.has(k)) h++; });
      return h;
    }

    function onCell(idx) {
      if (phase !== 'input') return;
      var c = cells[idx];
      if (v.feedback === 'instant') {
        if (selected.has(idx)) return;
        selected.add(idx);
        if (pattern.has(idx)) {
          c.classList.add('hit');
          MG.audio.tap();
          if (countHits() === v.count) {
            finish(true);
            return;
          }
          inputStatus();
        } else {
          c.classList.add('miss');
          MG.audio.error();
          inputStatus('Tego pola nie było', 'Szukaj dalej. Pozostało: ' + (v.count - countHits()) + '.');
        }
        return;
      }
      // Tryb „sprawdzenie całości”: zaznaczanie / odznaczanie
      if (selected.has(idx)) {
        selected.delete(idx);
        c.classList.remove('selected');
      } else {
        if (selected.size >= v.count) {
          inputStatus('Zaznaczono ' + countText(v.count), 'Odznacz któreś, aby wybrać inne, lub dotknij „Sprawdź”.');
          return;
        }
        selected.add(idx);
        c.classList.add('selected');
      }
      MG.audio.tap();
      inputStatus();
      renderActions();
    }

    function check() {
      var ok = selected.size === pattern.size;
      selected.forEach(function (k) { if (!pattern.has(k)) ok = false; });
      cells.forEach(function (c, k) {
        c.classList.remove('selected');
        if (selected.has(k) && pattern.has(k)) c.classList.add('hit');
        else if (selected.has(k)) c.classList.add('miss');
        else if (pattern.has(k)) c.classList.add('missed');
      });
      finish(ok);
    }

    function finish(ok) {
      phase = 'result';
      board.classList.add('is-locked');
      if (ok) {
        MG.audio.success();
        shell.setStatus('Poprawnie', 'Cały wzór odtworzony.', 'ok');
      } else {
        MG.audio.error();
        shell.setStatus('Spróbuj ponownie', '✓ trafione, ✗ omyłkowe, obrysowane — pominięte.', 'warn');
      }
      renderActions(ok ? 'ok' : 'fail');
    }

    function renderActions(mode) {
      var again = { label: 'Pokaż ten sam wzór', onClick: present };
      var fresh = { label: 'Nowy wzór', onClick: function () { newPattern(); present(); } };
      if (phase === 'idle') {
        actions = shell.setActions([{ label: 'Start', primary: true, onClick: present }]);
      } else if (phase === 'showing') {
        if (mode === 'manual') {
          actions = shell.setActions([{ label: 'Ukryj wzór', primary: true, onClick: hidePattern }]);
        } else {
          actions = shell.setActions([{ label: 'Sprawdź', primary: true, disabled: true }, Object.assign({}, fresh, { disabled: true })]);
        }
      } else if (phase === 'input') {
        if (v.feedback === 'instant') {
          actions = shell.setActions([again, fresh]);
        } else {
          actions = shell.setActions([
            { label: 'Sprawdź', primary: true, disabled: selected.size !== v.count, onClick: check },
            { label: 'Wyczyść', disabled: selected.size === 0, onClick: function () {
              selected.forEach(function (k) { cells[k].classList.remove('selected'); });
              selected = new Set();
              inputStatus();
              renderActions();
            } }
          ]);
        }
      } else if (mode === 'ok') {
        actions = shell.setActions([Object.assign({}, fresh, { primary: true }), again]);
      } else {
        actions = shell.setActions([Object.assign({}, again, { primary: true }), fresh]);
      }
    }

    newPattern();
    board.classList.add('is-locked');
    shell.setStatus('Nowy wzór', 'Dotknij „Start” i zapamiętaj podświetlone pola.', 'info');
    renderActions();

    return {
      get pattern() { return Array.from(pattern); },
      get phase() { return phase; }
    };
  }

  MG.registerGame({
    id: 'visual-memory',
    title: 'Visual Memory',
    subtitle: 'Pamięć układów',
    short: 'Zapamiętaj, które pola się podświetliły.',
    accent: '#7c9cff',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#3d4c86"><rect x="5" y="5" width="11" height="11" rx="2.5"/><rect x="18.5" y="5" width="11" height="11" rx="2.5"/><rect x="5" y="18.5" width="11" height="11" rx="2.5"/><rect x="32" y="18.5" width="11" height="11" rx="2.5"/><rect x="18.5" y="32" width="11" height="11" rx="2.5"/><rect x="32" y="32" width="11" height="11" rx="2.5"/></g><g fill="#9fb6ff"><rect x="32" y="5" width="11" height="11" rx="2.5"/><rect x="18.5" y="18.5" width="11" height="11" rx="2.5"/><rect x="5" y="32" width="11" height="11" rx="2.5"/></g></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
