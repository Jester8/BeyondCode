/*
 * Beyond Code 2027 — "Anticipate" teaser.
 *
 * 20 s at 120 BPM (10 bars). Drawn on a 1920×1080 canvas as a pure function
 * of time (`draw(t)`), with a synthesised trailer soundtrack locked to the
 * same grid. `node render.mjs teaser` exports it to MP4.
 *
 * Open teaser.html?preview to scrub and play in a browser.
 */
const W = 1920;
const H = 1080;
const DURATION = 20; // 10 bars at 120 BPM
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


/* ───────────────────────── teaser helpers ───────────────────────── */

let poster = null;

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

/* ───────────────────────── scenes ───────────────────────── */

// 0 – 4 s · incoming transmission
function sceneSignal(lt, t) {
  background(t, { aurora: 0.25 * prog(lt, 0, 3), grid: 0.6 });
  // heartbeat line across the middle
  const beat = beatPulse(lt, 0.5);
  ctx.save();
  ctx.strokeStyle = C.lime;
  ctx.globalAlpha = 0.35 + 0.5 * beat;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const y0 = H / 2 + 230;
  for (let x = 0; x <= W; x += 8) {
    const phase = ((x / W) * 4 + lt * 1.2) % 1;
    const spike = phase > 0.46 && phase < 0.54 ? Math.sin((phase - 0.46) / 0.08 * Math.PI * 2) * 70 * (0.4 + beat) : 0;
    if (x === 0) ctx.moveTo(x, y0 - spike); else ctx.lineTo(x, y0 - spike);
  }
  ctx.stroke();
  ctx.restore();

  typeOn('> INCOMING TRANSMISSION', 120, 220, prog(lt, 0.25, 1.25), t, { font: FONT.mono(30), color: C.lime, spacing: 4 });
  if (lt >= 1.5 && lt < 2.5) {
    text(decode('THE CODE SHIPS.', prog(lt, 1.5, 2.1), 3), W / 2, H / 2 + 40, {
      font: FONT.display(150), color: C.white, align: 'center', spacing: 4,
    });
  }
  if (lt >= 2.5) {
    const p = prog(lt, 2.5, 2.9);
    const s = 1.25 - 0.25 * eOutExpo(p);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(s, s);
    text('THEN WHAT?', 0, 55, { font: FONT.display(190), color: C.lime, align: 'center', spacing: 6, alpha: clamp(p * 3) });
    ctx.restore();
  }
}

// 4 – 8 s · the business of tech, one theme per beat pair
const THEMES = [
  { word: 'MARKETS.', bg: C.violet, fg: C.white, accent: C.lime, motif: 'chart' },
  { word: 'MONEY.', bg: C.tangerine, fg: C.white, accent: C.ink, motif: 'counter' },
  { word: 'NETWORKS.', bg: C.ink, fg: C.white, accent: C.tangerine, motif: 'nodes' },
  { word: 'SCALE.', bg: C.lime, fg: C.ink, accent: C.ink, motif: 'bars' },
];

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

function sceneThemes(lt, t) {
  const i = Math.min(THEMES.length - 1, Math.floor(lt / 1));
  const th = THEMES[i];
  const l = lt - i;
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.drawImage(cache.gridDark, 0, 0);
  ctx.restore();
  text(`// THE BUSINESS OF TECH — 0${i + 1}`, 120, 170, { font: FONT.mono(26), color: th.fg, spacing: 4, alpha: 0.8 });
  wipeText(th.word, 108, 400, 230, prog(l, 0, 0.22), { color: th.fg });
  const mp = prog(l, 0.1, 0.95);
  if (th.motif === 'chart') motifChart(mp, th.accent);
  if (th.motif === 'counter') motifCounter(mp, th.accent);
  if (th.motif === 'nodes') motifNodes(mp, th.accent);
  if (th.motif === 'bars') motifBars(mp, th.accent);
}

