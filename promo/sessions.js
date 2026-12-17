/*
 * Beyond Code 2027 — session promos and the Ask Board explainer.
 *
 * One engine, five films, two shapes:
 *   ?film=ask | perception | build | ethics | panel
 *   &fmt=wide (1920x1080, YouTube)  |  tall (1080x1920, Instagram Reels / Shorts)
 *
 * The Ask Board film is 20 s at 120 BPM (10 bars). Each session film is 30 s at
 * 128 BPM (16 bars). Everything is drawn as a pure function of time, and the
 * soundtrack is synthesised on the same bar grid, so picture and sound stay in
 * step. `node render-sessions.mjs` exports them all to MP4.
 *
 * Files: sessions.js (helpers + copy), sessions-motifs.js (the little
 * animated scenes), sessions-audio.js (soundtrack), sessions-run.js (timeline,
 * compositor, export).
 */
const Q = new URLSearchParams(location.search);
const FILM = Q.get('film') || 'ask';
const FEED = Q.get('fmt') === 'feed'; // 4:5, 1080x1350 (Instagram feed)
const TALL = Q.get('fmt') === 'tall' || FEED; // portrait layouts
const W = TALL ? 1080 : 1920;
const H = FEED ? 1350 : TALL ? 1920 : 1080;
const BPM = FILM === 'ask' ? 120 : 128;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const BARS = FILM === 'ask' ? 10 : 16;
const DURATION = BARS * BAR;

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
canvas.width = W;
canvas.height = H;
if (TALL) canvas.classList.add('tall');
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
const lerp = (a, b, k) => a + (b - a) * k;
/** 0 → 1 with a little overshoot, starting at `at`. */
const pop = (s, at, len = 0.35) => eBack(prog(s, at, at + len));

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

function wrap(str, font, maxWidth, spacing = 0) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next, font, spacing) > maxWidth && line) {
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

/** Slide text up inside a clip box (editorial wipe). Left-aligned at x. */
function wipeText(str, x, y, size, p, opts = {}) {
  if (p <= 0) return;
  const e = eOutExpo(p);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 20, y - size * 1.0, measure(str, FONT.display(size), opts.spacing ?? 0) + 60, size * 1.25);
  ctx.clip();
  text(str, x, y + (1 - e) * size * 1.1, { font: FONT.display(size), ...opts });
  ctx.restore();
}

/** A small chamfered label, centred at (x, y). */
function tag(label, x, y, { bg = C.white, fg = C.ink, size = 26, p = 1, rot = 0, outline = false } = {}) {
  if (p <= 0) return;
  const font = FONT.display(size);
  const w = measure(label, font, 3) + size * 1.5;
  const h = size * 1.9;
  const k = 0.6 + 0.4 * eBack(clamp(p));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 3);
  chamferPath(-w / 2, -h / 2, w, h, size * 0.3);
  if (outline) {
    ctx.strokeStyle = bg;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.fillStyle = bg;
    ctx.fill();
  }
  text(label, 0, size * 0.34, { font, color: fg, align: 'center', spacing: 3 });
  ctx.restore();
}

/** A big chamfered chip (end card, stickers). */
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

function panel(x, y, w, h, { fill = 'rgba(16,16,22,0.94)', stroke = 'rgba(255,255,255,0.16)', c = 22, lw = 2 } = {}) {
  chamferPath(x, y, w, h, c);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

const GLYPHS = '01#%&@<>/\\{}[]=+*?$';
/** Scramble-decode: characters flicker, then lock left to right as p goes 0 → 1. */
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
  const shown = typed(str, p);
  const font = opts.font ?? FONT.mono(28);
  text(shown, x, y, { ...opts, align: 'left' });
  if (p < 1.15 && Math.floor(t * 4) % 2 === 0) {
    const size = parseInt(font.match(/(\d+)px/)[1], 10);
    const w = measure(shown, font, opts.spacing ?? 0);
    ctx.fillStyle = opts.cursor ?? C.lime;
    ctx.fillRect(x + w + 4, y - size * 0.8, size * 0.5, size * 0.95);
  }
}

/** Price with a drawn naira sign (the brand fonts have no ₦ glyph). */
function price(value, x, y, size, color, align = 'left') {
  const font = FONT.display(size);
  const wN = measure('N', font);
  const total = wN + measure(value, font) + size * 0.06;
  const x0 = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  text('N', x0, y, { font, color });
  ctx.save();
  ctx.fillStyle = color;
  const bh = size * 0.055;
  for (const k of [0.27, 0.45]) ctx.fillRect(x0 - size * 0.08, y - size * k - bh / 2, wN + size * 0.16, bh);
  ctx.restore();
  text(value, x0 + wN + size * 0.06, y, { font, color });
  return total;
}

