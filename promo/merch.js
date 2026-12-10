/*
 * Beyond Code 2027 — merch drop film.
 *
 * 33.75 s at 128 BPM (18 bars). Drawn on a 1920×1080 canvas as a pure function
 * of time (`draw(t)`), with a synthesised afro-house soundtrack locked to the
 * same grid. `node render.mjs merch` exports it to MP4.
 *
 * Open merch.html?preview to scrub and play in a browser.
 */
'use strict';
const W = 1920;
const H = 1080;
const DURATION = (60 / 128) * 4 * 18; // 18 bars at 128 BPM = 33.75 s
const BEAT = 60 / 128; // 128 BPM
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

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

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

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ brand logo â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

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

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ cached layers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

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


/* ───────────────────────── merch helpers ───────────────────────── */

const IMAGES = {
  collection: 'collection',
  tee: 'tshirt-black-logo',
  teeNavy: 'tshirt-navy-logo',
  teeWhite: 'tshirt-white-geometric',
  tees: 't-shirts',
  hat: 'bucket-hat',
  tote: 'tote-black-color-logo',
  toteNavy: 'tote-navy',
  toteNatural: 'tote-natural-canvas',
  toteBlack: 'tote-black-white-logo',
  bottles: 'bottles',
  jotter: 'jotter-navy',
  pens: 'pen-colors',
  hoodie: 'hoodie-navy.jpg',
  hoodieBlack: 'hoodie-black.jpg',
  hoodieWhite: 'hoodie-white.jpg',
  polo: 'polo-navy.jpg',
  poloBlack: 'polo-black.jpg',
  poloWhite: 'polo-white.jpg',
};

/** Largest [w, h] with the image's own aspect ratio that fits in maxW × maxH. */
function fitSize(img, maxW, maxH) {
  const s = Math.min(maxW / img.width, maxH / img.height);
  return [img.width * s, img.height * s];
}

/**
 * Draw the whole image (never cropped) centred at (cx, cy), w × h, inside a
 * white frame with a drop shadow. Transform with `scale` / `rot` (degrees).
 */
