/*
 * e2e-android.js — test automatyczny aplikacji w emulacji telefonu z Androidem (Chrome, Pixel 7).
 *
 * Uruchomienie (wymaga Node.js i pakietu Playwright z przeglądarką Chromium):
 *   node tests/e2e-android.js
 *
 * Skrypt sam uruchamia lokalny serwer plików na wolnym porcie, otwiera aplikację w emulowanym
 * telefonie (ekran dotykowy, mobilny Chrome) i przechodzi każdą grę: poprawne rozwiązanie,
 * pomyłkę, przyciski. Sprawdza też: brak błędów w konsoli, brak poziomego przewijania,
 * domyślne wyciszenie (brak AudioContext do czasu włączenia dźwięku), przycisk „Wstecz”.
 * Zrzuty ekranu trafiają do katalogu tests/screenshots (ignorowanego przez git).
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(__dirname, 'screenshots');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.md': 'text/markdown' };

/* ---------- Prosty serwer plików statycznych ---------- */
// Last-Modified = „czas wdrożenia” (jak na GitHub Pages); test zmienia go, symulując nową wersję
let deployTime = new Date(Date.now() - 3600e3).toUTCString();
function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Last-Modified': deployTime });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

/* ---------- Wyniki ---------- */
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || !detail ? '' : ' — ' + detail));
}

