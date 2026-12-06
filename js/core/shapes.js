/*
 * shapes.js — biblioteka prostych kształtów SVG w układzie współrzędnych 0..100.
 * Kształty służą jako symbole uzupełniające kolor (np. pola Simon), dzięki czemu
 * elementy da się rozróżnić także bez rozpoznawania barw.
 */
(function () {
  'use strict';

  var MG = window.MG;

  // Wielokąt foremny / gwiazda — punkty obliczane trygonometrycznie
  function polygonPoints(n, r, rotDeg, cx, cy) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (rotDeg + (360 / n) * i) * Math.PI / 180;
      pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2));
    }
    return pts.join(' ');
  }

  function starPoints(n, rOuter, rInner, cx, cy) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 === 0 ? rOuter : rInner;
      var a = (-90 + (180 / n) * i) * Math.PI / 180;
      pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2));
    }
    return pts.join(' ');
  }

  // Definicje kształtów (wypełnionych); s = skala względem środka (1 = standard)
  var SHAPES = {
    circle: function () { return '<circle cx="50" cy="50" r="34"/>'; },
    square: function () { return '<rect x="19" y="19" width="62" height="62" rx="6"/>'; },
    triangle: function () { return '<polygon points="50,13 88,81 12,81"/>'; },
    diamond: function () { return '<polygon points="50,10 87,50 50,90 13,50"/>'; },
    star: function () { return '<polygon points="' + starPoints(5, 40, 17, 50, 53) + '"/>'; },
    plus: function () { return '<polygon points="38,12 62,12 62,38 88,38 88,62 62,62 62,88 38,88 38,62 12,62 12,38 38,38"/>'; },
    hexagon: function () { return '<polygon points="' + polygonPoints(6, 38, 0, 50, 50) + '"/>'; },
    pentagon: function () { return '<polygon points="' + polygonPoints(5, 38, -90, 50, 53) + '"/>'; },
    heart: function () { return '<path d="M50 84 C20 62 10 46 14 32 C18 18 38 14 50 30 C62 14 82 18 86 32 C90 46 80 62 50 84 Z"/>'; }
  };

  // Polskie nazwy kształtów (do komunikatów, np. w Odd One Out)
  var NAMES = {
    circle: 'koło', square: 'kwadrat', triangle: 'trójkąt', diamond: 'romb', star: 'gwiazda',
    plus: 'krzyżyk', hexagon: 'sześciokąt', pentagon: 'pięciokąt', heart: 'serce'
  };

  // Kompletny element <svg> z kształtem; opts: {fill, stroke, strokeWidth, className}
  function svg(name, opts) {
    opts = opts || {};
    var attrs = 'viewBox="0 0 100 100" aria-hidden="true"';
    if (opts.className) attrs += ' class="' + opts.className + '"';
    var style = 'fill="' + (opts.fill || 'currentColor') + '"';
    if (opts.stroke) style += ' stroke="' + opts.stroke + '" stroke-width="' + (opts.strokeWidth || 4) + '" stroke-linejoin="round"';
    return '<svg ' + attrs + '><g ' + style + '>' + SHAPES[name]() + '</g></svg>';
  }

  MG.shapes = {
    names: Object.keys(SHAPES),
    plName: function (name) { return NAMES[name] || name; },
    inner: function (name) { return SHAPES[name](); },
    svg: svg,
    polygonPoints: polygonPoints,
    starPoints: starPoints
  };
})();