function framedPhoto(img, cx, cy, w, h, { frame = 12, scale = 1, rot = 0, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-w / 2 - frame + 22, -h / 2 - frame + 26, w + frame * 2, h + frame * 2);
  ctx.fillStyle = C.white;
  ctx.fillRect(-w / 2 - frame, -h / 2 - frame, w + frame * 2, h + frame * 2);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

/** Price with a drawn naira sign (the brand fonts have no ₦ glyph). */
function price(value, x, y, size, color, align = 'left') {
  const font = FONT.display(size);
  if (value === 'FREE') {
    text('FREE', x, y, { font, color, align });
    return measure('FREE', font);
  }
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

/** Repeating outlined words sliding sideways, used behind products. */
function marquee(str, y, size, speed, color, alpha, t, stroke = 3) {
  const font = FONT.display(size);
  const unit = `${str}  ·  `;
  const w = measure(unit, font, 6);
  let x = -((t * speed) % w) - w;
  while (x < W) {
    text(unit, x, y, { font, color, alpha, spacing: 6, stroke });
    x += w;
  }
}

/** Short decaying pulse on every beat after `from`. */
function beatPulse(t, from = 0) {
  if (t < from) return 0;
  const ph = ((t - from) % BEAT) / BEAT;
  return Math.exp(-ph * 9);
}

function swatches(list, x, y, p) {
  list.forEach(([name, hex], i) => {
    const q = clamp((p - i * 0.12) * 3);
    if (q <= 0) return;
    const s = eBack(q);
    ctx.save();
    ctx.translate(x + i * 150 + 26, y);
    ctx.scale(s, s);
    ctx.fillStyle = hex;
    ctx.fillRect(-26, -26, 52, 52);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-26, -26, 52, 52);
    ctx.restore();
    text(name, x + i * 150 + 66, y + 8, { font: FONT.mono(20), color: 'rgba(255,255,255,0.85)', spacing: 2, alpha: q });
  });
}

/* ───────────────────────── scenes ───────────────────────── */

// 0 – 1 bar · loading the drop
function sceneLoad(lt, t) {
  background(t, { aurora: 0.35 * prog(lt, 0.2, BAR), grid: 0.6 * prog(lt, 0, 1) });
  const line = '> fetching merch_drop_001 ...';
  text(typed(line, prog(lt, 0.1, 1.0)), 140, 200, { font: FONT.mono(30), color: C.lime, spacing: 1 });
  if (Math.floor(lt * 4) % 2 === 0) {
    const cx = 140 + measure(typed(line, prog(lt, 0.1, 1.0)), FONT.mono(30), 1) + 6;
    ctx.fillStyle = C.lime;
    ctx.fillRect(cx, 175, 16, 32);
  }
  // progress bar
  const bp = eInOut(prog(lt, 0.3, BAR - 0.05));
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(140, 250, W - 280, 6);
  ctx.fillStyle = C.lime;
  ctx.fillRect(140, 250, (W - 280) * bp, 6);
  text(`${String(Math.round(bp * 100)).padStart(3, '0')}%`, W - 140, 300, {
    font: FONT.mono(26), color: 'rgba(255,255,255,0.6)', align: 'right', spacing: 2,
  });
  wipeText('OFFICIAL', W / 2 - measure('OFFICIAL', FONT.display(230), 8) / 2, 640, 230, prog(lt, 0.45, 0.95), { spacing: 8 });
  wipeText('MERCH', W / 2 - measure('MERCH', FONT.display(230), 8) / 2, 860, 230, prog(lt, 0.7, 1.2), { spacing: 8, color: C.lime });
}

// 1 – 2 bars · 3 · 2 · 1 · DROP
const COUNT = [
  ['3', C.tangerine, C.white],
  ['2', C.violet, C.white],
  ['1', C.lime, C.ink],
  ['DROP.', C.ink, C.white],
];
function sceneCount(lt, t) {
  const i = Math.min(3, Math.floor(lt / BEAT));
  const bl = lt - i * BEAT;
  const [label, bg, fg] = COUNT[i];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  if (i === 3) background(t, { aurora: 0.6, grid: 0.8 });
  // ghost stripes
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = fg;
  for (let k = 0; k < 9; k++) ctx.fillRect(0, k * 128 + ((lt * 600) % 128), W, 24);
  ctx.restore();
  const s = 1 + 0.35 * Math.exp(-bl * 14);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(s, s);
  const size = i === 3 ? 380 : 760;
  if (i === 3) {
    text(label, -10, 0, { font: FONT.display(size), color: C.violet, align: 'center', baseline: 'middle', alpha: 0.8 });
    text(label, 10, 0, { font: FONT.display(size), color: C.lime, align: 'center', baseline: 'middle', alpha: 0.8 });
  }
  text(label, 0, i === 3 ? 0 : 30, { font: FONT.display(size), color: fg, align: 'center', baseline: 'middle' });
  ctx.restore();
  text(`DROP 001 · T-MINUS ${3 - Math.min(i, 3)}`, 70, H - 90, {
    font: FONT.mono(22), color: fg, alpha: 0.7, spacing: 4,
  });
}

// 2 – 4 bars · the collection
function sceneCollection(lt, t) {
  background(t, { aurora: 0.7, grid: 0.8 });
  const [pw, ph] = fitSize(IMG.collection, 1130, 760);
  const enter = eOutExpo(prog(lt, 0, 0.5));
  framedPhoto(IMG.collection, W - 90 - pw / 2 + (1 - enter) * 300, H / 2, pw, ph, {
    scale: 1.04 - 0.04 * eOut(prog(lt, 0, BAR * 2)), alpha: clamp(enter * 2),
  });
  text('// THE BEYOND CODE COLLECTION', 110, 300, { font: FONT.mono(24), color: C.lime, spacing: 4, alpha: prog(lt, 0.1, 0.4) });
  const words = [['WEAR', C.white], ['WHAT', C.white], ['YOU', C.lime], ['BUILD.', C.lime]];
  words.forEach(([w, col], k) => {
    const at = k * BEAT * 2;
    wipeText(w, 104, 480 + k * 150, 158, prog(lt, at, at + 0.35), { color: col });
  });
  sticker(`0${PRODUCTS.length} PIECES · 2027`, W - 300, H / 2 + ph / 2 + 70, { bg: C.tangerine, fg: C.white, rot: -4, p: prog(lt, BEAT * 6, BEAT * 7), size: 28 });
}

const PRODUCTS = [
  { key: 'tee', name: 'T-SHIRTS', line: 'Logo tees in navy, black and white.', price: '8,000', bg: C.violet,
    colors: [['NAVY', '#101C35'], ['BLACK', '#07070A'], ['WHITE', '#FFFFFF']] },
  { key: 'hoodie', name: 'HOODIES', line: 'Heavyweight hoodies with the full-colour logo.', price: '15,000', bg: C.tangerine,
    colors: [['NAVY', '#101C35'], ['BLACK', '#07070A'], ['WHITE', '#FFFFFF']] },
  { key: 'polo', name: 'POLO SHIRTS', line: 'Piqué polos with an embroidered chest logo.', price: '15,000', bg: '#101C35',
    colors: [['NAVY', '#101C35'], ['BLACK', '#07070A'], ['WHITE', '#FFFFFF']],
    sticker: C.lime, bracket: C.lime },
  { key: 'hat', name: 'BUCKET HATS', line: 'Everyday bucket hats, black or white.', price: '5,000', bg: C.violet,
    colors: [['WHITE', '#FFFFFF'], ['BLACK', '#07070A']] },
  { key: 'tote', name: 'TOTE BAGS', line: 'Totes in navy, black, white and natural.', price: '5,000', bg: C.tangerine,
    colors: [['NAVY', '#101C35'], ['BLACK', '#07070A'], ['WHITE', '#FFFFFF'], ['NATURAL', '#E8DCC7']] },
  { key: 'bottles', name: 'BOTTLES', line: 'Reusable branded bottles, two finishes.', price: '10,000', bg: C.ink,
    colors: [['WHITE', '#FFFFFF'], ['BLACK', '#07070A']], bracket: C.lime },
  { key: 'jotter', name: 'JOTTERS', line: 'Wire-bound jotters in white and navy.', price: '3,000', bg: C.violet,
    colors: [['WHITE', '#FFFFFF'], ['NAVY', '#101C35']] },
  { key: 'pens', name: 'PENS', line: 'Branded pens in assorted colours.', price: 'FREE', bg: C.tangerine,
    colors: [['NAVY', '#101C35'], ['WHITE', '#FFFFFF'], ['PURPLE', '#7C3AED']] },
];

// 4 – 12 bars · one product per bar
function sceneProduct(i, lt, t) {
  const p = PRODUCTS[i];
  const flip = i % 2 === 1;
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(cache.gridDark, 0, 0);
  ctx.restore();
  marquee(p.name, 330, 300, 900, C.white, 0.13, t + i, 3);
  marquee(p.name, 1020, 300, -700, C.white, 0.09, t + i, 3);

  // photo card
  // photo card: the whole photo, sized to its own aspect ratio
  const img = IMG[p.key];
  const [cw, ch] = fitSize(img, 900, 760);
  const slot = 900;
  const cx = flip ? 140 + slot / 2 : W - 140 - slot / 2;
  const cy = H / 2 + 10;
  const enter = eOutExpo(prog(lt, 0, 0.45));
  const punch = 1 + 0.025 * beatPulse(lt, 0);
  const rot = (flip ? -1 : 1) * 3 * (1 - enter) + (flip ? 1.2 : -1.2);
  const x = cx + (flip ? -1 : 1) * (1 - enter) * 1100;
  framedPhoto(img, x, cy, cw, ch, { scale: punch, rot });
  ctx.save();
  ctx.translate(x, cy);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(punch, punch);
  brackets(-cw / 2 - 40, -ch / 2 - 40, cw + 80, ch + 80, 60, p.bracket ?? C.white, 5, enter);
  ctx.restore();

  // copy column
  const tx = flip ? 140 + slot + 120 : 140;
  const fg = C.white;
  text(`ITEM 0${i + 1} / 0${PRODUCTS.length}`, tx, 250, { font: FONT.mono(26), color: fg, alpha: 0.75 * prog(lt, 0.05, 0.3), spacing: 4 });
  wipeText(p.name, tx - 4, 410, p.name.length > 9 ? 100 : p.name.length > 8 ? 112 : 136, prog(lt, 0.08, 0.5), { color: fg });
  const lines = wrap(p.line, FONT.body(34), 640);
  lines.forEach((l, k) => text(l, tx, 490 + k * 46, { font: FONT.body(34), color: fg, alpha: 0.85 * prog(lt, 0.25, 0.55) }));

  // price slam on beat 2
  const sp = prog(lt, BEAT, BEAT + 0.3);
  if (sp > 0) {
    const s = 1.6 - 0.6 * eBack(sp);
    ctx.save();
    ctx.translate(tx, 690);
    ctx.rotate(-3 * Math.PI / 180);
    ctx.scale(s, s);
    ctx.globalAlpha = clamp(sp * 4);
    const size = 92;
    const label = p.price === 'FREE' ? 'FREE' : `N${p.price}`;
    const w = measure(label, FONT.display(size)) + 90;
    ctx.fillStyle = p.sticker ?? C.white;
    chamferPath(0, -size * 0.95, w, size * 1.3, 22);
    ctx.fill();
    price(p.price, 45, 0, size, C.ink);
    ctx.restore();
  }
  swatches(p.colors, tx, 860, prog(lt, BEAT * 2, BEAT * 3.2));
}

// 12 – 14 bars · colourway stutter, one cut per beat
const COLOURWAYS = [
  ['hoodie', 'NAVY', '#101C35', C.white],
  ['hoodieBlack', 'BLACK', C.ink, C.white],
  ['hoodieWhite', 'WHITE', C.white, C.ink],
  ['poloWhite', 'WHITE', C.white, C.ink],
  ['polo', 'NAVY', '#101C35', C.white],
  ['poloBlack', 'BLACK', C.ink, C.white],
  ['toteNatural', 'NATURAL', '#E8DCC7', C.ink],
  ['tees', 'ALL OF THEM.', C.lime, C.ink],
];
function sceneColourways(lt, t) {
  const i = Math.min(COLOURWAYS.length - 1, Math.floor(lt / BEAT));
  const bl = lt - i * BEAT;
  const [key, label, chip, chipFg] = COLOURWAYS[i];
  background(t, { aurora: 0.8, grid: 1 });
  // the whole photo on the right, popping in on every cut
  const [pw, ph] = fitSize(IMG[key], 1160, 860);
  framedPhoto(IMG[key], W - 80 - 580, H / 2 + 20, pw, ph, { scale: 1 + 0.05 * Math.exp(-bl * 14), rot: i % 2 ? 1 : -1 });
  // left column
  text('PICK YOUR', 80, 250, { font: FONT.display(76), color: C.white, spacing: 3 });
  text('COLOURWAY', 80, 336, { font: FONT.display(76), color: C.lime, spacing: 3 });
  for (let k = 0; k < COLOURWAYS.length; k++) {
    ctx.fillStyle = k <= i ? C.lime : 'rgba(255,255,255,0.2)';
    ctx.fillRect(80 + k * 52, 390, 38, 12);
  }
  // colour chip slam, scaled to fit the column
  const font = FONT.display(120);
  const w = measure(label, font, 6) + 110;
  const s = Math.min(1, 560 / w) * (1 + 0.4 * Math.exp(-bl * 16));
  ctx.save();
  ctx.translate(80 + (w * Math.min(1, 560 / w)) / 2, 700);
  ctx.rotate((i % 2 ? 2 : -2) * Math.PI / 180);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-w / 2 + 16, -90 + 18, w, 180);
  ctx.fillStyle = chip;
  ctx.fillRect(-w / 2, -90, w, 180);
  ctx.strokeStyle = chipFg === C.ink ? C.ink : C.lime;
  ctx.lineWidth = 6;
  ctx.strokeRect(-w / 2, -90, w, 180);
  text(label, 0, 6, { font, color: chipFg, align: 'center', baseline: 'middle', spacing: 6 });
  ctx.restore();
}

