/* INVORA — Opening animation core.
 * Renderer-agnostic: frame(t) returns every animated value for time t (seconds).
 * Used by the web player (invora-splash.js), the React wrapper, and the preview.
 * Canvas: 1080 × 1920 (9:16). Background #0B0E13. Duration 6.4 s.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.InvoraSplashCore = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  var W = 1080, H = 1920, CX = 540, CY = 960, DURATION = 6.4;
  var COLORS = { bg: '#0B0E13', ink: '#ECEEF3', violet: '#C9A0E8', axisLight: '#E2D2F2' };
  var S0 = 4.5, S1 = 3.4, S2 = 2.43; // symbol scale: build → with name → splash
  var Y1 = 820;                      // symbol centre while the name is shown

  var cl = function (v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, p) { return a + (b - a) * p; };
  var Ease = {
    linear: function (t) { return t; },
    inOut: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    expo: function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); },
    inOutBack: function (t) {
      var c = 1.70158 * 1.525;
      return t < 0.5 ? (Math.pow(2 * t, 2) * ((c + 1) * 2 * t - c)) / 2
        : (Math.pow(2 * t - 2, 2) * ((c + 1) * (t * 2 - 2) + c) + 2) / 2;
    }
  };
  var seg = function (t, a, b, e) { return (e || Ease.inOut)(cl((t - a) / (b - a))); };
  var r3 = function (v) { return Math.round(v * 1000) / 1000; };

  // Symbol ring with vertical jamb cuts at ±c (symbol units, 0 = closed ring)
  function ringPath(c) {
    c = Math.max(0.001, c);
    var yo = Math.sqrt(1600 - c * c), yi = Math.sqrt(1024 - c * c);
    var L = 50 - c, R = 50 + c;
    return 'M' + r3(L) + ' ' + r3(50 - yo) + 'A40 40 0 0 0 ' + r3(L) + ' ' + r3(50 + yo) +
      'L' + r3(L) + ' ' + r3(50 + yi) + 'A32 32 0 0 1 ' + r3(L) + ' ' + r3(50 - yi) + 'Z' +
      'M' + r3(R) + ' ' + r3(50 - yo) + 'A40 40 0 0 1 ' + r3(R) + ' ' + r3(50 + yo) +
      'L' + r3(R) + ' ' + r3(50 + yi) + 'A32 32 0 0 0 ' + r3(R) + ' ' + r3(50 - yi) + 'Z';
  }
  function rr(x, y, w, h, r) {
    return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r +
      'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (-(w - 2 * r)) +
      'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (-(h - 2 * r)) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'Z';
  }
  function circ(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; }
  var FINDER_PATH = circ(70, 70, 68) + circ(70, 70, 52) + circ(70, 70, 27);
  var WORDMARK = {
    viewBox: '0 -1 267 42',
    strokes: 'M2 -3V43M26 43V-3M56 43V-3M26 0L56 40M74.725 -3L93 40L111.275 -3M188 43V2H201A10 10 0 0 1 201 22H188M200 22L216.33 43M228.725 43L247 0L265.275 43M235.1 28H258.9',
    o: 'M146.4 -0.661A20.8 20.8 0 0 0 146.4 40.661L146.4 36.426A16.6 16.6 0 0 1 146.4 3.574ZM151.2 -0.661A20.8 20.8 0 0 1 151.2 40.661L151.2 36.426A16.6 16.6 0 0 0 151.2 3.574Z'
  };
  var SLOGAN = 'THE NEW ERA OF DIGITAL ACCESS';

  // Deterministic circular soft-QR dot field (the brand's QR language)
  var M = 20, DISC = 340, HALF = 200;
  var FINDERS = [[CX - HALF, CY - HALF], [CX + HALF - 140, CY - HALF], [CX - HALF, CY + HALF - 140]];
  var seed = 20260928;
  var rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  var DOTS = [];
  for (var ky = -9; ky <= 28; ky++) for (var kx = -9; kx <= 28; kx++) {
    var x = CX - HALF + 10 + kx * M, y = CY - HALF + 10 + ky * M;
    var dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
    if (d > DISC - 10) continue;
    var skip = false;
    for (var i = 0; i < 3; i++) {
      var fx = FINDERS[i][0], fy = FINDERS[i][1];
      if (x > fx - 20 && x < fx + 160 && y > fy - 20 && y < fy + 160) skip = true;
    }
    if (skip) continue;
    var inside = Math.abs(dx) < HALF && Math.abs(dy) < HALF;
    if (rnd() > (inside ? 0.5 : 0.4)) continue;
    var k = d / DISC;
    DOTS.push({ x: x, y: y, a: Math.atan2(dy, dx), d: d, r1: rnd(), r2: rnd(), rb: lerp(8.2, 3.6, Math.pow(k, 1.6)), of: lerp(1, 0.38, k * k) });
  }

  function frame(t) {
    t = cl(t, 0, DURATION);
    var f = {};
    f.cam = t < 5.2 ? lerp(1, 1.035, seg(t, 0, 5.2, Ease.linear)) : lerp(1.035, 1, seg(t, 5.2, 6.1));

    // Symbol transform (centre + scale)
    var sIn = seg(t, 3.6, 4.3), sOut = seg(t, 5.4, 6.1);
    var sym = { x: CX, y: lerp(lerp(CY, Y1, sIn), CY, sOut), s: lerp(lerp(S0, S1, sIn), S2, sOut) };
    f.sym = sym;

    // Scan line → axis
    var sp = seg(t, 0.2, 1.3);
    var scanY = lerp(CY - DISC - 30, CY + DISC + 30, sp);
    var bar;
    if (t < 2.4) {
      var back = seg(t, 1.3, 1.85);
      var turn = seg(t, 1.6, 2.4, Ease.inOut);
      bar = {
        x: CX,
        y: lerp(scanY, CY, back),
        len: lerp(lerp(0, 740, seg(t, 0, 0.45, Ease.expo)), 74.16 * S0, turn),
        thick: lerp(3, 8 * S0, turn),
        rot: 90 * turn,
        glow: 1 - turn
      };
    } else {
      bar = { x: sym.x, y: sym.y, len: 74.16 * sym.s, thick: 8 * sym.s, rot: 90, glow: 0 };
    }
    f.bar = bar;
    f.frameRing = { r: lerp(DISC + 22, 180, seg(t, 1.35, 2.3)), o: 0.32 * seg(t, 0.25, 0.9) * (1 - seg(t, 2.1, 2.55)), dash: 1 - seg(t, 0.2, 1.3, Ease.out) };
    f.scan = { y: scanY, trail: 0.22 * seg(t, 0.15, 0.4) * (1 - seg(t, 1.25, 1.55)) };

    // Dots: read by the scan, then pulled into the ring
    var dotFade = 1 - seg(t, 2.25, 2.6);
    f.dots = DOTS.map(function (p) {
      var appear = cl((scanY - p.y + 30) / 70);
      var hot = t < 1.35 ? Math.max(0, 1 - Math.abs(scanY - p.y) / 45) : 0;
      var st = 1.3 + p.r1 * 0.4;
      var q = cl((t - st) / 0.8); q = Ease.inOutBack(q);
      var rt = 162 + (p.r2 - 0.5) * 28;
      var dir = Math.floor(p.d / 48) % 2 ? 1 : -1;
      var rad = lerp(p.d, rt, q), ang = p.a + q * (0.9 + p.r2 * 0.5) * dir * 1.6;
      return {
        x: CX + Math.cos(ang) * rad,
        y: CY + Math.sin(ang) * rad,
        r: lerp(p.rb * (1 + hot * 0.45), 4.5, cl(q)),
        o: appear * dotFade * lerp(p.of * (0.75 + 0.25 * hot), 1, cl(q)),
        h: hot
      };
    });

    // Finders: read, then drawn into the centre
    var fIn = seg(t, 1.35, 1.9);
    f.finders = FINDERS.map(function (fd) {
      var fcx = fd[0] + 70, fcy = fd[1] + 70;
      return {
        x: lerp(fcx, CX, fIn), y: lerp(fcy, CY, fIn),
        s: lerp(1, 0.15, fIn),
        o: cl((scanY - fcy + 60) / 120) * (1 - seg(t, 1.5, 1.9))
      };
    });

    // Ring: fuses from the dots, then opens its gates
    var open = seg(t, 2.65, 3.35, Ease.expo);
    f.ring = { o: seg(t, 2.2, 2.6), d: ringPath(15 * open) };

    // Access granted: beam through the passage + one soft pulse
    var beam = seg(t, 2.65, 2.9) * (1 - seg(t, 3.0, 3.9));
    f.beam = { o: beam * 0.9, w: Math.max(2, 30 * open * sym.s) };
    var pp = seg(t, 2.65, 3.7, Ease.out);
    f.pulse = { r: lerp(180, 560, pp), o: t > 2.65 && t < 3.7 ? 0.35 * (1 - pp) : 0, w: lerp(3, 1, pp) };
    var env = seg(t, 1.8, 2.5) * (1 - seg(t, 4.3, 5.0));
    f.ripples = [0, 1, 2, 3, 4, 5].map(function (i) {
      var ph = ((t - 1.8) / 1.6 + i / 6) % 1; if (ph < 0) ph += 1;
      return { r: 184 + Math.pow(ph, 1.25) * 560, o: env * 0.3 * Math.sin(ph * Math.PI) * (1 - ph * 0.5), w: lerp(2.2, 0.8, ph) };
    });
    f.orbit = { rot: t * 22, o: env * 0.5 };
    f.glow = lerp(0, 0.05, seg(t, 2.6, 3.4)) + beam * 0.08;

    // Wordmark + signature
    var wmP = seg(t, 3.9, 4.75, Ease.expo);
    var wmOut = 1 - seg(t, 5.25, 5.65);
    f.wordmark = {
      o: seg(t, 3.9, 4.3) * wmOut,
      clipX: 133.5 * (1 - wmP), clipW: 267 * wmP,
      dy: lerp(18, 0, seg(t, 3.9, 4.6, Ease.out)) - 10 * (1 - wmOut)
    };
    var slP = seg(t, 4.4, 5.1, Ease.out);
    f.slogan = { o: slP * (1 - seg(t, 5.2, 5.6)), ls: lerp(0.95, 0.42, slP) };
    return f;
  }

  // Fixed layout for the name (canvas px)
  var LAYOUT = {
    wordmark: { x: CX - 213.6, y: 1059, w: 427.2, h: 67.2 },
    slogan: { x: CX, y: 1178, size: 15.5 }
  };

  return {
    W: W, H: H, CX: CX, CY: CY, DURATION: DURATION, COLORS: COLORS,
    CUES: { Scan: 0, Converge: 1.3, Open: 2.6, Name: 3.6, Handoff: 5.2 },
    DOT_COUNT: DOTS.length, FINDER_PATH: FINDER_PATH, WORDMARK: WORDMARK, SLOGAN: SLOGAN,
    LAYOUT: LAYOUT, frame: frame, ringPath: ringPath
  };
});
