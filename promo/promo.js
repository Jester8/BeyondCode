/*
 * Beyond Code 2027 — promo film (no speakers).
 *
 * Everything is drawn on a 1920×1080 canvas as a pure function of time
 * (`draw(t)`), and the soundtrack is synthesised with Web Audio on a 120 BPM
 * grid, so picture and sound stay locked. `render.mjs` records it to MP4.
 *
 * Open with ?preview to scrub and play in a browser.
 */
'use strict';

const W = 1920;
const H = 1080;
const DURATION = 36;
const BEAT = 0.5; // 120 BPM

const C = {
  ink: '#07070A',
  panel: '#101016',
  white: '#FFFFFF',
  paper: '#F4F4F1',
  tangerine: '#FF4733',
  violet: '#7F3AED',
  lime: '#94CD01',
};

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

/* ───────────────────────── helpers ───────────────────────── */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const eInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eBack = (x) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const rand = (seed) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const typed = (str, p) => str.slice(0, Math.floor(str.length * clamp(p)));

const FONT = {
  display: (size, weight = 700) => `${weight} ${size}px "Chakra Petch"`,
  mono: (size) => `500 ${size}px "JetBrains Mono"`,
  body: (size, weight = 400) => `${weight} ${size}px "Sen"`,
};

function text(str, x, y, opts = {}) {
  const {
    font = FONT.display(100),
    color = C.white,
    align = 'left',
    baseline = 'alphabetic',
    spacing = 0,
    alpha = 1,
    stroke = 0,
  } = opts;
  if (!str || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.letterSpacing = `${spacing}px`;
  if (stroke) {
    ctx.lineWidth = stroke;
    ctx.strokeStyle = color;
    ctx.strokeText(str, x, y);
  } else {
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  ctx.restore();
}

function measure(str, font, spacing = 0) {
  ctx.save();
  ctx.font = font;
  ctx.letterSpacing = `${spacing}px`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

function wrap(str, font, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next, font) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function chamferPath(x, y, w, h, c) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w - c, y);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.closePath();
}

function brackets(x, y, w, h, len, color, lw = 3, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
  ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
  ctx.moveTo(x + w, y + h - len); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - len, y + h);
  ctx.moveTo(x + len, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - len);
  ctx.stroke();
  ctx.restore();
}

/** Reveal text by sliding it up inside a clip box (editorial wipe). */
function wipeText(str, x, y, size, p, opts = {}) {
  if (p <= 0) return;
  const e = eOutExpo(p);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 20, y - size * 1.0, measure(str, FONT.display(size), opts.spacing ?? 0) + 60, size * 1.2);
  ctx.clip();
  text(str, x, y + (1 - e) * size * 1.1, { font: FONT.display(size), ...opts });
  ctx.restore();
}

function sticker(str, x, y, { bg, fg, rot = 0, p = 1, size = 28 }) {
  if (p <= 0) return;
  const s = 0.55 + 0.45 * eBack(clamp(p));
  const font = FONT.mono(size);
  const w = measure(str, font, 3) + size * 1.4;
  const h = size * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(p * 3);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  text(str, 0, 2, { font, color: fg, align: 'center', baseline: 'middle', spacing: 3 });
  ctx.restore();
}

/* ───────────────────────── brand logo ───────────────────────── */

const LOGO = {
  b: 'M17 136H249V226L229 252L249 280V369H17ZM71 190V226H186L196 213V190ZM71 280V315H196V292L186 280Z',
  e: 'M284 136H517V190H337V226H517V280H337V315H517V369H284Z',
  y: 'M550 18H604V103L633 144H699L729 103V18H783V126L731 198H699V252H645V198H601L550 126Z',
  o: 'M821 136H1054V369H821ZM875 190V315H1000V190Z',
  n: 'M1083 136H1147L1262 295V136H1316V369H1251L1137 211V369H1083Z',
  d: 'M1354 136H1535L1587 209V369H1354ZM1408 190V315H1533V231L1504 190Z',
  arrow: 'M284 409H517V642H463V497L322 640L284 603L420 463H284Z',
  c: 'M550 293H783V347H604V472H783V526H550Z',
  d2: 'M821 410H1002L1054 483V643H821ZM875 464V590H1000V505L971 464Z',
  e2: 'M1086 410H1320V464H1140V500H1320V554H1140V590H1320V643H1086Z',
};
const LOGO_ORDER = ['b', 'e', 'y', 'o', 'n', 'd', 'arrow', 'c', 'd2', 'e2'];
const LOGO_ACCENT = { y: C.violet, c: C.violet, o: C.tangerine, arrow: C.lime };
const LOGO_FROM = {
  b: [-260, 0], e: [-160, -120], y: [0, -320], o: [0, -260], n: [180, -120],
  d: [300, 0], arrow: [-320, 300], c: [0, 320], d2: [160, 260], e2: [300, 120],
};
const LOGO_PATHS = Object.fromEntries(Object.entries(LOGO).map(([k, d]) => [k, new Path2D(d)]));

/**
 * Draw the wordmark centred at (cx, cy), `width` px wide.
 * `glyphP(i)` returns each glyph's 0→1 entrance progress.
 */
function drawLogo(cx, cy, width, glyphP = () => 1, { mono = null, split = 0 } = {}) {
  const s = width / 1570;
  ctx.save();
  ctx.translate(cx - 802 * s, cy - 330 * s);
  ctx.scale(s, s);
  LOGO_ORDER.forEach((g, i) => {
    const p = clamp(glyphP(i));
    if (p <= 0) return;
    const e = eOutExpo(p);
    const [dx, dy] = LOGO_FROM[g];
    ctx.save();
    ctx.translate(dx * (1 - e), dy * (1 - e));
    ctx.globalAlpha *= clamp(p * 2.5);
    if (split > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha *= 0.85;
      ctx.translate(-split, 0);
      ctx.fillStyle = C.violet;
      ctx.fill(LOGO_PATHS[g], 'evenodd');
      ctx.translate(split * 2, 0);
      ctx.fillStyle = C.lime;
      ctx.fill(LOGO_PATHS[g], 'evenodd');
      ctx.restore();
    }
    ctx.fillStyle = mono ?? LOGO_ACCENT[g] ?? C.white;
    ctx.fill(LOGO_PATHS[g], 'evenodd');
    ctx.restore();
  });
  ctx.restore();
}

