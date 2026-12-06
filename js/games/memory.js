/*
 * memory.js — Memory (G02): odnajdywanie par kart.
 * Karty leżą rewersem do góry. Gracz odkrywa naraz najwyżej dwie; para zostaje odkryta,
 * a różne karty po chwili (lub po dotknięciu) się zakrywają. Nietrafiona para to nie błąd —
 * to informacja do zapamiętania. Brak licznika ruchów i punktów.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  // Obrazki (emoji) — 24 wyraźnie różne motywy, wystarczają na największą planszę 6 × 8
  var PICTURES = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍋', '🥕', '🌽', '🍄', '🌻', '🌵', '🌲',
    '🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸', '🐵', '🐧', '🐢', '🐙'];

  // Pary skojarzeniowe: wielka i mała litera (bez I/L, które łatwo pomylić z „l”)
  var LETTERS = 'ABCDEFGHJKMNOPQRSTUVWXYZ'.split('');

  // Podobne symbole (SVG): strzałki w 8 kierunkach i figury z 1–4 kropkami
  function arrowSvg(angle) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(' + angle + ' 50 50)" fill="currentColor">' +
      '<path d="M50 12 L80 46 H61 V86 H39 V46 H20 Z"/></g></svg>';
  }
  var DOT_POS = {
    1: [[50, 50]],
    2: [[36, 50], [64, 50]],
    3: [[50, 36], [36, 62], [64, 62]],
    4: [[37, 37], [63, 37], [37, 63], [63, 63]]
  };
  function dotsSvg(shape, n) {
    var outline = {
      square: '<rect x="14" y="14" width="72" height="72" rx="8"/>',
      circle: '<circle cx="50" cy="50" r="37"/>',
      diamond: '<polygon points="50,8 92,50 50,92 8,50"/>'
    }[shape];
    var dots = DOT_POS[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7.5"/>'; }).join('');
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round">' + outline + '</g>' +
      '<g fill="currentColor">' + dots + '</g></svg>';
  }
  // Zestaw 24 podobnych symboli: 8 strzałek + kwadrat/koło/romb z 1–4 kropkami (12) + trójkąt z 1–4 kropkami (4)
  var SIMILAR = [];
  [0, 45, 90, 135, 180, 225, 270, 315].forEach(function (a) { SIMILAR.push(arrowSvg(a)); });
  ['square', 'circle', 'diamond'].forEach(function (shape) {
    [1, 2, 3, 4].forEach(function (n) { SIMILAR.push(dotsSvg(shape, n)); });
  });
  // Trójkąty z 1–4 kropkami (kropki ułożone w dolnej, szerszej części trójkąta)
  (function () {
    var tri = {
      1: [[50, 62]], 2: [[40, 66], [60, 66]], 3: [[50, 50], [38, 70], [62, 70]], 4: [[50, 44], [36, 68], [50, 68], [64, 68]]
    };
    [1, 2, 3, 4].forEach(function (n) {
      var dots = tri[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5"/>'; }).join('');
      SIMILAR.push('<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round">' +
        '<polygon points="50,10 92,86 8,86"/></g><g fill="currentColor">' + dots + '</g></svg>');
    });
  })();

  var SIZES = {
    '2x3': { cols: 2, rows: 3 },
    '3x4': { cols: 3, rows: 4 },
    '4x4': { cols: 4, rows: 4 },
    '4x6': { cols: 4, rows: 6 },
    '6x6': { cols: 6, rows: 6 },
    '6x8': { cols: 6, rows: 8 }
  };

  function sizeOption(key) {
    var s = SIZES[key];
    var pairs = s.cols * s.rows / 2;
    return { value: key, label: s.cols + ' × ' + s.rows, hint: U.countLabel(pairs, 'para', 'pary', 'par') };
  }

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '2 × 3 · 3 pary', values: { size: '2x3' } },
      { id: 'easy', label: 'Łatwy', hint: '3 × 4 · 6 par', values: { size: '3x4' } },
      { id: 'medium', label: 'Średni', hint: '4 × 4 · 8 par', values: { size: '4x4' } },
      { id: 'hard', label: 'Trudny', hint: '4 × 6 · 12 par', values: { size: '4x6' } },
      { id: 'advanced', label: 'Zaawansowany', hint: '6 × 6 · 18 par', values: { size: '6x6' } },
      { id: 'expert', label: 'Bardzo trudny', hint: '6 × 8 · 24 pary', values: { size: '6x8' } }
    ],
    fields: [
      { id: 'size', label: 'Układ kart', type: 'choice', options: Object.keys(SIZES).map(sizeOption) },
      {
        id: 'symbols', label: 'Rodzaj kart', type: 'choice',
        options: [
          { value: 'pictures', label: 'Obrazki', hint: 'identyczne pary' },
          { value: 'similar', label: 'Podobne symbole', hint: 'strzałki i kropki' },
          { value: 'letters', label: 'Litery A–a', hint: 'wielka + mała litera' }
        ]
      },
      {
        id: 'hide', label: 'Zakrywanie nietrafionej pary', type: 'choice',
        options: [
          { value: 1000, label: 'Po 1 s' },
          { value: 1500, label: 'Po 1,5 s' },
          { value: 3000, label: 'Po 3 s' },
          { value: 'manual', label: 'Ręcznie', hint: 'dotknięciem planszy' }
        ]
      },
      {
        id: 'preview', label: 'Podgląd kart na start', type: 'choice',
        options: [{ value: 0, label: 'Brak' }, { value: 3000, label: '3 s' }, { value: 6000, label: '6 s' }],
        hint: 'Podgląd na chwilę pokazuje wszystkie karty przed rozpoczęciem — ułatwia start.'
      },
      {
        id: 'found', label: 'Odnalezione pary', type: 'choice',
        options: [{ value: 'stay', label: 'Pozostają odkryte' }, { value: 'remove', label: 'Znikają', hint: 'miejsca zostają puste' }]
      }
    ],
    defaults: { size: '3x4', symbols: 'pictures', hide: 1500, preview: 0, found: 'stay' },
    summary: function (v) {
      var s = SIZES[v.size];
      var kind = { pictures: 'obrazki', similar: 'podobne symbole', letters: 'litery A–a' }[v.symbols];
      return s.cols + ' × ' + s.rows + ' · ' + kind;
    }
  };

  var help = [
    '<p>Wszystkie karty leżą zakryte. Każdy obrazek występuje na <b>dwóch</b> kartach. Odnajdź wszystkie pary.</p>',
    '<h3>Jak grać</h3>',
    '<ol><li>Dotknij karty — odwróci się.</li><li>Dotknij drugiej karty.</li>',
    '<li>Jeśli obrazki są takie same, para zostaje odkryta.</li>',
    '<li>Jeśli są różne, po chwili obie karty się zakryją. Zapamiętaj, gdzie leżały!</li></ol>',
    '<p>Nietrafiona para to nie błąd — to wskazówka. Nie ma limitu prób ani licznika ruchów.</p>',
    '<h3>Przyciski</h3>',
    '<ul><li><b>Nowa plansza</b> — karty zostaną potasowane od nowa.</li>',
    '<li><b>Ten sam układ</b> — zakrywa wszystkie karty, ale zostawia je w tych samych miejscach. Sprawdzisz, czy pamiętasz układ.</li></ul>',
    '<p class="note">W ustawieniach: wielkość planszy, rodzaj kart (także pary „wielka i mała litera”), czas do zakrycia kart lub zakrywanie ręczne, podgląd na start oraz znikanie odnalezionych par.</p>'
  ].join('');

  function mount(shell, v) {
    var board = shell.board;
    var timers = shell.timers;
    var size = SIZES[v.size];
    var pairCount = size.cols * size.rows / 2;

    var layout = [];       // [{pair, face}] w kolejności pozycji na planszy
    var cards = [];        // elementy DOM kart
    var state;             // stan rozgrywki

    board.classList.add('grid', 'memory-board', 'memory-' + v.symbols);
    board.style.setProperty('--cols', size.cols);
    board.style.setProperty('--rows', size.rows);
    if (size.cols >= 6) board.style.setProperty('--grid-gap', '6px');

    // Treść awersu dla danej pary i egzemplarza (0 lub 1)
    function faceHtml(pair, copy) {
      if (v.symbols === 'letters') {
        var L = LETTERS[pair];
        return '<span class="memory-letter">' + (copy === 0 ? L : L.toLowerCase()) + '</span>';
      }
      if (v.symbols === 'similar') return SIMILAR[pair];
      return '<span class="memory-emoji">' + PICTURES[pair] + '</span>';
    }

    // Nowe losowe rozmieszczenie kart
    function newLayout() {
      var pairs = U.shuffle(U.range(v.symbols === 'similar' ? SIMILAR.length : (v.symbols === 'letters' ? LETTERS.length : PICTURES.length))).slice(0, pairCount);
      var deck = [];
      pairs.forEach(function (p) { deck.push({ pair: p, copy: 0 }); deck.push({ pair: p, copy: 1 }); });
      layout = U.shuffle(deck);
    }

    // Narysowanie planszy wg bieżącego układu (wszystkie karty zakryte)
    function build() {
      timers.cancelAll();
      board.innerHTML = '';
      cards = layout.map(function (c, i) {
        var card = el('button', { class: 'memory-card', type: 'button', 'aria-label': 'Karta ' + (i + 1) + ', zakryta' },
          el('span', { class: 'memory-card-inner' },
            el('span', { class: 'memory-face memory-back', 'aria-hidden': 'true' }),
            el('span', { class: 'memory-face memory-front', html: faceHtml(c.pair, c.copy) })
          ));
        card.addEventListener('click', function () { onCard(i); });
        board.appendChild(card);
        return card;
      });
      state = { first: null, second: null, lock: false, waitManual: false, found: 0, previewing: false };
      startRound();
    }

    async function startRound() {
      if (v.preview > 0) {
        state.previewing = true;
        cards.forEach(function (c) { c.classList.add('flipped'); });
        shell.setStatus('Zapamiętaj ułożenie kart…', 'info');
        renderActions();
        await timers.sleep(v.preview);
        cards.forEach(function (c) { c.classList.remove('flipped'); });
        state.previewing = false;
      }
      shell.setStatus(v.symbols === 'letters'
        ? 'Odkrywaj po dwie karty. Para to wielka i mała ta sama litera (np. A i a).'
        : 'Odkrywaj po dwie karty i szukaj par takich samych symboli.', 'go');
      renderActions();
    }

    function setFlipped(i, on) {
      cards[i].classList.toggle('flipped', on);
      cards[i].setAttribute('aria-label', 'Karta ' + (i + 1) + (on ? ', odkryta' : ', zakryta'));
    }

    function coverPair() {
      setFlipped(state.first, false);
      setFlipped(state.second, false);
      state.first = state.second = null;
      state.lock = false;
      state.waitManual = false;
      board.classList.remove('wait-manual');
      shell.setStatus('Odkryj kolejną parę kart.', 'go');
    }

    function onCard(i) {
      if (state.previewing) return;
      // Tryb ręcznego zakrywania: dotknięcie dowolnej karty zakrywa nietrafioną parę (bez odkrywania nowej)
      if (state.waitManual) { coverPair(); return; }
      if (state.lock) return;
      if (cards[i].classList.contains('found')) return;
      if (state.first === i) return; // ta sama karta dwa razy nie tworzy pary

      setFlipped(i, true);
      MG.audio.tap();

      if (state.first === null) {
        state.first = i;
        return;
      }
      state.second = i;
      var a = layout[state.first], b = layout[state.second];
      if (a.pair === b.pair) {
        // Para odnaleziona
        var f = state.first, s = state.second;
        state.first = state.second = null;
        state.found++;
        timers.after(250, function () {
          [f, s].forEach(function (k) {
            cards[k].classList.add('found');
            cards[k].setAttribute('aria-label', 'Karta ' + (k + 1) + ', odnaleziona para');
            if (v.found === 'remove') cards[k].classList.add('removed');
          });
        });
        if (state.found === pairCount) {
          MG.audio.success();
          shell.setStatus('Wszystkie pary odnalezione. Zadanie ukończone!', 'ok');
          renderActions(true);
        } else {
          MG.audio.success();
          shell.setStatus('Para! Szukaj dalej.', 'ok');
        }
      } else {
        // Różne karty — chwila na zapamiętanie, potem zakrycie
        state.lock = true;
        if (v.hide === 'manual') {
          state.waitManual = true;
          board.classList.add('wait-manual');
          shell.setStatus('To nie para. Zapamiętaj te karty i dotknij planszy, aby je zakryć.', 'info');
        } else {
          shell.setStatus('To nie para — zapamiętaj, gdzie leżą te karty.', 'info');
          timers.after(v.hide, coverPair);
        }
      }
    }

    function renderActions(done) {
      shell.setActions([
        { label: 'Nowa plansza', primary: !!done, onClick: function () { newLayout(); build(); } },
        { label: 'Ten sam układ', onClick: function () { build(); } }
      ]);
    }

    newLayout();
    build();

    return {
      get layout() { return layout.map(function (c) { return c.pair; }); }
    };
  }

  MG.registerGame({
    id: 'memory',
    title: 'Memory',
    subtitle: 'Odnajdywanie par',
    short: 'Odkrywaj karty i zapamiętuj, gdzie leżą pary.',
    accent: '#ff9f5a',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="9" width="17" height="24" rx="3" fill="#ff9f5a" transform="rotate(-8 13 21)"/><rect x="24" y="14" width="17" height="24" rx="3" fill="#fff3e6"/><circle cx="32.5" cy="26" r="4.5" fill="#ff9f5a"/></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