/* ───────────────────────── tiny icons ───────────────────────── */

/** Circle + tick, drawn on as p goes 0 → 1. */
function check(x, y, r, color, p = 1) {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha *= clamp(p * 3);
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * eOut(clamp(p * 1.6)));
  ctx.stroke();
  const q = prog(p, 0.4, 1);
  if (q > 0) {
    const A = [-r * 0.45, r * 0.02];
    const B = [-r * 0.1, r * 0.38];
    const D = [r * 0.5, -r * 0.34];
    ctx.beginPath();
    ctx.moveTo(...A);
    const k1 = clamp(q * 2);
    ctx.lineTo(lerp(A[0], B[0], k1), lerp(A[1], B[1], k1));
    if (q > 0.5) {
      const k2 = clamp((q - 0.5) * 2);
      ctx.lineTo(lerp(B[0], D[0], k2), lerp(B[1], D[1], k2));
    }
    ctx.stroke();
  }
  ctx.restore();
}

function cross(x, y, r, color, p = 1) {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.2;
  ctx.lineCap = 'round';
  ctx.globalAlpha *= clamp(p * 3);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  const k = eOut(p) * r * 0.42;
  ctx.beginPath();
  ctx.moveTo(-k, -k); ctx.lineTo(k, k);
  ctx.moveTo(k, -k); ctx.lineTo(-k, k);
  ctx.stroke();
  ctx.restore();
}

function warn(x, y, r, color, p = 1) {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  const k = 0.6 + 0.4 * eBack(clamp(p));
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 3);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.95, r * 0.75);
  ctx.lineTo(-r * 0.95, r * 0.75);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  text('!', 0, r * 0.58, { font: FONT.display(r * 1.15), color: C.ink, align: 'center' });
  ctx.restore();
}