/* ───────────────────────── cached layers ───────────────────────── */

let poster = null;
const cache = {};

function offscreen(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  return c;
}

function buildCaches() {
  const grid = (color) =>
    offscreen(W, H, (g) => {
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x <= W; x += 64) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); }
      for (let y = 0; y <= H; y += 64) { g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); }
      g.stroke();
      g.globalCompositeOperation = 'destination-in';
      const m = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.62);
      m.addColorStop(0, 'rgba(0,0,0,1)');
      m.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = m;
      g.fillRect(0, 0, W, H);
    });
  cache.gridDark = grid('rgba(255,255,255,0.085)');
  cache.gridLight = grid('rgba(7,7,10,0.07)');

  const blob = (rgb, alpha) =>
    offscreen(900, 900, (g) => {
      const r = g.createRadialGradient(450, 450, 0, 450, 450, 450);
      r.addColorStop(0, `rgba(${rgb},${alpha})`);
      r.addColorStop(0.55, `rgba(${rgb},${alpha * 0.35})`);
      r.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = r;
      g.fillRect(0, 0, 900, 900);
    });
  cache.blobViolet = blob('127,58,237', 0.75);
  cache.blobTangerine = blob('255,71,51', 0.5);
  cache.blobLime = blob('148,205,1', 0.38);

  cache.vignette = offscreen(W, H, (g) => {
    const r = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    r.addColorStop(0, 'rgba(0,0,0,0)');
    r.addColorStop(1, 'rgba(0,0,0,0.6)');
    g.fillStyle = r;
    g.fillRect(0, 0, W, H);
  });

  cache.noise = [0, 1, 2, 3].map((n) =>
    offscreen(480, 270, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = rand(i * 0.013 + n * 1000) * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    }),
  );
}

function background(t, { aurora = 1, grid = 1, base = C.ink, light = false } = {}) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  if (aurora > 0) {
    ctx.save();
    ctx.globalAlpha = aurora;
    ctx.globalCompositeOperation = light ? 'multiply' : 'screen';
    const S = 1500;
    ctx.drawImage(cache.blobViolet, W * 0.18 + Math.sin(t * 0.35) * 140 - S / 2, H * 0.2 + Math.cos(t * 0.3) * 90 - S / 2, S, S);
    ctx.drawImage(cache.blobTangerine, W * 0.85 + Math.cos(t * 0.28) * 120 - S / 2, H * 0.28 + Math.sin(t * 0.33) * 80 - S / 2, S, S);
    ctx.drawImage(cache.blobLime, W * 0.58 + Math.sin(t * 0.22) * 160 - S / 2, H * 1.02 - S / 2, S, S);
    ctx.restore();
  }
  if (grid > 0) {
    ctx.save();
    ctx.globalAlpha = grid;
    ctx.drawImage(light ? cache.gridLight : cache.gridDark, 0, 0);
    ctx.restore();
  }
  if (!light) {
    // slow scanline sweep
    const y = ((t % 4.5) / 4.5) * (H + 400) - 200;
    const g = ctx.createLinearGradient(0, y - 120, 0, y + 120);
    g.addColorStop(0, 'rgba(148,205,1,0)');
    g.addColorStop(0.5, 'rgba(148,205,1,0.06)');
    g.addColorStop(1, 'rgba(148,205,1,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 120, W, 240);
  }
}

function glitch(t, intensity) {
  if (intensity <= 0) return;
  const seed = Math.floor(t * 30);
  const slices = 7;
  for (let i = 0; i < slices; i++) {
    const y = Math.floor(rand(seed + i * 3.1) * H);
    const h = Math.floor(8 + rand(seed + i * 7.7) * 70);
    const dx = (rand(seed + i * 5.3) - 0.5) * 160 * intensity;
    ctx.drawImage(canvas, 0, y, W, h, dx, y, W, h);
  }
  ctx.save();
  ctx.globalAlpha = 0.25 * intensity;
  ctx.fillStyle = rand(seed) > 0.5 ? C.violet : C.lime;
  ctx.fillRect(0, Math.floor(rand(seed + 9) * H), W, 4 + rand(seed + 4) * 10);
  ctx.restore();
}

/* ───────────────────────── scenes ───────────────────────── */

// 0 – 3s · boot sequence
function sceneBoot(lt, t) {
  background(t, { aurora: 0.25 * prog(lt, 0.5, 3), grid: 0.5 * prog(lt, 0, 2.5) });
  const x = 250;
  const lines = [
    { s: '$ ./beyond_code init 2027', a: 0.15, b: 0.9, c: C.white },
    { s: '> loading: markets · product · trust · money', a: 1.0, b: 1.65, c: 'rgba(255,255,255,0.6)' },
    { s: '> compiling the business of tech ...', a: 1.75, b: 2.25, c: 'rgba(255,255,255,0.6)' },
    { s: '> status: READY', a: 2.3, b: 2.55, c: C.lime },
  ];
  let cursor = null;
  lines.forEach((line, i) => {
    if (lt < line.a) return;
    const y = 400 + i * 66;
    const shown = typed(line.s, prog(lt, line.a, line.b));
    text(shown, x, y, { font: FONT.mono(38), color: line.c });
    cursor = { x: x + measure(shown, FONT.mono(38)) + 10, y };
  });
  if (cursor && Math.floor(lt / 0.25) % 2 === 0) {
    ctx.fillStyle = C.lime;
    ctx.fillRect(cursor.x, cursor.y - 32, 20, 38);
  }
  const p = eInOut(prog(lt, 0.15, 2.7));
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(x, 720, 1420, 6);
  ctx.fillStyle = C.lime;
  ctx.fillRect(x, 720, 1420 * p, 6);
  text(`${String(Math.round(p * 100)).padStart(3, '0')}%`, x + 1420, 780, {
    font: FONT.mono(26), color: C.lime, align: 'right',
  });
  text('BEYOND CODE / SYSTEM START', x, 780, { font: FONT.mono(22), color: 'rgba(255,255,255,0.45)', spacing: 4 });
  glitch(t, prog(lt, 2.72, 3.0) * 1.3);
}

