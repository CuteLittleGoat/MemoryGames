# Dokumentacja techniczna — Gry Pamięciowe

Dokument opisuje aktualną budowę aplikacji w stopniu pozwalającym odtworzyć ją 1:1. Instrukcja dla użytkownika znajduje się w `README.md` w katalogu głównym, a opis mechanik gier (specyfikacja projektowa) — w `Gry_pamieciowe_i_logiczne_dokumentacja.md` i `Water_Sort_Puzzle_dokumentacja.md`.

---

## 1. Przegląd

- **Typ:** statyczna aplikacja jednostronicowa (SPA) — HTML + CSS + czysty JavaScript (ES5/ES2017, bez frameworków, bez bundlera, bez zależności zewnętrznych, bez czcionek z sieci).
- **Hosting:** GitHub Pages (gałąź `main`, katalog główny). Plik `.nojekyll` wyłącza przetwarzanie Jekyll.
- **Docelowe środowisko:** Chrome na Androidzie, orientacja pionowa, szerokości 360–430 px. Działa też na komputerze.
- **Brak trwałego stanu:** aplikacja nie używa `localStorage`, `sessionStorage`, IndexedDB ani ciasteczek. Ustawienia żyją tylko w pamięci karty. Service worker przechowuje wyłącznie pliki aplikacji.
- **Skrypty klasyczne (nie moduły ES):** dzięki temu aplikacja działa także z `file://` (np. z wnętrza APK przez `file:///android_asset/`) — moduły ES i `fetch` plików lokalnych byłyby tam blokowane przez CORS.
- **Język interfejsu:** polski; nazwy gier po angielsku.
- **Motyw:** wyłącznie ciemny (`<meta name="color-scheme" content="dark">`, więc Chrome nie stosuje automatycznego przyciemniania).

---

## 2. Struktura plików

```text
/
├── index.html                      # Szkielet strony, kolejność ładowania CSS i JS
├── manifest.webmanifest            # Manifest PWA (instalacja na ekranie głównym)
├── sw.js                           # Service worker (offline, strategia „najpierw sieć”)
├── .nojekyll                       # Wyłącza Jekyll na GitHub Pages
├── .gitignore                      # Ignoruje tests/screenshots/ i node_modules/
├── AGENTS.md                       # Instrukcje dla agentów AI (nie modyfikować)
├── README.md                       # Instrukcja użytkownika
├── Gry_pamieciowe_i_logiczne_dokumentacja.md   # Specyfikacja mechanik gier
├── Water_Sort_Puzzle_dokumentacja.md           # Specyfikacja gry Water Sort
├── assets/icons/
│   ├── icon.svg                    # Ikona wektorowa (favicon, manifest)
│   ├── icon-192.png, icon-512.png  # Ikony PNG (manifest, apple-touch-icon)
│   └── icon-maskable-512.png       # Ikona „maskable” (Android, bez zaokrągleń, margines 10%)
├── css/
│   ├── base.css                    # Zmienne motywu, przyciski, menu, ekran gry, modal, ustawienia, toast
│   └── games/<id>.css              # Style plansz poszczególnych gier
├── js/
│   ├── core/
│   │   ├── utils.js                # Przestrzeń nazw MG, losowanie, timery, odmiana liczebników, rejestr gier
│   │   ├── shapes.js               # Kształty SVG (symbole uzupełniające kolor)
│   │   ├── audio.js                # Dźwięk (Web Audio), domyślnie wyciszony
│   │   └── ui.js                   # Budowanie DOM, ikony, modal, panel ustawień, ekran gry, toast, przycisk wyciszenia
│   ├── games/<id>.js               # Logika 9 gier (każda rejestruje się przez MG.registerGame)
│   └── app.js                      # Menu, routing (#/id), uruchamianie gier, rejestracja SW
├── docs/Documentation.md           # Ten dokument
└── tests/e2e-android.js            # Test automatyczny w emulacji Androida (Playwright)
```

Identyfikatory gier (`<id>`): `simon`, `memory`, `lights-out`, `visual-memory`, `chimp-test`, `odd-one-out`, `number-memory`, `flow-free`, `water-sort`.

### 2.1. Kolejność ładowania (index.html)

Wszystkie skrypty mają `defer`, więc wykonują się po sparsowaniu HTML w kolejności z dokumentu:

1. `js/core/utils.js` — tworzy `window.MG`, `MG.utils`, `MG.games`, `MG.registerGame`.
2. `js/core/shapes.js` — `MG.shapes`.
3. `js/core/audio.js` — `MG.audio`.
4. `js/core/ui.js` — `MG.ui` (zależy od `MG.utils`, `MG.audio`).
5. `js/games/*.js` — każdy plik wywołuje `MG.registerGame({...})`; **kolejność plików = kolejność gier w menu**.
6. `js/app.js` — startuje aplikację (na `DOMContentLoaded`).

CSS: `css/base.css`, potem `css/games/*.css`.

---

## 3. Wygląd: kolory, fonty, odstępy, responsywność

### 3.1. Zmienne CSS (`:root` w `base.css`)

| Zmienna | Wartość | Zastosowanie |
|---|---|---|
| `--bg` | `#0f1530` | tło aplikacji (z gradientem radialnym `#1d2856` u góry) |
| `--bg-2` | `#121a38` | tło paska ustawień, modala, pola cyfr |
| `--surface` | `#1b2549` | karty menu, przyciski, komunikat |
| `--surface-2` | `#243058` | stan wciśnięty, pola plansz |
| `--surface-3` | `#2f3c6c` | obramowania aktywne |
| `--border` | `rgba(255,255,255,.09)` | obramowania |
| `--text` / `--text-muted` | `#eef1fb` / `#a6b0d2` | tekst główny / pomocniczy |
| `--accent` / `--accent-strong` / `--accent-ink` | `#7c9cff` / `#5d7ef7` / `#0d1430` | akcent, przycisk główny, tekst na akcencie |
| `--ok` | `#4fd19b` | poprawnie |
| `--warn` | `#f5b85b` | „spróbuj ponownie” (łagodny pomarańczowy zamiast czerwieni) |
| `--danger` | `#ff8a80` | oznaczenie pomyłki na planszy |
| `--radius` / `--radius-sm` | `16px` / `10px` | zaokrąglenia |
| `--font` | `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif` | czcionka (na Androidzie Roboto) |
| `--mono` | `"Roboto Mono", "Noto Sans Mono", ui-monospace, …` | cyfry w Number Memory |
| `--chrome-h` | `300px` | szacowana wysokość elementów ekranu gry poza planszą (w tym pola komunikatu 74 px) |
| `--board-size` | `max(250px, min(94vw, calc(100dvh - var(--chrome-h)), 560px))` | bok kwadratowej planszy |

`--board-size` jest liczone najpierw z `100vh`, a w `@supports (height: 100dvh)` z `100dvh` (uwzględnia chowający się pasek adresu Chrome). Bezpieczne obszary: `env(safe-area-inset-top/bottom)` (`viewport-fit=cover`).

### 3.2. Typografia i elementy

