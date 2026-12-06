/*
 * app.js — menu główne, nawigacja między ekranami i uruchamianie gier.
 *
 * Nawigacja opiera się na części adresu po znaku # (np. index.html#/simon).
 * Dzięki temu systemowy przycisk „Wstecz” w telefonie wraca z gry do menu.
 *
 * Ustawienia gier są pamiętane wyłącznie w pamięci podręcznej karty (zmienna sessionSettings)
 * do czasu zamknięcia lub odświeżenia strony. Nic nie jest zapisywane na urządzeniu.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var el = MG.ui.el;

  var appRoot = null;
  var current = null;            // { game, shell, instance } — aktualnie uruchomiona gra
  var menuMute = null;           // przycisk wyciszenia w menu
  var sessionSettings = {};      // ustawienia gier w bieżącej sesji (tylko w pamięci)
  var cameFromMenu = false;      // czy do gry weszliśmy z menu (wtedy „Wróć” = history.back())

  /* ---------- Menu główne ---------- */

  function renderMenu() {
    menuMute = MG.ui.muteButton();
    var list = el('div', { class: 'game-list' });
    MG.games.forEach(function (g, i) {
      list.appendChild(el('a', {
        class: 'game-card',
        href: '#/' + g.id,
        style: { '--card-accent': g.accent || 'var(--accent)' },
        onclick: function () { cameFromMenu = true; }
      },
        el('span', { class: 'game-card-icon', html: g.icon }),
        el('span', { class: 'game-card-text' },
          el('span', { class: 'game-card-title', text: g.title }),
          el('span', { class: 'game-card-subtitle', text: g.subtitle }),
          el('span', { class: 'game-card-desc', text: g.short })
        )
      ));
    });

    var screen = el('section', { class: 'screen menu-screen' },
      el('header', { class: 'menu-header' },
        el('div', { class: 'menu-title' },
          el('h1', { text: 'Gry Pamięciowe' }),
          el('p', { text: 'Ćwicz pamięć i koncentrację we własnym tempie' })
        ),
        menuMute
      ),
      el('p', { class: 'menu-intro', text: 'Wybierz grę. Nie ma tu punktów, rankingów ani limitów czasu — możesz powtarzać zadania tyle razy, ile chcesz, i samodzielnie dobierać poziom trudności.' }),
      list,
      el('footer', { class: 'menu-footer' },
        el('p', { text: 'Dźwięk jest domyślnie wyciszony, więc w tle może grać muzyka z innej aplikacji. Przycisk z głośnikiem włącza i wyłącza dźwięki gier.' })
      )
    );
    appRoot.appendChild(screen);
    document.title = 'Gry Pamięciowe';
  }

  /* ---------- Uruchamianie gry ---------- */

  // Ustawienia startowe gry: z bieżącej sesji albo domyślne
  function initialValues(game) {
    var s = game.settings;
    var v = sessionSettings[game.id] || Object.assign({}, s.defaults);
    return s.normalize ? s.normalize(v) : v;
  }

  function goBack() {
    if (cameFromMenu) {
      history.back();
    } else {
      location.replace('#/');
    }
  }

  function renderGame(game) {
    var shell = MG.ui.createGameScreen(game, {
      onBack: goBack,
      onOpenSettings: function () {
        MG.ui.openSettings(game, shell.values, function (values) {
          sessionSettings[game.id] = values;
          startGame(values);
        });
      }
    });
    current = { game: game, shell: shell, instance: null };
    appRoot.appendChild(shell.root);
    document.title = game.title + ' — Gry Pamięciowe';
    startGame(initialValues(game));
  }

  // (Re)start gry z podanymi ustawieniami — poprzednia instancja jest sprzątana
  function startGame(values) {
    if (!current) return;
    if (current.instance && current.instance.destroy) current.instance.destroy();
    current.shell.reset();
    // Ten sam obiekt trafia do pamięci sesji — zmiany wprowadzone przez grę (np. „+1 cyfra”)
    // zostaną zachowane po powrocie do gry w tej samej sesji (do odświeżenia strony)
    sessionSettings[current.game.id] = values;
    current.shell.values = values;
    current.shell.updateSummary();
    current.instance = current.game.mount(current.shell, values);
  }

  function disposeCurrent() {
    if (menuMute) { menuMute.dispose(); menuMute = null; }
    if (!current) return;
    if (current.instance && current.instance.destroy) current.instance.destroy();
    current.shell.dispose();
    current = null;
  }

  /* ---------- Router ---------- */

  function route() {
    var id = (location.hash || '').replace(/^#\/?/, '');
    var game = MG.games.filter(function (g) { return g.id === id; })[0];
    if (MG.ui.isModalOpen()) MG.ui.closeModal();
    disposeCurrent();
    appRoot.innerHTML = '';
    window.scrollTo(0, 0);
    if (game) {
      renderGame(game);
    } else {
      cameFromMenu = false;
      renderMenu();
      applyUpdateIfIdle();
    }
  }

  /* ---------- Aktualizacje ---------- */

  /*
   * Aplikacja zainstalowana na ekranie głównym nie ma przycisku odświeżania, a dotknięcie jej
   * ikony zwykle przywraca już otwartą (starą) stronę. Dlatego przy starcie zapamiętujemy
   * „znacznik wersji” — nagłówek Last-Modified pliku index.html (GitHub Pages ustawia go na czas
   * wdrożenia) — a przy każdym powrocie do aplikacji sprawdzamy go ponownie. Gdy się zmienił,
   * strona przeładowuje się sama: od razu, jeśli gracz jest w menu, albo przy powrocie do menu,
   * żeby nie przerywać gry. Bez internetu lub przy otwarciu z pliku sprawdzanie jest pomijane.
   */
  var loadedVersion = null;
  var updateReady = false;

  function fetchVersion() {
    return fetch('index.html', { method: 'HEAD', cache: 'no-store' })
      .then(function (r) { return r.ok ? (r.headers.get('Last-Modified') || r.headers.get('ETag')) : null; })
      .catch(function () { return null; });
  }

  function checkForUpdate() {
    if (!/^https?:$/.test(location.protocol) || updateReady) return;
    fetchVersion().then(function (v) {
      if (!v) return;
      if (loadedVersion === null) { loadedVersion = v; return; }
      if (v !== loadedVersion) { updateReady = true; applyUpdateIfIdle(); }
    });
  }

  function applyUpdateIfIdle() {
    if (updateReady && !current && !MG.ui.isModalOpen()) location.reload();
  }

  /* ---------- Start aplikacji ---------- */

  function init() {
    appRoot = document.getElementById('app');
    window.addEventListener('hashchange', route);
    route();

    // Service worker: pozwala korzystać z aplikacji bez internetu po pierwszym otwarciu strony.
    // Rejestrowany tylko dla http(s) — przy otwarciu z pliku lub w aplikacji Android jest pomijany.
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* brak SW nie blokuje gry */ });
      });
    }

    checkForUpdate();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') checkForUpdate();
    });
  }

  // Dostęp diagnostyczny (np. dla testów automatycznych): bieżąca gra i ponowny start
  MG.app = {
    get current() { return current; },
    restart: function () { if (current) startGame(current.shell.values); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