// 14 – 16 bars · the bundle
const BUNDLE = [
  ['tee', 'TEE'],
  ['hoodie', 'HOODIE'],
  ['polo', 'POLO'],
  ['hat', 'HAT'],
  ['tote', 'TOTE'],
  ['bottles', 'BOTTLE'],
  ['jotter', 'JOTTER'],
  ['pens', 'PEN'],
];
function sceneBundle(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  const shake = lt > BAR * 1.5 ? (rand(Math.floor(t * 60)) - 0.5) * 10 * prog(lt, BAR * 1.5, BAR * 2) : 0;
  ctx.save();
  ctx.translate(shake, -shake * 0.6);
  text('// ALL-IN BUNDLE', 104, 170, { font: FONT.mono(28), color: C.lime, spacing: 5, alpha: prog(lt, 0, 0.3) });
  wipeText('ONE OF EVERYTHING.', 98, 290, 116, prog(lt, 0.05, 0.5));

  // 8 tiles, 4 × 2, each a whole photo above its label
  const tw = 270;
  const imgH = 190;
  const th = imgH + 46;
  const gx = 30;
  const gy = 40;
  const x0 = 104;
  const y0 = 360;
  BUNDLE.forEach(([key, label], k) => {
    const at = BEAT * (0.4 + k * 0.6);
    const q = prog(lt, at, at + 0.3);
    if (q <= 0) return;
    const e = eBack(q);
    const x = x0 + (k % 4) * (tw + gx);
    const y = y0 + Math.floor(k / 4) * (th + gy) + (1 - eOutExpo(q)) * 220;
    const [fw, fh] = fitSize(IMG[key], tw, imgH);
    ctx.save();
    ctx.translate(x + tw / 2, y + th / 2);
    ctx.rotate(((k % 2 ? 1 : -1) * 3 * (1 - eOutExpo(q))) * Math.PI / 180);
    ctx.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
    ctx.globalAlpha = clamp(q * 3);
    const top = -th / 2 + (imgH - fh);
    ctx.fillStyle = C.white;
    ctx.fillRect(-fw / 2 - 6, top - 6, fw + 12, fh + 12);
    ctx.drawImage(IMG[key], -fw / 2, top, fw, fh);
    ctx.fillStyle = C.ink;
    ctx.fillRect(-tw / 2, th / 2 - 40, tw, 40);
    text(label, -tw / 2 + 16, th / 2 - 11, { font: FONT.display(24), color: C.white, spacing: 3 });
    text(`0${k + 1}`, tw / 2 - 16, th / 2 - 13, { font: FONT.mono(16), color: C.lime, align: 'right' });
    ctx.restore();
  });

  // price column: was / now / saving
  const px = 1330;
  const wasP = prog(lt, BEAT * 5.2, BEAT * 5.6);
  if (wasP > 0) {
    ctx.save();
    ctx.globalAlpha = wasP * 0.7;
    text('BOUGHT SEPARATELY', px, 430, { font: FONT.mono(22), color: C.white, spacing: 4 });
    price('61,000', px, 510, 60, C.white);
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(px - 8, 488, measure('N61,000', FONT.display(60)) * wasP + 16, 8);
    ctx.restore();
  }
  const sp = prog(lt, BEAT * 5.8, BEAT * 6.1);
  if (sp > 0) {
    const s = 1.6 - 0.6 * eBack(sp);
    const size = 92;
    const w = measure('N45,000', FONT.display(size)) + 90;
    ctx.save();
    ctx.translate(px, 660);
    ctx.rotate(-3 * Math.PI / 180);
    ctx.scale(s, s);
    ctx.globalAlpha = clamp(sp * 4);
    ctx.fillStyle = C.lime;
    chamferPath(0, -size * 0.95, w, size * 1.3, 22);
    ctx.fill();
    price('45,000', 45, 0, size, C.ink);
    ctx.restore();
  }
  const sv = prog(lt, BEAT * 6.4, BEAT * 6.9);
  if (sv > 0) {
    const size = 44;
    const label = 'SAVE ';
    const w = measure(label, FONT.display(size)) + measure('N16,000', FONT.display(size)) + 60;
    const s = 0.55 + 0.45 * eBack(clamp(sv));
    ctx.save();
    ctx.translate(px + 20, 800);
    ctx.rotate(4 * Math.PI / 180);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(sv * 3);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(8, -size + 10, w, size * 1.6);
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(0, -size, w, size * 1.6);
    text(label, 30, 14, { font: FONT.display(size), color: C.white });
    price('16,000', 30 + measure(label, FONT.display(size)), 14, size, C.white);
    ctx.restore();
  }
  const fp = prog(lt, BEAT * 6.6, BEAT * 7.1);
  text('ONE ORDER. ONE BUNDLE.', W / 2, 1000, {
    font: FONT.display(56), color: C.white, align: 'center', spacing: 6, alpha: fp,
  });
  ctx.restore();
}