- Bazowy font 16 px; tytuł menu 24 px/750; tytuł gry 19 px/750; komunikat: nagłówek 17 px/700, podtytuł 14,5 px; przyciski 15 px/600.
- `.btn`: min. wysokość 48 px, promień 14 px (przyciski pod planszą — stała wysokość 52 px, patrz 3.3); `.btn-primary` — tło `--accent`, tekst `--accent-ink`. `:active` — `scale(.97)`.
- `.icon-btn`: 48 × 48 px, okrągły; ikony SVG kreskowe 24 px (`stroke: currentColor`, grubość 2).
- `.mute-btn.is-on` (dźwięk włączony): kolor `--accent`, tło `rgba(124,156,255,.14)`.
- `.chip` (opcje ustawień): min. 44 px wysokości; aktywny — tło `--accent`.
- `.status`: **stała wysokość 74 px** (wypełnienie 6/12 px, `overflow: hidden`, `flex: none`), promień 12 px; kolumna flex wyśrodkowana w pionie i poziomie (`justify-content`/`align-items: center`, `text-align: center`, odstęp 2 px). Zawiera:
  - `span.status-title` — **nagłówek**: 17 px, pogrubienie 700, `line-height 1.25`, zawsze 1 wiersz (krótki stan: „Twoja kolej”, „Poprawnie”, „To nie para”);
  - `span.status-detail` — **podtytuł** (opcjonalny): 14,5 px, `line-height 1.25`, kolor `#d2d8ef`, `text-wrap: balance`, najwyżej 2 wiersze; pusty jest ukryty (`:empty → display: none`), więc sam nagłówek jest wyśrodkowany w pionie;
  - `span.visually-hidden` między nimi — „. ” (kropka i spacja) tylko dla czytników ekranu, żeby nagłówek i podtytuł nie zlały się w jedno zdanie.
  Rozmiar liter jest stały (bez automatycznego zmniejszania); 74 px mieści nagłówek i 2 wiersze podtytułu. Dzięki stałej wysokości zmiana komunikatu nie przesuwa planszy ani przycisków. Ramka zależna od `data-tone`: `go` niebieska, `ok` zielona, `warn` pomarańczowa, `info` bez ramki. Pusty komunikat (klasa `is-empty`) jest ukryty (`visibility: hidden`), ale zajmuje miejsce. Pole ma `role="status"`, `aria-live="polite"` i `aria-atomic="true"` (czytnik odczytuje cały komunikat).
- Toast: pigułka `#e9edfb`/`#141b38` u dołu ekranu, widoczna 1,6 s.

### 3.3. Układ i responsywność

- `.app`: maks. 720 px szerokości, wyśrodkowana.
- Menu: lista kart w 1 kolumnie; od 560 px — 2 kolumny.
- Ekran gry: kolumna flex na pełną wysokość (`100dvh`): pasek górny (56 px) → pasek ustawień (44 px) → komunikat → `.board-wrap` (flex: 1, plansza wyśrodkowana) → `.actions` (przyciski flex-wrap, `flex: 1 1 140px`, maks. 320 px).
- Przyciski pod planszą (`.actions .btn`) mają **stałą wysokość 52 px** (wypełnienie 4/10 px, `line-height 1.2`), która mieści napis w 2 liniach — zawinięcie dłuższego napisu (np. „Pokaż ten sam wzór” przy 320 px) nie zmienia wysokości rzędu, więc plansza się nie przesuwa. Zestaw dokładnie 3 przycisków (`.actions:has(> .btn:nth-child(3):last-child)`) dostaje `flex-basis: 80px` i mieści się w jednym rzędzie także przy 320 px (Simon „po całej sekwencji”, Flow Free); 4 przyciski (Lights Out) zawsze tworzą 2 rzędy. W każdej grze liczba rzędów jest więc stała we wszystkich fazach.
- Modal: wyśrodkowany, maks. 560 px; panel ustawień (`.modal-sheet`) na ekranach < 600 px wysuwa się od dołu (`:has()` na backdropie), maks. 88 dvh.
- `.grid` + `.cell`: siatka `repeat(var(--cols), 1fr)`, odstęp `--grid-gap` (8/6/4 px zależnie od rozmiaru), pola `aspect-ratio: 1`.
- Memory (prostokątne plansze): szerokość `min(94vw, 560px, (100dvh − chrome) · cols / rows)`, więc 6 × 8 mieści się w pionie.
- Ochrona dotyku: `touch-action: manipulation` na przyciskach (brak powiększania podwójnym dotknięciem), `-webkit-tap-highlight-color: transparent`, `user-select: none` i `-webkit-touch-callout: none` na planszach, `overscroll-behavior-y: none` na `body` (brak „odciągnij, aby odświeżyć”), `touch-action: none` na planszy Flow.
- `prefers-reduced-motion: reduce` skraca wszystkie animacje i przejścia do 0,01 ms.

---

## 4. Rdzeń (js/core)

### 4.1. utils.js — `MG.utils`

| Funkcja | Opis |
|---|---|
| `randInt(min, max)` | liczba całkowita z przedziału domkniętego |
| `pick(arr)` | losowy element |
| `shuffle(arr)` | Fisher–Yates, zwraca nową tablicę |
| `range(n)` | `[0..n-1]` |
| `clamp(v, min, max)` | ograniczenie |
| `createTimers()` | zestaw timerów gry: `sleep(ms)` (Promise), `after(ms, fn)`, `cancel(id)`, `cancelAll()` |
| `plural(n, one, few, many)` / `countLabel(...)` | polska odmiana: 1 pole, 2–4 pola (bez 12–14), 5+ pól |
| `reducedMotion()` | czy system prosi o ograniczenie animacji |

**Mechanizm anulowania:** `cancelAll()` czyści wszystkie `setTimeout`, a obietnice z `sleep()` już nigdy się nie rozwiązują. Funkcje `async` (np. prezentacja sekwencji) zawieszają się na zawsze i są zbierane przez GC. Dzięki temu po wyjściu z gry lub zmianie ustawień stare animacje nie modyfikują nowej planszy — bez flag w kodzie gier.

`MG.registerGame(def)` dodaje definicję gry do `MG.games`.

### 4.2. shapes.js — `MG.shapes`

Kształty w układzie 0..100: `circle`, `square`, `triangle`, `diamond`, `star` (5 ramion, r 40/17), `plus`, `hexagon`, `pentagon`, `heart`. API: `inner(name)` (sam element SVG bez wypełnienia), `svg(name, {fill, stroke, className})` (kompletny `<svg>` z `<g fill="currentColor">`), `plName(name)` (polska nazwa), `polygonPoints`, `starPoints`. Uwaga: kształt w `svg()` ma `fill` jako atrybut grupy — kolor zmienia się właściwością CSS `color`.

### 4.3. audio.js — `MG.audio` (wyciszenie domyślne)

- Stan `muted = true` przy każdym starcie. **Dopóki dźwięk jest wyciszony, nie istnieje żaden `AudioContext`** — aplikacja nie dotyka systemu audio, więc nie przejmuje fokusu audio Androida i muzyka innej aplikacji gra dalej.
- `setMuted(false)` (wywoływane z gestu użytkownika): tworzy `AudioContext` + `GainNode` (0,22) i ewentualnie `resume()`. Przed utworzeniem ustawia `navigator.audioSession.type = 'ambient'`, jeśli API istnieje (Chrome na Androidzie go nie obsługuje — wykrywanie cech).
- `setMuted(true)`: `close()` kontekstu i zwolnienie referencji.
- `visibilitychange`: ukrycie strony → `suspend()`, powrót → `resume()` (tylko gdy niewyciszone).
- `tone(freq, ms, {type, volume, delay})`: oscylator z obwiednią (narastanie 15 ms, wybrzmienie wykładnicze) — bez trzasków.
- Gotowe dźwięki: `pad(i, ms)` (skala pentatoniczna C4–G5, fala trójkątna), `tap()` (660 Hz, 60 ms), `success()` (C5–E5–G5), `error()` (220 → 196 Hz, łagodny sinus).
- `onChange(fn)` / `offChange(fn)` — synchronizacja wszystkich przycisków wyciszenia.

### 4.4. ui.js — `MG.ui`