// 3 – 7s · logo assembles
function sceneLogo(lt, t) {
  background(t, { aurora: eOut(prog(lt, 0, 1.4)), grid: 1 });
  const zoom = 1 + 0.035 * lt;
  const split = Math.max(0, 22 * (1 - prog(lt, 0, 0.9)));
  drawLogo(W / 2, H / 2 - 80, 1120 * zoom, (i) => prog(lt, 0.02 + i * 0.075, 0.6 + i * 0.075), { split });

  sticker('SAT 03.04.2027', 330, 250, { bg: C.lime, fg: C.ink, rot: -7, p: prog(lt, 1.5, 1.9) });
  sticker('IBADAN · NG', 1600, 300, { bg: C.tangerine, fg: C.white, rot: 6, p: prog(lt, 1.75, 2.15) });
  sticker('11:00 — 15:00', 1620, 640, { bg: C.white, fg: C.ink, rot: -4, p: prog(lt, 2.0, 2.4) });

  const tp = prog(lt, 1.2, 1.9);
  if (tp > 0) {
    const font = FONT.display(78);
    const segs = [['THE ', C.white], ['BUSINESS', 'grad'], [' OF TECH', C.white]];
    const total = segs.reduce((w, [s]) => w + measure(s, font, 4), 0);
    let x = W / 2 - total / 2;
    const y = H / 2 + 300 + (1 - eOutExpo(tp)) * 40;
    ctx.save();
    ctx.globalAlpha = eOut(tp);
    for (const [s, c] of segs) {
      const w = measure(s, font, 4);
      let fill = c;
      if (c === 'grad') {
        fill = ctx.createLinearGradient(x, 0, x + w, 0);
        fill.addColorStop(0, C.violet);
        fill.addColorStop(0.5, C.tangerine);
        fill.addColorStop(1, C.lime);
      }
      text(s, x, y, { font, color: fill, spacing: 4 });
      x += w;
    }
    ctx.restore();
  }
  const line = typed('> everything that happens after the code', prog(lt, 2.2, 3.4));
  text(line, W / 2, H / 2 + 380, { font: FONT.mono(32), color: 'rgba(255,255,255,0.7)', align: 'center' });
}

// 7 – 11s · kinetic topics, one per beat
const WORDS = [
  ['MARKETS', C.tangerine, C.white],
  ['PRODUCT', C.ink, C.lime],
  ['TRUST', C.violet, C.white],
  ['MONEY', C.lime, C.ink],
  ['AI', C.ink, C.white],
  ['ETHICS', C.tangerine, C.ink],
  ['PEOPLE', C.violet, C.lime],
  ['SALES', C.white, C.ink],
];
function sceneWords(lt, t) {
  const k = Math.min(WORDS.length - 1, Math.floor(lt / BEAT));
  const local = lt - k * BEAT;
  const [word, bg, fg] = WORDS[k];
  background(t, { aurora: bg === C.ink ? 0.8 : 0, grid: 0, base: bg });
  if (bg === C.ink) {
    ctx.drawImage(cache.gridDark, 0, 0);
  }
  const e = eOutExpo(prog(local, 0, 0.28));
  const dir = k % 2 === 0 ? 1 : -1;
  const size = word.length <= 2 ? 520 : 300;
  const font = FONT.display(size);
  ctx.save();
  ctx.translate(W / 2 + dir * (1 - e) * 220, H / 2 + size * 0.36);
  const sc = 1.08 - 0.08 * e;
  ctx.scale(sc, sc);
  text(word, 0, -size * 1.02, { font, color: fg, align: 'center', stroke: 3, alpha: 0.22 });
  text(word, 0, 0, { font, color: fg, align: 'center' });
  text(word, 0, size * 1.02, { font, color: fg, align: 'center', stroke: 3, alpha: 0.22 });
  ctx.restore();

  const label = bg === C.white || bg === C.lime ? C.ink : C.white;
  text(`[${String(k + 1).padStart(2, '0')}/08]`, 110, 120, { font: FONT.mono(26), color: label, spacing: 3 });
  text('// WHAT WE TALK ABOUT', W - 110, 120, { font: FONT.mono(26), color: label, align: 'right', spacing: 3 });
  text('THE BUSINESS OF TECH', W / 2, H - 90, { font: FONT.mono(24), color: label, align: 'center', spacing: 8, alpha: 0.7 });
  brackets(70, 70, W - 140, H - 140, 50, label, 3, 0.6);
}

// 11 – 15s · code editor + statement
const CODE = [
  [['kw', 'const'], ['p', ' product = '], ['fn', 'build'], ['p', '();']],
  [],
  [['kw', 'if'], ['p', ' (!product.'], ['pr', 'hasMarket'], ['p', ') {']],
  [['p', '  '], ['fn', 'findCustomers'], ['p', '();']],
  [['p', '}']],
  [],
  [['fn', 'price'], ['p', '(product, { currency: '], ['st', "'NGN'"], ['p', ' });']],
  [['fn', 'earnTrust'], ['p', '(people);']],
  [['fn', 'sell'], ['p', '();']],
  [],
  [['cm', '// the rest is business']],
];
const CODE_COLOR = { kw: '#B48CFF', p: '#E4E4EA', fn: C.lime, pr: '#FFFFFF', st: '#FF8A7A', cm: '#8A8A99' };
const CODE_TOTAL = CODE.reduce((n, line) => n + line.reduce((m, [, s]) => m + s.length, 0) + 1, 0);

