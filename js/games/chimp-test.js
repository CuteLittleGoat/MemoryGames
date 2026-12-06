/*
 * chimp-test.js — Chimp Test (G05): pamięć położenia liczb.
 * Na planszy widać liczby 1…N w losowych miejscach. Dotknięcie „1” zakrywa pozostałe —
 * kolejne trzeba wskazać z pamięci w kolejności rosnącej. Brak limitu czasu.
 * Warianty: ukrycie po czasie, kolejność malejąca, litery zamiast liczb, tryb wspierający
 * (pomyłka nie kończy próby).
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '3 × 3 · 3 liczby', values: { size: 3, count: 3 } },
      { id: 'easy', label: 'Łatwy', hint: '4 × 4 · 4 liczby', values: { size: 4, count: 4 } },
      { id: 'medium', label: 'Średni', hint: '5 × 5 · 6 liczb', values: { size: 5, count: 6 } },
      { id: 'hard', label: 'Trudny', hint: '6 × 6 · 8 liczb', values: { size: 6, count: 8 } },
      { id: 'advanced', label: 'Zaawansowany', hint: '6 × 6 · 10 liczb', values: { size: 6, count: 10 } },
      { id: 'extended', label: 'Rozszerzony', hint: '7 × 7 · 12 liczb', values: { size: 7, count: 12 } }
    ],
    fields: [
      { id: 'size', label: 'Plansza', type: 'choice', options: [3, 4, 5, 6, 7].map(function (n) { return { value: n, label: n + ' × ' + n }; }) },
      {
        id: 'count', label: 'Liczba znaczników', type: 'stepper', min: 2,
        max: function (v) { return Math.min(v.size * v.size, 20); }
      },
      {
        id: 'hide', label: 'Moment zakrycia', type: 'choice',
        options: [
          { value: 'first', label: 'Po dotknięciu pierwszej', hint: 'podstawowy' },
          { value: 3000, label: 'Po 3 s' },
          { value: 5000, label: 'Po 5 s' }
        ]
      },
      {
        id: 'order', label: 'Kolejność', type: 'choice',
        options: [{ value: 'asc', label: 'Rosnąca', hint: '1, 2, 3…' }, { value: 'desc', label: 'Malejąca', hint: '…3, 2, 1' }]
      },
      {
        id: 'symbols', label: 'Znaczniki', type: 'choice',
        options: [{ value: 'numbers', label: 'Liczby' }, { value: 'letters', label: 'Litery', hint: 'A, B, C…' }]
      },
      {
        id: 'onError', label: 'Po pomyłce', type: 'choice',
        options: [
          { value: 'stop', label: 'Koniec próby', hint: 'pokaż układ' },
          { value: 'continue', label: 'Graj dalej', hint: 'łatwiejszy wariant' }
        ]
      }
    ],
    defaults: { size: 5, count: 6, hide: 'first', order: 'asc', symbols: 'numbers', onError: 'stop' },
    normalize: function (v) {
      v.count = U.clamp(v.count, 2, Math.min(v.size * v.size, 20));
      return v;
    },
    summary: function (v) {
      return v.size + ' × ' + v.size + ' · ' + U.countLabel(v.count, 'znacznik', 'znaczniki', 'znaczników') +
        (v.order === 'desc' ? ' · malejąco' : '') + (v.symbols === 'letters' ? ' · litery' : '');
    }
  };

  var help = [
    '<p>Na planszy widać liczby od 1 w górę, rozrzucone w różnych miejscach. Zapamiętaj, gdzie leży każda z nich.</p>',
    '<h3>Jak grać</h3>',
    '<ol><li>Przyjrzyj się planszy — bez pośpiechu.</li>',
    '<li>Dotknij liczby <b>1</b>. W tym momencie pozostałe liczby zakryją się jednakowymi kwadratami.</li>',
    '<li>Dotykaj zakrytych kwadratów w kolejności: 2, 3, 4… aż do ostatniej liczby.</li></ol>',
    '<p>Widzisz, <b>gdzie</b> są zakryte znaczniki, ale nie wiesz, która liczba jest pod którym — to trzeba zapamiętać. Dotknięcia pustych miejsc nic nie zmieniają.</p>',
    '<h3>Pomyłka</h3>',
    '<p>Po pomyłce plansza pokaże wszystkie liczby. Możesz <b>powtórzyć ten sam układ</b> albo wybrać <b>nowy</b>. Nic nie przepada.</p>',
    '<p class="note">W ustawieniach: wielkość planszy i liczba znaczników, zakrycie po kilku sekundach (wtedy zaczynasz od 1 po zakryciu), kolejność malejąca, litery zamiast liczb oraz łatwiejszy tryb „graj dalej”, w którym pomyłka nie kończy próby.</p>'
  ].join('');

  function mount(shell, v) {
    var n = v.size, N = n * n;
    var board = shell.board;
    var timers = shell.timers;
    var positions = [];   // positions[k] = indeks pola znacznika o wartości k (0 = „1”)
    var markerAt = {};    // indeks pola → k
    var cells = [];
    var phase;            // preview | covered-wait | input | result
    var next;             // indeks k oczekiwanego znacznika
    var done;             // Set k już wskazanych

    board.classList.add('grid', 'chimp-board');
    board.style.setProperty('--cols', n);
    board.style.setProperty('--grid-gap', n >= 6 ? '6px' : '8px');

    // Etykieta znacznika k (0..count-1)
    function label(k) {
      return v.symbols === 'letters' ? LETTERS[k] : String(k + 1);
    }
    // Kolejność wskazywania: rosnąca lub malejąca
    function orderList() {
      var l = U.range(v.count);
      return v.order === 'desc' ? l.reverse() : l;
    }

    // Losowe rozmieszczenie z odstępami między znacznikami (gdy to możliwe)
    function place() {
      function neighbors(i, diag) {
        var r = Math.floor(i / n), c = i % n, out = [];
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          if (!diag && dr && dc) continue;
          var rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
        }
        return out;
      }
      var modes = [true, false, null]; // pełne odstępy → tylko w pionie/poziomie → bez ograniczeń
      for (var m = 0; m < modes.length; m++) {
        for (var attempt = 0; attempt < 60; attempt++) {
          var taken = new Set(), chosen = [];
          var order = U.shuffle(U.range(N));
          for (var j = 0; j < order.length && chosen.length < v.count; j++) {
            var cell = order[j];
            if (modes[m] !== null && neighbors(cell, modes[m]).some(function (q) { return taken.has(q); })) continue;
            taken.add(cell);
            chosen.push(cell);
          }
          if (chosen.length === v.count) return chosen;
        }
      }
      return U.shuffle(U.range(N)).slice(0, v.count);
    }

    function build() {
      board.innerHTML = '';
      cells = [];
      markerAt = {};
      positions.forEach(function (cell, k) { markerAt[cell] = k; });
      for (var i = 0; i < N; i++) {
        (function (idx) {
          var isMarker = markerAt[idx] !== undefined;
          var c = el(isMarker ? 'button' : 'div', {
            class: 'chimp-cell' + (isMarker ? ' marker' : ' empty'),
            type: isMarker ? 'button' : null
          });
          if (isMarker) {
            c.appendChild(el('span', { class: 'chimp-label', text: label(markerAt[idx]) }));
            c.addEventListener('click', function () { onMarker(markerAt[idx]); });
          }
          cells.push(c);
          board.appendChild(c);
        })(i);
      }
      updateLabels();
    }

    function updateLabels() {
      positions.forEach(function (cell, k) {
        var c = cells[cell];
        var hidden = c.classList.contains('covered');
        c.setAttribute('aria-label', done && done.has(k) ? 'Wskazany' : (hidden ? 'Zakryty znacznik' : 'Znacznik ' + label(k)));
      });
    }

    function cover(exceptK) {
      positions.forEach(function (cell, k) {
        if (k !== exceptK) cells[cell].classList.add('covered');
      });
      updateLabels();
    }

    function markDone(k) {
      done.add(k);
      var c = cells[positions[k]];
      c.classList.add('done');
      c.classList.remove('covered');
      c.disabled = true;
      updateLabels();
    }

    // Nowa próba na bieżącym układzie
    async function startAttempt() {
      timers.cancelAll();
      build();
      done = new Set();
      next = 0;
      var first = orderList()[0];
      renderActions();
      if (v.hide === 'first') {
        phase = 'preview';
        shell.setStatus('Zapamiętaj położenie', 'Zacznij od „' + label(first) + '” — pozostałe się wtedy zakryją.', 'go');
      } else {
        phase = 'preview';
        board.classList.add('is-locked');
        shell.setStatus('Zapamiętaj położenie', 'Za chwilę znaczniki się zakryją.', 'info');
        await timers.sleep(v.hide);
        cover(-1);
        board.classList.remove('is-locked');
        phase = 'input';
        shell.setStatus('Twoja kolej', 'Wskaż „' + label(first) + '”, potem kolejne.', 'go');
      }
    }

    function onMarker(k) {
      var seq = orderList();
      var expected = seq[next];
      if (phase === 'preview') {
        if (v.hide !== 'first') return;
        if (k !== expected) {
          shell.setStatus('Zacznij od „' + label(expected) + '”', 'Pozostałe znaczniki zakryją się po jego wskazaniu.', 'info');
          return;
        }
        phase = 'input';
        cover(k);
        markDone(k);
        MG.audio.tap();
        next = 1;
        shell.setStatus('Twoja kolej', 'Wskaż z pamięci „' + label(seq[1]) + '”, potem kolejne.', 'go');
        return;
      }
      if (phase !== 'input' || done.has(k)) return;

      if (k === expected) {
        markDone(k);
        MG.audio.tap();
        next++;
        if (next === seq.length) {
          phase = 'result';
          MG.audio.success();
          shell.setStatus('Poprawnie', 'Wszystkie znaczniki wskazane po kolei.', 'ok');
          renderActions('ok');
        } else {
          shell.setStatus('Dobrze', 'Teraz „' + label(seq[next]) + '”.', 'go');
        }
        return;
      }

      // Pomyłka
      MG.audio.error();
      var c = cells[positions[k]];
      if (v.onError === 'continue') {
        c.classList.remove('shake');
        void c.offsetWidth;
        c.classList.add('shake');
        shell.setStatus('To nie ten znacznik', 'Szukaj „' + label(expected) + '”.', 'warn');
        return;
      }
      phase = 'result';
      positions.forEach(function (cell, kk) {
        cells[cell].classList.remove('covered');
        if (!done.has(kk)) cells[cell].classList.add('revealed');
      });
      c.classList.add('wrong');
      cells[positions[expected]].classList.add('expected');
      board.classList.add('is-locked');
      updateLabels();
      shell.setStatus('Spróbuj ponownie', 'Wskazano „' + label(k) + '”, a następny był „' + label(expected) + '” (obrysowany).', 'warn');
      renderActions('fail');
    }

    function renderActions(result) {
      var same = { label: 'Powtórz ten układ', onClick: function () { board.classList.remove('is-locked'); startAttempt(); } };
      var fresh = { label: 'Nowy układ', onClick: function () { board.classList.remove('is-locked'); positions = place(); startAttempt(); } };
      if (result === 'ok') shell.setActions([Object.assign({}, fresh, { primary: true }), same]);
      else if (result === 'fail') shell.setActions([Object.assign({}, same, { primary: true }), fresh]);
      else shell.setActions([fresh, same]);
    }

    positions = place();
    startAttempt();

    return {
      get positions() { return positions.slice(); },
      get phase() { return phase; }
    };
  }

  MG.registerGame({
    id: 'chimp-test',
    title: 'Chimp Test',
    subtitle: 'Pamięć położenia liczb',
    short: 'Zapamiętaj, gdzie leżą liczby, i wskaż je po kolei.',
    accent: '#c08bff',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="6" width="15" height="15" rx="3" fill="#f2ecff"/><text x="12.5" y="18" font-size="12" font-weight="800" text-anchor="middle" fill="#3a2a66" font-family="Arial, sans-serif">1</text><rect x="28" y="12" width="15" height="15" rx="3" fill="#c08bff"/><rect x="13" y="28" width="15" height="15" rx="3" fill="#c08bff"/></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