- `el(tag, props, ...children)` — tworzenie elementów. Specjalne klucze: `class`, `html`, `text`, `style` (obiekt; zmienne `--x` przez `setProperty`), `dataset`, `onXxx` (nasłuchiwanie), wartość `true` → pusty atrybut, `null/false` → pominięcie.
- `icon(name)` — ikony: `back`, `help`, `soundOff`, `soundOn`, `tune`.
- `toast(text)` — powiadomienie na 1,6 s.
- `muteButton()` — przycisk wyciszenia z `aria-pressed` i `dispose()`.
- **Modal** — `openModal({title, body, buttons, className, onClose})`, `closeModal()`, `isModalOpen()`:
  - Otwarcie dodaje wpis historii `history.pushState({mgModal:true})`. Systemowy „Wstecz” (popstate) zamyka okno zamiast opuszczać grę.
  - Zamknięcie z interfejsu wywołuje `history.back()`; licznik `ignorePops` sprawia, że wywołany tym `popstate` jest ignorowany.
  - Otwarcie okna, gdy inne jest otwarte, przejmuje jego wpis historii (bez dokładania nowego).
  - Przyciski w stopce zamykają okno, a potem wywołują `onClick`. Kliknięcie tła zamyka okno.
- **Panel ustawień** — `openSettings(game, values, onApply)`: edytuje kopię (`draft`), po każdej zmianie woła `settings.normalize(draft)` i renderuje ponownie. Sekcja **Poziom** podświetla poziom, którego `values` są w całości zgodne z draftem (`findLevel`); brak zgodności → notka „Własne ustawienia”. „Zastosuj” → `onApply(draft)`.
- **Ekran gry** — `createGameScreen(game, {onBack, onOpenSettings})` zwraca obiekt `shell` (patrz 5.2).
- **Komunikat (`setStatus`)** — wspólny dla wszystkich gier, bo pole `.status` jest częścią ekranu gry (3.2). `setStatus(title, detail, tone)` wpisuje nagłówek i podtytuł, ustawia `data-tone` i klasę `is-empty` (oba teksty puste). Nie ma automatycznego zmniejszania czcionki — teksty komunikatów są pisane tak, by nagłówek zajmował 1 wiersz, a podtytuł najwyżej 2 wiersze już przy szerokości ekranu 320 px (sprawdza to test, rozdz. 7). Zasady pisania komunikatów:
  - nagłówek — krótki stan (najwyżej ok. 24 znaki), np. „Twoja kolej”, „Poprawnie”, „Spróbuj ponownie”, „Zadanie ukończone”;
  - podtytuł — instrukcja lub szczegół z wartościami dynamicznymi (najwyżej ok. 60 znaków), np. „Powtórz 5 elementów.”, „Połączono 2 z 6 par.”; bez powtarzania informacji widocznych gdzie indziej (nazwa gry, pasek ustawień);
  - bez ocen gracza, spokojny ton; dłuższe wyjaśnienia — w zasadach gry („?”).
- **Zabezpieczenie dotknięć po szybkim przeciągnięciu** — `installTapFallback(root)` (instalowane w każdym ekranie gry):
  - Problem: Chrome na Androidzie traktuje oderwanie palca w ruchu (np. szybkie rysowanie w Flow Free) jako „rzut” (fling); następne dotknięcie tylko go zatrzymuje i **nie generuje `click`**. Zweryfikowane w emulacji: ruchy co 8 ms i natychmiastowe oderwanie → pierwszy tap w przycisk bez kliknięcia; z zatrzymaniem palca przed oderwaniem — zawsze działa.
  - Rozwiązanie: dla `pointerType !== 'mouse'` zapamiętywany jest przycisk z `pointerdown`. Na `pointerup` — jeśli palec przesunął się < 12 px i nadal jest nad przyciskiem — czekamy 120 ms; gdy `click` nie nadszedł, wywołujemy `btn.click()`. Spóźniony zaufany `click` (`isTrusted`) w ciągu 700 ms jest blokowany (`stopImmediatePropagation`), więc przycisk nigdy nie zadziała podwójnie.
  - Pomijane są elementy z atrybutem `data-no-tap-fallback` (pola Simon, które reagują na `pointerdown`) oraz elementy poza ekranem gry (menu, modale).

---

## 5. Aplikacja (js/app.js)

### 5.1. Routing

- Adres `#/` lub pusty → menu; `#/<id>` → gra. Obsługa w `hashchange` → `route()`.
- `route()`: zamyka ewentualny modal, sprząta bieżącą grę (`instance.destroy()`, `shell.dispose()`), czyści `#app`, przewija na górę, renderuje menu lub grę.
- Przycisk „←” w grze: jeśli do gry weszło się z menu (`cameFromMenu`), wykonuje `history.back()` (spójne z przyciskiem „Wstecz” telefonu); przy wejściu bezpośrednio z linku — `location.replace('#/')`.
- `MG.app.current` — `{game, shell, instance}` bieżącej gry (do diagnostyki i testów); `MG.app.restart()`.

### 5.2. Kontrakt gry

Każdy plik gry wywołuje:

```js
MG.registerGame({
  id: 'simon',                 // część adresu #/simon i klasa .game-simon
  title: 'Simon',              // nazwa (angielska)
  subtitle: 'Pamięć sekwencji',// podtytuł (polski)
  short: '…',                  // opis w menu
  accent: '#35c46a',           // kolor akcentu karty w menu (--card-accent)
  icon: '<svg …>',             // ikona 48×48 w menu
  help: '<p>…</p>',            // HTML okna „Zasady”
  settings: {
    levels: [{ id, label, hint, values: {…} }],   // poziomy = częściowe zestawy wartości
    fields: [                                     // pozostałe opcje
      { id, label, type: 'choice', options: [{value, label, hint}] | fn(values), hint, visible: fn(values) },
      { id, label, type: 'stepper', min, max /* liczby lub fn(values) */, format: fn(n) }
    ],
    defaults: { … },          // komplet wartości startowych = wartości poziomu „Średni” (id: medium) + pozostałe opcje
    normalize: fn(values),    // opcjonalnie: korekta wartości zależnych (np. max liczby pól)
    summary: fn(values)       // tekst na pasku ustawień (po nazwie poziomu)
  },
  mount: function (shell, values) { … return { destroy?, …gettery diagnostyczne }; }
});
```

`label` pola może być funkcją `values → string`. `mount` jest wywoływane przy każdym (re)starcie gry; przed nim `app.js` wywołuje `instance.destroy()` poprzedniej instancji i `shell.reset()`.

Obiekt `shell`:

| Właściwość | Opis |
|---|---|
| `board` | kontener planszy (czyszczony przy restarcie, łącznie z klasami i stylem inline) |
| `setStatus(title, detail, tone)` | komunikat: nagłówek, podtytuł (może być pusty) i `tone`: `info`, `go`, `ok`, `warn`; wywołanie bez argumentów czyści pole |
| `setActions([{id, label, onClick, primary, disabled, className}])` | przyciski pod planszą; zwraca `{id: element}` |
| `timers` | `createTimers()` — anulowane przy restarcie i wyjściu |
| `values` | bieżące ustawienia (ten sam obiekt co w pamięci sesji) |
| `updateSummary()` | odświeża opis na pasku ustawień |
| `showHelp()` | otwiera zasady gry |

### 5.3. Pamięć sesji

`sessionSettings[id]` (zwykły obiekt w pamięci) przechowuje wartości przekazane do `startGame`. Gra może je zmieniać (np. Number Memory „+1 cyfra” zwiększa `values.length`) — zmiana przetrwa przejście do innej gry, ale nie odświeżenie strony. Wartości domyślne są zawsze kopiowane (`Object.assign({}, defaults)`), więc nie ulegają modyfikacji.

### 5.4. Service worker i manifest