// 16 – 18 bars · end card
function sceneEnd(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  // diagonal ticker band
  const bandP = eOutExpo(prog(lt, 0, 0.5));
  const band = (y, rot, bg, fg, speed) => {
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(rot * Math.PI / 180);
    ctx.fillStyle = bg;
    ctx.fillRect(-W, -46, W * 2 * bandP, 92);
    ctx.translate(-W / 2, 0);
    const unit = 'OFFICIAL MERCH  ●  DROP 001  ●  WEAR WHAT YOU BUILD  ●  ';
    const font = FONT.display(46);
    const uw = measure(unit, font, 4);
    for (let x = -((t * speed) % uw) - uw; x < W * 1.5; x += uw) {
      text(unit, x, 17, { font, color: fg, spacing: 4, alpha: bandP });
    }
    ctx.restore();
  };
  band(120, -3, C.lime, C.ink, 300);
  drawLogo(W / 2, H / 2 - 120, 940, (k) => prog(lt, 0.15 + k * 0.035, 0.6 + k * 0.035), {
    split: Math.max(0, 18 * (1 - prog(lt, 0.15, 0.8))),
  });
  const tp = prog(lt, 0.7, 1.1);
  text('OFFICIAL MERCH · 2027', W / 2, H / 2 + 210 + (1 - eOutExpo(tp)) * 30, {
    font: FONT.display(54), color: C.white, align: 'center', spacing: 10, alpha: tp,
  });
  const bp = prog(lt, 1.0, 1.4);
  if (bp > 0) {
    const pulse = 1 + 0.03 * beatPulse(lt, 0);
    const label = 'ORDER NOW';
    const bf = FONT.display(48);
    const w = measure(label, bf, 6) + 140;
    const h = 104;
    ctx.save();
    ctx.translate(W / 2, H / 2 + 320);
    const s = pulse * (0.7 + 0.3 * eBack(bp));
    ctx.scale(s, s);
    ctx.globalAlpha = clamp(bp * 3);
    chamferPath(-w / 2, -h / 2, w, h, 18);
    ctx.fillStyle = C.lime;
    ctx.fill();
    text(label, 0, 17, { font: bf, color: C.ink, align: 'center', spacing: 6 });
    ctx.restore();
  }
  // "click the link below" with a bouncing arrow
  const lp = prog(lt, 1.25, 1.6);
  const bob = 8 * Math.abs(Math.sin(lt * Math.PI * 2 / (BEAT * 2)));
  text('CLICK THE LINK BELOW', W / 2 - 24, H / 2 + 440, {
    font: FONT.mono(32), color: C.white, align: 'center', spacing: 6, alpha: lp,
  });
  text('↓', W / 2 + measure('CLICK THE LINK BELOW', FONT.mono(32), 6) / 2 + 4, H / 2 + 440 + bob, {
    font: FONT.mono(36), color: C.lime, alpha: lp,
  });
  text('BEYOND CODE 2027  ·  SAT 03.04.2027  ·  IBADAN, OYO STATE', W / 2, H - 38, {
    font: FONT.mono(20), color: 'rgba(255,255,255,0.5)', align: 'center', spacing: 4, alpha: prog(lt, 1.3, 1.8),
  });
}