function sceneCode(lt, t) {
  background(t, { aurora: 0.55, grid: 1 });
  const slide = eOutExpo(prog(lt, 0, 0.55));
  const px = 130 - (1 - slide) * 320;
  const py = 190;
  const pw = 900;
  const ph = 700;
  ctx.save();
  ctx.globalAlpha = slide;
  ctx.fillStyle = 'rgba(16,16,22,0.92)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px, py, pw, ph);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(px, py, pw, 60);
  [C.tangerine, C.lime, C.violet].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(px + 26 + i * 30, py + 24, 14, 14);
  });
  text('after-the-code.ts', px + pw / 2, py + 40, { font: FONT.mono(22), color: 'rgba(255,255,255,0.55)', align: 'center' });

  let budget = Math.floor(CODE_TOTAL * prog(lt, 0.35, 2.9));
  let last = null;
  CODE.forEach((line, i) => {
    const y = py + 120 + i * 52;
    text(String(i + 1).padStart(2, ' '), px + 40, y, { font: FONT.mono(26), color: 'rgba(255,255,255,0.22)' });
    let x = px + 100;
    for (const [kind, s] of line) {
      if (budget <= 0) break;
      const shown = s.slice(0, budget);
      budget -= shown.length;
      text(shown, x, y, { font: FONT.mono(30), color: CODE_COLOR[kind] });
      x += measure(shown, FONT.mono(30));
      last = { x, y };
    }
    budget -= 1;
    if (budget >= 0 && line.length === 0) last = { x: px + 100, y };
  });
  if (last && Math.floor(lt / 0.25) % 2 === 0) {
    ctx.fillStyle = C.lime;
    ctx.fillRect(last.x + 4, last.y - 26, 16, 32);
  }
  // highlight the punchline
  const hp = prog(lt, 2.95, 3.3);
  if (hp > 0) {
    ctx.fillStyle = `rgba(148,205,1,${0.16 * hp})`;
    ctx.fillRect(px + 90, py + 120 + 10 * 52 - 38, 520 * eOut(hp), 50);
  }
  ctx.restore();

  const sx = 1110;
  text('// 02 — WHAT IS BEYOND CODE', sx, 310, { font: FONT.mono(24), color: C.lime, spacing: 3, alpha: prog(lt, 0.4, 0.7) });
  wipeText('EVERYTHING', sx, 420, 92, prog(lt, 0.6, 1.1));
  wipeText('THAT HAPPENS', sx, 520, 92, prog(lt, 0.85, 1.35));
  wipeText('AFTER THE', sx, 620, 92, prog(lt, 1.1, 1.6));
  wipeText('CODE.', sx, 720, 92, prog(lt, 1.35, 1.85), { color: C.lime });
  const sub = typed('Markets · pricing · trust · selling what you build.', prog(lt, 2.0, 3.0));
  text(sub, sx, 800, { font: FONT.body(28), color: 'rgba(255,255,255,0.65)' });
}

// 15 – 21s · the programme (light scene)
const SESSIONS = [
  { label: 'OPENING TALK + LIVE AUDIT', title: ['PERCEPTION', 'MARKETING'], sub: 'How Nigerians decide to trust and buy.', bg: C.tangerine, fg: C.white },
  { label: 'LIVE BUILD', title: ['THE BUILD:', 'SHIPPING FASTER', 'WITH AI'], sub: 'A working feature, built live with AI tools.', bg: C.violet, fg: C.white },
  { label: 'PRACTICAL CLINIC', title: ['COMMUNICATION', '& ETHICS'], sub: 'Proposals, pricing and the hard calls.', bg: C.lime, fg: C.ink },
  { label: 'CLOSING PANEL', title: ['THE HONEST', 'PANEL'], sub: 'Building, selling and surviving in Nigerian tech.', bg: C.ink, fg: C.white },
];
function sceneProgramme(lt, t) {
  background(t, { aurora: 0, grid: 1, base: C.paper, light: true });
  text('// 03 — THE PROGRAMME', 130, 170, { font: FONT.mono(26), color: C.violet, spacing: 3, alpha: prog(lt, 0, 0.3) });
  wipeText('FOUR SESSIONS.', 130, 270, 86, prog(lt, 0.1, 0.6), { color: C.ink });
  wipeText('ONE HONEST CONVERSATION.', 130, 360, 86, prog(lt, 0.3, 0.8), { color: C.ink });

  const cw = 395;
  const gap = 20;
  const cy = 440;
  const ch = 520;
  SESSIONS.forEach((s, i) => {
    const p = prog(lt, 0.8 + i * BEAT, 1.4 + i * BEAT);
    if (p <= 0) return;
    const e = eOutExpo(p);
    const cx = 130 + i * (cw + gap);
    const y = cy + (1 - e) * 140;
    ctx.save();
    ctx.globalAlpha = clamp(p * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx, y, cw, ch);
    ctx.strokeStyle = 'rgba(7,7,10,0.1)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, y, cw, ch);
    ctx.fillStyle = s.bg;
    ctx.fillRect(cx, y, cw, 230);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx, y, cw, 230);
    ctx.clip();
    text(`0${i + 1}`, cx + cw + 6, y + 268, {
      font: FONT.display(260), color: s.fg, align: 'right', alpha: 0.1,
    });
    ctx.restore();
    // label tag
    const tagFont = FONT.mono(17);
    const tw = measure(s.label, tagFont, 2) + 28;
    ctx.fillStyle = s.bg === C.ink ? C.lime : '#FFFFFF';
    ctx.fillRect(cx + 24, y + 26, tw, 36);
    text(s.label, cx + 38, y + 50, { font: tagFont, color: C.ink, spacing: 2 });
    text(`SESSION 0${i + 1}`, cx + 24, y + 205, { font: FONT.mono(18), color: s.fg, spacing: 3, alpha: 0.75 });
    s.title.forEach((line, j) => {
      text(line, cx + 24, y + 290 + j * 46, { font: FONT.display(40), color: C.ink });
    });
    wrap(s.sub, FONT.body(22), cw - 48).forEach((line, j) => {
      text(line, cx + 24, y + 300 + s.title.length * 46 + 20 + j * 32, { font: FONT.body(22), color: 'rgba(7,7,10,0.6)' });
    });
    ctx.restore();
  });
  // scanning highlight once all cards are in
  const hp = lt - 3.2;
  if (hp > 0 && hp < 2.6) {
    const idx = Math.floor(hp / BEAT) % 4;
    brackets(130 + idx * (cw + gap) - 12, cy - 12, cw + 24, ch + 24, 34, C.violet, 4, 1);
  }
}