- `sw.js` rejestrowany tylko przy `http(s):` (przy `file://` pomijany).
- `install`: `cache.addAll(APP_FILES)` + `skipWaiting()`; `activate`: usunięcie innych wersji cache + `clients.claim()`.
- `fetch` (tylko GET z tego samego originu): **najpierw sieć** z `cache: 'no-cache'` (przeglądarka zawsze pyta serwer o zmiany — GitHub Pages wysyła `Cache-Control: max-age=600`, więc bez tego przez 10 minut po wdrożeniu widać by było starą wersję); żądania nawigacji pobierane są po adresie (`fetch(req.url, …)`), bo żądania o trybie `navigate` nie da się skopiować z nowymi opcjami. Odpowiedź jest kopiowana do cache, a stronie zwracana z nagłówkiem `Cache-Control: no-cache` (`revalidateEachTime`) — inaczej Chrome przy odświeżeniu brałby CSS/JS z pamięci karty, w ogóle nie pytając service workera. Przy braku sieci — `caches.match(req, {ignoreSearch:true})`, a w ostateczności `index.html`.
- **Przy dodaniu pliku do aplikacji** trzeba dopisać go do `APP_FILES` i zwiększyć `CACHE_NAME` (`memory-games-vN`).

### 5.5. Automatyczna aktualizacja

Aplikacja zainstalowana na ekranie głównym nie ma przycisku odświeżania, a dotknięcie jej ikony zwykle przywraca już otwartą stronę. Dlatego `app.js`:

1. przy starcie pobiera „znacznik wersji” — `HEAD index.html` z `cache: 'no-store'`, nagłówek `Last-Modified` (GitHub Pages ustawia go na czas wdrożenia; zapasowo `ETag`);
2. przy każdym `visibilitychange` → `visible` (powrót do aplikacji) pobiera znacznik ponownie;
3. gdy znacznik się zmienił (`updateReady`), wywołuje `location.reload()` — od razu, jeśli gracz jest w menu i nie ma otwartego okna, a w trakcie gry dopiero po powrocie do menu (`applyUpdateIfIdle()` w `route()`).

Bez internetu, przy otwarciu z pliku (`file://`) lub gdy serwer nie wysyła nagłówków — sprawdzanie jest pomijane. Przeładowanie zeruje ustawienia z bieżącej sesji (zgodnie z zasadą braku zapisu).

Przejście ze starszej wersji (service worker `memory-games-v2` i wcześniejsze, bez tego mechanizmu) wymaga jednorazowego zamknięcia i ponownego otwarcia aplikacji.
- `manifest.webmanifest`: `name` i `short_name` „Gry Pamięciowe” (nazwa pod ikoną skrótu na Androidzie), `display: standalone`, `orientation: portrait`, `start_url: ./index.html`, `scope: ./`, kolory `#0f1530` / `#121a33`, ikony 192/512/maskable/SVG.

---

## 6. Gry — logika i algorytmy

Wszystkie gry startują na poziomie **Średni** (`defaults` = wartości poziomu `medium`; pilnuje tego test). Wszystkie gry: brak punktacji i liczników prób, brak limitu czasu odpowiedzi, pomyłka kończy co najwyżej bieżącą próbę, a gracz sam wybiera, co dalej. Gettery zwracane przez `mount` służą wyłącznie diagnostyce/testom.

### 6.1. Simon (`simon.js`)

- **Pola:** `PADS` (9 definicji kolor + kształt): zielony `#35c46a`/trójkąt, czerwony `#ef5350`/koło, żółty `#f6c636`/kwadrat, niebieski `#3f8cff`/romb, fioletowy `#a66bff`/gwiazda, pomarańczowy `#ff8a3d`/krzyżyk, turkusowy `#27c9cf`/sześciokąt, różowy `#ff6fae`/serce, biały `#dfe4f2`/pięciokąt. Układ: 4 → 2 × 2 (zewnętrzne narożniki `border-radius: 100%` jak w okrągłym Simonie), 6 → 2 × 3 (plansza 72% szerokości), 9 → 3 × 3.
- **Tempo** (`TEMPO`): świecenie/przerwa: 700/300, 600/250, 500/200, 400/180, 350/150 ms.
- **Poziomy:** Wprowadzający 4 pola/3/bardzo wolne; Łatwy 4/5/wolne; Średni 6/7/średnie; Trudny 9/10/szybkie; Zaawansowany 9/14/bardzo szybkie. Domyślnie: Średni, tryb narastający, kolejność zwykła, sprawdzanie po każdym dotknięciu.
- **Stan:** `seq` (pełna sekwencja, powtórzenia dozwolone), `shownLen` (narastająca: 1..length; niezależne: length), `answer`, `phase` (`idle | showing | input | result`).
- **Prezentacja:** 900 ms „Przygotuj się”, potem dla każdego elementu `flash(on)` i `sleep(on + gap)` — przerwa gwarantuje rozróżnienie powtórzeń; 150 ms przed fazą odpowiedzi. Plansza ma klasę `is-locked` w czasie pokazu.
- **Odpowiedź oczekiwana:** `seq.slice(0, shownLen)`, odwrócona przy „Od końca”.
- **Sprawdzanie „po każdym”:** porównanie bieżącego indeksu; błąd → `fail()`. **„Po całej”:** maks. `shownLen` wskazań, przyciski Cofnij/Sprawdź/Pokaż ponownie.
- **Sukces w trybie narastającym:** jeśli `shownLen < length` → komunikat, 1300 ms, `shownLen++`, nowa prezentacja; inaczej „Zadanie ukończone”.
- **Wejście:** `pointerdown` (natychmiastowe rozświetlenie), `click` z `detail === 0` (klawiatura). Pola mają `data-no-tap-fallback`.
- **CSS:** pole w spoczynku `opacity: .38`; `.lit` → `opacity: 1`, `scale(1.03)`, biała obwódka 3 px i poświata w kolorze pola.

### 6.2. Memory (`memory.js`)

- **Rozmiary** (`SIZES`): 2×3, 3×4, 4×4, 4×6, 6×6, 6×8 (kolumny × wiersze). Poziomy: Wprowadzający…Bardzo trudny w tej kolejności. Domyślnie 4×4 (Średni).
- **Zestawy:** `cards` — klasyczne karty do gry (domyślny; opis niżej), `LETTERS` (`ABCDEFGHJKMNOPQRSTUVWXYZ` — bez I i L; awers: wielka dla `copy 0`, mała dla `copy 1`), `SIMILAR` (24 SVG: 8 strzałek co 45°, kwadrat/koło/romb z 1–4 kropkami, trójkąt z 1–4 kropkami; jeden kolor `#2a3f9e`).
- **Karty do gry:** talia `DECK_SIZE` = 52 (`SUITS` × `RANKS`; indeks karty = kolor · 13 + wartość; kolory: kier, karo, pik, trefl; wartości A, 2–10, J, Q, K). Na planszę losowane jest `pairCount` (maks. 24) różnych kart, każda dwa razy — talia wystarcza z zapasem. `cardFaceHtml(i)` zwraca dwa warianty awersu:
  - `svg.pc-full` (viewBox 100 × 140): narożniki z wartością (`<text>`, „10” ściśnięte `textLength`) i symbolem koloru, powtórzone w prawym dolnym rogu obrócone o 180°; środek — as: jeden symbol 46 jednostek; 2–10: klasyczne układy symboli `PIPS` (kolumny x = 32/50/68, wiersze y = 30…110, symbole w dolnej połowie odwrócone); figury J/Q/K: ramka 54 × 102 z jasnym tłem, korona (K ostra, Q z kulkami, J bez), duża litera i symbol koloru;
  - `span.pc-compact`: duża wartość i symbol koloru (wyświetlany zamiast pełnego awersu, gdy karta ma szerokość < 70 px — zapytanie `@container` w CSS).
  Symbole kolorów to własne ścieżki SVG w polu 0..100 (bez znaków Unicode, które Android mógłby pokazać jako emoji). Kolory: czerwony `#c62828` (kier, karo), czarny `#1d2230` (pik, trefl). `cardName(i)` daje opis dla czytników ekranu („10 kier”, „as pik”) dodawany do `aria-label` odkrytej karty.