/* ───────────────────────── compositor ───────────────────────── */

const S = {
  load: 0,
  count: BAR,
  collection: BAR * 2,
  products: BAR * 4,
  colourways: BAR * (4 + PRODUCTS.length),
  bundle: BAR * (6 + PRODUCTS.length),
  end: BAR * (8 + PRODUCTS.length),
};
const WIPE_COLORS = [C.lime, C.tangerine, C.violet, C.lime, C.white, C.tangerine];
// [time, kind]  kind: 'wipe' (diagonal colour sweep) or 'flash'
const CUTS = [
  [S.count, 'flash'],
  [S.collection, 'flash'],
  ...PRODUCTS.map((_, i) => [S.products + i * BAR, 'wipe']),
  [S.colourways, 'wipe'],
  [S.bundle, 'flash'],
  [S.end, 'flash'],
];

function sceneAt(t) {
  if (t < S.count) return sceneLoad(t, t);
  if (t < S.collection) return sceneCount(t - S.count, t);
  if (t < S.products) return sceneCollection(t - S.collection, t);
  if (t < S.colourways) {
    const i = Math.floor((t - S.products) / BAR);
    return sceneProduct(i, t - S.products - i * BAR, t);
  }
  if (t < S.bundle) return sceneColourways(t - S.colourways, t);
  if (t < S.end) return sceneBundle(t - S.bundle, t);
  return sceneEnd(t - S.end, t);
}