// 21 – 25s · why attend, quick-fire
const FEATURES = [
  ['01', 'REAL', 'NUMBERS', 'Users, naira, weeks and mistakes.'],
  ['02', 'HONEST', 'FEEDBACK', 'Live audits. A live build. A real panel.'],
  ['03', 'THE ASK', 'BOARD', 'Bring one ask. Bring one offer.'],
  ['04', 'GAMES &', 'DEMOS', 'Breakouts that keep the room talking.'],
];
function sceneFeatures(lt, t) {
  background(t, { aurora: 0.65, grid: 1 });
  const k = Math.min(3, Math.floor(lt / 1));
  const local = lt - k;
  const [num, l1, l2, desc] = FEATURES[k];
  const e = eOutExpo(prog(local, 0, 0.35));
  text('// 04 — WHY ATTEND', 130, 170, { font: FONT.mono(26), color: C.lime, spacing: 3 });

  ctx.save();
  ctx.translate((1 - e) * -120, 0);
  text(num, 110, 760, { font: FONT.display(520), color: C.lime, stroke: 4, alpha: 0.95 });
  ctx.restore();

  ctx.save();
  ctx.translate((1 - e) * 260, 0);
  ctx.globalAlpha = e;
  text(l1, 820, 470, { font: FONT.display(150), color: C.white });
  text(l2, 820, 620, { font: FONT.display(150), color: C.white });
  text(desc, 826, 710, { font: FONT.body(38), color: 'rgba(255,255,255,0.68)' });
  ctx.restore();

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(130 + i * 420, 930, 400, 6);
    const fill = i < k ? 1 : i === k ? eOut(prog(local, 0, 1)) : 0;
    ctx.fillStyle = C.lime;
    ctx.fillRect(130 + i * 420, 930, 400 * fill, 6);
  }
}

// 25 – 28s · poster
function scenePoster(lt, t) {
  ctx.fillStyle = C.violet;
  ctx.fillRect(0, 0, W, H);
  if (poster) {
    const z = 1.2 - 0.2 * eOut(prog(lt, 0, 3));
    const s = Math.max(W / poster.width, H / poster.height) * z;
    const w = poster.width * s;
    const h = poster.height * s;
    ctx.drawImage(poster, W / 2 - w / 2, H / 2 - h / 2 - 40 * (z - 1) * 5, w, h);
  }
  const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
  g.addColorStop(0, 'rgba(7,7,10,0)');
  g.addColorStop(1, 'rgba(7,7,10,0.75)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const bar = (str, y, size, p, color) => {
    if (p <= 0) return;
    const e = eOutExpo(p);
    const w = measure(str, FONT.display(size), 2) + 60;
    ctx.fillStyle = C.ink;
    ctx.fillRect(110, y - size * 0.92, w * e, size * 1.12);
    ctx.save();
    ctx.beginPath();
    ctx.rect(110, y - size, w * e, size * 1.3);
    ctx.clip();
    text(str, 140, y, { font: FONT.display(size), color, spacing: 2 });
    ctx.restore();
  };
  bar('LOOK BEYOND', 900, 96, prog(lt, 0.35, 0.85), C.white);
  bar('THE CODE.', 1010, 96, prog(lt, 0.6, 1.1), C.lime);
  ctx.fillStyle = C.ink;
  ctx.fillRect(110, 90, 470, 50);
  text('FIG.01 — BEYOND CODE 2027', 130, 124, { font: FONT.mono(22), color: C.lime, spacing: 3 });
  brackets(60, 60, W - 120, H - 120, 60, C.lime, 4, 0.9);
}

// 28 – 31.5s · save the date
function sceneDetails(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  text('// SAVE THE DATE', W / 2, 200, { font: FONT.mono(28), color: C.lime, align: 'center', spacing: 6 });
  const block = (str, y, size, bg, fg, rot, p) => {
    if (p <= 0) return;
    const sc = 1.6 - 0.6 * eBack(clamp(p));
    const font = FONT.display(size);
    const w = measure(str, font, 4) + size * 0.8;
    const h = size * 1.25;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(sc, sc);
    ctx.globalAlpha = clamp(p * 4);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h);
    chamferPath(-w / 2, -h / 2, w, h, size * 0.22);
    ctx.fillStyle = bg;
    ctx.fill();
    text(str, 0, size * 0.36, { font, color: fg, align: 'center', spacing: 4 });
    ctx.restore();
  };
  block('SAT 03.04.2027', 380, 150, C.lime, C.ink, -3, prog(lt, 0.0, 0.35));
  block('IBADAN, OYO STATE', 600, 110, C.tangerine, C.white, 2, prog(lt, 0.5, 0.85));
  block('11:00 — 15:00 WAT', 790, 96, C.white, C.ink, -1.5, prog(lt, 1.0, 1.35));
  const line = typed('SEATS ARE LIMITED  ·  REGISTER NOW', prog(lt, 1.6, 2.6));
  if (line) {
    const w = measure('SEATS ARE LIMITED  ·  REGISTER NOW', FONT.mono(30), 4);
    if (Math.floor(lt / 0.25) % 2 === 0) {
      ctx.fillStyle = C.lime;
      ctx.fillRect(W / 2 - w / 2 - 40, 948, 16, 16);
    }
    text(line, W / 2 - w / 2, 966, { font: FONT.mono(30), color: C.white, spacing: 4 });
  }
}

