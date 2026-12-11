/*
 * Beyond Code 2027 — "Anticipate" film.
 *
 * 34 s, 1920×1080, drawn on a canvas as a pure function of time (`draw(t)`),
 * with a synthesised 120 BPM half-time trap soundtrack. Website screens come
 * from assets/site/ (see shots.mjs). "ANTICIPATE" appears once, at the drop.
 * `node render.mjs anticipate` exports it to MP4; open anticipate.html?preview
 * to scrub and play.
 */
'use strict';
// anticipate-vertical.html sets window.VERTICAL for the 9:16 Reels / TikTok cut;
// its scene layouts live in anticipate-vertical.js.
const VERTICAL = Boolean(window.VERTICAL);
const W = VERTICAL ? 1080 : 1920;
const H = VERTICAL ? 1920 : 1080;
const DURATION = 34; // 17 bars at 120 BPM
const BEAT = 60 / 120; // 120 BPM
const BAR = BEAT * 4;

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
 * `glyphP(i)` returns each glyph's 0â†’1 entrance progress.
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

const IMG = {};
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
      const m = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, Math.max(W, H) * 0.62);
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
    const r = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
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


/* ───────────────────────── teaser helpers ───────────────────────── */


function beatPulse(t, from = 0) {
  if (t < from) return 0;
  const ph = ((t - from) % BEAT) / BEAT;
  return Math.exp(-ph * 9);
}

const GLYPHS = '01#%&@<>/\\{}[]=+*?$';
/**
 * Scramble-decode: each character flickers through random glyphs, then locks
 * to its real value, left to right, as `p` goes 0 → 1.
 */
function decode(str, p, seed = 1) {
  const n = str.length;
  let out = '';
  for (let i = 0; i < n; i++) {
    const ch = str[i];
    if (ch === ' ') { out += ' '; continue; }
    const start = (i / n) * 0.6;
    if (p >= start + 0.4) out += ch;
    else if (p > start) out += GLYPHS[Math.floor(rand(seed + i * 7.1 + Math.floor(p * 48)) * GLYPHS.length)];
    else out += ' ';
  }
  return out;
}

/** Text that types on with a blinking block cursor. */
function typeOn(str, x, y, p, t, opts = {}) {
  // centred lines are laid out from their final width so they don't drift
  const shown = typed(str, p);
  const font = opts.font ?? FONT.mono(28);
  const full = measure(str, font, opts.spacing ?? 0);
  const left = opts.align === 'center' ? x - full / 2 : x;
  text(shown, left, y, { ...opts, align: 'left' });
  if (p < 1.15 && Math.floor(t * 4) % 2 === 0) {
    const size = parseInt(font.match(/(\d+)px/)[1], 10);
    const w = measure(shown, font, opts.spacing ?? 0);
    const x0 = left + w;
    ctx.fillStyle = opts.cursor ?? C.lime;
    ctx.fillRect(x0 + 6, y - size * 0.8, size * 0.5, size * 0.95);
  }
}

/** A chamfered chip with display text, centred at (x, y). */
function chip(label, x, y, { bg, fg, size = 56, p = 1, outline = false, rot = 0 }) {
  if (p <= 0) return;
  const font = FONT.display(size);
  const w = measure(label, font, 8) + size * 1.6;
  const h = size * 1.75;
  const s = 0.6 + 0.4 * eBack(clamp(p));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(p * 3);
  chamferPath(-w / 2, -h / 2, w, h, size * 0.32);
  if (outline) {
    ctx.strokeStyle = bg;
    ctx.lineWidth = 4;
    ctx.stroke();
  } else {
    ctx.fillStyle = bg;
    ctx.fill();
  }
  text(label, 0, size * 0.36, { font, color: fg, align: 'center', spacing: 8 });
  ctx.restore();
}


function motifChart(p, color) {
  const n = 48;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    pts.push([140 + u * (W - 280), 940 - u * 360 - Math.sin(k * 1.7) * 38 - Math.sin(k * 0.6) * 30]);
  }
  const upto = Math.max(1, Math.floor(eOut(p) * n));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.slice(0, upto + 1).forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  const [hx, hy] = pts[upto];
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(hx, hy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(`+${Math.round(eOut(p) * 284)}%`, hx - 20, hy - 40, { font: FONT.mono(34), color, align: 'right', spacing: 2 });
}

function motifCounter(p, color) {
  const v = Math.floor(eOut(p) * 1000000000);
  const str = v.toLocaleString('en-US');
  text(str, 120, 840, { font: FONT.display(170), color, spacing: 4 });
  ['REVENUE', 'MARGIN', 'RUNWAY', 'PRICING'].forEach((w, k) => {
    text(w, 124 + k * 300, 940, { font: FONT.mono(28), color, spacing: 4, alpha: 0.75 * prog(p, k * 0.15, k * 0.15 + 0.2) });
  });
}