// 8 – 12 s · the question, then the answer
function sceneQuestion(lt, t) {
  background(t, { aurora: 0.6, grid: 0.8 });
  const q = 'WHAT HAPPENS AFTER THE CODE?';
  const out = eOutExpo(prog(lt, 2, 2.35));
  ctx.save();
  ctx.translate(0, -out * 300);
  ctx.globalAlpha = 1 - 0.65 * out;
  typeOn(q, W / 2, H / 2 + 30, prog(lt, 0.1, 1.5), t, { font: FONT.display(96), color: C.white, align: 'center', spacing: 3 });
  ctx.restore();
  if (lt >= 2) {
    const p1 = prog(lt, 2, 2.3);
    const p2 = prog(lt, 2.25, 2.55);
    const f = FONT.display(200);
    const w1 = measure('THE BUSINESS', f, 4);
    const w2 = measure('OF TECH.', f, 4);
    wipeText('THE BUSINESS', W / 2 - w1 / 2, H / 2 + 60, 200, p1, { spacing: 4 });
    wipeText('OF TECH.', W / 2 - w2 / 2, H / 2 + 270, 200, p2, { color: C.lime, spacing: 4 });
    const bp = eOutExpo(prog(lt, 2.5, 3));
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(W / 2 - (w1 / 2) * bp, H / 2 + 320, w1 * bp, 14);
  }
}

// 12 – 14 s · ANTICIPATE, decoded behind a binocular viewfinder
function sceneAnticipate(lt, t) {
  background(t, { aurora: 0.35, grid: 0.7 });
  // two lens rings scanning left → right
  const sweep = eInOut(prog(lt, 0, 2));
  const cx = 300 + sweep * (W - 600);
  const r = 250;
  ctx.save();
  ctx.strokeStyle = 'rgba(148,205,1,0.55)';
  ctx.lineWidth = 4;
  for (const dx of [-r * 0.92, r * 0.92]) {
    ctx.beginPath();
    ctx.arc(cx + dx, H / 2 - 20, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + dx - 26, H / 2 - 20); ctx.lineTo(cx + dx + 26, H / 2 - 20);
    ctx.moveTo(cx + dx, H / 2 - 46); ctx.lineTo(cx + dx, H / 2 + 6);
    ctx.stroke();
  }
  ctx.restore();
  const word = 'ANTICIPATE';
  const p = prog(lt, 0.05, 1.5);
  const s = 1 + 0.04 * Math.exp(-((lt - 1.5) ** 2) * 30) * (lt > 1.4 ? 1 : 0);
  ctx.save();
  ctx.translate(W / 2, H / 2 + 60);
  ctx.scale(s, s);
  text(decode(word, p, 11), 0, 0, { font: FONT.display(250), color: p >= 1 ? C.lime : C.white, align: 'center', spacing: 14 });
  ctx.restore();
  const sig = Math.round(prog(lt, 0, 1.9) * 100);
  text(`LOOKING AHEAD  ·  SIGNAL ${String(sig).padStart(3, '0')}%`, W / 2, H - 170, {
    font: FONT.mono(28), color: C.white, align: 'center', spacing: 5, alpha: 0.8,
  });
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(W / 2 - 360, H - 140, 720, 6);
  ctx.fillStyle = C.lime;
  ctx.fillRect(W / 2 - 360, H - 140, 720 * (sig / 100), 6);
}

// 14 – 16 s · the poster opens through the binocular lenses
function scenePoster(lt, t) {
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, H);
  const open = eOutExpo(prog(lt, 0, 0.7));
  const r = 40 + open * 1300;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2 - r * 0.6, H / 2, r, 0, Math.PI * 2);
  ctx.arc(W / 2 + r * 0.6, H / 2, r, 0, Math.PI * 2);
  ctx.clip();
  if (poster) {
    const z = 1.1 - 0.08 * eOut(prog(lt, 0, 2));
    const sc = Math.max(W / poster.width, H / poster.height) * z;
    const w = poster.width * sc;
    const h = poster.height * sc;
    ctx.drawImage(poster, W / 2 - w / 2, H / 2 - h / 2, w, h);
  }
  ctx.restore();
  chip('APRIL 2027', 330, H - 130, { bg: C.lime, fg: C.ink, size: 54, p: prog(lt, 0.6, 0.95), rot: -3 });
  chip('IBADAN', W - 300, H - 130, { bg: C.tangerine, fg: C.white, size: 54, p: prog(lt, 0.85, 1.2), rot: 3 });
  text('ANTICIPATE', W / 2, 110, {
    font: FONT.display(54), color: C.white, align: 'center', spacing: 22, alpha: prog(lt, 0.5, 0.9),
  });
}

