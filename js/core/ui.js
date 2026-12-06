/*
 * ui.js — wspólne elementy interfejsu:
 *  - funkcja el() do budowania elementów DOM,
 *  - ikony SVG,
 *  - okno modalne (zasady gry, ustawienia) z obsługą systemowego przycisku „Wstecz” Androida,
 *  - panel ustawień z poziomami trudności i opcjami,
 *  - ekran gry (pasek górny, przycisk ustawień, komunikat, plansza, przyciski akcji),
 *  - krótkie powiadomienia (toast),
 *  - przycisk wyciszenia.
 */
(function () {
  'use strict';

  var MG = window.MG;

  /* ---------- Budowanie elementów DOM ---------- */

  // el('button', {class: 'btn', onclick: fn}, 'Tekst', innyElement)
  function el(tag, props) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (key) {
        var val = props[key];
        if (val == null || val === false) return;
        if (key === 'class') node.className = val;
        else if (key === 'html') node.innerHTML = val;
        else if (key === 'text') node.textContent = val;
        else if (key === 'style' && typeof val === 'object') {
          // Zmienne CSS (--nazwa) wymagają setProperty; zwykłe właściwości przypisujemy bezpośrednio
          Object.keys(val).forEach(function (p) {
            if (p.slice(0, 2) === '--') node.style.setProperty(p, val[p]);
            else node.style[p] = val[p];
          });
        }
        else if (key === 'dataset') Object.assign(node.dataset, val);
        else if (key.slice(0, 2) === 'on' && typeof val === 'function') node.addEventListener(key.slice(2), val);
        else if (val === true) node.setAttribute(key, '');
        else node.setAttribute(key, val);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      append(node, arguments[i]);
    }
    return node;
  }

  function append(node, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(node, c); }); return; }
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }

  /* ---------- Ikony SVG (rysowane kreską, kolor z currentColor) ---------- */

  var ICONS = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4.1"/><circle cx="12" cy="17.6" r="0.6" class="fill"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',
    tune: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>'
  };

  function icon(name) {
    return el('span', { class: 'icon', html: ICONS[name] });
  }

  /* ---------- Toast — krótkie powiadomienie u dołu ekranu ---------- */

  var toastTimer = null;
  function toast(text) {
    var node = document.querySelector('.toast');
    if (!node) {
      node = el('div', { class: 'toast', role: 'status' });
      document.body.appendChild(node);
    }
    node.textContent = text;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove('show'); }, 1600);
  }

  /* ---------- Przycisk wyciszenia ---------- */

  /*
   * Przycisk pokazuje aktualny stan (przekreślony głośnik = wyciszone).
   * Wszystkie przyciski wyciszenia w aplikacji są zsynchronizowane przez MG.audio.onChange.
   * Zwracany obiekt ma metodę dispose(), wywoływaną przy usuwaniu ekranu.
   */
  function muteButton() {
    var btn = el('button', { class: 'icon-btn mute-btn', type: 'button' });
    function render(isMuted) {
      btn.innerHTML = '';
      btn.appendChild(icon(isMuted ? 'soundOff' : 'soundOn'));
      btn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
      btn.setAttribute('aria-label', isMuted ? 'Dźwięk wyciszony — dotknij, aby włączyć' : 'Dźwięk włączony — dotknij, aby wyciszyć');
      btn.title = isMuted ? 'Wyciszone' : 'Dźwięk włączony';
      btn.classList.toggle('is-on', !isMuted);
    }
    btn.addEventListener('click', function () {
      MG.audio.toggle();
      toast(MG.audio.isMuted() ? 'Dźwięk wyciszony' : 'Dźwięk włączony');
    });
    render(MG.audio.isMuted());
    MG.audio.onChange(render);
    btn.dispose = function () { MG.audio.offChange(render); };
    return btn;
  }

  /* ---------- Okno modalne ---------- */

  /*
   * Otwarcie okna dodaje wpis do historii przeglądarki (pushState).
   * Systemowy przycisk „Wstecz” na Androidzie zamyka wtedy okno, zamiast opuszczać grę.
   * Zamknięcie okna przyciskiem w interfejsie cofa ten wpis (history.back()).
   */
  var openModalState = null;
  var ignorePops = 0; // liczba zdarzeń popstate wywołanych przez nasze własne history.back()

  function openModal(opts) {
    // Jeśli inne okno jest już otwarte, przejmujemy jego wpis w historii zamiast dodawać nowy
    var reuseEntry = !!(openModalState && openModalState.pushed);
    closeModalImmediately();

    var backdrop = el('div', { class: 'modal-backdrop' });
    var dialog = el('div', {
      class: 'modal' + (opts.className ? ' ' + opts.className : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': opts.title
    });
    var header = el('div', { class: 'modal-header' },
      el('h2', { text: opts.title }),
      el('button', { class: 'icon-btn modal-close', type: 'button', 'aria-label': 'Zamknij', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', onclick: function () { closeModal(); } })
    );
    var body = el('div', { class: 'modal-body' });
    append(body, opts.body);
    var footer = el('div', { class: 'modal-footer' });
    (opts.buttons || []).forEach(function (b) {
      footer.appendChild(el('button', {
        class: 'btn' + (b.primary ? ' btn-primary' : ''),
        type: 'button',
        text: b.label,
        onclick: function () {
          closeModal();
          if (b.onClick) b.onClick();
        }
      }));
    });
    dialog.appendChild(header);
    dialog.appendChild(body);
    if (opts.buttons && opts.buttons.length) dialog.appendChild(footer);
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);
    document.body.classList.add('modal-open');
    requestAnimationFrame(function () { backdrop.classList.add('show'); });

    openModalState = { backdrop: backdrop, onClose: opts.onClose, pushed: true };
    if (!reuseEntry) history.pushState({ mgModal: true }, '');
    return { body: body, close: closeModal };
  }

  // Usunięcie okna z ekranu (bez operacji na historii)
  function closeModalImmediately() {
    if (!openModalState) return;
    var st = openModalState;
    openModalState = null;
    st.backdrop.remove();
    document.body.classList.remove('modal-open');
    if (st.onClose) st.onClose();
  }

  // Zamknięcie okna z poziomu interfejsu — cofamy dodany wpis historii
  function closeModal() {
    if (!openModalState) return;
    var pushed = openModalState.pushed;
    closeModalImmediately();
    if (pushed && history.state && history.state.mgModal) {
      ignorePops++;
      history.back();
    }
  }

  // Przycisk „Wstecz” Androida (popstate) przy otwartym oknie — tylko zamykamy okno
  window.addEventListener('popstate', function () {
    if (ignorePops > 0) { ignorePops--; return; }
    if (openModalState) {
      openModalState.pushed = false;
      closeModalImmediately();
    }
  });

  function isModalOpen() { return !!openModalState; }

  /* ---------- Panel ustawień ---------- */

  // Czy bieżące wartości odpowiadają danemu poziomowi trudności
  function levelMatches(level, values) {
    return Object.keys(level.values).every(function (k) { return values[k] === level.values[k]; });
  }

  function findLevel(settings, values) {
    var lv = (settings.levels || []).filter(function (l) { return levelMatches(l, values); });
    return lv.length ? lv[0] : null;
  }

  /*
   * Otwiera panel ustawień gry. Zmiany są robione na kopii (draft).
   * Dopiero przycisk „Zastosuj” przekazuje nowe wartości do onApply — gra startuje od nowa.
   */
  function openSettings(game, values, onApply) {
    var s = game.settings;
    var draft = Object.assign({}, values);
    var container = el('div', { class: 'settings' });

    function update(changes) {
      Object.assign(draft, changes);
      if (s.normalize) draft = s.normalize(draft);
      render();
    }

    function chipGroup(options, current, onPick, extraClass) {
      var group = el('div', { class: 'chips' + (extraClass ? ' ' + extraClass : ''), role: 'group' });
      options.forEach(function (opt) {
        var active = opt.value === current;
        group.appendChild(el('button', {
          class: 'chip' + (active ? ' active' : ''),
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onclick: function () { onPick(opt.value); }
        }, el('span', { class: 'chip-label', text: opt.label }), opt.hint ? el('span', { class: 'chip-hint', text: opt.hint }) : null));
      });
      return group;
    }

    function render() {
      container.innerHTML = '';

      // Poziomy trudności — gotowe zestawy wartości
      if (s.levels && s.levels.length) {
        var current = findLevel(s, draft);
        container.appendChild(el('div', { class: 'setting' },
          el('div', { class: 'setting-label', text: 'Poziom' }),
          chipGroup(s.levels.map(function (l) { return { value: l.id, label: l.label, hint: l.hint }; }),
            current ? current.id : null,
            function (id) {
              var lv = s.levels.filter(function (l) { return l.id === id; })[0];
              update(lv.values);
            }, 'chips-levels'),
          current ? null : el('p', { class: 'setting-note', text: 'Własne ustawienia (nie odpowiadają żadnemu poziomowi).' })
        ));
      }

      // Pozostałe opcje gry
      (s.fields || []).forEach(function (f) {
        if (f.visible && !f.visible(draft)) return;
        var label = typeof f.label === 'function' ? f.label(draft) : f.label;
        var row = el('div', { class: 'setting' }, el('div', { class: 'setting-label', text: label }));
        if (f.type === 'stepper') {
          var min = typeof f.min === 'function' ? f.min(draft) : f.min;
          var max = typeof f.max === 'function' ? f.max(draft) : f.max;
          var v = draft[f.id];
          var change = function (delta) {
            var o = {};
            o[f.id] = MG.utils.clamp(v + delta, min, max);
            update(o);
          };
          row.appendChild(el('div', { class: 'stepper' },
            el('button', { class: 'btn stepper-btn', type: 'button', 'aria-label': 'Mniej', disabled: v <= min, onclick: function () { change(-1); } }, '−'),
            el('output', { class: 'stepper-value', text: f.format ? f.format(v) : String(v) }),
            el('button', { class: 'btn stepper-btn', type: 'button', 'aria-label': 'Więcej', disabled: v >= max, onclick: function () { change(1); } }, '+')
          ));
        } else {
          var opts = typeof f.options === 'function' ? f.options(draft) : f.options;
          row.appendChild(chipGroup(opts, draft[f.id], function (val) {
            var o = {};
            o[f.id] = val;
            update(o);
          }));
        }
        var hint = typeof f.hint === 'function' ? f.hint(draft) : f.hint;
        if (hint) row.appendChild(el('p', { class: 'setting-note', text: hint }));
        container.appendChild(row);
      });
    }

    render();
    openModal({
      title: 'Ustawienia — ' + game.title,
      className: 'modal-sheet',
      body: container,
      buttons: [
        { label: 'Anuluj' },
        { label: 'Zastosuj', primary: true, onClick: function () { onApply(draft); } }
      ]
    });
  }

  /* ---------- Zabezpieczenie dotknięć po szybkim przeciągnięciu ---------- */

  /*
   * Chrome na Androidzie traktuje szybkie oderwanie palca w ruchu (np. przy rysowaniu linii
   * w Flow Free) jak „rzut” (fling) i NASTĘPNE dotknięcie uznaje tylko za jego zatrzymanie —
   * bez zdarzenia click. Gracz miałby wrażenie, że przycisk (np. „Cofnij”) nie zadziałał.
   *
   * Rozwiązanie: dla dotyku śledzimy pointerdown/pointerup na przyciskach ekranu gry.
   * Jeśli palec nie przesunął się (< 12 px), a przeglądarka w ciągu 120 ms nie wyśle click,
   * wywołujemy go sami. Spóźniony „prawdziwy” click w ciągu 700 ms jest wtedy blokowany,
   * więc przycisk nigdy nie zadziała podwójnie. Elementy z data-no-tap-fallback
   * (np. pola Simon reagujące już na pointerdown) są pomijane.
   */
  function installTapFallback(root) {
    var pending = null;      // { btn, id, x, y }
    var suppress = null;     // { btn, until }

    root.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (!btn || !root.contains(btn) || btn.hasAttribute('data-no-tap-fallback')) { pending = null; return; }
      pending = { btn: btn, id: e.pointerId, x: e.clientX, y: e.clientY };
    }, true);

    root.addEventListener('pointerup', function (e) {
      if (!pending || e.pointerId !== pending.id) return;
      var p = pending;
      pending = null;
      if (Math.abs(e.clientX - p.x) > 12 || Math.abs(e.clientY - p.y) > 12) return;
      var under = document.elementFromPoint(e.clientX, e.clientY);
      if (!under || !p.btn.contains(under)) return;
      var clicked = false;
      function mark() { clicked = true; }
      p.btn.addEventListener('click', mark, true);
      setTimeout(function () {
        p.btn.removeEventListener('click', mark, true);
        if (clicked || !p.btn.isConnected || p.btn.disabled) return;
        suppress = { btn: p.btn, until: Date.now() + 700 };
        p.btn.click();
      }, 120);
    }, true);

    root.addEventListener('pointercancel', function () { pending = null; }, true);

    // Blokada spóźnionego, „prawdziwego” kliknięcia po wywołaniu zastępczym
    root.addEventListener('click', function (e) {
      if (!suppress || !e.isTrusted) return;
      if (Date.now() > suppress.until) { suppress = null; return; }
      var btn = e.target.closest ? e.target.closest('button') : null;
      if (btn === suppress.btn) {
        suppress = null;
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }

  /* ---------- Ekran gry ---------- */

  /*
   * Tworzy wspólny szkielet ekranu gry. Gra dostaje obiekt „shell” z:
   *  - board        — element, w którym rysuje planszę,
   *  - setStatus()  — komunikat opisowy (bez punktów),
   *  - setActions() — przyciski pod planszą,
   *  - timers       — timery anulowane przy wyjściu / restarcie,
   *  - values       — bieżące ustawienia.
   */
  function createGameScreen(game, handlers) {
    var mute = muteButton();
    var titleBlock = el('div', { class: 'topbar-title' },
      el('h1', { text: game.title }),
      el('p', { text: game.subtitle })
    );
    var topbar = el('header', { class: 'topbar' },
      el('button', { class: 'icon-btn back-btn', type: 'button', 'aria-label': 'Wróć do menu', onclick: handlers.onBack }, icon('back')),
      titleBlock,
      el('button', { class: 'icon-btn help-btn', type: 'button', 'aria-label': 'Zasady gry', onclick: showHelp }, icon('help')),
      mute
    );

    var summary = el('span', { class: 'settings-summary' });
    var settingsBtn = el('button', { class: 'settings-btn', type: 'button', onclick: handlers.onOpenSettings },
      icon('tune'), summary, el('span', { class: 'settings-change', text: 'Zmień' }));

    var statusText = el('span', { class: 'status-text' });
    var status = el('div', { class: 'status is-empty', role: 'status', 'aria-live': 'polite' }, statusText);
    var board = el('div', { class: 'board' });
    var boardWrap = el('div', { class: 'board-wrap' }, board);
    var actions = el('div', { class: 'actions' });

    var root = el('section', { class: 'screen game-screen game-' + game.id, dataset: { game: game.id } },
      topbar,
      el('div', { class: 'game-meta' }, settingsBtn),
      status,
      boardWrap,
      actions
    );

    installTapFallback(root);

    /*
     * Dopasowanie komunikatu do pola o stałej wysokości: zaczynamy od czcionki z CSS (15px)
     * i zmniejszamy co 0,5px, aż tekst się zmieści (najmniej STATUS_MIN_FONT).
     * Ponownie przy zmianie szerokości pola (obrót telefonu, zmiana okna).
     */
    var STATUS_MIN_FONT = 11;
    function fitStatus() {
      statusText.style.fontSize = '';
      if (!status.isConnected || !statusText.textContent) return;
      var cs = getComputedStyle(status);
      var room = status.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (room <= 0) return;   // pole jeszcze niewidoczne — dopasuje je ResizeObserver
      var size = parseFloat(cs.fontSize);
      while (statusText.offsetHeight > room && size > STATUS_MIN_FONT) {
        size = Math.max(STATUS_MIN_FONT, size - 0.5);
        statusText.style.fontSize = size + 'px';
      }
    }
    var statusObserver = null;
    var lastStatusWidth = 0;
    if (typeof ResizeObserver === 'function') {
      statusObserver = new ResizeObserver(function () {
        if (status.clientWidth === lastStatusWidth) return;
        lastStatusWidth = status.clientWidth;
        fitStatus();
      });
      statusObserver.observe(status);
    }

    function showHelp() {
      openModal({
        title: game.title + ' — zasady',
        body: el('div', { class: 'help', html: game.help }),
        buttons: [{ label: 'Rozumiem', primary: true }]
      });
    }

    var shell = {
      game: game,
      root: root,
      board: board,
      boardWrap: boardWrap,
      timers: MG.utils.createTimers(),
      values: null,

      // Komunikat opisowy; tone: 'info' | 'go' (twoja kolej) | 'ok' (poprawnie) | 'warn' (spróbuj ponownie)
      setStatus: function (text, tone) {
        statusText.textContent = text;
        status.classList.toggle('is-empty', !text);
        status.dataset.tone = tone || 'info';
        fitStatus();
      },

      // Przyciski pod planszą; zwraca obiekt {id: element} do późniejszego włączania/wyłączania
      setActions: function (list) {
        actions.innerHTML = '';
        var map = {};
        (list || []).forEach(function (a) {
          var b = el('button', {
            class: 'btn' + (a.primary ? ' btn-primary' : '') + (a.className ? ' ' + a.className : ''),
            type: 'button',
            disabled: !!a.disabled,
            onclick: a.onClick
          }, a.label);
          if (a.id) map[a.id] = b;
          actions.appendChild(b);
        });
        return map;
      },

      // Wyczyszczenie planszy i komunikatów przed ponownym uruchomieniem gry
      reset: function () {
        shell.timers.cancelAll();
        board.innerHTML = '';
        board.className = 'board';
        board.removeAttribute('style');
        actions.innerHTML = '';
        shell.setStatus('');
      },

      // Opis bieżących ustawień na przycisku „Zmień”
      updateSummary: function () {
        var lv = findLevel(game.settings, shell.values);
        var text = game.settings.summary ? game.settings.summary(shell.values) : '';
        summary.textContent = (lv ? lv.label : 'Własne') + (text ? ' · ' + text : '');
      },

      showHelp: showHelp,

      dispose: function () {
        shell.timers.cancelAll();
        mute.dispose();
        if (statusObserver) statusObserver.disconnect();
      }
    };
    return shell;
  }

  MG.ui = {
    el: el,
    icon: icon,
    toast: toast,
    muteButton: muteButton,
    openModal: openModal,
    closeModal: closeModal,
    isModalOpen: isModalOpen,
    openSettings: openSettings,
    findLevel: findLevel,
    createGameScreen: createGameScreen
  };
})();
