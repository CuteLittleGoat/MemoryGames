/*
 * simon.js — Simon (G01): pamięć sekwencji.
 * Gra pokazuje kolejno rozświetlane pola; gracz odtwarza je w tej samej kolejności.
 *
 * Tryby:
 *  - „Narastająca” (klasyczny): każda poprawna runda dokłada jeden element na końcu, aż do długości docelowej.
 *  - „Niezależne”: każda runda to nowa sekwencja o stałej długości.
 * Opcje: liczba pól (4/6/9), tempo prezentacji, kolejność odtwarzania (zwykła / od końca),
 * sposób sprawdzania (po każdym dotknięciu / po całej sekwencji).
 * Pomyłka nie kończy gry — można obejrzeć ten sam wzór ponownie albo wybrać nowy.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  // Pola: kolor + kształt (kształt pomaga przy trudnościach z rozróżnianiem barw)
  var PADS = [
    { name: 'zielone', color: '#35c46a', shape: 'triangle' },
    { name: 'czerwone', color: '#ef5350', shape: 'circle' },
    { name: 'żółte', color: '#f6c636', shape: 'square' },
    { name: 'niebieskie', color: '#3f8cff', shape: 'diamond' },
    { name: 'fioletowe', color: '#a66bff', shape: 'star' },
    { name: 'pomarańczowe', color: '#ff8a3d', shape: 'plus' },
    { name: 'turkusowe', color: '#27c9cf', shape: 'hexagon' },
    { name: 'różowe', color: '#ff6fae', shape: 'heart' },
    { name: 'białe', color: '#dfe4f2', shape: 'pentagon' }
  ];

  // Tempo prezentacji: czas świecenia jednego pola / przerwa między polami (ms)
  var TEMPO = {
    'very-slow': { on: 700, gap: 300, label: 'Bardzo wolne' },
    slow: { on: 600, gap: 250, label: 'Wolne' },
    medium: { on: 500, gap: 200, label: 'Średnie' },
    fast: { on: 400, gap: 180, label: 'Szybkie' },
    'very-fast': { on: 350, gap: 150, label: 'Bardzo szybkie' }
  };

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '4 pola · 3 elementy', values: { pads: 4, length: 3, tempo: 'very-slow' } },
      { id: 'easy', label: 'Łatwy', hint: '4 pola · 5 elementów', values: { pads: 4, length: 5, tempo: 'slow' } },
      { id: 'medium', label: 'Średni', hint: '6 pól · 7 elementów', values: { pads: 6, length: 7, tempo: 'medium' } },
      { id: 'hard', label: 'Trudny', hint: '9 pól · 10 elementów', values: { pads: 9, length: 10, tempo: 'fast' } },
      { id: 'advanced', label: 'Zaawansowany', hint: '9 pól · 14 elementów', values: { pads: 9, length: 14, tempo: 'very-fast' } }
    ],
    fields: [
      {
        id: 'mode', label: 'Tryb', type: 'choice',
        options: [
          { value: 'grow', label: 'Narastająca', hint: 'klasyczna — +1 element co rundę' },
          { value: 'fresh', label: 'Niezależne', hint: 'nowa sekwencja w każdej rundzie' }
        ]
      },
      { id: 'pads', label: 'Liczba pól', type: 'choice', options: [{ value: 4, label: '4' }, { value: 6, label: '6' }, { value: 9, label: '9' }] },
      {
        id: 'length', type: 'stepper', min: 2, max: 16,
        label: function (v) { return v.mode === 'grow' ? 'Docelowa długość sekwencji' : 'Długość sekwencji'; },
        format: function (n) { return U.countLabel(n, 'element', 'elementy', 'elementów'); }
      },
      {
        id: 'tempo', label: 'Tempo prezentacji', type: 'choice',
        options: Object.keys(TEMPO).map(function (k) {
          return { value: k, label: TEMPO[k].label, hint: (TEMPO[k].on / 1000).toFixed(2).replace('.', ',') + ' s' };
        })
      },
      {
        id: 'order', label: 'Kolejność odtwarzania', type: 'choice',
        options: [{ value: 'forward', label: 'Zwykła' }, { value: 'reverse', label: 'Od końca', hint: 'od ostatniego do pierwszego' }]
      },
      {
        id: 'check', label: 'Sprawdzanie odpowiedzi', type: 'choice',
        options: [{ value: 'each', label: 'Po każdym dotknięciu' }, { value: 'end', label: 'Po całej sekwencji', hint: 'można cofać wskazania' }]
      }
    ],
    defaults: { pads: 6, length: 7, tempo: 'medium', mode: 'grow', order: 'forward', check: 'each' },
    // Opis na przycisku ustawień: „do 7 elementów” (narastająca) lub „7 elementów” (niezależne)
    summary: function (v) {
      var len = v.mode === 'grow'
        ? 'do ' + v.length + ' ' + U.plural(v.length, 'elementu', 'elementów', 'elementów')
        : U.countLabel(v.length, 'element', 'elementy', 'elementów');
      return U.countLabel(v.pads, 'pole', 'pola', 'pól') + ' · ' + len + (v.order === 'reverse' ? ' · od końca' : '');
    }
  };

  var help = [
    '<p>Pola rozświetlają się po kolei. Zapamiętaj kolejność, a potem dotknij pól w tej samej kolejności.</p>',
    '<h3>Jak grać</h3>',
    '<ol><li>Dotknij <b>Start</b>.</li><li>Obserwuj — w czasie pokazu dotknięcia nie są liczone.</li>',
    '<li>Gdy pojawi się „Twoja kolej”, dotykaj pól. To samo pole może wystąpić kilka razy z rzędu.</li></ol>',
    '<h3>Tryby</h3>',
    '<ul><li><b>Narastająca</b> — po każdej poprawnej rundzie sekwencja jest pokazywana od początku z jednym nowym elementem na końcu, aż do długości docelowej.</li>',
    '<li><b>Niezależne</b> — każda runda to zupełnie nowa sekwencja o tej samej długości.</li></ul>',
    '<h3>Pomyłka</h3>',
    '<p>Pomyłka niczego nie odbiera. Możesz obejrzeć <b>ten sam wzór ponownie</b> albo wybrać <b>nową sekwencję</b>. Odpowiadasz bez limitu czasu.</p>',
    '<p class="note">W ustawieniach możesz zmienić liczbę pól, tempo, odtwarzanie od końca oraz sprawdzanie dopiero po całej sekwencji (wtedy można cofać wskazania).</p>'
  ].join('');

  function mount(shell, v) {
    var board = shell.board;
    var timers = shell.timers;
    var tempo = TEMPO[v.tempo];
    var cols = v.pads === 9 ? 3 : 2;

    var seq = [];          // pełna wygenerowana sekwencja (w trybie narastającym — docelowa)
    var shownLen = 0;      // ile elementów pokazujemy w bieżącej rundzie
    var answer = [];       // wskazania gracza w bieżącej próbie
    var phase = 'idle';    // idle | showing | input | result

    board.classList.add('simon-board', 'simon-' + v.pads);
    board.style.setProperty('--cols', cols);

    // Budowa pól
    var padEls = [];
    for (var i = 0; i < v.pads; i++) {
      (function (idx) {
        var p = PADS[idx];
        var btn = el('button', {
          class: 'simon-pad',
          type: 'button',
          'data-no-tap-fallback': true, // pole obsługuje pointerdown samodzielnie (patrz ui.js)
          'aria-label': 'Pole ' + p.name,
          style: { '--pad-color': p.color },
          html: MG.shapes.svg(p.shape, { className: 'simon-symbol' })
        });
        // pointerdown — natychmiastowa reakcja na dotyk (bez czekania na puszczenie palca)
        btn.addEventListener('pointerdown', function (e) {
          if (e.button !== undefined && e.button !== 0) return;
          press(idx);
        });
        // Obsługa klawiatury (Enter/Spacja wywołują click z detail = 0)
        btn.addEventListener('click', function (e) { if (e.detail === 0) press(idx); });
        padEls.push(btn);
        board.appendChild(btn);
      })(i);
    }

    function setPadsEnabled(on) {
      board.classList.toggle('is-locked', !on);
    }

    // Krótkie rozświetlenie pola (prezentacja i dotknięcie gracza)
    function flash(idx, ms) {
      var p = padEls[idx];
      p.classList.add('lit');
      MG.audio.pad(idx, ms);
      timers.after(ms, function () { p.classList.remove('lit'); });
    }

    function newSequence() {
      var len = v.length;
      seq = [];
      for (var i = 0; i < len; i++) seq.push(U.randInt(0, v.pads - 1));
      shownLen = v.mode === 'grow' ? 1 : len;
    }

    // Oczekiwana odpowiedź: pokazany fragment, ewentualnie odwrócony
    function expected() {
      var part = seq.slice(0, shownLen);
      return v.order === 'reverse' ? part.reverse() : part;
    }

    function lenLabel(n) { return U.countLabel(n, 'element', 'elementy', 'elementów'); }

    // Prezentacja sekwencji (asynchroniczna; przerywana przez timers.cancelAll())
    async function present() {
      phase = 'showing';
      answer = [];
      setPadsEnabled(false);
      renderActions();
      shell.setStatus('Przygotuj się…', 'info');
      await timers.sleep(900);
      shell.setStatus(v.mode === 'grow'
        ? 'Patrz uważnie… (sekwencja: ' + lenLabel(shownLen) + ')'
        : 'Patrz uważnie…', 'info');
      for (var i = 0; i < shownLen; i++) {
        flash(seq[i], tempo.on);
        await timers.sleep(tempo.on + tempo.gap);
      }
      await timers.sleep(150);
      startInput();
    }

    function startInput() {
      phase = 'input';
      answer = [];
      setPadsEnabled(true);
      inputStatus();
      renderActions();
    }

    function inputStatus() {
      var how = v.order === 'reverse' ? 'od końca (od ostatniego do pierwszego)' : 'w tej samej kolejności';
      if (v.check === 'end') {
        shell.setStatus('Twoja kolej — wskaż ' + lenLabel(shownLen) + ' ' + how + '. Wskazano: ' + answer.length + ' z ' + shownLen + '.', 'go');
      } else {
        shell.setStatus('Twoja kolej — powtórz ' + lenLabel(shownLen) + ' ' + how + '.', 'go');
      }
    }

    // Dotknięcie pola przez gracza
    function press(idx) {
      if (phase !== 'input') return;
      if (v.check === 'end' && answer.length >= shownLen) return;
      flash(idx, 220);
      answer.push(idx);
      if (v.check === 'each') {
        var exp = expected();
        if (answer[answer.length - 1] !== exp[answer.length - 1]) {
          fail();
        } else if (answer.length === exp.length) {
          succeed();
        }
      } else {
        inputStatus();
        renderActions();
      }
    }

    // Zatwierdzenie w trybie „po całej sekwencji”
    function checkAll() {
      var exp = expected();
      var ok = answer.length === exp.length && answer.every(function (a, i) { return a === exp[i]; });
      if (ok) succeed(); else fail();
    }

    function fail() {
      phase = 'result';
      setPadsEnabled(false);
      MG.audio.error();
      shell.setStatus('To nie ta kolejność. Możesz obejrzeć ten sam wzór jeszcze raz albo zacząć nowy.', 'warn');
      renderActions('fail');
    }

    async function succeed() {
      phase = 'result';
      setPadsEnabled(false);
      if (v.mode === 'grow' && shownLen < seq.length) {
        MG.audio.success();
        shell.setStatus('Poprawnie! Sekwencja wydłuża się o jeden element…', 'ok');
        renderActions();
        await timers.sleep(1300);
        shownLen++;
        present();
        return;
      }
      MG.audio.success();
      if (v.mode === 'grow') {
        shell.setStatus('Zadanie ukończone — powtórzono całą sekwencję (' + lenLabel(shownLen) + ').', 'ok');
        renderActions('done');
      } else {
        shell.setStatus('Poprawnie! Możesz przejść do następnej sekwencji.', 'ok');
        renderActions('done');
      }
    }

    // Przyciski pod planszą — zależne od fazy gry
    function renderActions(result) {
      var replay = { label: 'Pokaż ponownie', onClick: function () { present(); } };
      var fresh = { label: v.mode === 'grow' ? 'Nowe zadanie' : 'Nowa sekwencja', onClick: function () { newSequence(); present(); } };

      if (phase === 'idle') {
        shell.setActions([{ label: 'Start', primary: true, onClick: function () { present(); } }]);
      } else if (phase === 'showing') {
        shell.setActions([
          Object.assign({}, replay, { disabled: true }),
          Object.assign({}, fresh, { disabled: true })
        ]);
      } else if (phase === 'input') {
        if (v.check === 'end') {
          shell.setActions([
            { label: 'Cofnij', disabled: answer.length === 0, onClick: function () { answer.pop(); inputStatus(); renderActions(); } },
            { label: 'Sprawdź', primary: true, disabled: answer.length !== shownLen, onClick: checkAll },
            replay
          ]);
        } else {
          shell.setActions([replay, fresh]);
        }
      } else if (result === 'fail') {
        shell.setActions([Object.assign({}, replay, { primary: true }), fresh]);
      } else if (result === 'done') {
        if (v.mode === 'grow') {
          shell.setActions([
            { label: 'Nowe zadanie', primary: true, onClick: function () { newSequence(); present(); } },
            { label: 'Powtórz to samo', onClick: function () { shownLen = 1; present(); } }
          ]);
        } else {
          shell.setActions([
            { label: 'Następna sekwencja', primary: true, onClick: function () { newSequence(); present(); } },
            { label: 'Powtórz tę samą', onClick: function () { present(); } }
          ]);
        }
      } else {
        shell.setActions([
          Object.assign({}, replay, { disabled: true }),
          Object.assign({}, fresh, { disabled: true })
        ]);
      }
    }

    // Stan początkowy
    newSequence();
    setPadsEnabled(false);
    shell.setStatus('Dotknij „Start”, aby zobaczyć sekwencję.', 'info');
    renderActions();

    return {
      // Dostęp diagnostyczny (testy automatyczne)
      get sequence() { return expected(); },
      get phase() { return phase; }
    };
  }

  MG.registerGame({
    id: 'simon',
    title: 'Simon',
    subtitle: 'Pamięć sekwencji',
    short: 'Powtórz kolejność rozświetlanych pól.',
    accent: '#35c46a',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M23 6a17 17 0 0 0-17 17h17z" fill="#35c46a"/><path d="M25 6v17h17A17 17 0 0 0 25 6z" fill="#ef5350"/><path d="M6 25a17 17 0 0 0 17 17V25z" fill="#f6c636"/><path d="M25 25v17a17 17 0 0 0 17-17z" fill="#3f8cff"/></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