// 16 – 20 s · end card
function sceneEnd(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  text(decode('ANTICIPATE', prog(lt, 0.05, 0.7), 21), W / 2, 230, {
    font: FONT.display(72), color: C.lime, align: 'center', spacing: 28,
  });
  drawLogo(W / 2, H / 2 - 30, 860, (k) => prog(lt, 0.1 + k * 0.035, 0.55 + k * 0.035), {
    split: Math.max(0, 16 * (1 - prog(lt, 0.1, 0.8))),
  });
  const tp = prog(lt, 0.7, 1.1);
  text('2027  ·  THE BUSINESS OF TECH', W / 2, H / 2 + 250 + (1 - eOutExpo(tp)) * 30, {
    font: FONT.display(54), color: C.white, align: 'center', spacing: 8, alpha: tp,
  });
  chip('APRIL 2027', W / 2 - 230, H / 2 + 380, { bg: C.lime, fg: C.ink, size: 46, p: prog(lt, 1.0, 1.35) });
  chip('IBADAN', W / 2 + 230, H / 2 + 380, { bg: C.white, fg: C.white, size: 46, p: prog(lt, 1.15, 1.5), outline: true });
  text('STAY TUNED', W / 2, H - 38, {
    font: FONT.mono(22), color: 'rgba(255,255,255,0.55)', align: 'center', spacing: 8, alpha: prog(lt, 1.5, 2),
  });
}

/* ───────────────────────── compositor ───────────────────────── */

const S = { signal: 0, themes: BAR * 2, question: BAR * 4, anticipate: BAR * 6, poster: BAR * 7, end: BAR * 8 };
const WIPE_COLORS = [C.lime, C.tangerine, C.violet, C.white];
// [time, kind]  kind: 'wipe' (diagonal colour sweep), 'flash' or 'glitch'
const CUTS = [
  [S.themes, 'flash'],
  [S.themes + 1, 'wipe'],
  [S.themes + 2, 'wipe'],
  [S.themes + 3, 'wipe'],
  [S.question, 'glitch'],
  [S.question + 2, 'flash'],
  [S.anticipate, 'glitch'],
  [S.poster, 'flash'],
  [S.end, 'flash'],
];

function sceneAt(t) {
  if (t < S.themes) return sceneSignal(t, t);
  if (t < S.question) return sceneThemes(t - S.themes, t);
  if (t < S.anticipate) return sceneQuestion(t - S.question, t);
  if (t < S.poster) return sceneAnticipate(t - S.anticipate, t);
  if (t < S.end) return scenePoster(t - S.poster, t);
  return sceneEnd(t - S.end, t);
}