- **Układ:** `layout` = potasowana talia `{pair, copy}`. „Ten sam układ” wywołuje `build()` bez `newLayout()`.
- **Stan:** `first`, `second`, `lock`, `waitManual`, `found`, `previewing`. Reguły: ignorowane są dotknięcia odnalezionych kart i ponowne dotknięcie pierwszej karty; przy `lock` nie można odkryć trzeciej. Para → po 250 ms klasy `found` (+ `removed` w wariancie „znikają”). Różne → `timers.after(hide, coverPair)` lub tryb ręczny (`wait-manual`: dowolne dotknięcie karty tylko zakrywa parę).
- **Podgląd:** wszystkie karty `flipped` przez `preview` ms.
- **CSS:** karty w proporcjach 5 : 7 (`aspect-ratio: 5 / 7`, `--card-ratio: 1.4`; szerokość planszy = `min(94vw, 560px, (100dvh − chrome) · cols / (rows · 1,4))`); odwracanie 3D (`perspective: 700px`, `rotateY(180deg)`, `backface-visibility: hidden`, 0,32 s); zaokrąglenie `10% / 7.14%`; rewers — jasna ramka `#f3f1ea` i granatowa kratka `#2c4596` (dwa `repeating-linear-gradient` ±45°, `::before` z `inset: 5% 7%`); awers kart do gry `#fffdf8` z ramką `#cfc8b8`, pozostałych zestawów `#f5f2ea`; litery `56cqmin`, symbole SVG 72%; wersja uproszczona: wartość `min(52cqw, 36cqh)`, symbol `min(54cqw, 36cqh)`.

### 6.3. Lights Out (`lights-out.js`)

- **Reguła:** `crossOf(i, n)` — pole i sąsiedzi N/S/W/E bez zawijania.
- **Generowanie:** od stanu docelowego (wszystko 0 albo 1 dla „Lights On”) wykonywane są losowe dotknięcia: `simple` 1–2 różne pola, `mixed` 3…max(4, n+1) różnych pól, `random` — każde pole z prawdopodobieństwem 0,5. Wynik równy celowi jest odrzucany (do 200 prób). Gwarancja rozwiązywalności wynika z odwracalności ruchów.
- **Solver (podpowiedź):** układ `A·x = b` nad GF(2), gdzie `A[j][i] = 1`, gdy dotknięcie `i` przełącza `j` (macierz symetryczna), `b = stan XOR cel`. Eliminacja Gaussa–Jordana na `Uint8Array`, potem wyliczenie rozwiązań dla wszystkich kombinacji zmiennych swobodnych (dla 4×4 jest ich 4, dla 5×5 — 2, maks. 2^10) i wybór rozwiązania o najmniejszej liczbie dotknięć. Podpowiedź wskazuje pierwsze pole tego rozwiązania i podaje liczbę ruchów.
- **Cofnij:** stos indeksów; cofnięcie = ponowne dotknięcie (ruch jest samoodwrotny).
- **Poziomy:** 3×3 prosty, 3×3 kilka ruchów, 4×4 kilka ruchów (Średni, domyślny), 5×5 losowy, 6×6 losowy, 7×7 losowy.
- **CSS:** zgaszone `#1d2850`; zapalone `#ffd166` z poświatą i kropką `rgba(80,55,0,.45)`; podpowiedź — pulsujący `outline` w kolorze akcentu.

### 6.4. Visual Memory (`visual-memory.js`)

- **Poziomy:** 3×3/2/4 s, 3×3/3/3 s, 4×4/5/3 s (Średni, domyślny), 5×5/8/2,5 s, 6×6/11/2 s, 7×7/16/2 s. `normalize`: liczba pól 1…n²−1.
- **Przebieg:** `present()` → 900 ms → klasy `shown` → czas pokazu (lub przycisk „Ukryj wzór”) → `hidePattern()` → faza `input`.
- **Tryb „całość”:** zaznaczanie/odznaczanie (maks. `count`), „Sprawdź” aktywny przy `selected.size === count`. Ocena: `hit` (zaznaczone i we wzorze), `miss` (zaznaczone, spoza wzoru), `missed` (we wzorze, niezaznaczone). Poprawnie ⇔ zbiory równe.
- **Tryb „od razu”:** każde dotknięcie → `hit` lub `miss`; koniec po odnalezieniu wszystkich.
- **CSS:** `shown` `#a9bdff`; `selected` `#4c68d8` + biała obwódka wewnętrzna; `hit` zielone + „✓”; `miss` `--danger` + „✗”; `missed` przerywany `outline` zielony.

### 6.5. Chimp Test (`chimp-test.js`)

- **Poziomy:** 3×3/3, 4×4/4, 5×5/6 (Średni, domyślny), 6×6/8, 6×6/10, 7×7/12 (rozmiar planszy/liczba znaczników).
- **Rozmieszczenie (`place`):** losowe pola z odstępami — najpierw bez sąsiedztwa w 8 kierunkach, potem w 4, na końcu bez ograniczeń (po 60 prób na tryb).
- **Kolejność:** `orderList()` = `[0..count-1]` lub odwrócona; etykieta `k+1` albo litera `A…`.
- **Fazy:** `preview` (liczby widoczne; tryb „po dotknięciu pierwszej” — dotknięcie innego znacznika wyświetla przypomnienie) → `input` (pozostałe znaczniki `covered`) → `result`. W trybie czasowym wszystkie znaczniki zakrywają się po 3/5 s.
- **Pomyłka:** tryb „koniec próby” — odsłonięcie wszystkich (`revealed`), dotknięty `wrong`, oczekiwany `expected`; tryb „graj dalej” — animacja `shake`, kontynuacja.
- **CSS:** znacznik `#f2ecff`/tekst `#2b1f52` (`52cqmin`), zakryty `#c08bff`, wskazany — jak puste pole, `wrong` `--danger`, `expected` przerywany zielony `outline`.

### 6.6. Odd One Out (`odd-one-out.js`)

- **Poziomy:** plansze 3×3, 4×4, 5×5 (Średni, domyślny), 6×6, 8×8; rodzaj różnicy „zgodny z poziomem” (`auto`).
- **Rodzaje różnic** (`TYPES`, każdy `make(subtle)` → `{common, odd, explain, hint}` jako fragmenty SVG 0..100):
  `shape` (dwa różne kształty z `BOLD_SHAPES`), `direction` (strzałka obrócona o 90/180/270°, subtelnie ±45°), `fill` (kontur vs wypełnienie), `color` (pary kontrastowe niebieski/pomarańczowy itp.; subtelnie ten sam odcień HSL z jasnością 58% vs 73% lub 44%), `size` (skala 0,68, subtelnie 0,84), `dots` (kwadrat z 1 vs 2 kropkami, subtelnie 3 vs 4), `mirror` (asymetryczna figura i jej odbicie, wspólny obrót), `rotate` (obrót ±90° asymetrycznej figury), `detail` (okrąg z kreską vs bez), `letters` (pary znaków O/Q, E/F, P/R, C/G, b/d, p/q, M/N, 3/8, 5/6, V/Y, U/V, I/T), `gap` (pierścień Landolta — przerwa 48° w innym kierunku; subtelnie 45°/90°).