function diagonalWipe(t, ct, color) {
  const d = 0.16;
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
  if (t >= S.count && t < S.collection) return;
  if (t >= S.colourways && t < S.bundle) return;
  if (t >= S.end) return;
  const col = 'rgba(255,255,255,0.55)';
  text('BEYOND CODE // MERCH DROP 001', 70, 52, { font: FONT.mono(18), color: col, spacing: 3 });
  const sec = Math.floor(t);
  const fr = Math.floor((t % 1) * 30);
  const tc = `00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  text(tc, W - 70, 52, { font: FONT.mono(18), color: col, align: 'right', spacing: 2 });
  if (Math.floor(t / BEAT) % 2 === 0) {
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(W - 70 - measure(tc, FONT.mono(18), 2) - 28, 39, 12, 12);
  }
  if (t < S.products || t >= S.bundle) {
    text('OFFICIAL MERCH', 70, H - 40, { font: FONT.mono(18), color: col, spacing: 3 });
    text('EDITION 01', W - 70, H - 40, { font: FONT.mono(18), color: col, align: 'right', spacing: 3 });
  }
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';

  // camera: punch-in on every beat after the drop, plus shake on hard cuts
  const groove = t >= S.collection && t < S.end;
  const z = 1 + (groove ? 0.012 * beatPulse(t, S.collection) : 0);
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

  for (const [ct] of CUTS) {
    if (t >= ct && t < ct + 0.14) glitch(t, 0.9 * (1 - prog(t, ct, ct + 0.14)));
  }
  CUTS.forEach(([ct, kind], k) => {
    if (kind === 'wipe') diagonalWipe(t, ct, WIPE_COLORS[k % WIPE_COLORS.length]);
  });
  hud(t);

  ctx.save();
  ctx.drawImage(cache.vignette, 0, 0);
  ctx.globalAlpha = 0.055;
  ctx.drawImage(cache.noise[Math.floor(t * 30) % 4], 0, 0, W, H);
  ctx.restore();

  for (const [ct, kind] of CUTS) {
    if (kind === 'flash' && t >= ct && t < ct + 0.18) {
      ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - prog(t, ct, ct + 0.18))})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  const black = Math.max(1 - prog(t, 0, 0.2), prog(t, DURATION - 0.7, DURATION));
  if (black > 0) {
    ctx.fillStyle = `rgba(0,0,0,${black})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ───────────────────────── soundtrack ───────────────────────── */
// 128 BPM afro-house: four-on-the-floor, log drums on a 3-3-2 pattern,
// shakers, side-chained bass and stabs on each product slam.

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

  // Andalusian cadence in A minor: Am – G – F – E, one chord per bar.
  const ROOTS = [55, 49, 43.65, 41.2];
  const CHORDS = [
    [220, 261.63, 329.63],
    [196, 246.94, 293.66],
    [174.61, 220, 261.63],
    [164.81, 207.65, 246.94],
  ];
  const barIdx = (s) => Math.floor(s / BAR + 1e-6);
  const chordAt = (s) => (((barIdx(s) - 2) % 4) + 4) % 4;
  const sixteenth = BEAT / 4;

  // ── 0: loading — typing clicks, drone, riser
  drone(0, BAR);
  for (let s = 0.1; s < 1.0; s += 0.045) click(s);
  riser(0.6, BAR - 0.6, 0.18);

  // ── 1: countdown — hit + beep per beat, silence before the drop
  [0, 1, 2].forEach((k) => {
    const s = S.count + k * BEAT;
    kick(s, 1.1, false);
    beep(s, 880, 0.14);
    crash(s, 0.4);
  });
  whoosh(S.count + BEAT * 3 - 0.02, BEAT, true);
  clap(S.count + BEAT * 3, 0.8);

  // ── impacts at the big moments
  [S.collection, S.bundle + BAR * 2, S.end].forEach(impact);

  // ── main groove from the drop to the end card
  const grooveEnd = S.end + BAR; // keeps going under the logo for one bar
  for (let s = S.collection; s < grooveEnd - 1e-6; s += BEAT) {
    const b = Math.round((s - S.collection) / BEAT);
    const buildUp = s >= S.bundle + BAR * 1.5 && s < S.end;
    if (!buildUp) kick(s);
    if (b % 2 === 1 && !buildUp) clap(s);
    openHat(s + BEAT / 2, s >= S.products ? 1 : 0.6);
    // 16th shakers with accents
    if (s >= S.products) {
      for (let k = 0; k < 4; k++) shaker(s + k * sixteenth, k === 2 ? 1 : 0.55);
    }
    // hats double-time in the colourway section
    if (s >= S.colourways && s < S.bundle) {
      hat(s + sixteenth, 0.8);
      hat(s + sixteenth * 3, 0.8);
    }
  }

  // log drums on 3-3-2 (tresillo) per bar, following the chord root
  for (let bar = barIdx(S.collection); bar < barIdx(grooveEnd); bar++) {
    const s0 = bar * BAR;
    if (s0 >= S.bundle + BAR && s0 < S.end) continue;
    const root = ROOTS[chordAt(s0)] * 2;
    const hits = [[0, 1], [3, 1], [6, 1], [10, 0.8], [11, 0.6], [14, 0.9]];
    for (const [k, v] of hits) logDrum(s0 + k * sixteenth, k >= 10 ? root * 1.5 : root, 0.28, v);
    // conga answer
    for (const [k, f] of [[7, 220], [9, 165], [13, 196], [15, 147]]) tom(s0 + k * sixteenth, f, 0.7);
  }

  // rolling bass on the off-beat 8ths (pumped by the side-chain)
  for (let s = S.collection; s < grooveEnd - 1e-6; s += BEAT) {
    if (s >= S.bundle + BAR * 1.5 && s < S.end) continue;
    const root = ROOTS[chordAt(s)];
    bass(s + BEAT / 2, root, BEAT * 0.45);
    if (s >= S.colourways && s < S.bundle) bass(s + BEAT * 0.75, root * 2, BEAT * 0.2, 0.7);
  }

  // pads under the collection and bundle
  for (let s = S.collection; s < S.end; s += BAR) pad(s, CHORDS[chordAt(s)], BAR, s >= S.products && s < S.bundle ? 0.018 : 0.03);

  // product slams: whoosh into each cut, chord stab when the price lands
  PRODUCTS.forEach((_, i) => {
    const s = S.products + i * BAR;
    whoosh(s - 0.3, 0.3, true);
    crash(s, 0.7);
    stab(s + BEAT, CHORDS[chordAt(s)]);
    stab(s + BEAT * 1.5, CHORDS[chordAt(s)], 0.6);
  });
  // colourway cuts: a stab per beat climbing the chord
  for (let k = 0; k < 8; k++) {
    const s = S.colourways + k * BEAT;
    const ch = CHORDS[chordAt(s)];
    stab(s, k % 2 ? ch.map((f) => f * 1.5) : ch, 0.7);
  }
  whoosh(S.colourways - 0.3, 0.3, true);
  // bundle: tile hits on beats 1–4, then the snare build
  for (let k = 1; k <= 4; k++) {
    const s = S.bundle + k * BEAT;
    tom(s, 110, 1.2);
    beep(s, [523.25, 659.25, 783.99, 1046.5][k - 1], 0.1, 0.8);
  }
  for (let s = S.bundle + BAR * 1.5; s < S.end - 1e-6; ) {
    const step = s < S.bundle + BAR * 1.75 ? sixteenth : sixteenth / 2;
    clap(s, 0.35 + 0.65 * prog(s, S.bundle + BAR * 1.5, S.end));
    s += step;
  }
  riser(S.bundle + BAR, BAR, 0.3);

  // end card: final chord, then a last log-drum flourish
  pad(S.end, [220, 261.63, 329.63, 440], BAR * 2, 0.04);
  stab(S.end, CHORDS[0], 1.2);
  const tail = S.end + BAR;
  logDrum(tail, 110, 0.5, 1);
  logDrum(tail + sixteenth * 3, 110, 0.3, 0.8);
  logDrum(tail + sixteenth * 6, 165, 0.4, 0.9);
  kick(tail + BEAT * 2, 1.1, false);
  crash(tail + BEAT * 2, 0.6);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ runtime â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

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
  await Promise.all(Object.entries(IMAGES).map(async ([key, file]) => { IMG[key] = await loadImage(`assets/merch/${file.includes('.') ? file : `${file}.png`}`); }));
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