/* ---------- Pomocnicze ---------- */
const statusText = (page) => page.$eval('.status', (e) => e.textContent);
const statusTone = (page) => page.$eval('.status', (e) => e.dataset.tone);
const inst = (page, expr) => page.evaluate('(() => { const i = MG.app.current.instance; return ' + expr + '; })()');
async function tapButton(page, label) {
  const btn = page.locator('.actions button', { hasText: label }).first();
  await btn.tap();
  // Czas na ewentualne zastępcze kliknięcie (ui.js, installTapFallback — 120 ms)
  await page.waitForTimeout(200);
}
async function noOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
}
async function openGame(page, base, id) {
  await page.goto(base + '#/' + id);
  await page.waitForSelector('.game-screen');
}
// Zastosowanie poziomu trudności przez panel ustawień (jak zrobiłby to gracz)
async function chooseLevel(page, levelLabel) {
  await page.locator('.settings-btn').tap();
  await page.locator('.chips-levels .chip', { hasText: levelLabel }).first().tap();
  await page.locator('.modal-footer .btn-primary').tap();
  await page.waitForSelector('.modal-backdrop', { state: 'detached' });
}
// Zmiana pojedynczej opcji w panelu ustawień
async function chooseOption(page, settingLabel, optionLabel) {
  await page.locator('.settings-btn').tap();
  const row = page.locator('.setting', { has: page.locator('.setting-label', { hasText: settingLabel }) });
  await row.locator('.chip', { hasText: optionLabel }).first().tap();
  await page.locator('.modal-footer .btn-primary').tap();
  await page.waitForSelector('.modal-backdrop', { state: 'detached' });
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = await startServer();
  const base = 'http://127.0.0.1:' + server.address().port + '/index.html';
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, serviceWorkers: 'block' });

  // Licznik tworzonych i zamykanych kontekstów audio (weryfikacja domyślnego wyciszenia)
  await context.addInitScript(() => {
    window.__audio = { created: 0, closed: 0 };
    const Orig = window.AudioContext;
    if (Orig) {
      window.AudioContext = class extends Orig {
        constructor(...a) { super(...a); window.__audio.created++; }
        close() { window.__audio.closed++; return super.close(); }
      };
    }
  });

  // Rejestr wszystkich komunikatów (nagłówek + podtytuł) i zestawów przycisków pod planszą
  // wyświetlonych w trakcie testu — później każdy z nich jest sprawdzany na ekranach
  // o szerokości 320, 360, 393 i 430 px
  const seenStatus = new Map();
  const seenActions = new Map();   // id gry → Map(klucz → lista napisów)
  await context.exposeFunction('__recordStatus', (title, detail, tone) => {
    if (title || detail) seenStatus.set(title + '\u0000' + detail, { title, detail, tone });
  });
  await context.exposeFunction('__recordActions', (game, labels) => {
    if (!game || !labels.length) return;
    if (!seenActions.has(game)) seenActions.set(game, new Map());
    seenActions.get(game).set(labels.join('|'), labels);
  });
  await context.addInitScript(() => {
    let last = '', lastActions = '';
    new MutationObserver(() => {
      const s = document.querySelector('.status');
      if (!s) return;
      const t = s.querySelector('.status-title').textContent, d = s.querySelector('.status-detail').textContent;
      if (t + '|' + d !== last) {
        last = t + '|' + d;
        window.__recordStatus(t, d, s.dataset.tone);
      }
      const labels = [...document.querySelectorAll('.actions button')].map((b) => b.textContent);
      const game = location.hash.replace('#/', '');
      if (game + '|' + labels.join('|') !== lastActions) {
        lastActions = game + '|' + labels.join('|');
        window.__recordActions(game, labels);
      }
    }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-tone'] });
  });

  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  const cdp = await context.newCDPSession(page);

  // Przeciągnięcie palcem przez środki podanych pól planszy Flow (prawdziwe zdarzenia dotyku)
  async function touchPath(cells, n) {
    const box = await page.locator('.flow-svg').boundingBox();
    // Jawny identyfikator dotyku (id: 1) — bez niego emulacja myli ten dotyk z późniejszymi tap() Playwrighta
    const pt = (c) => ({ id: 1, x: box.x + ((c % n) + 0.5) * box.width / n, y: box.y + (Math.floor(c / n) + 0.5) * box.height / n });
    const first = pt(cells[0]);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [first] });
    for (let i = 1; i < cells.length; i++) {
      const a = pt(cells[i - 1]), b = pt(cells[i]);
      for (const t of [0.5, 1]) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }] });
      }
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(30);
  }

  try {
    /* ===== Menu ===== */
    await page.goto(base);
    await page.waitForSelector('.game-card');
    check('menu: 9 gier', (await page.$$('.game-card')).length === 9);
    check('menu: domyślnie wyciszone', (await page.getAttribute('.mute-btn', 'aria-pressed')) === 'true');
    check('menu: brak poziomego przewijania', await noOverflow(page));
    check('menu: tytuł „Gry Pamięciowe”', (await page.title()) === 'Gry Pamięciowe' && (await page.textContent('h1')) === 'Gry Pamięciowe');
    const manifest = await page.evaluate(() => fetch('manifest.webmanifest').then((r) => r.json()));
    check('manifest: nazwa skrótu „Gry Pamięciowe”', manifest.name === 'Gry Pamięciowe' && manifest.short_name === 'Gry Pamięciowe');
    await page.screenshot({ path: path.join(SHOTS, 'menu.png'), fullPage: true });
    // Każda gra startuje na poziomie „Średni” (świeża sesja, przed zmianą ustawień)
    for (const id of ['simon', 'memory', 'lights-out', 'visual-memory', 'chimp-test', 'odd-one-out', 'number-memory', 'flow-free', 'water-sort']) {
      await openGame(page, base, id);
      const summary = (await page.textContent('.settings-summary')).trim();
      check(id + ': domyślny poziom „Średni”', summary.startsWith('Średni'), summary);
    }
    await page.goto(base + '#/');
    await page.waitForSelector('.game-card');

    /* ===== Simon ===== */
    await page.locator('a[href="#/simon"]').tap();
    await page.waitForSelector('.simon-pad');
    check('simon: poziom Średni = 6 pól', (await page.$$('.simon-pad')).length === 6);
    await chooseLevel(page, 'Wprowadzający'); // tryb narastający do 3 elementów
    await tapButton(page, 'Start');
    for (let round = 1; round <= 3; round++) {
      await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 15000 });
      const seq = await inst(page, 'i.sequence');
      if (seq.length !== round) check('simon: długość rundy ' + round, false, 'jest ' + seq.length);
      for (const idx of seq) await page.locator('.simon-pad').nth(idx).tap();
    }
    await page.waitForFunction(() => document.querySelector('.status').dataset.tone === 'ok' && /ukończone/.test(document.querySelector('.status').textContent));
    check('simon: tryb narastający ukończony', true);
    await tapButton(page, 'Nowe zadanie');
    await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 15000 });
    const sq = await inst(page, 'i.sequence');
    await page.locator('.simon-pad').nth((sq[0] + 1) % 4).tap();
    check('simon: pomyłka → łagodny komunikat', (await statusTone(page)) === 'warn');
    check('simon: po pomyłce „Pokaż ponownie”', await page.locator('.actions button', { hasText: 'Pokaż ponownie' }).isVisible());
    check('simon: brak AudioContext przy wyciszeniu', (await page.evaluate(() => window.__audio.created)) === 0);
    // Tryb niezależny + sprawdzanie po całości + od końca
    await chooseOption(page, 'Tryb', 'Niezależne');
    await chooseOption(page, 'Sprawdzanie', 'Po całej sekwencji');
    await chooseOption(page, 'Kolejność', 'Od końca');
    await tapButton(page, 'Start');
    await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 15000 });
    const rev = await inst(page, 'i.sequence');
    for (const idx of rev) await page.locator('.simon-pad').nth(idx).tap();
    await tapButton(page, 'Sprawdź');
    check('simon: niezależne, od końca, sprawdzenie całości', (await statusTone(page)) === 'ok', await statusText(page));
    await page.screenshot({ path: path.join(SHOTS, 'simon.png') });

    /* ===== Dźwięk ===== */
    await page.locator('.topbar .mute-btn').tap();
    check('dźwięk: włączenie tworzy AudioContext', (await page.evaluate(() => window.__audio.created)) === 1);
    check('dźwięk: przycisk pokazuje stan włączony', (await page.getAttribute('.topbar .mute-btn', 'aria-pressed')) === 'false');
    await page.locator('.topbar .mute-btn').tap();
    check('dźwięk: wyciszenie zamyka AudioContext', (await page.evaluate(() => window.__audio.closed)) === 1);

    /* ===== Okno zasad i przycisk Wstecz ===== */
    await page.locator('.help-btn').tap();
    await page.waitForSelector('.modal');
    await page.goBack();
    await page.waitForSelector('.modal-backdrop', { state: 'detached' });
    check('wstecz: zamyka okno zasad, gra zostaje', await page.isVisible('.simon-board'));
    await page.goBack();
    await page.waitForSelector('.menu-screen');
    check('wstecz: z gry wraca do menu', true);

    /* ===== Memory ===== */
    await openGame(page, base, 'memory');
    const layout = await inst(page, 'i.layout');
    // Domyślnie klasyczne karty do gry: 8 różnych kart z talii 52, każda dwa razy
    const deck = await page.evaluate(() => ({
      faces: document.querySelectorAll('.memory-front svg.pc-full').length,
      cards: document.querySelectorAll('.memory-card').length,
      ids: MG.app.current.instance.layout
    }));
    const counts = {};
    deck.ids.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    check('memory: karty do gry (8 różnych kart z talii, każda dwa razy)',
      deck.faces === 16 && deck.cards === 16 && Object.keys(counts).length === 8 &&
      Object.values(counts).every((n) => n === 2) && deck.ids.every((id) => id >= 0 && id < 52));
    const firstPair = layout[0];
    const other = layout.findIndex((p) => p !== firstPair);
    await page.locator('.memory-card').nth(0).tap();
    await page.locator('.memory-card').nth(other).tap();
    check('memory: nietrafiona para = informacja', /nie para/.test(await statusText(page)));
    await page.waitForFunction(() => document.querySelectorAll('.memory-card.flipped').length === 0, null, { timeout: 4000 });
    check('memory: karty zakryte po czasie', true);
    const done = new Set();
    for (let i = 0; i < layout.length; i++) {
      if (done.has(i)) continue;
      const j = layout.findIndex((p, k) => k !== i && p === layout[i]);
      done.add(i); done.add(j);
      await page.locator('.memory-card').nth(i).tap();
      await page.locator('.memory-card').nth(j).tap();
    }
    check('memory: wszystkie pary → ukończone', /ukończone/.test(await statusText(page)));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOTS, 'memory.png') });
    // Bardzo szybkie ponowne dotknięcie tej samej pary (zanim pojawi się zielona ramka, < 250 ms)
    // nie może zaliczyć jej drugi raz
    await tapButton(page, 'Nowa plansza');
    const race = await page.evaluate(() => {
      const L = MG.app.current.instance.layout, c = document.querySelectorAll('.memory-card');
      const j = L.findIndex((p, k) => k !== 0 && p === L[0]);
      for (let n = 0; n < 3; n++) { c[0].click(); c[j].click(); }
      return { found: MG.app.current.instance.found, done: /ukończone/.test(document.querySelector('.status').textContent) };
    });
    check('memory: szybkie ponowne dotknięcie pary nie zalicza jej drugi raz', race.found === 1 && !race.done, JSON.stringify(race));
    await chooseLevel(page, 'Bardzo trudny');
    check('memory: 6 × 8 = 48 kart', (await page.$$('.memory-card')).length === 48);
    // Wąskie karty: uproszczony awers (duża wartość i symbol) zamiast pełnego
    const compact = await page.evaluate(() => {
      const f = document.querySelector('.memory-front');
      return getComputedStyle(f.querySelector('.pc-compact')).display === 'flex' && getComputedStyle(f.querySelector('.pc-full')).display === 'none';
    });
    check('memory: 6 × 8 — czytelny uproszczony awers kart', compact);
    check('memory: plansza 6 × 8 mieści się w szerokości', await noOverflow(page));
    await chooseOption(page, 'Rodzaj kart', 'Litery');
    check('memory: litery A–a', (await page.$$('.memory-letter')).length === 48);
    await page.screenshot({ path: path.join(SHOTS, 'memory-6x8.png') });

    /* ===== Lights Out ===== */
    await openGame(page, base, 'lights-out');
    await tapButton(page, 'Podpowiedź');
    check('lights out: podpowiedź zaznacza pole', (await page.$$('.lo-cell.hint')).length === 1);
    await page.locator('.lo-cell').nth(0).tap();
    await tapButton(page, 'Cofnij');
    let sol = await inst(page, 'i.solution()');
    for (let k = 0; k < sol.length; k++) if (sol[k]) await page.locator('.lo-cell').nth(k).tap();
    check('lights out: rozwiązanie 4 × 4 (Średni)', (await page.$$('.lo-cell')).length === 16 && (await statusTone(page)) === 'ok');
    for (const lvl of ['Klasyczny', 'Rozszerzony']) {
      await chooseLevel(page, lvl);
      sol = await inst(page, 'i.solution()');
      for (let k = 0; k < sol.length; k++) if (sol[k]) await page.locator('.lo-cell').nth(k).tap();
      check('lights out: rozwiązanie poziomu ' + lvl, (await statusTone(page)) === 'ok');
    }
    await page.screenshot({ path: path.join(SHOTS, 'lights-out.png') });

    /* ===== Visual Memory ===== */
    await openGame(page, base, 'visual-memory');
    await tapButton(page, 'Start');
    await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 10000 });
    const pat = await inst(page, 'i.pattern');
    for (const k of pat) await page.locator('.vm-cell').nth(k).tap();
    await tapButton(page, 'Sprawdź');
    check('visual memory: poprawny wzór', (await statusTone(page)) === 'ok');
    await tapButton(page, 'Nowy wzór');
    await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 10000 });
    const pat2 = await inst(page, 'i.pattern');
    const cells = (await page.$$('.vm-cell')).length;
    const wrong = [...Array(cells).keys()].filter((k) => !pat2.includes(k)).slice(0, pat2.length);
    for (const k of wrong) await page.locator('.vm-cell').nth(k).tap();
    await tapButton(page, 'Sprawdź');
    check('visual memory: błędny wzór → oznaczenia', (await page.$$('.vm-cell.miss')).length === wrong.length && (await page.$$('.vm-cell.missed')).length === pat2.length);
    await page.screenshot({ path: path.join(SHOTS, 'visual-memory.png') });

    /* ===== Chimp Test ===== */
    await openGame(page, base, 'chimp-test');
    let pos = await inst(page, 'i.positions');
    await page.locator('.chimp-cell').nth(pos[1]).tap();
    check('chimp: start od innej liczby → przypomnienie', /Zacznij od/.test(await statusText(page)));
    for (const c of pos) await page.locator('.chimp-cell').nth(c).tap();
    check('chimp: poprawna kolejność', (await statusTone(page)) === 'ok');
    await tapButton(page, 'Nowy układ');
    pos = await inst(page, 'i.positions');
    await page.locator('.chimp-cell').nth(pos[0]).tap();
    check('chimp: po „1” pozostałe zakryte', (await page.$$('.chimp-cell.covered')).length === pos.length - 1);
    await page.locator('.chimp-cell').nth(pos[2]).tap();
    check('chimp: zła kolejność → odsłonięcie układu', (await statusTone(page)) === 'warn' && (await page.$$('.chimp-cell.expected')).length === 1);
    await page.screenshot({ path: path.join(SHOTS, 'chimp-test.png') });

    /* ===== Odd One Out ===== */
    await openGame(page, base, 'odd-one-out');
    for (const lvl of ['Wprowadzający', 'Łatwy', 'Średni', 'Trudny', 'Zaawansowany']) {
      await chooseLevel(page, lvl);
      for (let r = 0; r < 6; r++) {
        const odd = await inst(page, 'i.oddIndex');
        const cnt = (await page.$$('.ooo-cell')).length;
        await page.locator('.ooo-cell').nth((odd + 1) % cnt).tap();
        if ((await statusTone(page)) !== 'warn') check('odd one out: błędne wskazanie (' + lvl + ')', false);
        await page.locator('.ooo-cell').nth(odd).tap();
        if ((await statusTone(page)) !== 'ok') check('odd one out: trafienie (' + lvl + ')', false, await statusText(page));
        await tapButton(page, 'Następna plansza');
      }
      check('odd one out: 6 rund poziomu ' + lvl, true);
    }
    await page.screenshot({ path: path.join(SHOTS, 'odd-one-out.png') });

    /* ===== Number Memory ===== */
    await openGame(page, base, 'number-memory');
    await chooseLevel(page, 'Wprowadzający');
    await tapButton(page, 'Start');
    await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 10000 });
    let digits = await inst(page, 'i.digits');
    await page.locator('.nm-key', { hasText: digits[0] }).first().tap();
    await tapButton(page, 'Sprawdź');
    check('number memory: niepełna odpowiedź → „Brakuje”', /Brakuje/.test(await statusText(page)));
    for (const d of digits.slice(1)) await page.locator('.nm-key').filter({ hasText: new RegExp('^' + d + '$') }).first().tap();
    await tapButton(page, 'Sprawdź');
    check('number memory: poprawny ciąg', (await statusTone(page)) === 'ok');
    await tapButton(page, 'Dłuższy ciąg');
    check('number memory: +1 cyfra', /4 cyfry/.test(await page.textContent('.settings-summary')));
    await page.waitForFunction(() => MG.app.current.instance.phase === 'input', null, { timeout: 10000 });
    digits = await inst(page, 'i.digits');
    const wrongDigits = digits.split('').map((d) => String((+d + 1) % 10));
    for (const d of wrongDigits) await page.locator('.nm-key').filter({ hasText: new RegExp('^' + d + '$') }).first().tap();
    await tapButton(page, 'Sprawdź');
    check('number memory: błąd → porównanie z oryginałem', (await page.$$('.nm-compare-row')).length === 2);
    await page.screenshot({ path: path.join(SHOTS, 'number-memory.png') });

    // Grupowanie cyfr: domyślnie po 3; po 3 (123 456 789), po 4 (1234 5678 9) i po 2 (12 34 56 78 9) —
    // przy pokazie, w polach i w porównaniu
    check('number memory: domyślne grupowanie po 3', /po 3/.test(await page.textContent('.settings-summary')));
    const groupsOf = (sel) => page.$$eval(sel, (gs) => gs.map((g) => g.textContent));
    const typeDigits = async (ds) => {
      for (const d of ds) await page.locator('.nm-key').filter({ hasText: new RegExp('^' + d + '$') }).first().tap();
    };
    await chooseLevel(page, 'Trudny');
    await chooseOption(page, 'Czas pokazu', 'Do dotknięcia');
    await tapButton(page, 'Start');
    await page.waitForSelector('.nm-show');
    digits = await inst(page, 'i.digits');
    let shown = await groupsOf('.nm-show .nm-group');
    check('number memory: grupowanie po 3 przy pokazie', JSON.stringify(shown) === JSON.stringify([digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)]), JSON.stringify(shown));
    await page.screenshot({ path: path.join(SHOTS, 'number-memory-group3.png') });
    await tapButton(page, 'Ukryj ciąg');
    check('number memory: pola odpowiedzi w grupach po 3', (await page.$$eval('.nm-slots .nm-group', (gs) => gs.map((g) => g.children.length).join())) === '3,3,3');

    // Poprawa pojedynczej cyfry: błędna cyfra na pozycji 4 → dotknięcie jej pola i wpisanie właściwej
    const wrong4 = String((+digits[3] + 1) % 10);
    await typeDigits(digits.slice(0, 3) + wrong4 + digits.slice(4));
    await page.locator('.nm-slot').nth(3).tap();
    check('number memory: dotknięcie wpisanej cyfry → tryb poprawy', (await inst(page, 'i.cursor')) === 3 && /Popraw cyfrę/.test(await statusText(page)));
    await page.screenshot({ path: path.join(SHOTS, 'number-memory-correct.png') });
    await typeDigits(digits[3]);
    check('number memory: poprawiona jedna cyfra, kolejne bez zmian', (await inst(page, 'i.answer')) === digits, await inst(page, 'i.answer'));
    // ⌫ na wybranej cyfrze usuwa tylko ją; wpisanie jej z powrotem uzupełnia odpowiedź
    await page.locator('.nm-slot').nth(1).tap();
    await page.locator('.nm-key-fn', { hasText: '⌫' }).tap();
    const afterBack = await inst(page, 'i.answer');
    check('number memory: ⌫ usuwa tylko wybraną cyfrę', afterBack === digits[0] + digits.slice(2) && (await inst(page, 'i.cursor')) === 1, afterBack);
    await typeDigits(digits[1]);
    await tapButton(page, 'Sprawdź');
    check('number memory: po poprawkach — poprawny ciąg', (await statusTone(page)) === 'ok');

    await chooseOption(page, 'Grupowanie cyfr', 'Po 4 cyfry');
    await tapButton(page, 'Start');
    await page.waitForSelector('.nm-show');
    digits = await inst(page, 'i.digits');
    shown = await groupsOf('.nm-show .nm-group');
    check('number memory: grupowanie po 4 przy pokazie (1234 5678 9)', JSON.stringify(shown) === JSON.stringify([digits.slice(0, 4), digits.slice(4, 8), digits.slice(8)])
      && (await page.$$('.nm-show .nm-line')).length === 2, JSON.stringify(shown));
    await tapButton(page, 'Ukryj ciąg');
    await typeDigits(digits.split('').map((d) => String((+d + 1) % 10)).join(''));
    await tapButton(page, 'Sprawdź');
    check('number memory: porównanie w grupach po 4', (await page.$$eval('.nm-compare-row:first-child .nm-group', (gs) => gs.map((g) => g.textContent).join(' '))) === digits.slice(0, 4) + ' ' + digits.slice(4, 8) + ' ' + digits.slice(8));
    await page.screenshot({ path: path.join(SHOTS, 'number-memory-group4.png') });
    await chooseOption(page, 'Grupowanie cyfr', 'Po 2 cyfry');
    await tapButton(page, 'Start');
    await page.waitForSelector('.nm-show');
    digits = await inst(page, 'i.digits');
    shown = await groupsOf('.nm-show .nm-group');
    const pairsOf = [0, 2, 4, 6, 8].map((k) => digits.slice(k, k + 2));
    check('number memory: grupowanie po 2 przy pokazie (12 34 56 78 9)', JSON.stringify(shown) === JSON.stringify(pairsOf)
      && (await page.$$('.nm-show .nm-line')).length === 2, JSON.stringify(shown));
    await page.screenshot({ path: path.join(SHOTS, 'number-memory-group2.png') });
    await tapButton(page, 'Ukryj ciąg');
    check('number memory: pola odpowiedzi w grupach po 2', (await page.$$eval('.nm-slots .nm-group', (gs) => gs.map((g) => g.children.length).join())) === '2,2,2,2,1');
    await chooseLevel(page, 'Zaawansowany');
    await chooseOption(page, 'Grupowanie cyfr', 'Brak');
    await tapButton(page, 'Start');
    await page.waitForSelector('.nm-show');
    digits = await inst(page, 'i.digits');
    shown = await groupsOf('.nm-show .nm-line');
    check('number memory: bez grupowania — wiersze po 10 cyfr', JSON.stringify(shown) === JSON.stringify([digits.slice(0, 10), digits.slice(10)])
      && /bez grupowania/.test(await page.textContent('.settings-summary')), JSON.stringify(shown));

    /* ===== Flow Free ===== */
    for (const lvl of ['Wprowadzający', 'Łatwy', 'Trudny', 'Bardzo trudny']) {
      await openGame(page, base, 'flow-free');
      await chooseLevel(page, lvl);
      const n = await page.evaluate(() => MG.app.current.shell.values.size);
      const solution = await inst(page, 'i.solution');
      // Przecięcie cudzej trasy musi być zablokowane
      await touchPath(solution[0], n);
      const blockedPath = solution[1].slice();
      const before = await inst(page, 'i.paths[0].length');
      for (const p of solution.slice(1)) await touchPath(p, n);
      check('flow: rozwiązanie ' + lvl + ' (' + n + '×' + n + ')', await inst(page, 'i.solved'), await statusText(page));
      check('flow: trasa 1 nienaruszona przez inne', before === (await inst(page, 'i.paths[0].length')));
      if (lvl === 'Łatwy') {
        await tapButton(page, 'Cofnij');
        check('flow: cofnij usuwa ostatnią trasę', !(await inst(page, 'i.solved')));
        await page.screenshot({ path: path.join(SHOTS, 'flow-free-partial.png') });
        // Próba poprowadzenia trasy przez cudzą — palec od końca ostatniej pary przez pola pary 1
        const last = solution[solution.length - 1];
        await touchPath([last[0]].concat(solution[0].slice(1, 3)), n);
        const p0 = await inst(page, 'i.paths[0]');
        check('flow: wejście na cudzą trasę zablokowane', JSON.stringify(p0) === JSON.stringify(solution[0]));
        void blockedPath;
      }
    }
    await page.screenshot({ path: path.join(SHOTS, 'flow-free.png') });

    /* ===== Water Sort ===== */
    // Niezależne (napisane w teście) reguły przelewania — do sprawdzenia zachowania gry
    const wsTop = (t) => { let g = 1; while (g < t.length && t[t.length - 1 - g] === t[t.length - 1]) g++; return g; };
    const wsLegal = (s, cap, i, j) => i !== j && s[i].length > 0 && s[j].length < cap && (!s[j].length || s[j].slice(-1) === s[i].slice(-1));
    const wsPour = (s, cap, i, j) => {
      const n = Math.min(wsTop(s[i]), cap - s[j].length);
      const r = s.slice(); r[j] = s[j] + s[i].slice(-n); r[i] = s[i].slice(0, -n); return r;
    };
    const wsTap = async (i) => { await page.locator('.ws-tube').nth(i).tap(); };
    const wsState = () => inst(page, 'i.tubes');
    const wsValues = () => page.evaluate(() => MG.app.current.shell.values);
    await openGame(page, base, 'water-sort');
    check('water sort: poziom Średni = 6 kolorów, 8 fiolek', (await page.$$('.ws-tube')).length === 8);
    // Generator: na każdym poziomie właściwa liczba fiolek i jednostek, 2 puste, nic nie jest
    // ukończone na starcie, a solver potwierdza istnienie rozwiązania
    for (const lvl of ['Wprowadzający', 'Łatwy', 'Średni', 'Trudny', 'Zaawansowany', 'Rozszerzony']) {
      await chooseLevel(page, lvl);
      const v = await wsValues();
      let ok = true;
      for (let k = 0; k < 3; k++) {
        if (k) await tapButton(page, 'Nowe zadanie');
        const s = await wsState();
        const counts = {};
        s.join('').split('').forEach((c) => { counts[c] = (counts[c] || 0) + 1; });
        const full = s.filter((t) => t.length === v.capacity && new Set(t).size === 1).length;
        ok = ok && s.length === v.colors + v.empty && s.filter((t) => !t.length).length === v.empty
          && Object.keys(counts).length === v.colors && Object.values(counts).every((x) => x === v.capacity)
          && full === 0 && (await inst(page, 'i.plan()')) !== null;
      }
      check('water sort: generator ' + lvl + ' (' + v.colors + ' kol. × ' + v.capacity + ')', ok);
    }

    // Reguły wyboru i przelewania (Łatwy)
    await chooseLevel(page, 'Łatwy');
    let s0 = await wsState();
    const cap = (await wsValues()).capacity;
    const emptyIdx = s0.findIndex((t) => !t.length);
    await wsTap(emptyIdx);
    check('water sort: pusta fiolka bez źródła nie zaczyna ruchu', (await inst(page, 'i.selected')) === -1 && /pusta/.test(await statusText(page)));
    await wsTap(0);
    await wsTap(0);
    check('water sort: ponowne dotknięcie źródła anuluje wybór', (await inst(page, 'i.selected')) === -1);
    await wsTap(0);
    await wsTap(1);   // na starcie fiolka 2 jest pełna
    check('water sort: pełny cel — bez zmian, źródło zostaje wybrane',
      JSON.stringify(await wsState()) === JSON.stringify(s0) && (await inst(page, 'i.selected')) === 0 && /Brak wolnego miejsca/.test(await statusText(page)));
    await wsTap(emptyIdx);
    let s1 = await wsState();
    check('water sort: przelanie maksymalnej górnej grupy do pustej fiolki', JSON.stringify(s1) === JSON.stringify(wsPour(s0, cap, 0, emptyIdx)) && (await inst(page, 'i.selected')) === -1);
    // Niezgodny kolor na wierzchu
    let pair = null;
    for (let i = 0; i < s1.length && !pair; i++) for (let j = 0; j < s1.length && !pair; j++) {
      if (i !== j && s1[i].length && s1[j].length && s1[j].length < cap && s1[j].slice(-1) !== s1[i].slice(-1)) pair = [i, j];
    }
    if (pair) {
      await wsTap(pair[0]); await wsTap(pair[1]);
      check('water sort: różne kolory na wierzchu — bez zmian, neutralna informacja',
        JSON.stringify(await wsState()) === JSON.stringify(s1) && (await inst(page, 'i.selected')) === pair[0]
        && /Kolory górnych warstw są różne/.test(await statusText(page)) && (await statusTone(page)) === 'info');
      await wsTap(pair[0]);
    }
    // Cofanie i ponowny start
    const legalMoves = (s) => { const m = []; for (let i = 0; i < s.length; i++) for (let j = 0; j < s.length; j++) if (wsLegal(s, cap, i, j)) m.push([i, j]); return m; };
    const mv = legalMoves(s1)[0];
    await wsTap(mv[0]); await wsTap(mv[1]);
    const s2 = await wsState();
    await tapButton(page, 'Cofnij');
    check('water sort: cofnij przywraca dokładny stan', JSON.stringify(await wsState()) === JSON.stringify(s1));
    await tapButton(page, 'Cofnij');
    check('water sort: cofanie do stanu początkowego', JSON.stringify(await wsState()) === JSON.stringify(s0));
    await wsTap(mv[0] === 0 ? 1 : 0);
    await wsTap(emptyIdx);
    await tapButton(page, 'Rozpocznij od nowa');
    check('water sort: rozpocznij od nowa = ten sam układ', JSON.stringify(await wsState()) === JSON.stringify(await inst(page, 'i.initial')) && JSON.stringify(await wsState()) === JSON.stringify(s0));
    check('water sort: ruch po cofnięciu i ponownym starcie zgodny z regułą', JSON.stringify(s2) === JSON.stringify(wsPour(s1, cap, mv[0], mv[1])));

    // Rozwiązanie wyłącznie według podpowiedzi
    let guard = 0;
    while (!(await inst(page, 'i.solved')) && guard++ < 80) {
      await tapButton(page, 'Podpowiedź');
      const h = await inst(page, 'i.hint');
      if (!h || (await page.$$('.ws-tube.hint-from')).length !== 1 || (await page.$$('.ws-tube.hint-to')).length !== 1) break;
      await wsTap(h[0]); await wsTap(h[1]);
    }
    check('water sort: rozwiązanie według podpowiedzi → ukończone', (await inst(page, 'i.solved')) && /Zadanie ukończone/.test(await statusText(page))
      && (await statusTone(page)) === 'ok' && (await page.$$('.ws-tube.done')).length === 4);
    await page.screenshot({ path: path.join(SHOTS, 'water-sort-solved.png') });
    check('water sort: po ukończeniu fiolki są zablokowane', await page.$$eval('.ws-tube', (ts) => ts.every((t) => t.disabled)));

    // Sytuacja bez wyjścia: losowe legalne ruchy (wyliczone w teście) aż solver gry stwierdzi
    // brak rozwiązania; podpowiedź mówi, ile ruchów cofnąć
    await chooseLevel(page, 'Średni');
    let deadFound = false;
    for (let attempt = 0; attempt < 8 && !deadFound; attempt++) {
      if (attempt) await tapButton(page, 'Nowe zadanie');
      const seq = await page.evaluate(() => {
        const L = MG.games.find((g) => g.id === 'water-sort').logic;
        const cap = MG.app.current.shell.values.capacity;
        let s = MG.app.current.instance.tubes;
        const moves = [];
        for (let step = 0; step < 40; step++) {
          const ms = [];
          for (let i = 0; i < s.length; i++) for (let j = 0; j < s.length; j++) if (i !== j && L.check(s, cap, i, j).ok) ms.push([i, j]);
          if (!ms.length) break;
          const m = ms[Math.floor(Math.random() * ms.length)];
          s = L.apply(s, m[0], m[1], L.check(s, cap, m[0], m[1]).n);
          moves.push(m);
          if (L.solve(s, cap, 150000).exhausted) return moves;
        }
        return null;
      });
      if (!seq) continue;
      for (const [i, j] of seq) { await wsTap(i); await wsTap(j); }
      if (await inst(page, 'i.solved')) continue;
      await tapButton(page, 'Podpowiedź');
      const st = await statusText(page);
      const m = /Cofnij (\d+) ruch/.exec(st);
      if (!/Bez wyjścia/.test(st) || !m) { check('water sort: brak rozwiązania wykryty', false, st); break; }
      const back = +m[1];
      for (let k = 0; k < back - 1; k++) await tapButton(page, 'Cofnij');
      const stillDead = (await inst(page, 'i.plan()')) === null;
      await tapButton(page, 'Cofnij');
      const solvable = (await inst(page, 'i.plan()')) !== null;
      check('water sort: „bez wyjścia” + liczba ruchów do cofnięcia (' + back + ')', stillDead && solvable);
      deadFound = true;
    }
    if (!deadFound) check('water sort: znaleziono sytuację bez wyjścia do sprawdzenia', false);

    // Opcje: symbole na kolorach i wskazywanie możliwych celów
    await chooseOption(page, 'Oznaczenia kolorów', 'Kolory i symbole');
    s0 = await wsState();
    check('water sort: symbol na każdej jednostce płynu', (await page.$$('.ws-unit .ws-sym')).length === s0.join('').length);
    await chooseOption(page, 'Wskazywanie możliwych celów', 'Tak');
    s0 = await wsState();
    await wsTap(0);
    const legal0 = s0.map((t, j) => (wsLegal(s0, cap, 0, j) ? j : -1)).filter((j) => j >= 0);
    const shownTargets = await page.$$eval('.ws-tube', (ts) => ts.map((t, j) => (t.classList.contains('can-drop') ? j : -1)).filter((j) => j >= 0));
    check('water sort: wskazane możliwe cele = dozwolone ruchy', legal0.length > 0 && JSON.stringify(shownTargets) === JSON.stringify(legal0), JSON.stringify({ shownTargets, legal0 }));
    await page.screenshot({ path: path.join(SHOTS, 'water-sort.png') });
    await wsTap(0);

    /* ===== Aktualizacja po nowym wdrożeniu ===== */
    // Powrót do aplikacji (visibilitychange) po wdrożeniu nowej wersji: w menu — przeładowanie
    // od razu; w trakcie gry — dopiero po powrocie do menu; bez nowej wersji — nic się nie dzieje.
    let loads = 0;
    page.on('load', () => { loads++; });
    const resume = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.goto(base + '#/');
    await page.reload();
    await page.waitForSelector('.game-card');
    await page.waitForTimeout(500);               // zapamiętanie znacznika wersji przy starcie
    let before = loads;
    await resume(); await page.waitForTimeout(700);
    check('aktualizacja: bez nowej wersji brak przeładowania', loads === before);
    await page.locator('a[href="#/simon"]').tap();
    await page.waitForSelector('.simon-pad');
    deployTime = new Date().toUTCString();
    await resume(); await page.waitForTimeout(700);
    check('aktualizacja: w trakcie gry brak przeładowania', loads === before && await page.isVisible('.simon-pad'));
    await page.locator('.back-btn').tap();
    await page.waitForTimeout(700);
    await page.waitForSelector('.game-card');
    check('aktualizacja: po powrocie do menu przeładowanie do nowej wersji', loads > before);
    before = loads;
    deployTime = new Date(Date.now() + 5000).toUTCString();
    await page.waitForTimeout(500);
    await resume(); await page.waitForTimeout(700);
    await page.waitForSelector('.game-card');
    check('aktualizacja: w menu przeładowanie od razu', loads > before);

    /* ===== Mały ekran (360 × 740) ===== */
    const small = await browser.newContext({ ...devices['Galaxy S9+'], viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
    const sp = await small.newPage();
    for (const id of ['', 'simon', 'memory', 'lights-out', 'visual-memory', 'chimp-test', 'odd-one-out', 'number-memory', 'flow-free', 'water-sort']) {
      await sp.goto(base + '#/' + id);
      await sp.waitForTimeout(150);
      const ok = await noOverflow(sp);
      const fits = await sp.evaluate(() => {
        const a = document.querySelector('.actions');
        return !a || a.getBoundingClientRect().bottom <= window.innerHeight + 1;
      });
      check('360px: ' + (id || 'menu') + ' bez poziomego przewijania', ok);
      if (id) check('360px: ' + id + ' przyciski widoczne bez przewijania', fits);
      if (id) await sp.screenshot({ path: path.join(SHOTS, 'small-' + id + '.png') });
    }
    await small.close();

    /* ===== Komunikaty: czytelność przy 320, 360, 393 i 430 px ===== */
    // Wszystkie komunikaty zarejestrowane podczas przechodzenia gier + najdłuższe warianty
    // z wartościami dynamicznymi (maksymalne liczby z ustawień), których test mógł nie wywołać.
    const worst = [
      ['Patrz uważnie', 'Sekwencja: 16 elementów.'],
      ['Twoja kolej', 'Wskaż elementy od końca: 15 z 16.'],
      ['Twoja kolej', 'Powtórz 16 elementów od końca.'],
      ['Zadanie ukończone', 'Powtórzono całą sekwencję (16 elementów).'],
      ['To jest para', 'Odnaleziono 23 z 24 par.'],
      ['Znajdź pary', 'Para to ta sama litera: wielka i mała, np. A i a.'],
      ['Podpowiedź', 'Dotknij zaznaczonego pola. Do celu co najmniej 49 ruchów.'],
      ['Przygotuj się', 'Za chwilę zobaczysz wzór: 48 pól.'],
      ['Twoja kolej', 'Zaznacz pola ze wzoru: 47 z 48.'],
      ['Zaznaczono 48 pól', 'Odznacz któreś, aby wybrać inne, lub dotknij „Sprawdź”.'],
      ['Tego pola nie było', 'Szukaj dalej. Pozostało: 47.'],
      ['Zapamiętaj położenie', 'Zacznij od „20” — pozostałe się wtedy zakryją.'],
      ['Spróbuj ponownie', 'Wskazano „20”, a następny był „19” (obrysowany).'],
      ['Spróbuj ponownie', '✓ trafione, ✗ omyłkowe, obrysowane — pominięte.'],
      ['Rozwiązanie', 'Inny kształt (sześciokąt) niż pozostałe (pięciokąt).'],
      ['Poprawnie', 'Ten element jest wypełniony, pozostałe są puste.'],
      ['Poprawnie', 'Ten element ma inną liczbę kropek (4 zamiast 3).'],
      ['Podpowiedź', 'Przyjrzyj się drobnym detalom wewnątrz figur.'],
      ['Przygotuj się', 'Za chwilę zobaczysz ciąg: 20 cyfr.'],
      ['Twoja kolej', 'Wpisz ciąg od końca: od ostatniej cyfry do pierwszej.'],
      ['Brakuje 19 cyfr', 'Uzupełnij odpowiedź i dotknij „Sprawdź”.'],
      ['Połącz pary kolorów', 'Połączono 11 z 12 par.'],
      ['Wypełnij wszystkie pola', 'Wszystkie pary są połączone.'],
      ['Wybrano fiolkę 15', 'Wskaż fiolkę docelową lub dotknij tej samej, aby anulować.'],
      ['Ruch niemożliwy', 'Brak wolnego miejsca w fiolce 15.'],
      ['Podpowiedź', 'Przelej z fiolki 15 do fiolki 14.'],
      ['Kolor posortowany', 'Fiolka 15 zawiera już cały kolor.'],
      ['Bez wyjścia', 'Z tego układu nie da się ukończyć zadania. Cofnij 25 ruchów.'],
      ['Bez wyjścia', 'Z tego układu nie da się ukończyć zadania. Rozpocznij od nowa.'],
      ['Brak podpowiedzi', 'Nie udało się jej znaleźć. Spróbuj cofnąć kilka ruchów.'],
      ['Brak możliwych ruchów', 'Cofnij ruch lub rozpocznij od nowa.'],
      ['Poprawnie', '']
    ].map(([title, detail]) => ({ title, detail, tone: 'info' }));
    const messages = [...seenStatus.values(), ...worst];
    check('komunikaty: zarejestrowano komunikaty ze wszystkich gier', seenStatus.size >= 40, String(seenStatus.size));
    for (const width of [320, 360, 393, 430]) {
      const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width, height: 760 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
      const wp = await ctx.newPage();
      for (const id of ['simon', 'memory', 'lights-out', 'visual-memory', 'chimp-test', 'odd-one-out', 'number-memory', 'flow-free', 'water-sort']) {
        await wp.goto(base + '#/' + id);
        await wp.waitForSelector('.game-screen');
        await wp.waitForTimeout(100);
        // Każdy komunikat: nagłówek w 1 linii, podtytuł w najwyżej 2 liniach, treść w całości
        // wewnątrz pola, bez poziomego wylewania; pole, plansza i przyciski stoją w miejscu
        const r = await wp.evaluate((msgs) => {
          const s = document.querySelector('.status');
          const t = s.querySelector('.status-title'), d = s.querySelector('.status-detail');
          const top = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top);
          const lines = (e) => e.offsetHeight ? Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)) : 0;
          const bad = [];
          const geo = new Set();
          let titleFont = 0, detailFont = 0;
          for (const m of msgs) {
            MG.app.current.shell.setStatus(m.title, m.detail, m.tone);
            const sr = s.getBoundingClientRect(), cs = getComputedStyle(s);
            const inTop = sr.top + parseFloat(cs.paddingTop) - 0.5, inBottom = sr.bottom - parseFloat(cs.paddingBottom) + 0.5;
            const tr = t.getBoundingClientRect(), dr = d.getBoundingClientRect();
            const last = d.offsetHeight ? dr : tr;
            const problems = [];
            if (lines(t) !== 1) problems.push('nagłówek: ' + lines(t) + ' linie');
            if (lines(d) > 2) problems.push('podtytuł: ' + lines(d) + ' linie');
            if (tr.top < inTop || last.bottom > inBottom) problems.push('wychodzi poza pole');
            if (t.scrollWidth > t.clientWidth + 1 || d.scrollWidth > d.clientWidth + 1) problems.push('poziome wylewanie');
            if (!m.detail && Math.abs((tr.top + tr.bottom) / 2 - (sr.top + sr.bottom) / 2) > 1) problems.push('nagłówek nie jest wyśrodkowany');
            if (problems.length) bad.push(m.title + ' / ' + m.detail + ': ' + problems.join(', '));
            geo.add([Math.round(sr.height), top('.board'), top('.actions')].join(','));
            titleFont = parseFloat(getComputedStyle(t).fontSize); detailFont = parseFloat(getComputedStyle(d).fontSize);
          }
          return { bad, still: geo.size === 1, titleFont, detailFont };
        }, messages);
        check(width + 'px: ' + id + ' — wszystkie komunikaty (' + messages.length + ') mieszczą się w polu',
          r.bad.length === 0 && r.still && r.titleFont === 17 && r.detailFont === 14.5,
          JSON.stringify({ still: r.still, titleFont: r.titleFont, detailFont: r.detailFont, bad: r.bad.slice(0, 5) }));

        // Każdy zestaw przycisków zarejestrowany w tej grze: napisy mieszczą się w przyciskach
        // (najwyżej 2 linie, bez obcinania), rząd przycisków ma zawsze tę samą wysokość,
        // plansza się nie przesuwa, a przyciski są widoczne bez przewijania
        const sets = [...(seenActions.get(id) || new Map()).values()];
        const ra = await wp.evaluate((sets) => {
          const bad = [], geo = new Set();
          let bottom = 0;
          for (const labels of sets) {
            MG.app.current.shell.setActions(labels.map((label) => ({ label })));
            const a = document.querySelector('.actions');
            for (const b of a.querySelectorAll('button')) {
              // Linie tekstu i jego obrys (Range) wobec wnętrza przycisku
              const range = document.createRange();
              range.selectNodeContents(b);
              const lines = new Set([...range.getClientRects()].map((x) => Math.round(x.top))).size;
              const tr = range.getBoundingClientRect(), br = b.getBoundingClientRect();
              if (lines > 2 || tr.left < br.left || tr.right > br.right || tr.top < br.top || tr.bottom > br.bottom) {
                bad.push(b.textContent + ' (' + lines + ' l.)');
              }
            }
            geo.add([Math.round(a.getBoundingClientRect().height), Math.round(document.querySelector('.board').getBoundingClientRect().top)].join(','));
            bottom = Math.max(bottom, a.getBoundingClientRect().bottom);
          }
          return { bad, still: geo.size === 1, geo: [...geo], visible: bottom <= innerHeight + 1 };
        }, sets);
        check(width + 'px: ' + id + ' — przyciski (' + sets.length + ' zestawy) o stałej wysokości, napisy się mieszczą',
          sets.length > 0 && ra.bad.length === 0 && ra.still && ra.visible, JSON.stringify(ra));
        if (width === 320) await wp.screenshot({ path: path.join(SHOTS, 'w320-' + id + '.png') });
      }
      await ctx.close();
    }

    check('brak błędów w konsoli', errors.length === 0, errors.join(' | '));
  } catch (e) {
    check('wyjątek testu', false, e.stack);
  }

  await browser.close();
  server.close();
  const failed = results.filter((r) => !r.ok);
  console.log('\n' + (results.length - failed.length) + '/' + results.length + ' testów zaliczonych');
  process.exit(failed.length ? 1 : 0);
})();