// 31.5 – 36s · end card
function sceneEnd(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  drawLogo(W / 2, H / 2 - 110, 1000, (i) => prog(lt, i * 0.04, 0.45 + i * 0.04), { split: Math.max(0, 16 * (1 - prog(lt, 0, 0.6))) });
  const tp = prog(lt, 0.6, 1.1);
  text('THE BUSINESS OF TECH', W / 2, H / 2 + 230 + (1 - eOutExpo(tp)) * 30, {
    font: FONT.display(56), color: C.white, align: 'center', spacing: 10, alpha: tp,
  });
  const bp = prog(lt, 1.0, 1.4);
  if (bp > 0) {
    const pulse = 1 + 0.025 * Math.sin(lt * Math.PI * 2 * 2);
    const label = 'RESERVE YOUR SEAT  →';
    const font = FONT.display(38);
    const w = measure(label, font, 4) + 100;
    const h = 92;
    ctx.save();
    ctx.translate(W / 2, H / 2 + 340);
    ctx.scale(pulse * (0.7 + 0.3 * eBack(bp)), pulse * (0.7 + 0.3 * eBack(bp)));
    ctx.globalAlpha = clamp(bp * 3);
    chamferPath(-w / 2, -h / 2, w, h, 18);
    ctx.fillStyle = C.lime;
    ctx.fill();
    text(label, 0, 13, { font, color: C.ink, align: 'center', spacing: 4 });
    ctx.restore();
  }
  text('SAT 03.04.2027  ·  IBADAN, OYO STATE  ·  11:00 — 15:00', W / 2, H - 70, {
    font: FONT.mono(24), color: 'rgba(255,255,255,0.6)', align: 'center', spacing: 4, alpha: prog(lt, 1.3, 1.8),
  });
}

/* ───────────────────────── compositor ───────────────────────── */

const CUTS = [
  [3.0, 1.0], [7.0, 0.55], [11.0, 0.45], [15.0, 0.6], [21.0, 0.5], [25.0, 0.85], [28.0, 0.5], [31.5, 0.9],
];