function motifNodes(p, color) {
  const nodes = [];
  for (let k = 0; k < 16; k++) nodes.push([760 + rand(k * 3.3) * 1040, 460 + rand(k * 5.9) * 480]);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
      if (d > 330) continue;
      const lp = prog(p, (a / nodes.length) * 0.6, (a / nodes.length) * 0.6 + 0.3);
      if (lp <= 0) continue;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(nodes[a][0], nodes[a][1]);
      ctx.lineTo(nodes[a][0] + (nodes[b][0] - nodes[a][0]) * lp, nodes[a][1] + (nodes[b][1] - nodes[a][1]) * lp);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  nodes.forEach(([x, y], k) => {
    const np = prog(p, (k / nodes.length) * 0.6, (k / nodes.length) * 0.6 + 0.15);
    if (np <= 0) return;
    ctx.fillStyle = k % 4 === 0 ? color : C.white;
    ctx.beginPath();
    ctx.arc(x, y, (k % 4 === 0 ? 16 : 10) * eBack(np), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function motifBars(p, color) {
  const n = 9;
  const bw = 120;
  const gap = 50;
  const x0 = W - 120 - n * bw - (n - 1) * gap;
  for (let k = 0; k < n; k++) {
    const bp = eOutExpo(prog(p, k * 0.06, k * 0.06 + 0.45));
    const h = (120 + k * 62) * bp;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.35 + 0.65 * (k / (n - 1));
    ctx.fillRect(x0 + k * (bw + gap), 960 - h, bw, h);
  }
  ctx.globalAlpha = 1;
}


/* ───────────────────────── timeline ───────────────────────── */
// Scene start times in seconds, on a 120 BPM grid (1 beat = 0.5 s, 1 bar = 2 s).

const S = {
  code: 0,
  question: 4,
  themes: 6,
  site: 10,
  business: 18,
  place: 20,
  build: 24,
  anticipate: 26, // the drop: the only "ANTICIPATE"
  end: 30,
};
const THEME_AT = [6, 7, 8, 9];
const SITE = [
  ['hero', 10],
  ['countdown', 11.5],
  ['what', 13],
  ['programme', 14],
  ['merch', 15.5],
  ['register', 16.5],
];
const PLACE = { april: 20.25, year: 21, coords: 21.5, ibadan: 23 };
// lens rings: radius and centre offset as the build hands over to the drop
const LENS_R = 270;
const LENS_Y = H / 2 - 20;

/* ───────────────────────── scenes ───────────────────────── */

// every great product starts with code
const CODE_LINES = [
  'const product = await build(idea);',
  'test(product).then(ship);',
  '$ git push origin main',
  'deploy --prod  ✓',
  'users.onboard();',
  'metrics.watch("growth");',
  'if (shipped) { next(); }',
  'return value;',
];
function sceneCode(lt, t) {
  background(t, { aurora: 0.3 + 0.3 * prog(lt, 0, 3), grid: 0.6 });
  ctx.save();
  for (let k = 0; k < 16; k++) {
    const line = CODE_LINES[k % CODE_LINES.length];
    const y = ((k * 74 + lt * 60) % (H + 100)) - 20;
    text(line, 1080 + (k % 3) * 90, y, { font: FONT.mono(24), color: k % 5 === 0 ? C.lime : C.white, alpha: 0.1 + 0.06 * (k % 3) });
  }
  ctx.restore();
  typeOn('EVERY GREAT PRODUCT', 120, 470, prog(lt, 0.9, 1.9), t, { font: FONT.display(112), color: C.white, spacing: 2, cursor: lt < 1.95 ? C.lime : 'transparent' });
  typeOn('STARTS WITH CODE.', 120, 600, prog(lt, 1.95, 2.8), t, { font: FONT.display(112), color: C.lime, spacing: 2, cursor: lt >= 1.95 ? C.lime : 'transparent' });
  text('$ git push origin main', 124, 770, { font: FONT.mono(28), color: C.white, alpha: 0.6 * prog(lt, 2.6, 2.8), spacing: 2 });
  text('✓ shipped', 124, 820, { font: FONT.mono(28), color: C.lime, alpha: prog(lt, 3.1, 3.25), spacing: 2 });
}

// but what happens after the code?
function sceneQuestion(lt, t) {
  background(t, { aurora: 0.55, grid: 0.8 });
  text('// THE QUESTION', 120, 300, { font: FONT.mono(26), color: C.lime, spacing: 5, alpha: prog(lt, 0, 0.3) });
  wipeText('BUT WHAT HAPPENS', 108, 500, 140, prog(lt, 0.1, 0.4));
  wipeText('AFTER THE CODE?', 108, 670, 140, prog(lt, 0.6, 0.9), { color: C.lime });
  const bp = eOutExpo(prog(lt, 1.0, 1.5));
  ctx.fillStyle = C.tangerine;
  ctx.fillRect(112, 718, 720 * bp, 12);
}

// pricing / pitch / people / deals
const THEMES = [
  { word: 'PRICING.', bg: C.violet, fg: C.white, accent: C.lime, motif: 'counter' },
  { word: 'PITCH.', bg: C.tangerine, fg: C.white, accent: C.ink, motif: 'bars' },
  { word: 'PEOPLE.', bg: C.ink, fg: C.white, accent: C.tangerine, motif: 'nodes' },
  { word: 'DEALS.', bg: C.lime, fg: C.ink, accent: C.ink, motif: 'chart' },
];
function sceneThemes(lt, t) {
  let i = 0;
  while (i < THEMES.length - 1 && t >= THEME_AT[i + 1]) i++;
  const th = THEMES[i];
  const l = t - THEME_AT[i];
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.drawImage(cache.gridDark, 0, 0);
  ctx.restore();
  text(`// THE BUSINESS OF TECH — 0${i + 1}`, 120, 170, { font: FONT.mono(26), color: th.fg, spacing: 4, alpha: 0.8 });
  wipeText(th.word, 108, 400, 230, prog(l, 0, 0.2), { color: th.fg });
  const mp = prog(l, 0.08, 0.95);
  if (th.motif === 'chart') motifChart(mp, th.accent);
  if (th.motif === 'counter') motifCounter(mp, th.accent);
  if (th.motif === 'nodes') motifNodes(mp, th.accent);
  if (th.motif === 'bars') motifBars(mp, th.accent);
}

// the website, screen by screen, inside a browser window
function browserFrame(x, y, w, h, t) {
  const bar = 46;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + 24, y + 30, w, h + bar);
  ctx.fillStyle = '#16161C';
  ctx.fillRect(x, y, w, bar);
  [C.tangerine, '#E8B931', C.lime].forEach((c, k) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + 26 + k * 24, y + bar / 2, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  const pw = 620;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x + w / 2 - pw / 2, y + 10, pw, bar - 20);
  text('BEYOND CODE 2027 · THE BUSINESS OF TECH', x + w / 2, y + bar / 2 + 6, {
    font: FONT.mono(16), color: 'rgba(255,255,255,0.7)', align: 'center', spacing: 2,
  });
  ctx.beginPath();
  ctx.rect(x, y + bar, w, h);
  ctx.clip();
  ctx.fillStyle = C.ink;
  ctx.fillRect(x, y + bar, w, h);
  const now = SITE.findLastIndex(([, s]) => t >= s);
  const [key, start] = SITE[Math.max(0, now)];
  const p = eInOut(prog(t, start, start + 0.4));
  const prev = SITE[now - 1];
  const drift = (t - start) * 14;
  if (prev && p < 1) ctx.drawImage(IMG[prev[0]], x, y + bar - p * h - 20, w, h);
  ctx.drawImage(IMG[key], x, y + bar + (1 - p) * h - Math.min(drift, 30) * p, w, h);
  ctx.restore();
}
function sceneSite(lt, t) {
  background(t, { aurora: 0.9, grid: 1 });
  text('// ONE DAY. ONE ROOM.', 110, 120, { font: FONT.mono(26), color: C.lime, spacing: 5, alpha: prog(lt, 0, 0.3) });
  const fw = 1480;
  const fh = (fw * 1080) / 1920;
  const enter = eOutExpo(prog(lt, 0, 0.6));
  const fx = W - 90 - fw;
  const fy = 170 + (1 - enter) * 600;
  ctx.save();
  ctx.globalAlpha = clamp(enter * 2);
  browserFrame(fx, fy, fw, fh, t);
  brackets(fx - 30, fy - 30, fw + 60, fh + 46 + 60, 54, C.lime, 4, enter);
  ctx.restore();
  chip('REAL NUMBERS', 330, 560, { bg: C.lime, fg: C.ink, size: 40, p: prog(t, 13, 13.3), rot: -3 });
  chip('HONEST FEEDBACK', 380, 700, { bg: C.tangerine, fg: C.white, size: 40, p: prog(t, 14.5, 14.8), rot: 2 });
  chip('USEFUL INTRODUCTIONS', 450, 840, { bg: C.white, fg: C.ink, size: 40, p: prog(t, 16, 16.3), rot: -2 });
}

// the business of tech
function sceneBusiness(lt, t) {
  background(t, { aurora: 0.6, grid: 0.8 });
  text('THIS IS', W / 2, H / 2 - 210, { font: FONT.mono(34), color: C.lime, align: 'center', spacing: 10, alpha: prog(lt, 0, 0.2) });
  const f = FONT.display(190);
  const w1 = measure('THE BUSINESS', f, 4);
  const w2 = measure('OF TECH.', f, 4);
  wipeText('THE BUSINESS', W / 2 - w1 / 2, H / 2 + 40, 190, prog(lt, 0.1, 0.4), { spacing: 4 });
  wipeText('OF TECH.', W / 2 - w2 / 2, H / 2 + 240, 190, prog(lt, 0.6, 0.9), { color: C.lime, spacing: 4 });
  const bp = eOutExpo(prog(lt, 1.0, 1.5));
  ctx.fillStyle = C.tangerine;
  ctx.fillRect(W / 2 - (w1 / 2) * bp, H / 2 + 290, w1 * bp, 14);
}

// April 2027 / Ibadan
function scenePlace(lt, t) {
  ctx.fillStyle = C.violet;
  ctx.fillRect(0, 0, W / 2, H);
  ctx.fillStyle = C.ink;
  ctx.fillRect(W / 2, 0, W / 2, H);
  const sweep = eOutExpo(prog(t, PLACE.ibadan - 0.1, PLACE.ibadan + 0.25));
  ctx.fillStyle = C.tangerine;
  ctx.fillRect(W - (W / 2) * sweep, 0, (W / 2) * sweep, H);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(cache.gridDark, 0, 0);
  ctx.restore();

  text('// WHEN', 110, 200, { font: FONT.mono(26), color: C.white, spacing: 5, alpha: 0.8 });
  wipeText('APRIL', 100, 520, 250, prog(t, PLACE.april, PLACE.april + 0.3));
  wipeText('2027', 100, 790, 250, prog(t, PLACE.year, PLACE.year + 0.3), { color: C.lime });

  text('// WHERE', W / 2 + 110, 200, { font: FONT.mono(26), color: C.white, spacing: 5, alpha: 0.8 });
  const coords = decode('7.3775° N   3.9470° E', prog(t, PLACE.coords, PLACE.ibadan - 0.2), 5);
  text(coords, W / 2 + 110, 320, { font: FONT.mono(40), color: sweep > 0.5 ? C.white : C.lime, spacing: 3 });
  wipeText('IBADAN', W / 2 + 100, 640, 210, prog(t, PLACE.ibadan, PLACE.ibadan + 0.3));
  text('OYO STATE, NIGERIA', W / 2 + 112, 730, { font: FONT.mono(32), color: C.white, spacing: 6, alpha: prog(t, PLACE.ibadan + 0.2, PLACE.ibadan + 0.45) });
}

/** Binocular lens ring with tick marks and a travelling glint. */
function lens(cx, cy, r, t, color = 'rgba(148,205,1,0.75)', glint = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * Math.PI * 2 + t * 0.15;
    const len = k % 9 === 0 ? 26 : 10;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - len), cy + Math.sin(a) * (r - len));
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  if (glint > 0) {
    const ga = t * 1.2 + cx * 0.01;
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * glint})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 16, ga - 0.4, ga);
    ctx.stroke();
  }
  ctx.restore();
}

