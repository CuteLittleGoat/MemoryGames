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

  /*
   * Klasyczne karty do gry: talia 52 kart (4 kolory × 13 wartości). Największa plansza (6 × 8)
   * potrzebuje 24 par, więc talia wystarcza z zapasem; na każdą planszę losowane są różne karty,
   * a para to dwie identyczne karty (ta sama wartość i ten sam kolor).
   * Awers rysowany jest w SVG (viewBox 100 × 140 — proporcje prawdziwej karty 5 : 7):
   * narożniki z wartością i kolorem, pośrodku klasyczny układ symboli (2–10), duży symbol (as)
   * albo ramka z literą i koroną (figury). Na małych kartach (gęste plansze) CSS pokazuje zamiast
   * tego wersję uproszczoną: duża wartość i duży symbol — patrz memory.css.
   */
  var SUITS = [
    { name: 'kier', red: true,   // ♥
      shape: '<path d="M50 90 C22 68 6 50 9 31 C12 14 36 8 50 27 C64 8 88 14 91 31 C94 50 78 68 50 90 Z"/>' },
    { name: 'karo', red: true,   // ♦
      shape: '<path d="M50 4 Q66 30 86 50 Q66 70 50 96 Q34 70 14 50 Q34 30 50 4 Z"/>' },
    { name: 'pik', red: false,   // ♠
      shape: '<path d="M50 4 C38 24 8 38 9 60 C10 78 34 84 46 70 C45 82 40 90 31 96 H69 C60 90 55 82 54 70 C66 84 90 78 91 60 C92 38 62 24 50 4 Z"/>' },
    { name: 'trefl', red: false, // ♣
      shape: '<circle cx="50" cy="28" r="19"/><circle cx="28" cy="58" r="19"/><circle cx="72" cy="58" r="19"/>' +
        '<circle cx="50" cy="52" r="10"/><path d="M46 56 C46 76 41 88 31 96 H69 C59 88 54 76 54 56 Z"/>' }
  ];
  var RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var DECK_SIZE = SUITS.length * RANKS.length;   // 52
  var RED = '#c62828', BLACK = '#1d2230';

  // Symbol koloru wyśrodkowany w (x, y), o boku s; rot — symbol odwrócony (dolna połowa karty)
  function suitAt(suit, x, y, s, rot) {
    return '<g transform="translate(' + (x - s / 2) + ' ' + (y - s / 2) + ') scale(' + (s / 100) + ')' +
      (rot ? ' rotate(180 50 50)' : '') + '">' + suit.shape + '</g>';
  }

  // Klasyczne rozmieszczenie symboli dla kart 2–10 (kolumny L/środek/P, wiersze od góry do dołu)
  var XL = 32, XC = 50, XR = 68, T = 30, B = 110, M = 70, Q1 = 56.67, Q3 = 83.33;
  var PIPS = {
    2: [[XC, T], [XC, B]],
    3: [[XC, T], [XC, M], [XC, B]],
    4: [[XL, T], [XR, T], [XL, B], [XR, B]],
    5: [[XL, T], [XR, T], [XC, M], [XL, B], [XR, B]],
    6: [[XL, T], [XR, T], [XL, M], [XR, M], [XL, B], [XR, B]],
    7: [[XL, T], [XR, T], [XC, 50], [XL, M], [XR, M], [XL, B], [XR, B]],
    8: [[XL, T], [XR, T], [XC, 50], [XL, M], [XR, M], [XC, 90], [XL, B], [XR, B]],
    9: [[XL, T], [XR, T], [XL, Q1], [XR, Q1], [XC, M], [XL, Q3], [XR, Q3], [XL, B], [XR, B]],
    10: [[XL, T], [XR, T], [XC, 43.33], [XL, Q1], [XR, Q1], [XL, Q3], [XR, Q3], [XC, 96.67], [XL, B], [XR, B]]
  };

  // Korony figur (K — ostra, Q — z kulkami); walet bez korony
  var CROWNS = {
    K: '<path d="M35 45 L33 29 L42 37 L50 27 L58 37 L67 29 L65 45 Z"/>',
    Q: '<path d="M36 45 L35 33 L43 38 L50 31 L57 38 L65 33 L64 45 Z"/>' +
      '<circle cx="35" cy="32" r="2.6"/><circle cx="50" cy="30" r="2.6"/><circle cx="65" cy="32" r="2.6"/>'
  };

  function rankText(rank, x, y, size) {
    // „10” jest szersze — ściśnięte do szerokości jednej litery, żeby zmieściło się w narożniku
    var squeeze = rank === '10' ? ' textLength="' + (size * 0.95) + '" lengthAdjust="spacingAndGlyphs"' : '';
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle"' + squeeze + '>' + rank + '</text>';
  }

  function cardFaceHtml(index) {
    var suit = SUITS[Math.floor(index / RANKS.length)];
    var rank = RANKS[index % RANKS.length];
    var color = suit.red ? RED : BLACK;
    var corner = rankText(rank, 12, 22, 19) + suitAt(suit, 12, 32, 12, false);
    var center;
    if (rank === 'A') {
      center = suitAt(suit, 50, 70, 46, false);
    } else if (CROWNS[rank] || rank === 'J') {
      center = '<rect x="23" y="19" width="54" height="102" rx="5" fill="' + (suit.red ? '#fdecea' : '#eceef4') +
        '" stroke="currentColor" stroke-width="1.6"/>' +
        (CROWNS[rank] || '') + rankText(rank, 50, rank === 'J' ? 80 : 84, 40) + suitAt(suit, 50, rank === 'J' ? 98 : 103, 18, false);
    } else {
      center = PIPS[rank].map(function (p) { return suitAt(suit, p[0], p[1], 17, p[1] > M); }).join('');
    }
    var full = '<svg class="pc-full" viewBox="0 0 100 140" aria-hidden="true" style="color:' + color + '">' +
      '<g fill="currentColor" font-family="Roboto, \'Noto Sans\', Arial, sans-serif" font-weight="700">' +
      corner + '<g transform="rotate(180 50 70)">' + corner + '</g>' + center + '</g></svg>';
    var compact = '<span class="pc-compact" style="color:' + color + '" aria-hidden="true">' +
      '<span class="pc-rank">' + rank + '</span>' +
      '<svg class="pc-suit" viewBox="0 0 100 100"><g fill="currentColor">' + suit.shape + '</g></svg></span>';
    return full + compact;
  }

  // Nazwa karty do opisu dla czytników ekranu, np. „10 kier”, „as pik”
  var RANK_NAMES = { A: 'as', J: 'walet', Q: 'dama', K: 'król' };
  function cardName(index) {
    var rank = RANKS[index % RANKS.length];
    return (RANK_NAMES[rank] || rank) + ' ' + SUITS[Math.floor(index / RANKS.length)].name;
  }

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
          { value: 'cards', label: 'Karty do gry', hint: 'identyczne pary' },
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
    defaults: { size: '4x4', symbols: 'cards', hide: 1500, preview: 0, found: 'stay' },
    normalize: function (v) {
      if (['cards', 'similar', 'letters'].indexOf(v.symbols) < 0) v.symbols = 'cards';
      return v;
    },
    summary: function (v) {
      var s = SIZES[v.size];
      var kind = { cards: 'karty do gry', similar: 'podobne symbole', letters: 'litery A–a' }[v.symbols];
      return s.cols + ' × ' + s.rows + ' · ' + kind;
    }
  };

  var help = [
    '<p>Wszystkie karty leżą zakryte. Każda karta występuje <b>dwa razy</b>. Odnajdź wszystkie pary.</p>',
    '<p>Domyślnie grasz klasycznymi kartami do gry. Para to dwie <b>identyczne</b> karty: ta sama wartość (as, 2–10, walet J, dama Q, król K) ' +
      'i ten sam kolor (kier ♥, karo ♦, pik ♠, trefl ♣). Uwaga na karty podobne — np. 7♥ i 7♦ to nie para.</p>',
    '<h3>Jak grać</h3>',
    '<ol><li>Dotknij karty — odwróci się.</li><li>Dotknij drugiej karty.</li>',
    '<li>Jeśli karty są takie same, para zostaje odkryta.</li>',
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
      return cardFaceHtml(pair);
    }

    // Nowe losowe rozmieszczenie kart
    function newLayout() {
      var pairs = U.shuffle(U.range(v.symbols === 'similar' ? SIMILAR.length : (v.symbols === 'letters' ? LETTERS.length : DECK_SIZE))).slice(0, pairCount);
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
      // matched[i] — karta należy do odnalezionej pary. To stan logiczny, ustawiany natychmiast;
      // klasa CSS „found” jest tylko efektem wizualnym (dodawana z opóźnieniem po animacji odwrócenia).
      state = { first: null, second: null, lock: false, waitManual: false, found: 0, matched: [], previewing: false };
      startRound();
    }

    async function startRound() {
      if (v.preview > 0) {
        state.previewing = true;
        cards.forEach(function (c) { c.classList.add('flipped'); });
        shell.setStatus('Zapamiętaj ułożenie', 'Za chwilę karty się zakryją.', 'info');
        renderActions();
        await timers.sleep(v.preview);
        cards.forEach(function (c) { c.classList.remove('flipped'); });
        state.previewing = false;
      }
      shell.setStatus('Znajdź pary', {
        cards: 'Para to dwie identyczne karty.',
        letters: 'Para to ta sama litera: wielka i mała, np. A i a.',
        similar: 'Para to dwa identyczne symbole.'
      }[v.symbols], 'go');
      renderActions();
    }

    function setFlipped(i, on) {
      cards[i].classList.toggle('flipped', on);
      cards[i].setAttribute('aria-label', 'Karta ' + (i + 1) + (on ? ', odkryta' + faceName(i) : ', zakryta'));
    }

    // Opis odkrytej karty dla czytników ekranu (tylko karty do gry, np. „, 10 kier”)
    function faceName(i) {
      return v.symbols === 'cards' ? ', ' + cardName(layout[i].pair) : '';
    }

    function coverPair() {
      setFlipped(state.first, false);
      setFlipped(state.second, false);
      state.first = state.second = null;
      state.lock = false;
      state.waitManual = false;
      board.classList.remove('wait-manual');
      shell.setStatus('Szukaj dalej', 'Odkryj kolejne dwie karty.', 'go');
    }

    function onCard(i) {
      if (state.previewing) return;
      // Tryb ręcznego zakrywania: dotknięcie dowolnej karty zakrywa nietrafioną parę (bez odkrywania nowej)
      if (state.waitManual) { coverPair(); return; }
      if (state.lock) return;
      if (state.matched[i]) return;  // karta z odnalezionej pary — także zanim pojawi się zielona ramka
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
        state.matched[f] = state.matched[s] = true;
        state.found++;
        [f, s].forEach(function (k) {
          cards[k].setAttribute('aria-label', 'Karta ' + (k + 1) + ', odnaleziona para' + faceName(k));
        });
        // Wizualnie: zielona ramka (lub zniknięcie) dopiero po zakończeniu animacji odwrócenia
        timers.after(250, function () {
          [f, s].forEach(function (k) {
            cards[k].classList.add('found');
            if (v.found === 'remove') cards[k].classList.add('removed');
          });
        });
        if (state.found === pairCount) {
          MG.audio.success();
          shell.setStatus('Zadanie ukończone', 'Wszystkie pary odnalezione.', 'ok');
          renderActions(true);
        } else {
          MG.audio.success();
          shell.setStatus('To jest para', 'Odnaleziono ' + state.found + ' z ' + pairCount + ' par.', 'ok');
        }
      } else {
        // Różne karty — chwila na zapamiętanie, potem zakrycie
        state.lock = true;
        if (v.hide === 'manual') {
          state.waitManual = true;
          board.classList.add('wait-manual');
          shell.setStatus('To nie para', 'Zapamiętaj karty i dotknij planszy, aby je zakryć.', 'info');
        } else {
          shell.setStatus('To nie para', 'Zapamiętaj, gdzie leżą te karty.', 'info');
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
      get layout() { return layout.map(function (c) { return c.pair; }); },
      get found() { return state.found; }
    };
  }

  MG.registerGame({
    id: 'memory',
    title: 'Memory',
    subtitle: 'Odnajdywanie par',
    short: 'Odkrywaj karty i zapamiętuj, gdzie leżą pary.',
    accent: '#ff9f5a',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true">' +
      '<g transform="rotate(-10 14 22)"><rect x="4" y="8" width="19" height="27" rx="3" fill="#f3f1ea"/><rect x="6" y="10" width="15" height="23" rx="2" fill="#2c4596"/></g>' +
      '<rect x="22" y="12" width="20" height="28" rx="3" fill="#fffdf8"/>' +
      '<text x="26.5" y="20.5" font-size="8" font-weight="700" font-family="Roboto, Arial, sans-serif" fill="#c62828" text-anchor="middle">A</text>' +
      '<path d="M32 33.5 C27.5 30 25 27.3 25.5 24.5 C26 22 29.6 21.2 32 24 C34.4 21.2 38 22 38.5 24.5 C39 27.3 36.5 30 32 33.5 Z" fill="#c62828"/></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