function hud(t) {
  if (t < 3 || (t >= 25 && t < 28)) return;
  const light = t >= 15 && t < 21;
  const col = light ? 'rgba(7,7,10,0.5)' : 'rgba(255,255,255,0.45)';
  text('BEYOND CODE // 2027', 70, 52, { font: FONT.mono(18), color: col, spacing: 3 });
  const sec = Math.floor(t);
  const fr = Math.floor((t % 1) * 30);
  const tc = `00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  text(tc, W - 70, 52, { font: FONT.mono(18), color: col, align: 'right', spacing: 2 });
  if (Math.floor(t / 0.5) % 2 === 0) {
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(W - 70 - measure(tc, FONT.mono(18), 2) - 28, 39, 12, 12);
  }
  text('THE BUSINESS OF TECH', 70, H - 40, { font: FONT.mono(18), color: col, spacing: 3 });
  text('EDITION 01', W - 70, H - 40, { font: FONT.mono(18), color: col, align: 'right', spacing: 3 });
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';

  if (t < 3) sceneBoot(t, t);
  else if (t < 7) sceneLogo(t - 3, t);
  else if (t < 11) sceneWords(t - 7, t);
  else if (t < 15) sceneCode(t - 11, t);
  else if (t < 21) sceneProgramme(t - 15, t);
  else if (t < 25) sceneFeatures(t - 21, t);
  else if (t < 28) scenePoster(t - 25, t);
  else if (t < 31.5) sceneDetails(t - 28, t);
  else sceneEnd(t - 31.5, t);

  for (const [ct, a] of CUTS) {
    if (t >= ct && t < ct + 0.12) glitch(t, 0.8 * (1 - prog(t, ct, ct + 0.12)));
  }
  hud(t);

  ctx.save();
  ctx.drawImage(cache.vignette, 0, 0);
  ctx.globalAlpha = 0.06;
  ctx.drawImage(cache.noise[Math.floor(t * 30) % 4], 0, 0, W, H);
  ctx.restore();

  for (const [ct, a] of CUTS) {
    if (t >= ct && t < ct + 0.2) {
      ctx.fillStyle = `rgba(255,255,255,${a * (1 - prog(t, ct, ct + 0.2))})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  const fadeOut = prog(t, 35.1, 36);
  const fadeIn = 1 - prog(t, 0, 0.25);
  const black = Math.max(fadeOut, fadeIn);
  if (black > 0) {
    ctx.fillStyle = `rgba(0,0,0,${black})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ───────────────────────── soundtrack ───────────────────────── */

function buildAudio(actx, startAt, out) {
  const T = (s) => startAt + s;
  const master = actx.createGain();
  master.gain.setValueAtTime(0.85, T(0));
  master.gain.setValueAtTime(0.85, T(34.6));
  master.gain.linearRampToValueAtTime(0.0001, T(36));
  const comp = actx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 6;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.18;
  master.connect(comp);
  comp.connect(out);

  const noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const env = (g, s, peak, attack, decay) => {
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s) + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + attack + decay);
  };

  function kick(s, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, T(s));
    o.frequency.exponentialRampToValueAtTime(44, T(s) + 0.13);
    env(g, s, 0.95 * v, 0.003, 0.4);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 0.5);
  }
  function noise(s, dur, { type = 'highpass', freq = 8000, q = 0.7, gain = 0.15, attack = 0.002 } = {}) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = actx.createGain();
    env(g, s, gain, attack, dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(T(s), Math.random()); src.stop(T(s) + attack + dur + 0.05);
  }
  const hat = (s, v = 1) => noise(s, 0.05, { freq: 9500, gain: 0.09 * v });
  const openHat = (s) => noise(s, 0.25, { freq: 7000, gain: 0.06 });
  const clap = (s, v = 1) => {
    noise(s, 0.16, { type: 'bandpass', freq: 1700, q: 0.8, gain: 0.32 * v });
    noise(s + 0.012, 0.12, { type: 'bandpass', freq: 2400, q: 1.2, gain: 0.18 * v });
  };
  const crash = (s) => noise(s, 1.4, { freq: 5000, gain: 0.1, attack: 0.005 });
  const click = (s) => noise(s, 0.018, { type: 'bandpass', freq: 3200 + Math.random() * 1500, q: 2, gain: 0.07 });

  function impact(s) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(90, T(s));
    o.frequency.exponentialRampToValueAtTime(28, T(s) + 0.9);
    env(g, s, 1.0, 0.004, 1.3);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 1.4);
    noise(s, 0.6, { type: 'lowpass', freq: 1400, gain: 0.35 });
    crash(s);
  }
  function riser(s, dur, peak = 0.22) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const f = actx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(300, T(s));
    f.frequency.exponentialRampToValueAtTime(7000, T(s + dur));
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s + dur));
    g.gain.exponentialRampToValueAtTime(0.0001, T(s + dur) + 0.05);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(T(s)); src.stop(T(s + dur) + 0.1);
  }
  function bass(s, freq, dur) {
    const o1 = actx.createOscillator();
    const o2 = actx.createOscillator();
    o1.type = 'sawtooth'; o1.frequency.value = freq;
    o2.type = 'square'; o2.frequency.value = freq / 2;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 7;
    lp.frequency.setValueAtTime(1100, T(s));
    lp.frequency.exponentialRampToValueAtTime(150, T(s) + dur);
    const g = actx.createGain();
    env(g, s, 0.26, 0.006, dur);
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master);
    o1.start(T(s)); o2.start(T(s)); o1.stop(T(s) + dur + 0.05); o2.stop(T(s) + dur + 0.05);
  }
  function pad(s, freqs, dur, vol = 0.035) {
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1500;
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.linearRampToValueAtTime(vol, T(s) + 0.25);
    g.gain.setValueAtTime(vol, T(s) + dur - 0.2);
    g.gain.linearRampToValueAtTime(0.0001, T(s) + dur);
    lp.connect(g); g.connect(master);
    for (const f of freqs) {
      for (const det of [-9, 9]) {
        const o = actx.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
        o.connect(lp);
        o.start(T(s)); o.stop(T(s) + dur + 0.05);
      }
    }
  }
  function pluck(s, freq, vol = 0.05) {
    const o = actx.createOscillator();
    o.type = 'square'; o.frequency.value = freq;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4000, T(s));
    lp.frequency.exponentialRampToValueAtTime(400, T(s) + 0.14);
    const g = actx.createGain();
    env(g, s, vol, 0.003, 0.16);
    o.connect(lp); lp.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 0.22);
  }
  function drone(s, dur) {
    for (const [f, v] of [[55, 0.12], [110, 0.05]]) {
      const o = actx.createOscillator();
      o.type = 'sine'; o.frequency.value = f;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, T(s));
      g.gain.linearRampToValueAtTime(v, T(s) + dur * 0.8);
      g.gain.linearRampToValueAtTime(0.0001, T(s) + dur);
      o.connect(g); g.connect(master);
      o.start(T(s)); o.stop(T(s) + dur + 0.05);
    }
  }

  // A minor: Am – F – C – G, one chord per bar (2s) from the drop at 3s.
  const ROOTS = [55, 43.65, 65.41, 49.0];
  const CHORDS = [
    [220, 261.63, 329.63],
    [174.61, 220, 261.63],
    [261.63, 329.63, 392],
    [196, 246.94, 293.66],
  ];
  const barOf = (s) => ((Math.floor((s - 3) / 2) % 4) + 4) % 4;

  // ── intro: boot
  drone(0, 3);
  for (const [a, b, n] of [[0.15, 0.9, 25], [1.0, 1.65, 44], [1.75, 2.25, 36], [2.3, 2.55, 15]]) {
    for (let i = 0; i < n; i += 2) click(a + ((b - a) * i) / n);
  }
  riser(1.4, 1.6);

  // ── impacts
  [3.0, 25.0, 31.5].forEach(impact);
  [7.0, 15.0, 21.0, 28.0].forEach(crash);

  // ── drums
  for (let s = 3.0; s < 34.0; s += BEAT) {
    const beatIdx = Math.round((s - 3) / BEAT);
    const inBreak = s >= 23.0 && s < 25.0;
    const halfTime = s >= 11.0 && s < 13.0;
    if (!inBreak && !(halfTime && beatIdx % 2 === 1)) kick(s);
    if (s >= 7.0 && !inBreak) {
      hat(s + 0.25);
      if (beatIdx % 2 === 1) clap(s);
      if ((s >= 15 && s < 21) || s >= 25) {
        hat(s + 0.125, 0.5);
        hat(s + 0.375, 0.5);
      }
      if (s >= 25 && s < 31.5) openHat(s + 0.25);
    }
  }
  // snare roll into the poster drop
  for (let s = 23.0; s < 25.0; ) {
    const step = s < 24 ? 0.25 : s < 24.5 ? 0.125 : 0.0625;
    clap(s, 0.35 + 0.65 * prog(s, 23, 25));
    s += step;
  }
  riser(23.0, 2.0, 0.3);
  riser(29.5, 2.0, 0.18);
  kick(33.5, 1.2);
  crash(33.5);

  // ── bass (8ths) from 7s
  for (let s = 7.0; s < 33.5; s += BEAT / 2) {
    if (s >= 23.0 && s < 25.0) continue;
    const i = Math.round((s - 7) / (BEAT / 2));
    const root = ROOTS[barOf(s)];
    bass(s, i % 4 === 2 ? root * 2 : root, 0.22);
  }

  // ── pads
  for (let s = 3.0; s < 31.5; s += 2) pad(s, CHORDS[barOf(s)], 2.0);
  pad(31.5, [220, 261.63, 329.63, 440], 4.5, 0.045);

  // ── arpeggio lead in the programme and poster sections
  for (let s = 15.0; s < 31.5; s += BEAT / 4) {
    if (s >= 21.0 && s < 25.0) continue;
    const chord = CHORDS[barOf(s)];
    const i = Math.round((s - 15) / (BEAT / 4));
    const seq = [0, 1, 2, 1, 2, 0, 1, 2];
    pluck(s, chord[seq[i % 8]] * 2, 0.035);
  }
}

/* ───────────────────────── runtime ───────────────────────── */

async function loadImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

const ready = (async () => {
  const fonts = [
    ['Chakra Petch', 'fonts/chakra-petch-latin-700-normal.woff2', '700'],
    ['Chakra Petch', 'fonts/chakra-petch-latin-600-normal.woff2', '600'],
    ['JetBrains Mono', 'fonts/jetbrains-mono-latin-500-normal.woff2', '500'],
    ['Sen', 'fonts/sen-latin-400-normal.woff2', '400'],
    ['Sen', 'fonts/sen-latin-700-normal.woff2', '700'],
  ];
  await Promise.all(
    fonts.map(async ([family, url, weight]) => {
      const face = new FontFace(family, `url(${url})`, { weight });
      await face.load();
      document.fonts.add(face);
    }),
  );
  poster = await loadImage('assets/poster-binoculars.png');
  buildCaches();
  draw(0);
})();

window.drawAt = async (t) => {
  await ready;
  draw(t);
  return true;
};

/**
 * Offline export: renders the soundtrack with an OfflineAudioContext, encodes
 * every frame with WebCodecs (H.264 + AAC) and muxes a fast-start MP4 with
 * Mediabunny. Frame-exact and independent of machine speed. The finished file
 * is streamed out through `window.__saveChunk(base64)`.
 */
window.exportMp4 = async ({ fps = 30, videoBitrate = 14_000_000 } = {}) => {
  await ready;
  const mb = await import('./vendor/mediabunny.min.mjs');

  const sampleRate = 48000;
  const offline = new OfflineAudioContext(2, Math.ceil(sampleRate * DURATION), sampleRate);
  buildAudio(offline, 0, offline.destination);
  const soundtrack = await offline.startRendering();

  const videoCodec = (await mb.canEncodeVideo('avc', { width: W, height: H, bitrate: videoBitrate })) ? 'avc' : 'vp9';
  const audioCodec = (await mb.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate, bitrate: 192_000 })) ? 'aac' : 'opus';

  const output = new mb.Output({
    format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new mb.BufferTarget(),
  });
  const video = new mb.CanvasSource(canvas, { codec: videoCodec, bitrate: videoBitrate, keyFrameInterval: 2 });
  const audio = new mb.AudioBufferSource({ codec: audioCodec, bitrate: 192_000 });
  output.addVideoTrack(video, { frameRate: fps });
  output.addAudioTrack(audio);
  await output.start();

  const total = Math.round(DURATION * fps);
  for (let i = 0; i < total; i++) {
    draw(i / fps);
    await video.add(i / fps, 1 / fps);
    if (i % 90 === 0) console.log(`frame ${i}/${total}`);
  }
  await audio.add(soundtrack);
  await output.finalize();

  const bytes = new Uint8Array(output.target.buffer);
  const CHUNK = 4 * 1024 * 1024;
  for (let offset = 0; offset < bytes.length; offset += CHUNK) {
    const part = bytes.subarray(offset, offset + CHUNK);
    let binary = '';
    for (let i = 0; i < part.length; i += 0x8000) {
      binary += String.fromCharCode.apply(null, part.subarray(i, i + 0x8000));
    }
    await window.__saveChunk(btoa(binary));
  }
  return { videoCodec, audioCodec, frames: total, bytes: bytes.length };
};

/* preview UI */
if (new URLSearchParams(location.search).has('preview')) {
  document.body.classList.add('preview');
  const scrub = document.getElementById('scrub');
  const clock = document.getElementById('clock');
  scrub.addEventListener('input', () => {
    const t = Number(scrub.value);
    clock.textContent = `${t.toFixed(2)}s`;
    window.drawAt(t);
  });
  document.getElementById('play').addEventListener('click', async () => {
    await ready;
    const actx = new AudioContext();
    const startAt = actx.currentTime + 0.2;
    buildAudio(actx, startAt, actx.destination);
    const loop = () => {
      const t = actx.currentTime - startAt;
      draw(clamp(t, 0, DURATION));
      scrub.value = String(clamp(t, 0, DURATION));
      clock.textContent = `${clamp(t, 0, DURATION).toFixed(2)}s`;
      if (t < DURATION) requestAnimationFrame(loop);
      else actx.close();
    };
    requestAnimationFrame(loop);
  });
}