// the build: a clock that won't wait, then two lenses close in
function sceneBuild(lt, t) {
  background(t, { aurora: 0.25 + 0.4 * prog(lt, 0, 1.4), grid: 0.6 });
  const cx = W / 2;
  const cy = LENS_Y;
  const r = 280;
  const fade = 1 - prog(lt, 1.35, 1.75);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * Math.PI * 2;
    const len = k % 5 === 0 ? 30 : 12;
    ctx.strokeStyle = k % 5 === 0 ? C.white : 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (r - len), cy - Math.cos(a) * (r - len));
    ctx.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r);
    ctx.stroke();
  }
  const turns = 0.2 * lt + 1.2 * lt * lt;
  const ha = turns * Math.PI * 2;
  ctx.strokeStyle = C.lime;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ha) * (r - 40), cy - Math.cos(ha) * (r - 40));
  ctx.stroke();
  ctx.fillStyle = C.lime;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  const pct = Math.min(99, Math.round(prog(lt, 0, 1.4) * 99));
  text(`WHAT'S NEXT  ·  ${String(pct).padStart(2, '0')}%`, cx, cy + r + 100, {
    font: FONT.mono(32), color: C.white, align: 'center', spacing: 6,
  });
  ctx.restore();
  // two lens rings slide in from the sides and lock together
  const meet = eOutExpo(prog(lt, 1.3, 1.9));
  if (meet > 0) {
    for (const side of [-1, 1]) lens(W / 2 + side * (LENS_R * 0.92 + (1 - meet) * 900), LENS_Y, LENS_R, t);
  }
}