- Figury asymetryczne (`ASYM`): „F”, „L”, „flaga”, „Z” — żadna nie ma symetrii obrotowej 90°, więc obrót i odbicie zawsze dają inny obraz.
- **Dobór do poziomu** (`AUTO_SETS` wg rozmiaru planszy): 3 → kształt; 4 → kierunek, wypełnienie, kolor, wielkość, kształt; 5 → obrót, odbicie, kropki, detal, kierunek; 6 → znaki, pierścień, kropki, odbicie; 7 → j.w. + obrót; 8 → kierunek, kolor, wielkość, pierścień, znaki. `subtle = size ≥ 8` (oraz kropki 3/4 od 6×6). Kolor bazowy losowany z palety `COLORS`.
- **Przebieg:** błąd → `shake` + komunikat; trafienie → `found` + wyjaśnienie; „Pokaż rozwiązanie” → `revealed` + wyjaśnienie; po rozwiązaniu pozostałe pola mają `opacity: .55`.

### 6.7. Number Memory (`number-memory.js`)

- **Ciąg:** `digits` jako tekst (cyfry 0–9 z powtórzeniami, zero na początku dozwolone).
- **Czas „Dopasowany”** (`autoTime`): ≤3 → 4 s, ≤5 → 5 s, ≤7 → 6 s, ≤10 → 8 s, ≤14 → 10 s, więcej → 15 s.
- **Poziomy:** długość 3, 5, 7 (Średni, domyślny), 9, 12, 17. Opcja czasu jest ukryta przy pokazie „cyfra po cyfrze” (1000 ms cyfra + 250 ms przerwy; przy grupowaniu po ostatniej cyfrze grupy 700 ms).
- **Grupowanie** (`values.group`: `0` brak, `2`, `3` — domyślnie, `4`; `normalize` zamienia inne wartości na 3): `layoutOf(len)` dzieli pozycje na wiersze i grupy `[[[od, do], …], …]` — grupy po `g` cyfr od lewej, w wierszu tyle całych grup, ile mieści się w 10,5 „znaku” (cyfra = 1, odstęp między grupami = 0,75): po 2 → 4 grupy (8 cyfr), po 3 → 3 (9), po 4 → 2 (8); bez grupowania — wiersze po 10 cyfr. `grouped(len, cls, item, flat)` buduje z tego elementy `.nm-line` > `.nm-group` (pokaz, wynik poprawny, pola odpowiedzi); `flat` — same grupy bez wierszy, zawijane przez `flex-wrap` (porównanie; bez grupowania porównanie to jeden napis łamany `word-break: break-all`). `setWidthVar()` ustawia na planszy `--chars` (szerokość najdłuższego wiersza w znakach) i `--lines` (liczba wierszy).
- **Wpisywanie:** własna klawiatura 3 × 4 (`1–9`, `⌫`, `0`, `Wyczyść`) + obsługa klawiatury fizycznej (`keydown`: cyfry, Backspace, Enter, strzałki ←/→ przesuwają kursor; usuwana w `destroy`). Odpowiedź to tablica `answer` (`''` = puste pole) i kursor `pos` (`length` = brak kursora). Cyfra trafia na `pos`, potem kursor przechodzi do `firstEmpty(pos + 1)` (pierwsze puste pole za kursorem, potem od początku). Pola odpowiedzi to przyciski `.nm-slot`: dotknięcie ustawia `pos` na tym polu (ponowne dotknięcie tego samego — powrót do `firstEmpty(0)`); jeśli pole jest wypełnione, kolejna cyfra je zastępuje bez ruszania pozostałych (komunikat „Popraw cyfrę”). `⌫`: wypełnione pole pod kursorem → czyści je; puste → czyści ostatnią wypełnioną pozycję przed kursorem i przenosi tam kursor. Brak automatycznego zatwierdzania.
- **Sprawdzenie:** niepełna odpowiedź (puste pola, także w środku) → komunikat o liczbie brakujących cyfr (bez oceny); pełna → porównanie z `expected()` (odwrócony ciąg w trybie „Wstecz”). Błąd → dwa wiersze (oryginał i odpowiedź) z pozycjami różniącymi się w klasie `diff`.
- **+1 cyfra:** `values.length++`, `setWidthVar()` i aktualizacja paska ustawień (zmiana trafia do pamięci sesji).
- **Widok wyniku:** po „Sprawdź” (`setResultView(true)`) plansza dostaje `min-height` równe bieżącej wysokości i klasę `is-result`: nieaktywna klawiatura jest ukryta, a pole wyniku (`flex: 1`) zajmuje jej miejsce. Wysokość planszy się nie zmienia, a porównanie 2 × 20 cyfr mieści się bez wypychania przycisków poza ekran. Nowy pokaz (`present`) przywraca klawiaturę.
- **Instancja (dla testów):** `digits`, `answer` (wpisane cyfry jako tekst), `cursor`, `phase`.
- **CSS:** rozmiar cyfr `min(60px, 84vw / (chars · 0,72), 88px / lines)` — ostatni składnik mieści wszystkie wiersze we wnętrzu pola o wysokości 132 px (np. 3 wiersze przy 20 cyfrach w grupach), więc przyciski nie wypadają poza ekran; odstęp między grupami 0,5 em. Pola odpowiedzi `min(40px, 82vw/chars − 5px, (102px − (lines − 1)·6px) / (lines · 1,3))`, odstęp w grupie 5 px, między grupami 12 px; `::after` z `inset: -3px` poszerza strefę dotyku na odstępy. Pole z kursorem: `.current` (jaśniejsze tło); wypełnione z kursorem (poprawa): dodatkowo obwódka `--accent`.

### 6.8. Flow Free (`flow-free.js`)

- **Generator:**
  1. `hamiltonianPath(n)` — ścieżka wężykiem przez całą siatkę, następnie `3000 + 60·n²` ruchów **backbite**: losowo wybrany koniec ścieżki łączy się z losowym sąsiadem (innym niż poprzednik); powstała pętla jest rozcinana przez odwrócenie odcinka za tym sąsiadem. Tablica `pos` przechowuje indeksy pól na ścieżce.
  2. `cut(path, k, minLen)` — podział na `k` odcinków o długości ≥ 3 (lub ≥ 2, gdy pól jest mało); nadwyżka rozdzielana losowymi porcjami 1–3.
  3. Odrzucane są podziały, w których końce pary sąsiadują ze sobą (do 60 ścieżek × 8 podziałów).
  Końce odcinków to punkty par; odcinki razem pokrywają planszę, więc rozwiązanie zawsze istnieje. Akceptowane jest każde rozwiązanie zgodne z regułami.
- **Poziomy:** 4×4/3 pary, 5×5/5, 6×6/6 (Średni, domyślny), 7×7/8, 8×8/10, 9×9/12. Maks. par: `min(12, ⌊n²/3⌋)`.
- **Stan:** `ends[p] = [a, b]`, `endAt[cell]`, `paths[p]` (lista pól od punktu startowego), `undoStack` (migawki, maks. 200).
- **Dotyk (pointer events + `setPointerCapture`):**
  - `pointerdown` na punkcie → nowa trasa `[punkt]` (stara usuwana); na środku trasy → ucięcie za tym polem; na pustym polu → nic.
  - `pointermove` → pole pod palcem; jeśli leży na własnej trasie — skrócenie do niego; w przeciwnym razie kroki pole po polu w stronę palca (najpierw oś o większej odległości, przy blokadzie druga oś). `stepTo` blokuje: pole niesąsiednie, przedłużanie trasy już zakończonej, cudzy punkt, cudzą trasę.
  - `pointerup`/`pointercancel` → trasa o długości 1 jest usuwana (dotknięcie punktu = usunięcie trasy); migawka trafia na stos cofania tylko przy rzeczywistej zmianie.