function star(x, y, r, fill, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/** Head and shoulders, centred on the head's base (x, y). `s` ≈ shoulder width. */
function person(x, y, s, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.34, s * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.55);
  ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.02, x, y - s * 0.02);
  ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.02, x + s * 0.5, y + s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function lock(x, y, s, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = s * 0.11;
  ctx.beginPath();
  ctx.arc(0, -s * 0.12, s * 0.22, Math.PI, 0);
  ctx.lineTo(s * 0.22, s * 0.05);
  ctx.moveTo(-s * 0.22, -s * 0.12);
  ctx.lineTo(-s * 0.22, s * 0.05);
  ctx.stroke();
  chamferPath(-s * 0.34, s * 0.02, s * 0.68, s * 0.5, s * 0.1);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(0, s * 0.24, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function coin(x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.14;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  ctx.restore();
  price('', x, y + r * 0.32, r * 0.95, color, 'center');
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

/** Draw the wordmark centred at (cx, cy), `width` px wide. `glyphP(i)` = 0→1 entrance per glyph. */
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

const cache = {};

function offscreen(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  return c;
}

function buildCaches() {
  cache.gridDark = offscreen(W, H, (g) => {
    g.strokeStyle = 'rgba(255,255,255,0.085)';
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

function background(t, { aurora = 1, grid = 1, tint = null } = {}) {
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, H);
  if (aurora > 0) {
    ctx.save();
    ctx.globalAlpha = aurora;
    ctx.globalCompositeOperation = 'screen';
    const S = 1500;
    ctx.drawImage(cache.blobViolet, W * 0.18 + Math.sin(t * 0.35) * 140 - S / 2, H * 0.2 + Math.cos(t * 0.3) * 90 - S / 2, S, S);
    ctx.drawImage(cache.blobTangerine, W * 0.85 + Math.cos(t * 0.28) * 120 - S / 2, H * 0.28 + Math.sin(t * 0.33) * 80 - S / 2, S, S);
    ctx.drawImage(cache.blobLime, W * 0.58 + Math.sin(t * 0.22) * 160 - S / 2, H * 1.02 - S / 2, S, S);
    ctx.restore();
  }
  if (tint) {
    // a soft glow of the session colour behind the stage
    const st = LAY.stage;
    const g = ctx.createRadialGradient(st.x + st.w / 2, st.y + st.h / 2, 20, st.x + st.w / 2, st.y + st.h / 2, Math.max(st.w, st.h) * 0.75);
    g.addColorStop(0, `${tint}33`);
    g.addColorStop(1, `${tint}00`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (grid > 0) {
    ctx.save();
    ctx.globalAlpha = grid;
    ctx.drawImage(cache.gridDark, 0, 0);
    ctx.restore();
  }
  // slow scanline sweep
  const y = ((t % 4.5) / 4.5) * (H + 400) - 200;
  const g = ctx.createLinearGradient(0, y - 120, 0, y + 120);
  g.addColorStop(0, 'rgba(148,205,1,0)');
  g.addColorStop(0.5, 'rgba(148,205,1,0.06)');
  g.addColorStop(1, 'rgba(148,205,1,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 120, W, 240);
}

function glitch(t, intensity) {
  if (intensity <= 0) return;
  const seed = Math.floor(t * 30);
  for (let i = 0; i < 7; i++) {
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

function beatPulse(t, from = 0) {
  if (t < from) return 0;
  const ph = ((t - from) % BEAT) / BEAT;
  return Math.exp(-ph * 9);
}

/* ───────────────────────── layout ───────────────────────── */
// Wide: copy on the left, the little animated scene on the right.
// Tall: copy on top, scene below; everything that matters stays inside the
// Reels / Shorts safe area (roughly y 270 → 1540).

const LAY = TALL
  ? {
      align: 'center', tx: W / 2, tw: 900, top: 330,
      head: 88, sub: 40, kick: 26,
      stage: { x: 90, y: 840, w: 900, h: 700 },
      hook: 96, hookW: 900, hookY: 800,
    }
  : {
      align: 'left', tx: 120, tw: 800, top: null,
      head: 100, sub: 40, kick: 26,
      stage: { x: 1010, y: 160, w: 800, h: 760 },
      hook: 118, hookW: 1560, hookY: 540,
    };

/* ───────────────────────── copy ───────────────────────── */
// All copy comes from the event site's programme page. No speakers, and no
// venue (still to be confirmed).

const SESSIONS = {
  perception: {
    n: 1,
    accent: C.tangerine,
    label: 'OPENING TALK AND LIVE AUDIT',
    main: 'Perception Marketing',
    sub: 'How Nigerians Decide to Trust and Buy',
    hook: 'Why do people trust one brand and scroll past another?',
    glyph: '01',
    beats: [
      { motif: 'positioning', kicker: 'POSITIONING AND SIGNALS', head: 'What people see first.', sub: 'Positioning and brand signals decide who gets a second look.' },
      { motif: 'pricing', kicker: 'PRICING IN NAIRA', head: 'Price tells a story.', sub: 'How naira pricing shapes what people believe about your product.' },
      { motif: 'proof', kicker: 'SOCIAL PROOF', head: 'Proof beats promises.', sub: 'Reviews and real customers build trust faster than any claim.' },
      { motif: 'audit', kicker: 'THE LIVE AUDIT', head: 'Three products. Audited live.', sub: 'Then a live audit of three attendee products, with honest feedback.' },
    ],
  },
  build: {
    n: 2,
    accent: C.violet,
    label: 'LIVE BUILD FOR ENGINEERS',
    main: 'The Build',
    sub: 'Shipping Faster with AI',
    hook: 'Want to ship faster? Watch it built live.',
    glyph: '02',
    beats: [
      { motif: 'code', kicker: 'THE LIVE BUILD', head: 'A real feature. Built live.', sub: 'Watch a working feature come together with AI tools, line by line.' },
      { motif: 'saved', kicker: 'WHERE AI HELPS', head: 'Hours saved.', sub: 'See exactly where AI speeds the work up.' },
      { motif: 'wrong', kicker: 'WHERE IT GETS THINGS WRONG', head: 'And where it slips.', sub: 'AI makes mistakes. Learn to catch them before your users do.' },
      { motif: 'local', kicker: 'LOCAL CONDITIONS', head: 'Built for how Nigeria works.', sub: 'Build for the networks, payments and phones your users really have.' },
    ],
  },
  ethics: {
    n: 3,
    accent: C.lime,
    label: 'PRACTICAL CLINIC',
    main: 'Communication and Ethics',
    sub: 'Doing Business People Trust',
    hook: 'Can you win the deal and keep their trust?',
    glyph: '03',
    beats: [
      { motif: 'messages', kicker: 'MESSAGES THAT GET REPLIES', head: 'Say it clearly.', sub: 'Write proposals and messages people actually answer.' },
      { motif: 'proposal', kicker: 'HONEST EXPECTATIONS', head: 'Say the price. Say the timeline.', sub: 'Honest expectations on price and timelines keep clients for good.' },
      { motif: 'scales', kicker: 'THE HARD CALLS', head: 'Customer data. Money.', sub: 'Work through the hard calls on customer data and money.' },
      { motif: 'trust', kicker: 'BUSINESS PEOPLE TRUST', head: 'Practise it in the room.', sub: 'A practical clinic, built for doing business people can trust.' },
    ],
  },
  panel: {
    n: 4,
    accent: C.paper,
    label: 'CLOSING PANEL',
    main: 'The Honest Panel',
    sub: 'Building, Selling and Surviving in Nigerian Tech',
    hook: 'What really happens beyond the code?',
    glyph: '04',
    beats: [
      { motif: 'seats', kicker: 'FOUR PRACTITIONERS', head: 'Four voices. One stage.', sub: 'Practitioners from different corners of tech, side by side.' },
      { motif: 'words', kicker: 'AN HONEST CONVERSATION', head: 'The real story.', sub: 'What really happens beyond the code, told openly.' },
      { motif: 'questions', kicker: 'QUESTIONS FROM THE ROOM', head: 'Your turn to ask.', sub: 'The panel takes questions from the room.' },
      { motif: 'finale', kicker: 'THE LAST SESSION', head: 'End the day on the truth.', sub: 'The closing panel of Beyond Code 2027.' },
    ],
  },
};

// Bars per scene. Sessions: hook 2, title 2, beats 2+2+2+3, end 3 = 16 bars.
// Ask Board: hook 2, three beats of 2, end 2 = 10 bars.
function buildFilm() {
  if (FILM === 'ask') {
    return {
      accent: C.lime,
      grooveFrom: 2,
      riserBar: 7,
      endBar: 8,
      scenes: [
        {
          kind: 'hook', bars: 2, glyph: '?', accent: C.tangerine, tag: 'THE ASK BOARD',
          phrases: [
            { text: 'Stuck on something?', from: 0.1, to: 2.0 },
            { text: 'Got something to give?', from: 2.1, to: 4.0 },
          ],
        },
        { kind: 'beat', bars: 2, motif: 'board', accent: C.lime, kicker: 'THE ASK BOARD', head: 'One ask. One offer.', sub: 'Post both. That is the whole entry fee.' },
        { kind: 'beat', bars: 2, motif: 'match', accent: C.tangerine, kicker: 'FIND YOUR MATCH', head: 'Meet people who can help.', sub: 'And people who need exactly what you can give.' },
        { kind: 'beat', bars: 2, motif: 'badges', accent: C.violet, kicker: 'DURING THE BREAK AND AFTER THE CLOSE', head: 'Find the right person fast.', sub: 'Role-coloured badges show you who is who.' },
        { kind: 'end', bars: 2, accent: C.lime, chipTop: 'THE ASK BOARD', tagline: 'ONE ASK. ONE OFFER.' },
      ],
    };
  }
  const S = SESSIONS[FILM];
  if (!S) throw new Error(`Unknown film: ${FILM}`);
  const durations = [2, 2, 2, 3];
  return {
    accent: S.accent,
    grooveFrom: 2,
    riserBar: 12,
    endBar: 13,
    session: S,
    scenes: [
      { kind: 'hook', bars: 2, glyph: S.glyph, accent: S.accent, tag: `SESSION ${String(S.n).padStart(2, '0')} OF 04`, phrases: [{ text: S.hook, from: 0.15, to: 3.75 }] },
      { kind: 'title', bars: 2, accent: S.accent, S },
      ...S.beats.map((b, i) => ({ kind: 'beat', bars: durations[i], accent: S.accent, ...b })),
      { kind: 'end', bars: 3, accent: S.accent, chipTop: `SESSION ${String(S.n).padStart(2, '0')} OF 04`, tagline: S.main.toUpperCase() },
    ],
  };
}

const F = buildFilm();
{
  let bar = 0;
  for (const sc of F.scenes) {
    sc.start = bar * BAR;
    sc.dur = sc.bars * BAR;
    sc.end = sc.start + sc.dur;
    bar += sc.bars;
  }
  if (bar !== BARS) throw new Error(`Bars add up to ${bar}, expected ${BARS}`);
}