// the drop: ANTICIPATE, once, framed by the lenses
function sceneAnticipate(lt, t) {
  background(t, { aurora: 0.5 + 0.5 * prog(lt, 0, 1), grid: 0.7 });
  // lenses widen a touch, then open out like an iris at the end
  const grow = eOutExpo(prog(lt, 0, 0.8));
  const iris = eInOut(prog(lt, 3.3, 4));
  const r = LENS_R + grow * 60 + iris * 900;
  const ringA = 1 - iris;
  for (const side of [-1, 1]) lens(W / 2 + side * r * 0.92, LENS_Y, r, t, `rgba(148,205,1,${0.75 * ringA})`, ringA);
  // crosshair
  ctx.save();
  ctx.globalAlpha = 0.35 * grow * ringA;
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 1100, LENS_Y); ctx.lineTo(W / 2 + 1100, LENS_Y);
  ctx.moveTo(W / 2, LENS_Y - r); ctx.lineTo(W / 2, LENS_Y + r);
  ctx.stroke();
  ctx.restore();

  // the word slams in, then creeps closer
  const slam = eOutExpo(prog(lt, 0, 0.3));
  const scale = (1.7 - 0.7 * slam) * (1 + 0.05 * prog(lt, 0.3, 4));
  const split = 26 * (1 - slam) + 4 + 10 * Math.max(0, beatPulse(t, 0) - 0.6);
  const f = FONT.display(236);
  ctx.save();
  ctx.translate(W / 2, LENS_Y + 80);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(slam * 2) * (1 - iris);
  ctx.globalCompositeOperation = 'screen';
  text('ANTICIPATE', -split, 0, { font: f, color: C.violet, align: 'center', spacing: 8 });
  text('ANTICIPATE', split, 0, { font: f, color: C.tangerine, align: 'center', spacing: 8, alpha: 0.8 });
  ctx.globalCompositeOperation = 'source-over';
  text('ANTICIPATE', 0, 0, { font: f, color: C.lime, align: 'center', spacing: 8 });
  ctx.restore();
  // a scan line sweeps across the word every two beats
  const sp = ((t - S.anticipate) % (BEAT * 2)) / (BEAT * 2);
  ctx.save();
  ctx.globalAlpha = 0.25 * (1 - iris);
  ctx.fillStyle = C.white;
  ctx.fillRect(0, LENS_Y - 120 + sp * 260, W, 3);
  ctx.restore();

  const top = prog(lt, 0.5, 1.3);
  text(decode('BEYOND CODE 2027', top, 3), W / 2, LENS_Y - 160, {
    font: FONT.mono(34), color: C.white, align: 'center', spacing: 12, alpha: clamp(top * 3) * (1 - iris),
  });
  const sub = prog(lt, 0.9, 1.3);
  text('THE BUSINESS OF TECH', W / 2, LENS_Y + 210 + (1 - eOutExpo(sub)) * 30, {
    font: FONT.display(54), color: C.white, align: 'center', spacing: 14, alpha: sub * (1 - iris),
  });
  ctx.save();
  ctx.globalAlpha = 1 - iris;
  chip('APRIL 2027', W / 2 - 190, LENS_Y + 340, { bg: C.lime, fg: C.ink, size: 40, p: prog(lt, 1.5, 1.8) });
  chip('IBADAN', W / 2 + 175, LENS_Y + 340, { bg: C.tangerine, fg: C.white, size: 40, p: prog(lt, 1.75, 2.05) });
  ctx.restore();
}

// reserve your seat
function sceneEnd(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  drawLogo(W / 2, H / 2 - 150, 820, (k) => prog(lt, 0.05 + k * 0.03, 0.45 + k * 0.03), {
    split: Math.max(0, 16 * (1 - prog(lt, 0.05, 0.7))),
  });
  const tp = prog(lt, 0.5, 0.9);
  text('2027  ·  THE BUSINESS OF TECH', W / 2, H / 2 + 130 + (1 - eOutExpo(tp)) * 30, {
    font: FONT.display(50), color: C.white, align: 'center', spacing: 8, alpha: tp,
  });
  const bp = prog(lt, 0.8, 1.1);
  if (bp > 0) {
    const pulse = 1 + 0.025 * beatPulse(lt, 0);
    const label = 'RESERVE YOUR SEAT';
    const bf = FONT.display(48);
    const w = measure(label, bf, 6) + 140;
    const h = 104;
    ctx.save();
    ctx.translate(W / 2, H / 2 + 270);
    ctx.scale(pulse * (0.7 + 0.3 * eBack(bp)), pulse * (0.7 + 0.3 * eBack(bp)));
    ctx.globalAlpha = clamp(bp * 3);
    chamferPath(-w / 2, -h / 2, w, h, 18);
    ctx.fillStyle = C.lime;
    ctx.fill();
    text(label, 0, 17, { font: bf, color: C.ink, align: 'center', spacing: 6 });
    ctx.restore();
  }
  chip('APRIL 2027', W / 2 - 190, H / 2 + 410, { bg: C.white, fg: C.white, size: 34, p: prog(lt, 1.1, 1.4), outline: true });
  chip('IBADAN', W / 2 + 190, H / 2 + 410, { bg: C.white, fg: C.white, size: 34, p: prog(lt, 1.25, 1.55), outline: true });
}

/* ───────────────────────── compositor ───────────────────────── */

const WIPE_COLORS = [C.lime, C.tangerine, C.violet, C.white];
// [time, kind]  kind: 'wipe' (diagonal colour sweep), 'flash' or 'glitch'
const CUTS = [
  [S.question, 'glitch'],
  [THEME_AT[0], 'flash'],
  [THEME_AT[1], 'wipe'],
  [THEME_AT[2], 'wipe'],
  [THEME_AT[3], 'wipe'],
  [S.site, 'flash'],
  [S.business, 'glitch'],
  [S.place, 'flash'],
  [S.build, 'glitch'],
  [S.anticipate, 'flash'],
  [S.anticipate, 'glitch'],
  [S.end, 'flash'],
];

