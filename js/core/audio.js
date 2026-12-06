/*
 * audio.js — dźwięki gier generowane syntetycznie (Web Audio API), bez plików audio.
 *
 * NAJWAŻNIEJSZA ZASADA: dźwięk jest domyślnie WYCISZONY przy każdym uruchomieniu aplikacji.
 * Dopóki gracz sam nie włączy dźwięku, aplikacja NIE tworzy żadnego AudioContext.
 * Dzięki temu nie przejmuje „fokusu audio” systemu Android i muzyka / podcast / wideo
 * z innej aplikacji gra w tle bez przerw.
 *
 * Po ponownym wyciszeniu kontekst audio jest zamykany (close), aby całkowicie zwolnić zasoby audio.
 * Stan wyciszenia nie jest nigdzie zapisywany — po odświeżeniu strony znów jest wyciszony.
 */
(function () {
  'use strict';

  var MG = window.MG;
  var ctx = null;          // AudioContext — istnieje tylko, gdy dźwięk jest włączony
  var master = null;       // Główny węzeł głośności
  var muted = true;        // Domyślnie wyciszone
  var listeners = [];      // Funkcje wywoływane po zmianie stanu wyciszenia (aktualizacja przycisków)

  // Częstotliwości (Hz) tonów pól w grze Simon — skala pentatoniczna, przyjemna dla ucha
  var PAD_FREQ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  // Jeśli przeglądarka obsługuje Audio Session API, deklarujemy dźwięk „otoczenia”,
  // który ma się MIESZAĆ z dźwiękiem innych aplikacji zamiast go przerywać.
  function declareAmbientSession() {
    try {
      if (navigator.audioSession && 'type' in navigator.audioSession) {
        navigator.audioSession.type = 'ambient';
      }
    } catch (e) { /* brak wsparcia — ignorujemy */ }
  }

  // Utworzenie kontekstu audio (wywoływane tylko przy włączaniu dźwięku, w reakcji na dotknięcie)
  function openContext() {
    if (ctx) return;
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    declareAmbientSession();
    try {
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    } catch (e) {
      ctx = null;
      master = null;
    }
  }

  // Zamknięcie kontekstu audio — zwolnienie zasobów audio systemu
  function closeContext() {
    if (!ctx) return;
    var c = ctx;
    ctx = null;
    master = null;
    try { c.close(); } catch (e) { /* ignorujemy */ }
  }

  // Zmiana stanu wyciszenia (wywoływana przez przycisk „Wycisz” w interfejsie)
  function setMuted(value) {
    muted = !!value;
    if (muted) {
      closeContext();
    } else {
      openContext();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    listeners.forEach(function (fn) { fn(muted); });
  }

  // Pojedynczy ton z łagodnym narastaniem i wygaszaniem (bez „trzasków”)
  function tone(freq, ms, opts) {
    if (muted || !ctx) return;
    opts = opts || {};
    var t0 = ctx.currentTime + (opts.delay || 0) / 1000;
    var dur = Math.max(0.03, ms / 1000);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    var vol = opts.volume == null ? 1 : opts.volume;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.setValueAtTime(vol, t0 + Math.max(0.02, dur - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // Gdy aplikacja schodzi w tło (np. przełączenie na inną aplikację), wstrzymujemy kontekst audio
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) {
      ctx.suspend();
    } else if (!muted) {
      ctx.resume();
    }
  });

  MG.audio = {
    isMuted: function () { return muted; },
    setMuted: setMuted,
    toggle: function () { setMuted(!muted); },
    onChange: function (fn) { listeners.push(fn); },
    offChange: function (fn) {
      listeners = listeners.filter(function (f) { return f !== fn; });
    },

    /* --- Gotowe dźwięki używane przez gry --- */

    // Ton pola o numerze i (Simon)
    pad: function (i, ms) {
      tone(PAD_FREQ[i % PAD_FREQ.length], ms || 350, { type: 'triangle', volume: 0.9 });
    },
    // Krótkie, ciche kliknięcie (odkrycie karty, przełączenie pola)
    tap: function () {
      tone(660, 60, { type: 'sine', volume: 0.35 });
    },
    // Łagodny akord „Poprawnie / Zadanie ukończone”
    success: function () {
      tone(523.25, 140, { type: 'triangle', volume: 0.7 });
      tone(659.25, 140, { type: 'triangle', volume: 0.7, delay: 110 });
      tone(783.99, 260, { type: 'triangle', volume: 0.7, delay: 220 });
    },
    // Spokojny, niski ton „Spróbuj ponownie” — celowo nieagresywny
    error: function () {
      tone(220, 180, { type: 'sine', volume: 0.6 });
      tone(196, 260, { type: 'sine', volume: 0.6, delay: 150 });
    }
  };
})();