- **Ukończenie:** para połączona ⇔ trasa zaczyna się w jednym i kończy w drugim punkcie pary. Klasyczny: wszystkie połączone i wszystkie pola zajęte; uproszczony: wszystkie połączone. Komunikat pośredni: „Wszystkie pary są połączone. Wypełnij pozostałe pola.”
- **Rysowanie (SVG, pole = 100 jednostek):** prostokąty pól (`fill="#1a2450"` lub kolor trasy z `fill-opacity: .22` — jako atrybuty, bo reguła CSS `fill` nadpisałaby je), `polyline` tras (grubość 34, zaokrąglone), punkty (r = 34) z numerem pary (36 px, `#10162b`); połączone punkty mają białą obwódkę. 12 kolorów: `#ef5350, #3f8cff, #35c46a, #f6c636, #ff8a3d, #27c9cf, #ff6fae, #a66bff, #c48a5a, #e8ecf8, #a8e05f, #8f9bb3`.

### 6.9. Water Sort (`water-sort.js`)

Specyfikacja: `Water_Sort_Puzzle_dokumentacja.md` (wariant klasyczny). Nazwa w menu „Water Sort” (pełna „Water Sort Puzzle” nie mieści się w nagłówku ekranu gry przy szerokości 320 px), podtytuł „Sortowanie kolorów”, akcent `#4fc3f7`.

- **Reguły:** fiolki mają stałe miejsca i jednakową pojemność `cap`; każdego koloru jest dokładnie `cap` jednostek; na starcie 2 lub 3 puste fiolki. Ruch = wybór źródła, potem celu. Cel musi mieć wolne miejsce i być pusty albo mieć na wierzchu ten sam kolor; przelewa się `min(górna jednolita grupa źródła, wolne miejsce celu)`. Ukończenie: każda niepusta fiolka pełna i jednokolorowa (pozostałe puste). Brak punktów, limitu ruchów i czasu.
- **Stan:** tablica napisów — fiolka to napis od dna do wierzchu, jeden znak = jedna jednostka (`'a'` + numer koloru). Funkcje czyste: `uniform(t)`, `topGroup(t)` (rozmiar górnej grupy), `isSolved(s, cap)`, `check(s, cap, i, j)` → `{ok: true, n}` albo `{ok: false, why: 'empty' | 'full' | 'color'}`, `apply(s, i, j, n)` (nowa tablica), `anyMove(s, cap)`. Udostępnione w definicji gry jako `logic: {solve, generate, isSolved, check, apply}` (używa ich test; `app.js` to pole ignoruje).
- **Solver** `solve(start, cap, limit)`: iteracyjne przeszukiwanie w głąb ze zbiorem odwiedzonych stanów w postaci kanonicznej (fiolki posortowane i złączone `|` — kolejność fiolek nie wpływa na rozwiązywalność). Ruchy (`solverMoves`) bez ruchów jałowych: pomijane są ukończone fiolki, przelewanie jednolitej fiolki do pustej i równoważne puste cele (tylko pierwsza pusta fiolka); kolejność wg oceny: `2` za cel z tym samym kolorem, `+2` gdy cel jest jednolity, `+1` gdy przelewa się całą górną grupę, `+3` gdy cel staje się ukończony; pusty cel = `0`. Wynik `{path: [[z, do], …] | null, exhausted}` — `exhausted: true` oznacza przeszukanie wszystkich osiągalnych stanów bez rozwiązania (pewny brak wyjścia), `path: null` bez `exhausted` — przekroczony limit węzłów.
- **Generator** `generate(colors, cap, empty)`: do 400 prób — tasowanie wszystkich jednostek (`U.shuffle`), podział na `colors` pełnych fiolek; odrzucane są układy z fiolką już jednolitą; dopisanie `empty` pustych fiolek; akceptacja tylko, gdy solver (limit 60 000 węzłów) znajdzie rozwiązanie. `start` powtarza wywołanie aż do skutku (w praktyce 1–kilka prób, ≤ 12 ms także dla 12 kolorów × pojemność 6).
- **Poziomy:** Wprowadzający 3 kolory / pojemność 3, Łatwy 4/4, Średni 6/4 (domyślny), Trudny 8/4, Zaawansowany 11/4, Rozszerzony 8/5 — wszystkie z 2 pustymi fiolkami. Opcje: liczba kolorów (stepper 2–12), pojemność (3, 4, 5, 6), puste fiolki (2, 3), „Oznaczenia kolorów” (`symbols`: `off` / `on`), „Wskazywanie możliwych celów” (`targets`: `off` / `on`). `defaults`: `{colors: 6, capacity: 4, empty: 2, symbols: 'off', targets: 'off'}`. Pasek ustawień: „6 kolorów · 8 fiolek” (+ „· pojemność N”, gdy ≠ 4).
- **Kolory** (12, z nazwą do opisu dostępności i symbolem): czerwony `#e53935` (koło), niebieski `#1e88e5` (kwadrat), zielony `#43a047` (trójkąt), żółty `#fdd835` (gwiazda), fioletowy `#8e24aa` (plus), pomarańczowy `#fb8c00` (romb), różowy `#f06292` (serce), turkusowy `#26c6da` (sześciokąt), brązowy `#8d6e63` (pierścień), oliwkowy `#c0ca33` (krzyżyk), szary `#b0bec5` (dwa paski), biały `#f5f5f5` (pięciokąt). Pierścień, krzyżyk i paski są zdefiniowane w `EXTRA_SHAPES`, pozostałe pochodzą z `MG.shapes.inner`; kolor symbolu (`ink`) dobrany do kontrastu z płynem.
- **Plansza:** do 7 fiolek w jednym rzędzie, powyżej — `ceil(n/2)` w rzędzie (2 rzędy). Fiolka to przycisk `.ws-tube` z `.ws-glass` (jednostki `.ws-unit` z `--c`) i numerem `.ws-num`. `aria-label`: numer, kolory od dołu, liczba wolnych miejsc, „ukończona”, „wybrana”; `aria-pressed` dla wybranej.
- **Wybór i ruch:** dotknięcie pustej fiolki bez źródła → „Ta fiolka jest pusta”; wybór źródła → „Wybrano fiolkę N”; ponowne dotknięcie źródła → anulowanie; niedozwolony cel → plansza bez zmian, źródło zostaje wybrane, komunikat „Ruch niemożliwy” (ton `info`; „Brak wolnego miejsca w fiolce N.” albo „Kolory górnych warstw są różne.”). Po ruchu: „Zadanie ukończone” (fiolki zablokowane, „Nowe zadanie” wyróżnione), „Brak możliwych ruchów” (gdy `anyMove` = fałsz), „Kolor posortowany” (cel stał się ukończony) albo komunikat bazowy „Posortuj kolory”. Dolane jednostki dostają klasę `ws-in` (animacja przezroczystości).
- **Cofanie:** `history` — stos poprzednich stanów (bez limitu; stan jest niezmienny, więc wystarcza referencja). „Rozpocznij od nowa” przywraca `initial`, „Nowe zadanie” generuje nowy układ.
- **Podpowiedź:** pierwszy ruch rozwiązania (solver, limit 150 000 węzłów). Rozwiązanie jest zapamiętywane jako plan `{states, moves}` (kolejne układy na drodze do celu); dopóki bieżący układ leży na tej drodze (także po cofnięciu), podpowiedź bierze ruch z planu — dzięki temu podążanie za podpowiedziami zawsze kończy zadanie (ponowne liczenie od zera mogłoby wskazywać ruchy z różnych rozwiązań i krążyć). Gdy solver wyczerpie przestrzeń stanów: „Bez wyjścia” z liczbą ruchów do cofnięcia (najbliższy stan w `history`, z którego istnieje rozwiązanie) albo „Rozpocznij od nowa.”; gdy przekroczy limit — „Brak podpowiedzi”. Fiolki wskazane w podpowiedzi mają klasy `hint-from` / `hint-to`.
- **Instancja (dla testów):** `tubes`, `initial`, `selected`, `solved`, `hint`, `plan()` (ścieżka rozwiązania z bieżącego układu albo `null`).
- **CSS** (`--per-row`, `--rows`, `--cap` ustawia JS): `--slot = board-size / per-row`, szerokość fiolki `--tube-w = min(56px, slot · 0,68)`, wysokość jednostki `--unit = min(tube-w · 0,8, (board-size − (rows − 1) · 10px) / rows / (cap + 2,2))`; szkło: wysokość `cap · unit + 5px`, `flex-direction: column-reverse` (pierwsza jednostka na dnie), zaokrąglone dno. Fiolka ma 18 px wolnego miejsca u góry na uniesienie i znacznik podpowiedzi. Stany: `.selected` (szkło `translateY(−12px)`, ramka `--accent`), `.can-drop` (ramka przerywana), `.done` (ramka `--ok` i „ ✓” przy numerze), `.hint-from` / `.hint-to` (pulsująca ramka i plakietka „z” / „do” w `::before`).