function diagonalWipe(t, ct, color) {
  const d = 0.14;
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
  if (t >= S.poster) return;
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
  if (t < S.themes || t >= S.question) {
    text('TRANSMISSION 01', 70, H - 40, { font: FONT.mono(18), color: col, spacing: 3 });
    text('THE BUSINESS OF TECH', W - 70, H - 40, { font: FONT.mono(18), color: col, align: 'right', spacing: 3 });
  }
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';

  const groove = (t >= S.themes && t < S.question) || (t >= S.poster && t < S.end);
  const z = 1 + (groove ? 0.014 * beatPulse(t, 0) : 0);
  let sx = 0;
  let sy = 0;
  for (const [ct] of CUTS) {
    if (t >= ct && t < ct + 0.3) {
      const k = 1 - prog(t, ct, ct + 0.3);
      sx += (rand(t * 97) - 0.5) * 34 * k;
      sy += (rand(t * 131) - 0.5) * 22 * k;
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
// 120 BPM trailer: heartbeat and drone, a driving groove under the themes,
// a riser and accelerating snare into ANTICIPATE, impacts on every reveal.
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
  comp.connect(out);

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

  // A minor trailer progression: Am – F – C – G, one chord per bar.
  const ROOTS = [55, 43.65, 65.41, 49];
  const CHORDS = [
    [220, 261.63, 329.63],
    [174.61, 220, 261.63],
    [261.63, 329.63, 392],
    [196, 246.94, 293.66],
  ];
  const chordAt = (s) => Math.floor(s / BAR + 1e-6) % 4;
  const sixteenth = BEAT / 4;

  // ── 0–4 s: transmission — drone, heartbeat, typing, riser
  drone(0, S.themes);
  for (let s = 0.5; s < S.themes - 0.1; s += BEAT * 2) {
    kick(s, 0.55, false);
    kick(s + 0.17, 0.4, false);
  }
  for (let s = 0.3; s < 1.25; s += 0.05) click(s);
  beep(1.5, 660, 0.1, 0.7);
  beep(1.75, 880, 0.08, 0.5);
  impact(2.5);
  riser(2.9, S.themes - 2.9, 0.22);
  whoosh(S.themes - 0.32, 0.32, true);

  // ── 4–8 s: themes — full groove, a stab and crash on every word
  for (let s = S.themes; s < S.question - 1e-6; s += BEAT) {
    const b = Math.round((s - S.themes) / BEAT);
    kick(s);
    if (b % 2 === 1) clap(s);
    openHat(s + BEAT / 2);
    for (let k = 0; k < 4; k++) hat(s + k * sixteenth, k === 2 ? 0.9 : 0.45);
    bass(s + BEAT / 2, ROOTS[chordAt(s)], BEAT * 0.45);
  }
  THEMES.forEach((_, i) => {
    const s = S.themes + i;
    crash(s, i === 0 ? 1 : 0.6);
    stab(s, CHORDS[chordAt(s)], 1.1);
    stab(s + BEAT * 0.5, CHORDS[chordAt(s)], 0.5);
    if (i > 0) whoosh(s - 0.25, 0.25, true);
  });
  impact(S.themes);

  // ── 8–12 s: the question — pulse bass under typing, then the answer slams
  for (let s = S.question; s < S.question + 2 - 1e-6; s += sixteenth) {
    bass(s, 55, sixteenth * 0.8, 0.45);
  }
  for (let s = S.question + 0.1; s < S.question + 1.5; s += 0.055) click(s);
  pad(S.question, CHORDS[0], 2, 0.03);
  impact(S.question + 2);
  stab(S.question + 2, CHORDS[1], 1.2);
  stab(S.question + 2.25, CHORDS[1], 0.8);
  for (let s = S.question + 2; s < S.anticipate - 1e-6; s += BEAT) {
    const b = Math.round((s - S.question - 2) / BEAT);
    if (b % 2 === 0) kick(s, 1);
    if (b % 2 === 1) clap(s, 0.9);
    openHat(s + BEAT / 2, 0.7);
    bass(s + BEAT / 2, ROOTS[1], BEAT * 0.45);
  }
  pad(S.question + 2, CHORDS[1], 2, 0.035);

  // ── 12–14 s: ANTICIPATE — riser, accelerating snare roll, decode ticks
  drone(S.anticipate, S.poster - S.anticipate);
  riser(S.anticipate, S.poster - S.anticipate, 0.32);
  for (let s = S.anticipate; s < S.poster - 1e-6; ) {
    const k = prog(s, S.anticipate, S.poster);
    clap(s, 0.25 + 0.7 * k);
    s += k < 0.5 ? BEAT / 2 : k < 0.75 ? sixteenth * 2 : sixteenth;
  }
  for (let k = 0; k < 10; k++) beep(S.anticipate + 0.1 + k * 0.14, 990 + k * 60, 0.05, 0.4);
  beep(S.anticipate + 1.5, 1318.5, 0.25, 0.8);

  // ── 14–16 s: the reveal — big impact and the groove back at full tilt
  impact(S.poster);
  crash(S.poster, 1.2);
  for (let s = S.poster; s < S.end - 1e-6; s += BEAT) {
    const b = Math.round((s - S.poster) / BEAT);
    kick(s, 1.1);
    if (b % 2 === 1) clap(s);
    openHat(s + BEAT / 2);
    for (let k = 0; k < 4; k++) hat(s + k * sixteenth, k === 2 ? 1 : 0.5);
    bass(s + BEAT / 2, ROOTS[chordAt(s)], BEAT * 0.45);
    bass(s + BEAT * 0.75, ROOTS[chordAt(s)] * 2, BEAT * 0.2, 0.6);
  }
  pad(S.poster, CHORDS[chordAt(S.poster)], 2, 0.035);
  stab(S.poster + BEAT * 1.2, CHORDS[chordAt(S.poster)], 1);
  stab(S.poster + BEAT * 1.7, CHORDS[chordAt(S.poster)], 1);
  whoosh(S.end - 0.3, 0.3, true);

  // ── 16–20 s: end card — final hit, a long chord, a last pulse
  impact(S.end);
  stab(S.end, CHORDS[0], 1.3);
  pad(S.end, [220, 261.63, 329.63, 440], DURATION - S.end, 0.045);
  bass(S.end, 55, 2.5, 0.8);
  kick(S.end + BAR, 0.9, false);
  kick(S.end + BAR + 0.17, 0.6, false);
  beep(S.end + BAR, 880, 0.3, 0.4);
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
