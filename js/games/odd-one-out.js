/*
 * odd-one-out.js — Odd One Out (G06): odnajdywanie odmiennego elementu.
 * Plansza wypełniona jednakowymi symbolami; dokładnie jeden różni się jedną cechą.
 * Wszystkie elementy są rysowane jako SVG, więc wyglądają tak samo na każdym telefonie.
 * Błędne wskazanie nie ujawnia rozwiązania — można szukać dalej. Dostępne: podpowiedź (nazwa cechy)
 * i „Pokaż rozwiązanie”, które kończy rundę bez żadnej kary.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  var COLORS = ['#7c9cff', '#4fd19b', '#ffb36b', '#c08bff', '#5fd3e0', '#ff8fb1', '#f6d365'];

  /* ---------- Elementy rysunkowe ---------- */

  function filled(inner, color) { return '<g fill="' + color + '">' + inner + '</g>'; }
  function outlined(inner, color) { return '<g fill="none" stroke="' + color + '" stroke-width="8" stroke-linejoin="round">' + inner + '</g>'; }
  function scaled(inner, s) { return '<g transform="translate(50 50) scale(' + s + ') translate(-50 -50)">' + inner + '</g>'; }
  function rotated(inner, deg) { return '<g transform="rotate(' + deg + ' 50 50)">' + inner + '</g>'; }
  function mirrored(inner) { return '<g transform="translate(100 0) scale(-1 1)">' + inner + '</g>'; }

  var ARROW = '<path d="M50 12 L80 46 H61 V86 H39 V46 H20 Z"/>';

  // Asymetryczne figury (do odbić lustrzanych i obrotów) — żadna nie jest symetryczna względem obrotu o 90°
  var ASYM = [
    '<polygon points="30,14 74,14 74,29 46,29 46,43 66,43 66,58 46,58 46,86 30,86"/>',      // „F”
    '<polygon points="30,14 46,14 46,70 76,70 76,86 30,86"/>',                               // „L”
    '<polygon points="28,14 72,14 72,52 45,52 45,86 28,86"/>',                               // „flaga”
    '<polygon points="16,28 58,28 58,46 84,46 84,72 42,72 42,54 16,54"/>'                    // „Z”
  ];

  var DOT_POS = {
    1: [[50, 50]],
    2: [[36, 50], [64, 50]],
    3: [[50, 35], [35, 63], [65, 63]],
    4: [[36, 36], [64, 36], [36, 64], [64, 64]]
  };
  function dotsItem(n, color) {
    var dots = DOT_POS[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8"/>'; }).join('');
    return outlined('<rect x="14" y="14" width="72" height="72" rx="10"/>', color) + filled(dots, color);
  }

  // Pierścień z przerwą (pierścień Landolta); angle = kierunek przerwy w stopniach (0 = w prawo)
  function gapRing(angle, color) {
    var r = 30, half = 24;
    function pt(a) {
      var rad = a * Math.PI / 180;
      return (50 + r * Math.cos(rad)).toFixed(2) + ' ' + (50 + r * Math.sin(rad)).toFixed(2);
    }
    var d = 'M ' + pt(angle + half) + ' A ' + r + ' ' + r + ' 0 1 1 ' + pt(angle - half);
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="13" stroke-linecap="butt"/>';
  }

  // Znak tekstowy (podobne litery i cyfry)
  function glyph(ch, color) {
    return '<text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-size="74" font-weight="700" ' +
      'font-family="Roboto, Arial, sans-serif" fill="' + color + '">' + ch + '</text>';
  }

  var BOLD_SHAPES = ['circle', 'square', 'triangle', 'star', 'plus', 'heart', 'diamond'];
  var LETTER_PAIRS = [['O', 'Q'], ['E', 'F'], ['P', 'R'], ['C', 'G'], ['b', 'd'], ['p', 'q'], ['M', 'N'], ['3', '8'], ['5', '6'], ['V', 'Y'], ['U', 'V'], ['I', 'T']];

  // Kolor bazowy w HSL — do subtelnych różnic odcienia
  var HUES = [220, 155, 30, 270, 190, 340];

  /*
   * Generatory różnic. Każdy zwraca:
   *  common — wygląd elementów większości, odd — wygląd elementu odmiennego,
   *  explain — wyjaśnienie po rozwiązaniu, hint — podpowiedź (nazwa cechy).
   * Parametr subtle włącza drobniejsze (ale wciąż czytelne) różnice na najtrudniejszym poziomie.
   */
  var TYPES = {
    shape: {
      label: 'Kształt',
      make: function () {
        var pair = U.shuffle(BOLD_SHAPES).slice(0, 2);
        var color = U.pick(COLORS);
        return {
          common: filled(MG.shapes.inner(pair[0]), color),
          odd: filled(MG.shapes.inner(pair[1]), color),
          explain: 'Ten element ma inny kształt (' + MG.shapes.plName(pair[1]) + ') niż pozostałe (' + MG.shapes.plName(pair[0]) + ').',
          hint: 'Zwróć uwagę na kształt.'
        };
      }
    },
    direction: {
      label: 'Kierunek',
      make: function (subtle) {
        var base = U.pick([0, 90, 180, 270]);
        var delta = subtle ? U.pick([45, -45]) : U.pick([90, 180, 270]);
        var color = U.pick(COLORS);
        return {
          common: filled(rotated(ARROW, base), color),
          odd: filled(rotated(ARROW, base + delta), color),
          explain: 'Ta strzałka wskazuje inny kierunek niż pozostałe.',
          hint: 'Zwróć uwagę na kierunek strzałek.'
        };
      }
    },
    fill: {
      label: 'Wypełnienie',
      make: function () {
        var shape = U.pick(['circle', 'square', 'triangle', 'heart', 'star']);
        var color = U.pick(COLORS);
        var inner = MG.shapes.inner(shape);
        var hollowMajority = Math.random() < 0.5;
        var hollow = scaled(outlined(inner, color), 0.92);
        var solid = filled(inner, color);
        return {
          common: hollowMajority ? hollow : solid,
          odd: hollowMajority ? solid : hollow,
          explain: hollowMajority ? 'Ten element jest wypełniony, a pozostałe są puste w środku.' : 'Ten element jest pusty w środku, a pozostałe są wypełnione.',
          hint: 'Zwróć uwagę na wypełnienie.'
        };
      }
    },
    color: {
      label: 'Kolor',
      make: function (subtle) {
        var shape = U.pick(['circle', 'square', 'heart', 'hexagon']);
        var inner = MG.shapes.inner(shape);
        var a, b, explain;
        if (subtle) {
          var h = U.pick(HUES);
          var lighter = Math.random() < 0.5;
          a = 'hsl(' + h + ' 70% 58%)';
          b = 'hsl(' + h + ' 70% ' + (lighter ? 73 : 44) + '%)';
          explain = 'Ten element ma nieco ' + (lighter ? 'jaśniejszy' : 'ciemniejszy') + ' odcień niż pozostałe.';
        } else {
          var pairs = [['#4f8cff', '#ff9f43'], ['#a66bff', '#f6d365'], ['#2fc9b4', '#ff6fae'], ['#ff9f43', '#4f8cff'], ['#f6d365', '#a66bff']];
          var p = U.pick(pairs);
          a = p[0]; b = p[1];
          explain = 'Ten element ma inny kolor niż pozostałe.';
        }
        return { common: filled(inner, a), odd: filled(inner, b), explain: explain, hint: 'Zwróć uwagę na kolor.' };
      }
    },
    size: {
      label: 'Wielkość',
      make: function (subtle) {
        var shape = U.pick(['circle', 'square', 'diamond', 'hexagon']);
        var color = U.pick(COLORS);
        var inner = MG.shapes.inner(shape);
        var small = subtle ? 0.84 : 0.68;
        var bigOdd = Math.random() < 0.5;
        return {
          common: filled(scaled(inner, bigOdd ? small : 1), color),
          odd: filled(scaled(inner, bigOdd ? 1 : small), color),
          explain: bigOdd ? 'Ten element jest większy od pozostałych.' : 'Ten element jest mniejszy od pozostałych.',
          hint: 'Zwróć uwagę na wielkość.'
        };
      }
    },
    dots: {
      label: 'Liczba kropek',
      make: function (subtle) {
        var color = U.pick(COLORS);
        var pair = subtle ? U.shuffle([3, 4]) : U.shuffle([1, 2]);
        return {
          common: dotsItem(pair[0], color),
          odd: dotsItem(pair[1], color),
          explain: 'Ten element ma inną liczbę kropek (' + pair[1] + ' zamiast ' + pair[0] + ').',
          hint: 'Policz kropki.'
        };
      }
    },
    mirror: {
      label: 'Odbicie lustrzane',
      make: function () {
        var shape = U.pick(ASYM);
        var color = U.pick(COLORS);
        var base = U.pick([0, 90, 180, 270]);
        return {
          common: filled(rotated(shape, base), color),
          odd: filled(rotated(mirrored(shape), base), color),
          explain: 'Ten element jest lustrzanym odbiciem pozostałych.',
          hint: 'Porównaj, w którą stronę zwrócone są kształty (odbicie lustrzane).'
        };
      }
    },
    rotate: {
      label: 'Obrót',
      make: function () {
        var shape = U.pick(ASYM);
        var color = U.pick(COLORS);
        var base = U.pick([0, 90, 180, 270]);
        return {
          common: filled(rotated(shape, base), color),
          odd: filled(rotated(shape, base + U.pick([90, -90])), color),
          explain: 'Ten element jest obrócony o 90° względem pozostałych.',
          hint: 'Zwróć uwagę na ułożenie — jeden element jest obrócony.'
        };
      }
    },
    detail: {
      label: 'Brakujący detal',
      make: function () {
        var color = U.pick(COLORS);
        var angle = U.pick([0, 90, 180, 270]);
        var ring = '<circle cx="50" cy="50" r="32" fill="none" stroke="' + color + '" stroke-width="9"/>';
        var tick = rotated('<line x1="50" y1="50" x2="50" y2="26" stroke="' + color + '" stroke-width="9" stroke-linecap="round"/>', angle);
        var withMajority = Math.random() < 0.5;
        return {
          common: withMajority ? ring + tick : ring,
          odd: withMajority ? ring : ring + tick,
          explain: withMajority ? 'W tym elemencie brakuje kreski, którą mają pozostałe.' : 'Ten element ma dodatkową kreskę, której brakuje pozostałym.',
          hint: 'Przyjrzyj się drobnym detalom wewnątrz figur.'
        };
      }
    },
    letters: {
      label: 'Podobne znaki',
      make: function () {
        var pair = U.shuffle(U.pick(LETTER_PAIRS));
        var color = U.pick(COLORS);
        return {
          common: glyph(pair[0], color),
          odd: glyph(pair[1], color),
          explain: 'To jest znak „' + pair[1] + '”, a pozostałe to „' + pair[0] + '”.',
          hint: 'Porównaj dokładnie kształt znaków.'
        };
      }
    },
    gap: {
      label: 'Przerwa w pierścieniu',
      make: function (subtle) {
        var color = U.pick(COLORS);
        var base = U.pick([0, 90, 180, 270]);
        var delta = subtle ? U.pick([45, -45, 90]) : U.pick([90, 180, 270]);
        return {
          common: gapRing(base, color),
          odd: gapRing(base + delta, color),
          explain: 'Przerwa w tym pierścieniu jest z innej strony niż w pozostałych.',
          hint: 'Zwróć uwagę, gdzie jest przerwa w pierścieniu.'
        };
      }
    }
  };

  // Rodzaje różnic dobierane automatycznie do wielkości planszy (poziomu)
  var AUTO_SETS = {
    3: ['shape'],
    4: ['direction', 'fill', 'color', 'size', 'shape'],
    5: ['rotate', 'mirror', 'dots', 'detail', 'direction'],
    6: ['letters', 'gap', 'dots', 'mirror'],
    7: ['letters', 'gap', 'dots', 'mirror', 'rotate'],
    8: ['direction', 'color', 'size', 'gap', 'letters']
  };

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '3 × 3 · wyraźny kształt', values: { size: 3, kind: 'auto' } },
      { id: 'easy', label: 'Łatwy', hint: '4 × 4 · kierunek, kolor…', values: { size: 4, kind: 'auto' } },
      { id: 'medium', label: 'Średni', hint: '5 × 5 · obrót, odbicie…', values: { size: 5, kind: 'auto' } },
      { id: 'hard', label: 'Trudny', hint: '6 × 6 · podobne znaki…', values: { size: 6, kind: 'auto' } },
      { id: 'advanced', label: 'Zaawansowany', hint: '8 × 8 · subtelne różnice', values: { size: 8, kind: 'auto' } }
    ],
    fields: [
      { id: 'size', label: 'Plansza', type: 'choice', options: [3, 4, 5, 6, 7, 8].map(function (n) { return { value: n, label: n + ' × ' + n }; }) },
      {
        id: 'kind', label: 'Rodzaj różnicy', type: 'choice',
        options: [{ value: 'auto', label: 'Zgodny z poziomem', hint: 'losowo z kilku' }].concat(Object.keys(TYPES).map(function (k) {
          return { value: k, label: TYPES[k].label };
        }))
      }
    ],
    defaults: { size: 5, kind: 'auto' },
    summary: function (v) {
      return v.size + ' × ' + v.size + ' · ' + (v.kind === 'auto' ? 'różnice wg poziomu' : TYPES[v.kind].label.toLowerCase());
    }
  };

  var help = [
    '<p>Na planszy jest wiele jednakowych elementów i <b>dokładnie jeden inny</b>. Znajdź go i dotknij.</p>',
    '<h3>Czym może się różnić</h3>',
    '<p>Kształtem, kierunkiem, wypełnieniem, kolorem, wielkością, liczbą kropek, odbiciem lustrzanym, obrotem, drobnym detalem, podobnym znakiem (np. O i Q) albo położeniem przerwy w pierścieniu.</p>',
    '<h3>Jak grać</h3>',
    '<ul><li>Przeglądaj planszę spokojnie — nie ma limitu czasu.</li>',
    '<li>Jeśli wskażesz niewłaściwy element, gra tylko o tym poinformuje — szukasz dalej na tej samej planszy.</li>',
    '<li><b>Podpowiedź</b> mówi, na jaką cechę zwrócić uwagę.</li>',
    '<li><b>Pokaż rozwiązanie</b> zaznacza odmienny element i wyjaśnia różnicę.</li>',
    '<li><b>Następna plansza</b> — nowe zadanie.</li></ul>',
    '<p class="note">Wskazówka: przy dużych planszach przeglądaj wiersz po wierszu. W ustawieniach możesz wybrać konkretny rodzaj różnicy.</p>'
  ].join('');

  function mount(shell, v) {
    var n = v.size, N = n * n;
    var board = shell.board;
    var cells = [];
    var round = null;     // { oddIdx, explain, hint }
    var solved = false;

    board.classList.add('grid', 'ooo-board');
    board.style.setProperty('--cols', n);
    board.style.setProperty('--grid-gap', n >= 7 ? '4px' : (n >= 5 ? '6px' : '8px'));
    board.style.setProperty('--cell-radius', n >= 7 ? '8px' : '12px');

    function svgItem(inner) {
      return '<svg viewBox="0 0 100 100" aria-hidden="true">' + inner + '</svg>';
    }

    function newRound() {
      var pool = v.kind === 'auto' ? AUTO_SETS[n] : [v.kind];
      var type = U.pick(pool);
      var subtle = n >= 8 || (n >= 6 && type === 'dots');
      var item = TYPES[type].make(subtle);
      var oddIdx = U.randInt(0, N - 1);
      round = { oddIdx: oddIdx, explain: item.explain, hint: item.hint, type: type };
      solved = false;

      board.innerHTML = '';
      cells = [];
      var commonSvg = svgItem(item.common), oddSvg = svgItem(item.odd);
      for (var i = 0; i < N; i++) {
        (function (idx) {
          var c = el('button', {
            class: 'cell ooo-cell',
            type: 'button',
            'aria-label': 'Element ' + (Math.floor(idx / n) + 1) + '-' + (idx % n + 1),
            html: idx === oddIdx ? oddSvg : commonSvg
          });
          c.addEventListener('click', function () { onPick(idx); });
          cells.push(c);
          board.appendChild(c);
        })(i);
      }
      shell.setStatus('Znajdź element, który różni się od pozostałych.', 'go');
      renderActions();
    }

    function onPick(idx) {
      if (solved) return;
      var c = cells[idx];
      if (idx === round.oddIdx) {
        solved = true;
        c.classList.add('found');
        board.classList.add('is-solved');
        MG.audio.success();
        shell.setStatus('Poprawnie! ' + round.explain, 'ok');
        renderActions();
      } else {
        MG.audio.error();
        c.classList.remove('shake');
        void c.offsetWidth;
        c.classList.add('shake');
        shell.setStatus('To nie ten element — szukaj dalej.', 'warn');
      }
    }

    function reveal() {
      if (solved) return;
      solved = true;
      cells[round.oddIdx].classList.add('revealed');
      board.classList.add('is-solved');
      shell.setStatus('Rozwiązanie: ' + round.explain, 'info');
      renderActions();
    }

    function renderActions() {
      if (solved) {
        shell.setActions([{ label: 'Następna plansza', primary: true, onClick: function () { board.classList.remove('is-solved'); newRound(); } }]);
      } else {
        shell.setActions([
          { label: 'Podpowiedź', onClick: function () { shell.setStatus('Podpowiedź: ' + round.hint, 'info'); } },
          { label: 'Pokaż rozwiązanie', onClick: reveal }
        ]);
      }
    }

    newRound();

    return {
      get oddIndex() { return round.oddIdx; },
      get type() { return round.type; }
    };
  }

  MG.registerGame({
    id: 'odd-one-out',
    title: 'Odd One Out',
    subtitle: 'Znajdź inny element',
    short: 'Wśród jednakowych symboli wskaż jedyny odmienny.',
    accent: '#5fd3e0',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#5fd3e0"><circle cx="11" cy="11" r="6"/><circle cx="24" cy="11" r="6"/><circle cx="37" cy="11" r="6"/><circle cx="11" cy="24" r="6"/><circle cx="37" cy="24" r="6"/><circle cx="11" cy="37" r="6"/><circle cx="24" cy="37" r="6"/><circle cx="37" cy="37" r="6"/></g><polygon points="24,17 31,30 17,30" fill="#ffb36b"/></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
