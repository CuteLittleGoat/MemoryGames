/*
 * number-memory.js — Number Memory (G07): zapamiętywanie ciągu cyfr.
 * Ciąg jest widoczny przez ustalony czas (ekspozycja), potem znika i gracz wpisuje go z pamięci.
 * Ciąg traktowany jest jako tekst: zera na początku się liczą, cyfry mogą się powtarzać.
 * Wpisywanie odbywa się na własnej klawiaturze ekranowej (bez systemowej klawiatury telefonu),
 * bez limitu czasu i bez automatycznego zatwierdzania po ostatniej cyfrze. Dotknięcie pola
 * odpowiedzi ustawia na nim kursor — tak poprawia się pojedynczą cyfrę bez kasowania kolejnych.
 * Grupowanie (po 2, 3 lub 4 cyfry, od lewej; domyślnie po 3; można je wyłączyć) rozdziela ciąg
 * odstępami przy pokazie, w polach odpowiedzi i w porównaniu.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;
  var U = MG.utils;

  // Czas pokazu dopasowany do długości (wg tabeli poziomów w dokumentacji gier)
  function autoTime(len) {
    if (len <= 3) return 4000;
    if (len <= 5) return 5000;
    if (len <= 7) return 6000;
    if (len <= 10) return 8000;
    if (len <= 14) return 10000;
    return 15000;
  }

  function secLabel(ms) { return (ms / 1000).toString().replace('.', ',') + ' s'; }

  var settings = {
    levels: [
      { id: 'intro', label: 'Wprowadzający', hint: '3 cyfry', values: { length: 3 } },
      { id: 'easy', label: 'Łatwy', hint: '5 cyfr', values: { length: 5 } },
      { id: 'medium', label: 'Średni', hint: '7 cyfr', values: { length: 7 } },
      { id: 'hard', label: 'Trudny', hint: '9 cyfr', values: { length: 9 } },
      { id: 'advanced', label: 'Zaawansowany', hint: '12 cyfr', values: { length: 12 } },
      { id: 'extended', label: 'Rozszerzony', hint: '17 cyfr', values: { length: 17 } }
    ],
    fields: [
      { id: 'length', label: 'Długość ciągu', type: 'stepper', min: 3, max: 20, format: function (n) { return U.countLabel(n, 'cyfra', 'cyfry', 'cyfr'); } },
      {
        id: 'time', label: 'Czas pokazu', type: 'choice',
        options: function (v) {
          return [{ value: 'auto', label: 'Dopasowany', hint: secLabel(autoTime(v.length)) }]
            .concat([2000, 3000, 4000, 6000, 8000, 10000, 15000].map(function (t) { return { value: t, label: secLabel(t) }; }))
            .concat([{ value: 'manual', label: 'Do dotknięcia', hint: 'sam ukrywasz ciąg' }]);
        },
        visible: function (v) { return v.present === 'all'; }
      },
      {
        id: 'present', label: 'Sposób pokazu', type: 'choice',
        options: [{ value: 'all', label: 'Cały ciąg naraz' }, { value: 'seq', label: 'Cyfra po cyfrze', hint: '1 s na cyfrę' }]
      },
      {
        id: 'group', label: 'Grupowanie cyfr', type: 'choice',
        options: [
          { value: 0, label: 'Brak', hint: '1234567890' },
          { value: 2, label: 'Po 2 cyfry', hint: '12 34 56 78' },
          { value: 3, label: 'Po 3 cyfry', hint: '123 456 789' },
          { value: 4, label: 'Po 4 cyfry', hint: '1234 5678 90' }
        ]
      },
      {
        id: 'direction', label: 'Odtwarzanie', type: 'choice',
        options: [{ value: 'forward', label: 'Zwykłe' }, { value: 'backward', label: 'Wstecz', hint: 'od ostatniej cyfry' }]
      }
    ],
    defaults: { length: 7, time: 'auto', present: 'all', group: 3, direction: 'forward' },
    normalize: function (v) {
      if ([0, 2, 3, 4].indexOf(v.group) < 0) v.group = 3;
      return v;
    },
    summary: function (v) {
      var t = v.present === 'seq' ? 'cyfra po cyfrze' : (v.time === 'manual' ? 'pokaz do dotknięcia' : secLabel(v.time === 'auto' ? autoTime(v.length) : v.time));
      return U.countLabel(v.length, 'cyfra', 'cyfry', 'cyfr') + ' · ' + t + (v.group ? ' · po ' + v.group : ' · bez grupowania') + (v.direction === 'backward' ? ' · wstecz' : '');
    }
  };

  var help = [
    '<p>Na ekranie pojawi się ciąg cyfr. Zapamiętaj go. Gdy zniknie, wpisz go z pamięci.</p>',
    '<h3>Jak grać</h3>',
    '<ol><li>Dotknij <b>Start</b> i przeczytaj ciąg.</li>',
    '<li>Po zniknięciu ciągu wpisz cyfry na klawiaturze pod spodem — od lewej do prawej.</li>',
    '<li>Aby poprawić jedną cyfrę, dotknij jej pola i wpisz nową — pozostałe cyfry zostają. <b>⌫</b> usuwa cyfrę, <b>Wyczyść</b> usuwa wszystko.</li>',
    '<li>Dotknij <b>Sprawdź</b>. Na wpisanie masz tyle czasu, ile chcesz.</li></ol>',
    '<p>Liczy się każda cyfra na swoim miejscu — także zero na początku (np. 041830).</p>',
    '<h3>Po sprawdzeniu</h3>',
    '<ul><li>Gdy się uda: <b>Dłuższy ciąg</b> (+1 cyfra) albo <b>Nowy ciąg</b> tej samej długości.</li>',
    '<li>Gdy się nie uda: zobaczysz oryginał obok swojej odpowiedzi (różnice są wyróżnione) i możesz obejrzeć <b>ten sam ciąg ponownie</b> albo wziąć <b>nowy</b>.</li></ul>',
    '<p class="note">Wskazówka: dziel ciąg w myślach na krótkie grupy, np. 58 | 31 | 27. W ustawieniach: długość, czas pokazu (także „do dotknięcia”), pokaz cyfra po cyfrze, grupowanie cyfr po 2, 3 lub 4 (np. 12 34 56, 123 456 789, 1234 5678 90) albo jego brak oraz odtwarzanie wstecz.</p>'
  ].join('');

  function mount(shell, v) {
    var board = shell.board;
    var timers = shell.timers;
    var digits = '';     // bieżący ciąg
    var answer = [];     // odpowiedź gracza: cyfra lub '' na każdej pozycji
    var pos = 0;         // pozycja kursora (v.length = brak kursora, wszystkie pola wypełnione)
    var phase = 'idle';  // idle | showing | input | result
    var keypadKeys = [];

    board.classList.add('nm-board');
    setWidthVar();

    var display = el('div', { class: 'nm-display', 'aria-live': 'polite' });
    var keypad = el('div', { class: 'nm-keypad' });
    board.appendChild(display);
    board.appendChild(keypad);

    // Klawiatura ekranowa: 1–9, ⌫, 0, Wyczyść
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'clear'].forEach(function (k) {
      var label = k === 'back' ? '⌫' : (k === 'clear' ? 'Wyczyść' : k);
      var b = el('button', {
        class: 'btn nm-key' + (k.length > 1 ? ' nm-key-fn' : ''),
        type: 'button',
        'aria-label': k === 'back' ? 'Usuń cyfrę' : (k === 'clear' ? 'Wyczyść odpowiedź' : 'Cyfra ' + k)
      }, label);
      b.addEventListener('click', function () { onKey(k); });
      keypadKeys.push(b);
      keypad.appendChild(b);
    });

    function setKeypad(on) {
      keypadKeys.forEach(function (b) { b.disabled = !on; });
      keypad.classList.toggle('is-off', !on);
    }

    function newDigits() {
      digits = '';
      for (var i = 0; i < v.length; i++) digits += String(U.randInt(0, 9));
    }

    function expected() {
      return v.direction === 'backward' ? digits.split('').reverse().join('') : digits;
    }

    function lenText(n) { return U.countLabel(n, 'cyfra', 'cyfry', 'cyfr'); }

    /*
     * Podział ciągu o długości len na wiersze i grupy: [[[od, do], ...], ...].
     * Grupy po g cyfr od lewej (np. 1234 5678 90); w wierszu tyle całych grup, ile mieści się
     * w szerokości ok. 10,5 znaku (cyfry + odstępy): po 2 → 4 grupy, po 3 → 3, po 4 → 2.
     * Bez grupowania (g = 0) — wiersze po 10 cyfr, każdy jako jedna grupa.
     */
    function layoutOf(len) {
      var g = v.group || 10;
      var perLine = 1;
      while ((perLine + 1) * g + perLine * 0.75 <= 10.5) perLine++;
      var lines = [], line = [];
      for (var i = 0; i < len; i += g) {
        line.push([i, Math.min(i + g, len)]);
        if (line.length === perLine) { lines.push(line); line = []; }
      }
      if (line.length) lines.push(line);
      return lines;
    }

    // Szerokość najdłuższego wiersza w „znakach” (odstęp między grupami ≈ 0,75 znaku) i liczba
    // wierszy — od nich zależy wielkość cyfr i pól odpowiedzi (CSS: --chars, --lines)
    function setWidthVar() {
      var w = 0, lines = layoutOf(v.length);
      lines.forEach(function (line) {
        w = Math.max(w, line[line.length - 1][1] - line[0][0] + (line.length - 1) * 0.75);
      });
      board.style.setProperty('--chars', w);
      board.style.setProperty('--lines', lines.length);
    }

    // Wiersze i grupy jako elementy; item(i) tworzy element dla pozycji i.
    // flat: grupy bez podziału na wiersze — zawijają się same (porównanie, mniejsza czcionka).
    function grouped(len, cls, item, flat) {
      var box = el('div', { class: cls });
      layoutOf(len).forEach(function (line) {
        var row = flat ? box : box.appendChild(el('div', { class: 'nm-line' }));
        line.forEach(function (r) {
          var grp = el('span', { class: 'nm-group' });
          for (var i = r[0]; i < r[1]; i++) grp.appendChild(item(i));
          row.appendChild(grp);
        });
      });
      return box;
    }

    function showText(text, cls) {
      display.innerHTML = '';
      display.className = 'nm-display ' + (cls || '');
      display.appendChild(grouped(text.length, 'nm-digits', function (i) { return document.createTextNode(text[i]); }));
    }

    // Pola odpowiedzi: jedno pole na każdą cyfrę; dotknięcie pola ustawia na nim kursor
    function renderSlots() {
      display.innerHTML = '';
      display.className = 'nm-display nm-input';
      display.appendChild(grouped(v.length, 'nm-slots', function (i) {
        var filled = answer[i] !== '';
        var b = el('button', {
          class: 'nm-slot' + (filled ? ' filled' : '') + (i === pos ? ' current' : ''),
          type: 'button',
          'aria-label': 'Pozycja ' + (i + 1) + ' z ' + v.length + (filled ? ': ' + answer[i] : ': puste') + (i === pos ? ', kursor' : ''),
          text: answer[i]
        });
        b.addEventListener('click', function () { onSlot(i); });
        return b;
      }));
    }

    function firstEmpty(from) {
      for (var i = from; i < v.length; i++) if (answer[i] === '') return i;
      for (i = 0; i < from; i++) if (answer[i] === '') return i;
      return v.length;
    }

    function typedText() { return answer.join(''); }

    // Widok wyniku: nieaktywna klawiatura jest chowana, a pole wyniku zajmuje jej miejsce —
    // plansza zachowuje dotychczasową wysokość (nic się nie przesuwa), a długie porównanie
    // (2 × 20 cyfr) mieści się bez wypychania przycisków poza ekran
    function setResultView(on) {
      board.style.minHeight = on ? board.offsetHeight + 'px' : '';
      board.classList.toggle('is-result', on);
    }

    async function present() {
      phase = 'showing';
      setResultView(false);
      setKeypad(false);
      renderActions();
      showText('', 'nm-blank');
      shell.setStatus('Przygotuj się', 'Za chwilę zobaczysz ciąg: ' + lenText(v.length) + '.', 'info');
      await timers.sleep(900);
      if (v.present === 'seq') {
        shell.setStatus('Zapamiętaj cyfry', 'Pojawiają się po kolei.', 'info');
        for (var i = 0; i < digits.length; i++) {
          showText(digits[i], 'nm-single');
          await timers.sleep(1000);
          showText('', 'nm-blank');
          // Przy grupowaniu dłuższa przerwa po każdej grupie
          await timers.sleep(v.group && (i + 1) % v.group === 0 ? 700 : 250);
        }
        startInput();
        return;
      }
      showText(digits, 'nm-show');
      if (v.time === 'manual') {
        shell.setStatus('Zapamiętaj ciąg', 'Gdy będziesz gotowy, dotknij „Ukryj ciąg”.', 'info');
        renderActions('manual');
        return;
      }
      shell.setStatus('Zapamiętaj ciąg', 'Ciąg zniknie za chwilę.', 'info');
      await timers.sleep(v.time === 'auto' ? autoTime(v.length) : v.time);
      startInput();
    }

    function startInput() {
      phase = 'input';
      answer = digits.split('').map(function () { return ''; });
      pos = 0;
      setKeypad(true);
      renderSlots();
      inputStatus();
      renderActions();
    }

    function inputStatus() {
      if (pos < v.length && answer[pos] !== '') {
        shell.setStatus('Popraw cyfrę', 'Wpisz nową cyfrę na pozycji ' + (pos + 1) + '.', 'go');
        return;
      }
      shell.setStatus('Twoja kolej', v.direction === 'backward'
        ? 'Wpisz ciąg od końca: od ostatniej cyfry do pierwszej.'
        : 'Wpisz zapamiętany ciąg (' + lenText(v.length) + ').', 'go');
    }

    // Klawiatura: cyfra wpisuje się w miejscu kursora (także zastępuje cyfrę wybraną do poprawy),
    // potem kursor przechodzi do najbliższego pustego pola. ⌫ usuwa cyfrę pod kursorem albo —
    // gdy pole pod kursorem jest puste — ostatnią wpisaną cyfrę przed nim.
    function onKey(k) {
      if (phase !== 'input') return;
      if (k === 'clear') {
        answer = answer.map(function () { return ''; });
        pos = 0;
      } else if (k === 'back') {
        if (pos < v.length && answer[pos] !== '') {
          answer[pos] = '';
        } else {
          var j = Math.min(pos, v.length) - 1;
          while (j >= 0 && answer[j] === '') j--;
          if (j < 0) return;
          answer[j] = '';
          pos = j;
        }
      } else {
        if (pos >= v.length) return;
        answer[pos] = k;
        pos = firstEmpty(pos + 1);
      }
      MG.audio.tap();
      renderSlots();
      inputStatus();
    }

    // Dotknięcie pola odpowiedzi: kursor na tym polu (ponowne dotknięcie — powrót do pierwszego pustego)
    function onSlot(i) {
      if (phase !== 'input') return;
      pos = pos === i ? firstEmpty(0) : i;
      MG.audio.tap();
      renderSlots();
      inputStatus();
    }

    // Strzałki na klawiaturze fizycznej przesuwają kursor
    function moveCursor(d) {
      pos = Math.max(0, Math.min(v.length - 1, (pos >= v.length ? v.length : pos) + d));
      renderSlots();
      inputStatus();
    }

    function check() {
      if (phase !== 'input') return;
      var typed = typedText();
      var missing = answer.filter(function (c) { return c === ''; }).length;
      if (missing > 0) {
        shell.setStatus('Brakuje ' + U.countLabel(missing, 'cyfry', 'cyfr', 'cyfr'), 'Uzupełnij odpowiedź i dotknij „Sprawdź”.', 'info');
        return;
      }
      phase = 'result';
      setKeypad(false);
      setResultView(true);
      var exp = expected();
      if (typed === exp) {
        MG.audio.success();
        showText(exp, 'nm-show nm-ok');
        shell.setStatus('Poprawnie', 'Ciąg odtworzony bezbłędnie.', 'ok');
        renderActions('ok');
      } else {
        MG.audio.error();
        showComparison(exp, typed);
        shell.setStatus('Spróbuj ponownie', 'Porównaj swoją odpowiedź z oryginałem.', 'warn');
        renderActions('fail');
      }
    }

    // Zestawienie: oczekiwany ciąg i odpowiedź gracza; różniące się pozycje wyróżnione
    function showComparison(exp, typed) {
      display.innerHTML = '';
      display.className = 'nm-display nm-compare';
      function row(label, text, other) {
        var r = el('div', { class: 'nm-compare-row' }, el('span', { class: 'nm-compare-label', text: label }));
        function digit(i) { return el('span', { class: text[i] !== other[i] ? 'diff' : '', text: text[i] }); }
        if (v.group) {
          r.appendChild(grouped(text.length, 'nm-compare-digits', digit, true));
        } else {
          // Bez grupowania: jeden ciągły napis, łamany w dowolnym miejscu
          var all = el('span', { class: 'nm-group' });
          for (var i = 0; i < text.length; i++) all.appendChild(digit(i));
          r.appendChild(el('div', { class: 'nm-compare-digits' }, all));
        }
        return r;
      }
      display.appendChild(row(v.direction === 'backward' ? 'Oczekiwany (wstecz):' : 'Oryginał:', exp, typed));
      display.appendChild(row('Twoja odpowiedź:', typed, exp));
    }

    function renderActions(mode) {
      if (phase === 'idle') {
        shell.setActions([{ label: 'Start', primary: true, onClick: present }]);
      } else if (phase === 'showing') {
        if (mode === 'manual') shell.setActions([{ label: 'Ukryj ciąg', primary: true, onClick: startInput }]);
        else shell.setActions([{ label: 'Sprawdź', primary: true, disabled: true }]);
      } else if (phase === 'input') {
        shell.setActions([{ label: 'Sprawdź', primary: true, onClick: check }]);
      } else if (mode === 'ok') {
        var list = [];
        if (v.length < 20) {
          list.push({ label: 'Dłuższy ciąg (+1)', primary: true, onClick: function () {
            v.length++;
            setWidthVar();
            shell.updateSummary();
            newDigits();
            present();
          } });
        }
        list.push({ label: 'Nowy ciąg', primary: v.length >= 20, onClick: function () { newDigits(); present(); } });
        shell.setActions(list);
      } else {
        shell.setActions([
          { label: 'Pokaż ten sam ponownie', primary: true, onClick: present },
          { label: 'Nowy ciąg', onClick: function () { newDigits(); present(); } }
        ]);
      }
    }

    // Klawiatura fizyczna (np. przy testach na komputerze): cyfry, Backspace, Enter
    function onKeyDown(e) {
      if (MG.ui.isModalOpen()) return;
      if (/^[0-9]$/.test(e.key)) onKey(e.key);
      else if (e.key === 'Backspace') onKey('back');
      else if (phase === 'input' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) moveCursor(e.key === 'ArrowLeft' ? -1 : 1);
      else if (e.key === 'Enter' && phase === 'input') check();
    }
    document.addEventListener('keydown', onKeyDown);

    newDigits();
    setKeypad(false);
    showText('', 'nm-blank');
    shell.setStatus('Nowy ciąg', 'Dotknij „Start”, aby go zobaczyć.', 'info');
    renderActions();

    return {
      destroy: function () { document.removeEventListener('keydown', onKeyDown); },
      get digits() { return digits; },
      get answer() { return typedText(); },
      get cursor() { return pos; },
      get phase() { return phase; }
    };
  }

  MG.registerGame({
    id: 'number-memory',
    title: 'Number Memory',
    subtitle: 'Zapamiętywanie cyfr',
    short: 'Zapamiętaj ciąg cyfr i wpisz go z pamięci.',
    accent: '#4fd19b',
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="12" width="40" height="24" rx="6" fill="#1f5f49"/><text x="24" y="29.5" font-size="14" font-weight="800" text-anchor="middle" fill="#bff5df" font-family="Arial, sans-serif" letter-spacing="1">5831</text></svg>',
    help: help,
    settings: settings,
    mount: mount
  });
})();