---

## 7. Testy

`tests/e2e-android.js` — skrypt Node.js (Playwright + Chromium), uruchamiany poleceniem `node tests/e2e-android.js`. Sam uruchamia serwer plików na wolnym porcie i emuluje **Pixel 7** (Chrome na Androidzie, ekran dotykowy). Sprawdza m.in.:

- menu (9 gier, tytuł „Gry Pamięciowe” w stronie i manifeście, domyślne wyciszenie, brak poziomego przewijania);
- domyślny poziom „Średni” w każdej grze (tekst paska ustawień w świeżej sesji);
- każdą grę: poprawne rozwiązanie i pomyłkę (stan gry odczytywany przez `MG.app.current.instance`);
- dźwięk: brak `AudioContext` przy wyciszeniu, utworzenie po włączeniu, zamknięcie po ponownym wyciszeniu (konstruktor podmieniany skryptem `addInitScript`);
- przycisk „Wstecz” (zamyka okno zasad, wraca do menu);
- Number Memory: domyślne grupowanie po 3, podział na grupy po 3, 4 i 2 cyfry przy pokazie, w polach odpowiedzi i w porównaniu, wiersze po 10 cyfr bez grupowania; poprawa pojedynczej cyfry dotknięciem jej pola (pozostałe cyfry bez zmian) i działanie `⌫` na wybranej cyfrze;
- Flow Free z prawdziwymi zdarzeniami dotyku (`Input.dispatchTouchEvent` przez CDP; punkty dotyku z jawnym `id: 1`) — rozwiązanie na 4 poziomach, blokadę cudzej trasy i działanie „Cofnij” tuż po szybkim przeciągnięciu (regresja zabezpieczenia z 4.4);
- Water Sort (reguły przelewania liczone niezależnie w teście): generator na wszystkich poziomach (liczba fiolek i jednostek, puste fiolki, brak fiolek ukończonych na starcie, potwierdzone rozwiązanie), pusta fiolka bez źródła, anulowanie wyboru, pełny cel i niezgodny kolor (plansza bez zmian, źródło nadal wybrane), przelanie maksymalnej górnej grupy, „Cofnij” i „Rozpocznij od nowa”, rozwiązanie wyłącznie według podpowiedzi (fiolki zablokowane po ukończeniu), sytuacja bez wyjścia z poprawną liczbą ruchów do cofnięcia, symbole na każdej jednostce i wskazywanie dokładnie dozwolonych celów;
- automatyczną aktualizację (serwer testowy zmienia `Last-Modified`, powrót do aplikacji symulowany zdarzeniem `visibilitychange`): brak przeładowania bez nowej wersji i w trakcie gry, przeładowanie po powrocie do menu i od razu w menu;
- ekran 360 × 740: brak poziomego przewijania i widoczność przycisków bez przewijania;
- komunikaty i przyciski przy szerokościach 320, 360, 393 i 430 px: test rejestruje (przez `MutationObserver` i `exposeFunction`) każdy komunikat i każdy zestaw przycisków wyświetlony podczas przechodzenia gier i dokłada najdłuższe warianty z maksymalnymi wartościami dynamicznymi (np. „Wskaż elementy od końca: 15 z 16.”, „Zaznacz pola ze wzoru: 47 z 48.”) oraz komunikat z samym nagłówkiem. W każdej grze i przy każdej szerokości sprawdza: nagłówek w 1 wierszu, podtytuł w najwyżej 2 wierszach, tekst w całości wewnątrz pola i bez poziomego wylewania, wyśrodkowanie samego nagłówka, stałe rozmiary liter (17 / 14,5 px) oraz niezmienną wysokość pola i położenie planszy i przycisków. Każdy zarejestrowany zestaw przycisków gry jest wstawiany przez `shell.setActions`: napis w najwyżej 2 liniach i w całości wewnątrz przycisku (pomiar przez `Range`), stała wysokość rzędu i położenie planszy dla wszystkich zestawów, przyciski widoczne bez przewijania;
- brak błędów w konsoli.

Zrzuty ekranu: `tests/screenshots/` (ignorowane przez git). Wynik: lista PASS/FAIL i kod wyjścia 0/1.

---

## 8. Procedury

### 8.1. Dodanie nowej gry

1. `js/games/<id>.js` z wywołaniem `MG.registerGame` zgodnym z 5.2 (z poziomem `medium` o etykiecie „Średni”, którego wartości są w `defaults`).
2. `css/games/<id>.css`.
3. Dopisanie `<link>` i `<script>` w `index.html` (pozycja skryptu = miejsce w menu).
4. Dopisanie obu plików do `APP_FILES` w `sw.js` i zwiększenie `CACHE_NAME`.
5. Aktualizacja `README.md`, tej dokumentacji i testu.

### 8.2. Publikacja na GitHub Pages

Repozytorium → **Settings → Pages → Source: Deploy from a branch → main / (root)**. Adres: `https://<właściciel>.github.io/MemoryGames/`. Wszystkie ścieżki w aplikacji są względne, więc działa ona w podkatalogu.

### 8.3. Odtworzenie aplikacji 1:1

1. Utworzyć strukturę z rozdziału 2 i `index.html` zgodnie z 2.1 (tytuł i `application-name` „Gry Pamięciowe”, meta `viewport` z `viewport-fit=cover`, `theme-color #121a33`, `color-scheme dark`).
2. Zaimplementować rdzeń wg rozdziału 4 (szczególnie: timery anulowane zbiorowo, audio tworzone dopiero po wyłączeniu wyciszenia, modal z obsługą historii, zabezpieczenie dotknięć).
3. Zaimplementować `app.js` wg rozdziału 5.
4. Zaimplementować gry wg rozdziału 6 (parametry poziomów, komunikaty i algorytmy generatorów są tam podane w całości; teksty zasad i komunikatów — zob. instrukcję użytkownika).
5. Style wg rozdziału 3 i opisów CSS w rozdziale 6.
6. Ikony: `icon.svg` (zaokrąglony kwadrat `#121a33` 512×512, `rx=112`, siatka 3 × 3 pól 88 px co 106 px od (106,106), zapalone: zielone (0,0), czerwone (2,0), żółte `#ffd166` (1,1), niebieskie (1,2), pozostałe `#2b3767`), PNG 192/512 renderowane z SVG, wersja maskable — pełne tło bez zaokrągleń, grafika w 80% powierzchni.
7. Uruchomić `node tests/e2e-android.js` — wszystkie testy muszą przejść.