function sceneAt(t) {
  if (t < S.question) return sceneCode(t - S.code, t);
  if (t < S.themes) return sceneQuestion(t - S.question, t);
  if (t < S.site) return sceneThemes(t - S.themes, t);
  if (t < S.business) return sceneSite(t - S.site, t);
  if (t < S.place) return sceneBusiness(t - S.business, t);
  if (t < S.build) return scenePlace(t - S.place, t);
  if (t < S.anticipate) return sceneBuild(t - S.build, t);
  if (t < S.end) return sceneAnticipate(t - S.anticipate, t);
  return sceneEnd(t - S.end, t);
}

function diagonalWipe(t, ct, color) {
  const d = 0.12;
  const p = prog(t, ct - d, ct + d);
  if (p <= 0 || p >= 1) return;
  const skew = 380;
  const bw = W + 2 * skew;
  const x0 = -bw - skew + eInOut(p) * (W + bw + 2 * skew);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0 + skew, 0);
  ctx.lineTo(x0 + bw + skew, 0);
  ctx.lineTo(x0 + bw, H);
  ctx.lineTo(x0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function hud(t) {
  if (t >= S.build + 1.3) return;
  const col = 'rgba(255,255,255,0.55)';
  text('BEYOND CODE // 2027', 70, 52, { font: FONT.mono(18), color: col, spacing: 3 });
  const sec = Math.floor(t);
  const fr = Math.floor((t % 1) * 30);
  const tc = `00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  text(tc, W - 70, 52, { font: FONT.mono(18), color: col, align: 'right', spacing: 2 });
  if (Math.floor(t / BEAT) % 2 === 0) {
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(W - 70 - measure(tc, FONT.mono(18), 2) - 28, 39, 12, 12);
  }
  if (t < S.themes || (t >= S.business && t < S.place) || t >= S.build) {
    text('TRANSMISSION 02', 70, H - 40, { font: FONT.mono(18), color: col, spacing: 3 });
    text('THE BUSINESS OF TECH', W - 70, H - 40, { font: FONT.mono(18), color: col, align: 'right', spacing: 3 });
  }
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';

  const groove = (t >= S.themes && t < S.build) || t >= S.anticipate;
  const z = 1 + (groove ? 0.012 * beatPulse(t, 0) : 0);
  let sx = 0;
  let sy = 0;
  for (const [ct] of CUTS) {
    if (t >= ct && t < ct + 0.3) {
      const k = 1 - prog(t, ct, ct + 0.3);
      sx += (rand(t * 97) - 0.5) * 30 * k;
      sy += (rand(t * 131) - 0.5) * 20 * k;
    }
  }
  ctx.save();
  ctx.translate(W / 2 + sx, H / 2 + sy);
  ctx.scale(z, z);
  ctx.translate(-W / 2, -H / 2);
  sceneAt(t);
  ctx.restore();

  for (const [ct, kind] of CUTS) {
    const len = kind === 'glitch' ? 0.3 : 0.14;
    if (t >= ct && t < ct + len) glitch(t, 1 * (1 - prog(t, ct, ct + len)));
  }
  CUTS.forEach(([ct, kind], k) => {
    if (kind === 'wipe') diagonalWipe(t, ct, WIPE_COLORS[k % WIPE_COLORS.length]);
  });
  hud(t);

  ctx.save();
  ctx.drawImage(cache.vignette, 0, 0);
  ctx.globalAlpha = 0.06;
  ctx.drawImage(cache.noise[Math.floor(t * 30) % 4], 0, 0, W, H);
  ctx.restore();

  for (const [ct, kind] of CUTS) {
    if (kind === 'flash' && t >= ct && t < ct + 0.18) {
      ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - prog(t, ct, ct + 0.18))})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  const black = Math.max(1 - prog(t, 0, 0.3), prog(t, DURATION - 0.8, DURATION));
  if (black > 0) {
    ctx.fillStyle = `rgba(0,0,0,${black})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ───────────────────────── soundtrack ───────────────────────── */
// Dark half-time trap at 120 BPM in F# minor (F#m – D – Bm – C#): saturated
// 808s, a snare on 3, rolling hi-hats, an FM bell melody through an echo,
// brass hits on the big words and a snare-roll build into ANTICIPATE.
function buildAudio(actx, startAt, out) {
  const T = (s) => startAt + s;
  const master = actx.createGain();
  master.gain.setValueAtTime(0.9, T(0));
  master.gain.setValueAtTime(0.9, T(DURATION - 1.0));
  master.gain.linearRampToValueAtTime(0.0001, T(DURATION));
  const comp = actx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 6;
  comp.ratio.value = 5;
  comp.attack.value = 0.003;
  comp.release.value = 0.15;
  master.connect(comp);
  // brick-wall limiter on the final mix so nothing clips
  const limiter = actx.createDynamicsCompressor();
  limiter.threshold.value = -3;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.08;
  const trim = actx.createGain();
  trim.gain.value = 0.92;
  limiter.connect(trim);
  trim.connect(out);
  comp.connect(limiter);

  // side-chained bus for bass, pads and stabs
  const duck = actx.createGain();
  duck.gain.value = 1;
  duck.connect(master);

  const noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < nd.length; i++) {
    seed = (seed * 16807) % 2147483647;
    nd[i] = (seed / 2147483647) * 2 - 1;
  }

  const soft = actx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) {
    const x = (i / 1023) * 2 - 1;
    curve[i] = Math.tanh(x * 2.6);
  }
  soft.curve = curve;
  const logBus = actx.createGain();
  logBus.gain.value = 0.55;
  logBus.connect(soft);
  soft.connect(duck);

  const env = (g, s, peak, attack, decay) => {
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s) + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + attack + decay);
  };

  function kick(s, v = 1, sidechain = true) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(180, T(s));
    o.frequency.exponentialRampToValueAtTime(46, T(s) + 0.11);
    env(g, s, 1.0 * v, 0.002, 0.34);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 0.42);
    if (sidechain) {
      duck.gain.setValueAtTime(0.2, T(s));
      duck.gain.linearRampToValueAtTime(1, T(s) + 0.2);
    }
  }
  let noiseOffset = 0;
  function noise(s, dur, { type = 'highpass', freq = 8000, q = 0.7, gain = 0.15, attack = 0.002, dest = master } = {}) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = actx.createGain();
    env(g, s, gain, attack, dur);
    src.connect(f); f.connect(g); g.connect(dest);
    noiseOffset = (noiseOffset + 0.137) % 1.5;
    src.start(T(s), noiseOffset); src.stop(T(s) + attack + dur + 0.05);
  }
  const hat = (s, v = 1) => noise(s, 0.04, { freq: 9500, gain: 0.08 * v });
  const openHat = (s, v = 1) => noise(s, 0.2, { freq: 7500, gain: 0.07 * v });
  const shaker = (s, v = 1) => noise(s, 0.05, { type: 'bandpass', freq: 6500, q: 1.4, gain: 0.07 * v, attack: 0.012 });
  const clap = (s, v = 1) => {
    noise(s, 0.15, { type: 'bandpass', freq: 1600, q: 0.9, gain: 0.34 * v });
    noise(s + 0.011, 0.12, { type: 'bandpass', freq: 2300, q: 1.2, gain: 0.2 * v });
    noise(s + 0.022, 0.1, { type: 'bandpass', freq: 1900, q: 1.2, gain: 0.14 * v });
  };
  const crash = (s, v = 1) => noise(s, 1.3, { freq: 5200, gain: 0.1 * v, attack: 0.004 });
  const click = (s) => noise(s, 0.016, { type: 'bandpass', freq: 3600, q: 2, gain: 0.08 });
  function whoosh(s, dur = 0.32, up = true) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const f = actx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 2.2;
    f.frequency.setValueAtTime(up ? 400 : 6000, T(s));
    f.frequency.exponentialRampToValueAtTime(up ? 6000 : 400, T(s) + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(0.22, T(s) + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(T(s)); src.stop(T(s) + dur + 0.05);
  }
  function tom(s, freq, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.6, T(s));
    o.frequency.exponentialRampToValueAtTime(freq, T(s) + 0.05);
    env(g, s, 0.28 * v, 0.002, 0.22);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 0.3);
  }
  function logDrum(s, freq, dur = 0.32, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.9, T(s));
    o.frequency.exponentialRampToValueAtTime(freq, T(s) + 0.045);
    env(g, s, 0.9 * v, 0.003, dur);
    o.connect(g); g.connect(logBus);
    o.start(T(s)); o.stop(T(s) + dur + 0.05);
  }
  function impact(s) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, T(s));
    o.frequency.exponentialRampToValueAtTime(30, T(s) + 0.8);
    env(g, s, 1.0, 0.004, 1.1);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 1.2);
    noise(s, 0.5, { type: 'lowpass', freq: 1500, gain: 0.32 });
    crash(s);
  }
  function riser(s, dur, peak = 0.22) {
    const src = actx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const f = actx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(300, T(s));
    f.frequency.exponentialRampToValueAtTime(8000, T(s + dur));
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(peak, T(s + dur));
    g.gain.exponentialRampToValueAtTime(0.0001, T(s + dur) + 0.04);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(T(s)); src.stop(T(s + dur) + 0.1);
  }
  function bass(s, freq, dur, v = 1) {
    const o1 = actx.createOscillator();
    const o2 = actx.createOscillator();
    o1.type = 'sawtooth'; o1.frequency.value = freq;
    o2.type = 'sawtooth'; o2.frequency.value = freq * 1.006;
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 9;
    lp.frequency.setValueAtTime(1600, T(s));
    lp.frequency.exponentialRampToValueAtTime(180, T(s) + dur);
    const g = actx.createGain();
    env(g, s, 0.22 * v, 0.005, dur);
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(duck);
    o1.start(T(s)); o2.start(T(s)); o1.stop(T(s) + dur + 0.05); o2.stop(T(s) + dur + 0.05);
  }
  function stab(s, freqs, v = 1) {
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(5200, T(s));
    lp.frequency.exponentialRampToValueAtTime(700, T(s) + 0.25);
    const g = actx.createGain();
    env(g, s, 0.075 * v, 0.004, 0.3);
    lp.connect(g); g.connect(duck);
    for (const f of freqs) {
      for (const det of [-12, 12]) {
        const o = actx.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f * 2; o.detune.value = det;
        o.connect(lp);
        o.start(T(s)); o.stop(T(s) + 0.4);
      }
    }
  }
  function pad(s, freqs, dur, vol = 0.03) {
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1700;
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.linearRampToValueAtTime(vol, T(s) + 0.2);
    g.gain.setValueAtTime(vol, T(s) + dur - 0.15);
    g.gain.linearRampToValueAtTime(0.0001, T(s) + dur);
    lp.connect(g); g.connect(duck);
    for (const f of freqs) {
      for (const det of [-10, 10]) {
        const o = actx.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
        o.connect(lp);
        o.start(T(s)); o.stop(T(s) + dur + 0.05);
      }
    }
  }
  function beep(s, freq, dur = 0.12, v = 1) {
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    env(g, s, 0.09 * v, 0.003, dur);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + dur + 0.05);
  }
  function drone(s, dur) {
    for (const [f, v] of [[55, 0.12], [110, 0.04]]) {
      const o = actx.createOscillator();
      o.type = 'sine'; o.frequency.value = f;
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, T(s));
      g.gain.linearRampToValueAtTime(v, T(s) + dur * 0.85);
      g.gain.linearRampToValueAtTime(0.0001, T(s) + dur);
      o.connect(g); g.connect(master);
      o.start(T(s)); o.stop(T(s) + dur + 0.05);
    }
  }



  // ── echo (quarter-note triplet feel) for the bell lead
  const echo = actx.createDelay(1);
  echo.delayTime.value = BEAT * 0.75;
  const echoFb = actx.createGain();
  echoFb.gain.value = 0.34;
  const echoTone = actx.createBiquadFilter();
  echoTone.type = 'lowpass'; echoTone.frequency.value = 3200;
  const echoOut = actx.createGain();
  echoOut.gain.value = 0.4;
  echo.connect(echoTone); echoTone.connect(echoFb); echoFb.connect(echo);
  echoTone.connect(echoOut); echoOut.connect(master);

  // ── 808 bus: its own saturation, not side-chained
  const sat = actx.createWaveShaper();
  const satCurve = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) satCurve[i] = Math.tanh(((i / 1023) * 2 - 1) * 3.2);
  sat.curve = satCurve;
  const bus808 = actx.createGain();
  bus808.gain.value = 0.42;
  const low808 = actx.createBiquadFilter();
  low808.type = 'lowpass'; low808.frequency.value = 900;
  bus808.connect(sat); sat.connect(low808); low808.connect(master);

  /** 808: a long sine with a pitch drop in (or a glide from another note). */
  function e808(s, freq, dur, { from = freq * 2.2, glide = 0.05, v = 1 } = {}) {
    const o = actx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(from, T(s));
    o.frequency.exponentialRampToValueAtTime(freq, T(s) + glide);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(0.95 * v, T(s) + 0.004);
    g.gain.setValueAtTime(0.95 * v, T(s) + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + dur);
    o.connect(g); g.connect(bus808);
    o.start(T(s)); o.stop(T(s) + dur + 0.05);
  }
  /** Trap snare: a tight noise crack with a tonal body, layered with the clap. */
  function snare(s, v = 1) {
    noise(s, 0.2, { type: 'bandpass', freq: 2400, q: 0.6, gain: 0.32 * v });
    noise(s, 0.06, { type: 'highpass', freq: 6000, gain: 0.12 * v });
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(260, T(s));
    o.frequency.exponentialRampToValueAtTime(180, T(s) + 0.06);
    env(g, s, 0.2 * v, 0.002, 0.09);
    o.connect(g); g.connect(master);
    o.start(T(s)); o.stop(T(s) + 0.14);
  }
  const rim = (s, v = 1) => noise(s, 0.03, { type: 'bandpass', freq: 3400, q: 6, gain: 0.2 * v });
  /** FM bell: glassy, dark, through the echo. */
  function bell(s, freq, v = 1, dur = 1.1) {
    const car = actx.createOscillator();
    const mod = actx.createOscillator();
    const mg = actx.createGain();
    car.type = 'sine'; car.frequency.value = freq;
    mod.type = 'sine'; mod.frequency.value = freq * 3.5;
    mg.gain.setValueAtTime(freq * 2.4, T(s));
    mg.gain.exponentialRampToValueAtTime(freq * 0.05, T(s) + dur * 0.6);
    mod.connect(mg); mg.connect(car.frequency);
    const g = actx.createGain();
    env(g, s, 0.075 * v, 0.003, dur);
    car.connect(g); g.connect(master); g.connect(echo);
    car.start(T(s)); mod.start(T(s));
    car.stop(T(s) + dur + 0.05); mod.stop(T(s) + dur + 0.05);
  }
  /** Brass-like hit: detuned saws, fast filter swell, for the big words. */
  function brass(s, freqs, dur = 0.9, v = 1) {
    const lp = actx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 1.5;
    lp.frequency.setValueAtTime(400, T(s));
    lp.frequency.exponentialRampToValueAtTime(2600, T(s) + 0.08);
    lp.frequency.exponentialRampToValueAtTime(600, T(s) + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, T(s));
    g.gain.exponentialRampToValueAtTime(0.06 * v, T(s) + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, T(s) + dur);
    lp.connect(g); g.connect(master);
    for (const f of freqs) {
      for (const det of [-9, 0, 9]) {
        const o = actx.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
        o.connect(lp);
        o.start(T(s)); o.stop(T(s) + dur + 0.05);
      }
    }
  }

  // F# minor: F#m – D – Bm – C#
  const ROOTS = [92.5, 73.42, 61.74, 69.3];
  const CHORDS = [
    [185, 220, 277.18],
    [146.83, 185, 220],
    [123.47, 146.83, 185],
    [138.59, 174.61, 207.65],
  ];
  const MELODY = [
    [739.99, 0, 880, 1108.73, 0, 987.77, 880, 0],
    [880, 0, 739.99, 1174.66, 0, 1108.73, 880, 0],
    [739.99, 0, 587.33, 987.77, 0, 880, 739.99, 0],
    [698.46, 0, 830.61, 1108.73, 0, 987.77, 830.61, 0],
  ];
  const bar = (s) => Math.floor(s / BAR + 1e-6) % 4;
  const eighth = BEAT / 2;
  const sixteenth = BEAT / 4;

  function melody(s0, s1, v = 1, oct = 1) {
    for (let b = s0; b < s1 - 1e-6; b += BAR) {
      MELODY[bar(b)].forEach((f, k) => {
        const s = b + k * eighth;
        if (f && s < s1) bell(s, f * oct, k % 4 === 0 ? v : v * 0.75);
      });
    }
  }
  function pads(s0, s1, vol = 0.026) {
    for (let b = s0; b < s1 - 1e-6; b += BAR) pad(b, CHORDS[bar(b)], Math.min(BAR, s1 - b), vol);
  }
  /** Half-time trap beat: 808 + kick pattern, snare on 3, hats with rolls. */
  function beat(s0, s1, { hats = true, snares = true, v808 = 1 } = {}) {
    for (let b = s0; b < s1 - 1e-6; b += BAR) {
      const r = ROOTS[bar(b)];
      const odd = Math.round(b / BAR) % 2 === 1;
      // 808 + kick hits (in beats) and lengths (s)
      const hits = odd ? [[0, 0.7], [1.5, 0.45], [2.75, 0.3], [3.5, 0.5]] : [[0, 0.9], [1.75, 0.5], [3, 0.55]];
      for (const [bt, len] of hits) {
        const s = b + bt * BEAT;
        if (s >= s1) continue;
        kick(s, 0.85);
        e808(s, r, len, bt === 3.5 ? { from: r * 0.75, glide: 0.12, v: v808 } : { v: v808 });
      }
      if (snares) {
        snare(b + 2 * BEAT, 1);
        clap(b + 2 * BEAT, 0.7);
        if (odd) rim(b + 3.75 * BEAT, 0.6);
      }
      if (!hats) continue;
      for (let k = 0; k < 8; k++) {
        const s = b + k * eighth;
        if (odd && k >= 6) {
          // a roll: 16th triplets, then 32nds
          const step = k === 6 ? BEAT / 6 : BEAT / 8;
          for (let x = s; x < s + eighth - 1e-6; x += step) hat(x, 0.4 + 0.5 * prog(x, s, s + eighth));
        } else {
          hat(s, k % 2 ? 0.55 : 0.85);
          if (k === 3 || k === 5) hat(s + sixteenth, 0.4);
        }
      }
      openHat(b + 3 * BEAT + eighth, 0.5);
    }
  }

  // ── 0–4 s: intro — dark bell melody over a pad, keyboard clicks while typing
  pads(0, S.question, 0.022);
  melody(0, S.question, 0.65);
  for (let s = 0.9; s < 2.8; s += 0.06) click(s);
  e808(0.05, ROOTS[0], 1.8, { v: 0.6 });
  rim(3.1, 0.8);

  // ── 4–6 s: the question — hats and 808 enter, riser into the themes
  beat(S.question, S.themes, { snares: false, v808: 0.8 });
  pads(S.question, S.themes, 0.024);
  melody(S.question, S.themes, 0.7);
  riser(S.question + 0.5, S.themes - S.question - 0.5, 0.22);
  for (let s = S.themes - BEAT; s < S.themes - 1e-6; s += sixteenth / 2) snare(s, 0.25 + 0.5 * prog(s, S.themes - BEAT, S.themes));

  // ── 6–10 s: themes — full beat, a brass hit on every word
  impact(S.themes);
  beat(S.themes, S.site);
  pads(S.themes, S.site);
  THEME_AT.forEach((s, i) => {
    brass(s, CHORDS[bar(s)].map((f) => f * 2), 0.8, i === 0 ? 1.1 : 0.9);
    if (i > 0) whoosh(s - 0.2, 0.2, true);
  });

  // ── 10–18 s: the website — groove with the melody, a blip on every screen
  beat(S.site, S.business);
  pads(S.site, S.business);
  melody(S.site, S.business, 0.8);
  SITE.forEach(([, s]) => { beep(s, 1760, 0.05, 0.5); beep(s + 0.06, 2637, 0.05, 0.4); });
  [13, 14.5, 16].forEach((s) => brass(s, CHORDS[bar(s)].map((f) => f * 2), 0.5, 0.7));

  // ── 18–20 s: the business of tech — everything drops but a long 808
  impact(S.business);
  brass(S.business, CHORDS[bar(S.business)].map((f) => f * 2), 1.6, 1.1);
  e808(S.business, ROOTS[bar(S.business)], 1.9, { v: 1 });
  snare(S.business + 2 * BEAT, 1.1);
  clap(S.business + 2 * BEAT, 0.9);
  bell(S.business + BEAT, 1479.98, 0.6, 1.6);
  for (let s = S.place - BEAT; s < S.place - 1e-6; s += sixteenth) snare(s, 0.3 + 0.5 * prog(s, S.place - BEAT, S.place));

  // ── 20–24 s: April 2027 / Ibadan — beat back, hits on each word
  beat(S.place, S.build);
  pads(S.place, S.build);
  melody(S.place, S.build, 0.75);
  [PLACE.april, PLACE.year, PLACE.ibadan].forEach((s, k) => {
    brass(s, CHORDS[bar(s)].map((f) => f * 2), 0.7, k === 2 ? 1.1 : 0.9);
    if (k === 2) impact(s);
  });
  for (let s = PLACE.coords; s < PLACE.ibadan - 0.2; s += 0.12) beep(s, 1200 + rand(s * 7) * 1800, 0.03, 0.35);

  // ── 24–26 s: the build — snare roll speeds up, 808 slides up, then a breath
  for (let s = S.build; s < S.anticipate - 0.25; ) {
    const k = prog(s, S.build, S.anticipate);
    snare(s, 0.3 + 0.7 * k);
    s += k < 0.4 ? eighth : k < 0.75 ? sixteenth : sixteenth / 2;
  }
  for (let s = S.build; s < S.anticipate - 0.25; s += eighth) hat(s, 0.5);
  riser(S.build, S.anticipate - S.build - 0.2, 0.3);
  e808(S.build, ROOTS[3], 1.7, { from: ROOTS[3] * 0.5, glide: 1.4, v: 0.8 });
  pad(S.build, CHORDS[3], S.anticipate - S.build - 0.2, 0.03);
  whoosh(S.anticipate - 0.4, 0.4, true);

  // ── 26–30 s: ANTICIPATE — the drop, melody up an octave
  impact(S.anticipate);
  crash(S.anticipate, 1.2);
  brass(S.anticipate, [...CHORDS[0], 369.99].map((f) => f * 2), 1.8, 1.2);
  beat(S.anticipate, S.end, { v808: 1.1 });
  pads(S.anticipate, S.end, 0.03);
  melody(S.anticipate + BAR / 2, S.end, 0.8, 2);

  // ── 30–34 s: end card — last chord rings out
  impact(S.end);
  brass(S.end, [185, 277.18, 369.99, 440], 2.4, 1);
  e808(S.end, ROOTS[0], 2.8, { v: 0.9 });
  pad(S.end, [92.5, 185, 220, 277.18], DURATION - S.end, 0.03);
  bell(S.end + 0.5, 739.99, 0.7, 1.6);
  bell(S.end + 1.0, 1108.73, 0.55, 1.6);
  bell(S.end + 1.5, 880, 0.5, 2.2);
  rim(DURATION - 1.5, 0.6);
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
  const site = ['hero', 'countdown', 'what', 'programme', 'merch', 'register'];
  await Promise.all(site.map(async (k) => { IMG[k] = await loadImage(`assets/site/${k}${VERTICAL ? '-mobile' : ''}.png`); }));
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
