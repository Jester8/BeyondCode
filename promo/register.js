/*
 * Beyond Code 2027: why register.
 *
 * 60 s at 112 BPM (28 bars). Drawn on a 1920x1080 canvas as a pure function of
 * time (`draw(t)`), with a synthesised soundtrack locked to the same grid.
 * `node render.mjs register` exports it to MP4.
 * Photo credits: assets/register/SOURCES.md
 *
 * Open register.html?preview to scrub and play in a browser.
 */
const W = 1920;
const H = 1080;
const DURATION = 60; // 28 bars at 112 BPM
const BEAT = 60 / 112;
const BAR = BEAT * 4;

const C = {
  ink: '#0b0a12',
  white: '#FFFFFF',
  paper: '#F4F4F1',
  tangerine: '#FF4733',
  violet: '#7F3AED',
  lime: '#94CD01',
  limeSoft: '#b5ea2c',
  text: '#2a2833',
  muted: '#65616f',
};

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const FONT = {
  display: (size, weight = 800) => `${weight} ${size}px "Manrope", "Segoe UI", sans-serif`,
  head: (size) => `700 ${size}px "Chakra Petch", "Manrope", sans-serif`,
  mono: (size) => `500 ${size}px "JetBrains Mono"`,
};
const IMG = {};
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
function drawLogo(cx, cy, width, glyphP = () => 1, { mono = null, split = 0, ink = false } = {}) {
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
    ctx.fillStyle = mono ?? LOGO_ACCENT[g] ?? (ink ? C.ink : C.white);
    ctx.fill(LOGO_PATHS[g], 'evenodd');
    ctx.restore();
  });
  ctx.restore();
}

/* ───────────────────────── film helpers ───────────────────────── */

/** A line of text that rises into view from behind its own baseline. */
function rise(str, x, y, size, p, opts = {}) {
  if (p <= 0) return;
  const font = opts.font ?? FONT.display(size, opts.weight ?? 800);
  const spacing = opts.spacing ?? -size * 0.025;
  const w = measure(str, font, spacing);
  const left = opts.align === 'center' ? x - w / 2 : x;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left - 20, y - size * 1.05, w + 60, size * 1.36);
  ctx.clip();
  text(str, left, y + (1 - eOutExpo(p)) * size * 1.3, { ...opts, align: 'left', font, spacing });
  ctx.restore();
}

/** Plain supporting copy: fades up a few pixels. */
function note(str, x, y, size, p, opts = {}) {
  text(str, x, y + (1 - eOut(p)) * 18, { font: FONT.display(size, opts.weight ?? 600), alpha: p, ...opts });
}

function box(x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** White or dark product window with a soft shadow. */
function panel(x, y, w, h, r, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(11,10,18,0.28)';
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 30;
  box(x, y, w, h, r, fill);
  ctx.restore();
}

const fill = (color) => { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); };
/* ───────────────────────── event-film helpers ───────────────────────── */

const M = 130; // page margin
const RED = '#d93a28'; // tangerine, deep enough for white text
const PURPLE = '#6d28d9';

/** Headline line in the event's display face. */
const head = (str, x, y, size, p, opts = {}) =>
  rise(str, x, y, size, p, { font: FONT.head(size), spacing: 0, ...opts });

/** Largest size (up to `max`) at which a headline fits `width`. */
const fit = (str, max, width) => Math.min(max, (100 * width) / measure(str, FONT.head(100)));

/** The logo's square "O" as a numbered marker, with progress beside it. */
function reason(n, lt, { ink = C.white, fillColor = C.tangerine, back = null } = {}) {
  const p = eBack(prog(lt, 0.15, 0.5));
  ctx.save();
  ctx.translate(M + 54, 190);
  ctx.scale(p, p);
  if (back) { ctx.fillStyle = back; ctx.fillRect(-44, -44, 88, 88); }
  ctx.strokeStyle = fillColor;
  ctx.lineWidth = 20;
  ctx.strokeRect(-44, -44, 88, 88);
  text(String(n), 0, 20, { font: FONT.head(56), color: ink, align: 'center' });
  ctx.restore();
  for (let k = 0; k < 5; k++) {
    const q = eOut(prog(lt, 0.3 + k * 0.05, 0.55 + k * 0.05));
    ctx.save();
    ctx.globalAlpha *= k < n ? 1 : 0.25;
    ctx.fillStyle = ink;
    ctx.fillRect(M + 150 + k * 74, 185, 60 * q, 10);
    ctx.restore();
  }
}

/** Two-line headline plus two lines of plain copy. */
function copy(lines, notes, lt, { size, color = C.white, accent = color, soft = color, y = 490 }) {
  lines.forEach((s, k) => head(s, M, y + k * size * 1.02, size, prog(lt, 0.25 + k * 0.12, 0.8 + k * 0.12), { color: k ? accent : color }));
  const y0 = y + (lines.length - 1) * size * 1.02 + 100;
  notes.forEach((s, k) => note(s, M, y0 + k * 58, 42, prog(lt, 0.85 + k * 0.1, 1.25 + k * 0.1), { color: soft }));
}

/* ───────────────────────── scenes ───────────────────────── */

const HALF = W / 2;

/** Photograph fitted to a box (cover), with a slow push. (px, py) is the point of interest, kept centred. */
function pic(img, x, y, w, h, lt, dur, { px = 0.5, py = 0.5, zoom = 1, push = 0.07 } = {}) {
  const s = Math.max(w / img.width, h / img.height) * (zoom + push * prog(lt, 0, dur));
  const iw = img.width * s;
  const ih = img.height * s;
  const dx = clamp(w / 2 - px * iw, w - iw, 0);
  const dy = clamp(h / 2 - py * ih, h - ih, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + dx, y + dy, iw, ih);
  ctx.restore();
}

/** Darken the photo half once the interface arrives on top of it. */
function dim(p, strength = 0.5) {
  ctx.fillStyle = `rgba(11,10,18,${strength * p})`;
  ctx.fillRect(HALF, 0, HALF, H);
}

function floor(shade = 0.9, from = 0.35) {
  const g = ctx.createLinearGradient(0, H * from, 0, H);
  g.addColorStop(0, 'rgba(11,10,18,0)');
  g.addColorStop(0.6, `rgba(11,10,18,${shade * 0.8})`);
  g.addColorStop(1, `rgba(11,10,18,${shade})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Code is only half the job. The rest is business: half a screen each
const SPLIT = BEAT * 5;
function sceneHook(lt) {
  fill(C.ink);
  pic(IMG.coder, 0, 0, HALF, H, lt, 5.4, { px: 0.62, py: 0.5 });
  const shade = ctx.createLinearGradient(0, H * 0.2, 0, H);
  shade.addColorStop(0, 'rgba(11,10,18,0.05)');
  shade.addColorStop(0.4, 'rgba(11,10,18,0.62)');
  shade.addColorStop(1, 'rgba(11,10,18,0.85)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, HALF, H);
  ['CODE IS', 'HALF', 'THE JOB.'].forEach((str, k) => head(str, 110, 690 + k * 145, 140, prog(lt, 0.35 + k * 0.16, 0.9 + k * 0.16)));
  const q = eOutExpo(prog(lt, SPLIT, SPLIT + 0.5));
  if (q <= 0) return;
  ctx.save();
  ctx.translate(0, H * (1 - q));
  pic(IMG.meeting, HALF, 0, HALF, H, lt - SPLIT, 2.8, { px: 0.45, py: 0.4, zoom: 1.05 });
  ctx.fillStyle = 'rgba(76,24,158,0.66)';
  ctx.fillRect(HALF, 0, HALF, H);
  ctx.restore();
  ['THE REST', 'IS', 'BUSINESS.'].forEach((str, k) => head(str, HALF + 110, 690 + k * 145, 140, prog(lt, SPLIT + 0.2 + k * 0.14, SPLIT + 0.7 + k * 0.14), { color: k === 2 ? C.limeSoft : C.white }));
}

// The event, then the promise
const TURN = BEAT * 8.5;
function sceneTitle(lt) {
  if (lt < TURN) {
    fill(C.ink);
    drawLogo(W / 2, 450, 1000, (k) => prog(lt, 0.1 + k * 0.04, 0.75 + k * 0.04));
    text('THE BUSINESS OF TECH', W / 2, 830 + (1 - eOutExpo(prog(lt, 2.95, 3.4))) * 40, {
      font: FONT.head(76), align: 'center', spacing: 8, color: C.limeSoft, alpha: prog(lt, 2.95, 3.2),
    });
    return;
  }
  const l = lt - TURN;
  pic(IMG.room, 0, 0, W, H, l, 3.4, { px: 0.3, py: 0.5, zoom: 1.3 });
  const g = ctx.createLinearGradient(0, 0, W * 0.6, 0);
  g.addColorStop(0, 'rgba(11,10,18,0.9)');
  g.addColorStop(1, 'rgba(11,10,18,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  [['FIVE', 0.3], ['REASONS', 0.5], ['TO BE IN', 0.95], ['THE ROOM.', 1.3]].forEach(([str, at], k) => head(str, M, 400 + k * 124, 120, prog(l, at, at + 0.5), { color: k === 3 ? C.limeSoft : C.white }));
}

// Reason 1 · real numbers: naira changing hands, then the ledger
const ROWS = [['Users', 1240, '', 1.85], ['Naira', 850000, '₦', 2.5], ['Weeks', 14, '', 3.06], ['Mistakes', 3, '', 3.5]];
function sceneNumbers(lt) {
  fill(PURPLE);
  pic(IMG.naira, HALF, 0, HALF, H, lt, 7, { px: 0.42, py: 0.66, zoom: 1.35 });
  reason(1, lt, { fillColor: C.lime });
  copy(['REAL', 'NUMBERS.'], ['Users, naira, weeks and mistakes.', 'The details people rarely share.'], lt, { size: 156, accent: C.limeSoft });
  const e = eOutExpo(prog(lt, 1.35, 2.0));
  dim(e, 0.35);
  const x = 1090;
  const w = 700;
  const y = 150 + (1 - e) * 950;
  panel(x, y, w, 780, 8, C.white);
  ROWS.forEach(([label, v, pre, at], k) => {
    const p = prog(lt, at, at + 0.8);
    const ry = y + 136 + k * 164;
    if (k) { ctx.fillStyle = '#e4e1ea'; ctx.fillRect(x + 50, ry - 100, w - 100, 3); }
    text(label, x + 50, ry + 8, { font: FONT.display(36, 700), color: C.muted });
    text(pre + Math.round(v * eOutExpo(p)).toLocaleString('en-US'), x + w - 50, ry + 18, {
      font: FONT.display(80), color: k === 3 ? RED : C.ink, align: 'right', spacing: -2, alpha: clamp(p * 4),
    });
  });
  text('Example figures', x + 50, y + 742, { font: FONT.display(26, 600), color: C.muted });
}

// Reason 2 · a feature built live: AI writes it, a person catches the bug
const BUILD = [
  [2.1, 2.6, '> Build a checkout page', C.limeSoft],
  [2.85, 3.15, '<Photo item="tote" />', C.white],
  [3.35, 3.65, '<Price value={5000} />', C.white],
  [3.85, 4.15, 'total = 0', C.white],
  [5.7, 6.0, 'total = price * quantity', C.limeSoft],
];
const BUG = [5.1, 6.0]; // seconds during which the total is wrong
function sceneBuild(lt) {
  fill(C.ink);
  pic(IMG.build, HALF, 0, HALF, H, lt, 8, { px: 0.5, py: 0.45, zoom: 1.02 });
  reason(2, lt);
  copy(['A FEATURE', 'BUILT LIVE.'], ['See where AI saves hours,', 'and where it gets things wrong.'], lt, { size: 118, accent: C.limeSoft, soft: '#cfcbdc' });
  const e = eOutExpo(prog(lt, 1.6, 2.2));
  dim(e, 0.45);
  const ex = 930 + (1 - e) * 1100;
  ctx.save();
  ctx.shadowColor = 'rgba(11,10,18,0.5)';
  ctx.shadowBlur = 60;
  box(ex, 190, 520, 700, 12, '#1b1828');
  ctx.restore();
  box(ex, 190, 520, 64, [12, 12, 0, 0], '#2b2838');
  text('Live build', ex + 30, 232, { font: FONT.display(26, 700), color: '#cfcbdc' });
  BUILD.forEach(([a, b, str, color], k) => {
    const y = 330 + k * 72 + (k === 4 ? 60 : 0);
    const wrong = k === 3 && lt > BUG[0];
    text(typed(str, prog(lt, a, b)), ex + 30, y, { font: FONT.mono(30), color: wrong ? '#ff8a7a' : color });
    if (wrong) {
      const w = measure(str, FONT.mono(30));
      ctx.fillStyle = '#ff8a7a';
      ctx.fillRect(ex + 30, y - 10, w * prog(lt, 5.55, 5.7), 4);
    }
  });
  const bp = prog(lt, BUG[0], BUG[0] + 0.25);
  if (bp > 0) {
    const fixed = lt >= BUG[1];
    ctx.save();
    ctx.globalAlpha *= bp;
    box(ex + 30, 770, 460, 80, 8, fixed ? C.lime : RED);
    text(fixed ? 'Fixed by a person' : 'Wait, that total is wrong', ex + 260, 821, { font: FONT.display(32), color: fixed ? C.ink : C.white, align: 'center' });
    ctx.restore();
  }

  // the phone assembles as the code lands
  const px = 1500 + (1 - eOutExpo(prog(lt, 1.75, 2.4))) * 900;
  panel(px, 150, 350, 780, 44, '#2b2838');
  box(px + 12, 162, 326, 756, 34, C.white);
  const a = prog(lt, 3.1, 3.4);
  if (a > 0) {
    const ih = 286 * (IMG.tote.height / IMG.tote.width);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.drawImage(IMG.tote, px + 32, 210, 286, ih);
    ctx.restore();
  }
  const b = prog(lt, 3.6, 3.85);
  text('Tote bag', px + 34, 622, { font: FONT.display(34), color: C.ink, alpha: b });
  text('₦5,000', px + 34, 668, { font: FONT.display(30, 700), color: C.muted, alpha: b });
  const c = prog(lt, 4.1, 4.35);
  const ok = lt >= BUG[1];
  text('Total', px + 34, 756, { font: FONT.display(30, 700), color: C.ink, alpha: c });
  text(ok ? '₦5,000' : '₦0', px + 316, 758, { font: FONT.display(42), color: ok ? C.ink : RED, align: 'right', alpha: c });
  ctx.save();
  ctx.globalAlpha *= c;
  box(px + 32, 800, 286, 84, 12, ok ? C.violet : '#cfc8dd');
  text('Pay now', px + 175, 854, { font: FONT.display(34), align: 'center' });
  ctx.restore();
}

// Reason 3 · live product reviews: someone in the audience speaks up, then the product
const TAGS = [['Clear name', 336, 260, true, 2.8], ['Show the price', 521, 290, false, 3.35], ['Add proof', 605, 250, false, 3.9]];
function sceneAudit(lt) {
  fill(C.paper);
  pic(IMG.feedback, HALF, 0, HALF, H, lt, 6, { px: 0.5, py: 0.5, zoom: 1.08 });
  reason(3, lt, { ink: C.ink });
  copy(['HONEST', 'FEEDBACK.'], ['Three attendee products,', 'reviewed live on the day.'], lt, { size: 138, color: C.ink, accent: RED, soft: C.muted });
  const e = eOutExpo(prog(lt, 1.8, 2.4));
  dim(e, 0.55);
  const x = 1030;
  const y = 150 + (1 - e) * 950;
  panel(x, y, 420, 780, 14, C.white);
  box(x + 30, y + 30, 360, 250, 8, '#ddd0fb');
  ctx.strokeStyle = C.violet;
  ctx.lineWidth = 26;
  ctx.strokeRect(x + 160, y + 105, 100, 100);
  text('Your product', x + 30, y + 350, { font: FONT.display(44), color: C.ink, spacing: -1 });
  box(x + 30, y + 385, 350, 18, 9, '#e4e1ea');
  box(x + 30, y + 420, 270, 18, 9, '#e4e1ea');
  text('Contact for price', x + 30, y + 532, { font: FONT.display(32, 700), color: C.muted });
  text('No reviews yet', x + 30, y + 616, { font: FONT.display(32, 700), color: C.muted });
  box(x + 30, y + 666, 360, 84, 10, C.ink);
  text('Buy now', x + 210, y + 720, { font: FONT.display(34), align: 'center' });
  TAGS.forEach(([label, dy, w, good, at]) => {
    const p = prog(lt, at, at + 0.35);
    if (p <= 0) return;
    const col = good ? '#4b6900' : RED;
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(x + 14, y + dy - 36, (w + 50) * eOut(p), 72, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 64 + w, y + dy);
    ctx.lineTo(x + 64 + w + (460 - 64 - w) * eOut(prog(lt, at + 0.15, at + 0.4)), y + dy);
    ctx.stroke();
    const q = eBack(prog(lt, at + 0.25, at + 0.55));
    ctx.save();
    ctx.translate(x + 460, y + dy);
    ctx.scale(q, q);
    box(0, -36, 330, 72, 8, col);
    text(label, 165, 12, { font: FONT.display(34), align: 'center' });
    ctx.restore();
  });
}

// Reason 4 · the Ask Board: notes go up on the glass, then the match
const NOTES = [
  ['ASK', 'My first ten', 'customers'], ['OFFER', 'Landing page', 'design'],
  ['ASK', 'Help with', 'my pricing'], ['OFFER', 'Advice on', 'pricing'],
  ['ASK', 'A backend', 'developer'], ['OFFER', 'A review of', 'your pitch'],
];
const NOTE_AT = (k) => (k % 2 ? 2.85 : 2.1) + Math.floor(k / 2) * 0.16; // asks on "ask", offers on "offer"
const MATCH = 3.7;
function sceneAsk(lt) {
  fill(C.lime);
  pic(IMG.notes, HALF, 0, HALF, H, lt, 6, { px: 0.5, py: 0.45, zoom: 1.02 });
  reason(4, lt, { ink: C.ink, fillColor: PURPLE });
  copy(['THE ASK', 'BOARD.'], ['Bring one ask and one offer.', 'Meet people who can help.'], lt, { size: 160, color: C.ink, soft: C.ink });
  dim(eOut(prog(lt, 1.8, 2.3)), 0.6);
  const w = 400;
  const h = 236;
  const m = eOut(prog(lt, MATCH, MATCH + 0.4));
  const pos = (k) => [1010 + (k % 2) * (w + 40), 150 + Math.floor(k / 2) * (h + 34)];
  const note1 = (k) => {
    const p = prog(lt, NOTE_AT(k), NOTE_AT(k) + 0.35);
    if (p <= 0) return;
    const [kind, a, b] = NOTES[k];
    const hit = k === 2 || k === 3;
    const [x, y] = pos(k);
    const s = (0.75 + 0.25 * eBack(p)) * (hit ? 1 + 0.04 * m : 1);
    ctx.save();
    ctx.globalAlpha *= clamp(p * 3) * (hit ? 1 : 1 - m);
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(s, s);
    const ask = kind === 'ASK';
    box(-w / 2, -h / 2, w, h, 8, ask ? C.white : PURPLE);
    box(-w / 2 + 30, -h / 2 + 28, ask ? 92 : 124, 46, 6, ask ? PURPLE : C.limeSoft);
    text(kind, -w / 2 + 30 + (ask ? 46 : 62), -h / 2 + 62, { font: FONT.head(30), color: ask ? C.white : C.ink, align: 'center' });
    text(a, -w / 2 + 30, 38, { font: FONT.display(42), color: ask ? C.ink : C.white });
    text(b, -w / 2 + 30, 88, { font: FONT.display(42), color: ask ? C.ink : C.white });
    ctx.restore();
  };
  for (const k of [0, 1, 4, 5]) note1(k);
  if (m > 0) {
    const [x1, y1] = pos(2);
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(x1 + w - 20, y1 + h / 2 - 10, 80 * m, 20);
  }
  note1(2);
  note1(3);
  const q = eBack(prog(lt, MATCH + 0.3, MATCH + 0.65));
  if (q > 0) {
    ctx.save();
    ctx.translate(1430, 345);
    ctx.scale(q, q);
    box(-125, -46, 250, 92, 8, RED);
    text('MATCH', 0, 19, { font: FONT.head(54), align: 'center', spacing: 3 });
    ctx.restore();
  }
}

// Reason 5 · the people
function scenePeople(lt) {
  fill(RED);
  pic(IMG.handshake, HALF, 0, HALF, H, lt, 3.8, { px: 0.63, py: 0.5, zoom: 1.04 });
  reason(5, lt, { fillColor: C.white });
  ['LEAVE WITH', 'PEOPLE IN', 'YOUR', 'CORNER.'].forEach((s, k) => head(s, M, 480 + k * 134, 132, prog(lt, 0.45 + k * 0.28, 0.95 + k * 0.28), { color: C.white }));
}

// Who it is for: each group cuts in with its own photo
const CROWD = [
  ['FOUNDERS', 'founder', 0.5, 0.45, 0], ['ENGINEERS', 'engineers', 0.36, 0.5, 0.6, 1.2], ['PRODUCT PEOPLE', 'product', 0.45, 0.4, 1.48],
  ['SALES TEAMS', 'sales', 0.55, 0.45, 2.54], ['STUDENTS', 'student', 0.5, 0.45, 3.54], ['INVESTORS', 'investors', 0.5, 0.4, 4.32],
];
function sceneCrowd(lt) {
  const i = CROWD.findLastIndex(([, , , , at]) => lt + 1e-6 >= at);
  const [word, img, px, py, at, zoom = 1.02] = CROWD[Math.max(0, i)];
  const l = lt - at;
  pic(IMG[img], 0, 0, W, H, l, 1.2, { px, py, zoom, push: 0.05 });
  floor(0.95, 0.4);
  const size = fit(word, 230, W - 2 * M);
  const s = 1.1 - 0.1 * eOutExpo(prog(l, 0, 0.3));
  ctx.save();
  ctx.translate(M, 950);
  ctx.scale(s, s);
  text(word, 0, 0, { font: FONT.head(size), color: i % 2 ? C.limeSoft : C.white });
  ctx.restore();
}

function sceneBelong(lt) {
  pic(IMG.belong, 0, 0, W, H, lt, 4.4, { px: 0.5, py: 0.3, zoom: 1.02 });
  head('IN TECH, OR CLOSE TO IT?', M, 190, 104, prog(lt, 0.35, 0.9), { color: C.ink });
  head('YOU BELONG HERE.', M, 312, 118, prog(lt, 2.4, 2.9), { color: PURPLE });
}

// The ticket, over the rooftops of Ibadan
function sceneTicket(lt) {
  pic(IMG.ibadan, 0, 0, W, H, lt, 7, { px: 0.5, py: 0.5, zoom: 1.04 });
  const p = prog(lt, 0.75, 1.4);
  ctx.fillStyle = `rgba(43,14,92,${0.12 + 0.3 * p})`;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2 + (1 - eOutExpo(p)) * 900);
  ctx.rotate((-4 + 2 * eOut(prog(lt, 0.75, 4))) * (Math.PI / 180));
  ctx.scale(0.88, 0.88);
  const w = 1560;
  const h = 660;
  const cut = 350; // stub edge, measured from centre
  ctx.save();
  ctx.shadowColor = 'rgba(11,10,18,0.5)';
  ctx.shadowBlur = 80;
  ctx.shadowOffsetY = 36;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 20);
  ctx.moveTo(cut + 34, -h / 2);
  ctx.arc(cut, -h / 2, 34, 0, Math.PI);
  ctx.moveTo(cut - 34, h / 2);
  ctx.arc(cut, h / 2, 34, Math.PI, Math.PI * 2);
  ctx.fillStyle = C.white;
  ctx.fill('evenodd');
  ctx.restore();
  ctx.save();
  ctx.setLineDash([16, 16]);
  ctx.strokeStyle = '#cfc8dd';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cut, -h / 2 + 56);
  ctx.lineTo(cut, h / 2 - 56);
  ctx.stroke();
  ctx.restore();
  const x = -w / 2 + 70;
  drawLogo(x + 170, -205, 340, () => 1, { ink: true });
  note('Saturday', x, -42, 46, prog(lt, 1.05, 1.35), { color: C.muted, weight: 700 });
  head('3 APRIL 2027', x - 6, 100, 150, prog(lt, 1.7, 2.2), { color: C.ink });
  note('Ibadan, Oyo State', x, 190, 46, prog(lt, 2.95, 3.25), { color: C.ink, weight: 700 });
  note('10:00am to 3:00pm', x, 256, 46, prog(lt, 4.1, 4.4), { color: C.ink, weight: 700 });
  const sx = cut + 215;
  [['5', 'hours', -70, 4.7], ['4', 'sessions', 190, 5.15]].forEach(([n, label, y, at], k) => {
    const q = prog(lt, at, at + 0.3);
    text(n, sx, y, { font: FONT.head(190), color: k ? RED : C.violet, align: 'center', alpha: q });
    text(label, sx, y + 58, { font: FONT.display(44), color: C.ink, align: 'center', alpha: q });
  });
  ctx.restore();
}

// End card
const CALL = BEAT * 4.5;
function sceneEnd(lt) {
  fill(C.ink);
  drawLogo(W / 2, 330, 860, (k) => prog(lt, 0.05 + k * 0.03, 0.65 + k * 0.03));
  text('THE BUSINESS OF TECH', W / 2, 628, { font: FONT.head(62), align: 'center', spacing: 7, color: C.limeSoft, alpha: prog(lt, 0.7, 1.1) });
  const p = prog(lt, CALL, CALL + 0.45);
  if (p > 0) {
    const pulse = lt > CALL + 0.6 ? 0.02 * beatPulse(lt) : 0;
    const s = 0.8 + 0.2 * eBack(p) + pulse;
    ctx.save();
    ctx.translate(W / 2, 792);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(p * 3);
    box(-330, -74, 660, 148, 10, RED);
    text('REGISTER NOW', 0, 26, { font: FONT.head(76), align: 'center', spacing: 2 });
    ctx.restore();
  }
  note('Saturday 3 April 2027, Ibadan', W / 2, 952, 44, prog(lt, 1.2, 1.6), { align: 'center', weight: 700, color: '#e3e0ec' });
}

/* ───────────────────────── compositor ───────────────────────── */

// scene starts, in beats
const SCENES = [
  [0, sceneHook], [9, sceneTitle], [23, sceneNumbers], [35, sceneBuild], [48, sceneAudit], [58, sceneAsk],
  [68, scenePeople], [74, sceneCrowd], [84, sceneBelong], [91, sceneTicket], [103, sceneEnd],
].map(([beat, fn]) => [beat * BEAT, fn]);
const HARD_CUT = new Set([sceneCrowd, sceneBelong]);
const PORTAL = 0.5;

function beatPulse(t) {
  return Math.exp(-((t % BEAT) / BEAT) * 8);
}

function paint([at, scene], t) {
  ctx.save();
  scene(t - at);
  ctx.restore();
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const i = SCENES.findLastIndex(([s]) => t + 1e-6 >= s);
  const into = t - SCENES[i][0];
  // the logo's square "O" opens onto the next scene; the crowd words cut hard
  if (i > 0 && !HARD_CUT.has(SCENES[i][1]) && into < PORTAL) {
    paint(SCENES[i - 1], t);
    const e = Math.pow(into / PORTAL, 2.4);
    const r = 40 + e * 1100;
    const lw = r * 0.46;
    ctx.save();
    ctx.beginPath();
    ctx.rect(W / 2 - r, H / 2 - r, r * 2, r * 2);
    ctx.clip();
    paint(SCENES[i], t);
    ctx.restore();
    ctx.strokeStyle = C.tangerine;
    ctx.lineWidth = lw;
    ctx.strokeRect(W / 2 - r - lw / 2, H / 2 - r - lw / 2, r * 2 + lw, r * 2 + lw);
  } else {
    paint(SCENES[i], t);
  }
  const black = Math.max(1 - prog(t, 0, 0.3), prog(t, DURATION - 0.6, DURATION));
  if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
}

/* ───────────────────────── soundtrack ───────────────────────── */
// 112 BPM afrobeats: clave rim, log-drum bassline, organ stabs. Clicks,
// error and match sounds are locked to the interface moments on screen.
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

  function pluck(s, freq, v = 1, dur = 0.5) {
    for (const [m, g0, d] of [[1, 0.13, dur], [3, 0.035, dur * 0.3]]) {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = m === 1 ? 'triangle' : 'sine';
      o.frequency.value = freq * m;
      env(g, s, g0 * v, 0.004, d);
      o.connect(g); g.connect(duck);
      o.start(T(s)); o.stop(T(s) + d + 0.05);
    }
  }
  const chime = (s, freqs, v = 1) => freqs.forEach((f, k) => pluck(s + k * 0.07, f, 1.3 * v, 0.6));
  const rim = (s, v = 1) => {
    noise(s, 0.035, { type: 'bandpass', freq: 2600, q: 3, gain: 0.42 * v });
    noise(s, 0.02, { type: 'bandpass', freq: 5200, q: 2, gain: 0.14 * v });
  };

  // Dm – Bb – F – C, one chord a bar
  const ROOTS = [73.42, 58.27, 87.31, 65.41];
  const CHORDS = [
    [293.66, 349.23, 440, 523.25],
    [233.08, 293.66, 349.23, 440],
    [261.63, 349.23, 440, 523.25],
    [261.63, 329.63, 392, 493.88],
  ];
  const six = BEAT / 4;
  const CLAVE = [0, 3, 6, 10, 12];
  const LOG = [[0, 1], [3, 1], [6, 1.5], [10, 1], [11, 1.335], [14, 0.75]];
  const GUITAR = [[2, 2], [3, 3], [6, 1], [8, 2], [10, 3], [11, 2], [14, 1]];
  const at = (bar, beat = 0) => bar * BAR + beat * BEAT;

  for (let bar = 0; bar < 28; bar++) {
    const s = bar * BAR;
    const c = CHORDS[bar % 4];
    const root = ROOTS[bar % 4];
    if (bar === 27) { // the last chord rings
      pad(s, CHORDS[0].map((f) => f / 2), BAR, 0.045);
      chime(s, [293.66, 440, 587.33, 698.46, 880], 1);
      impact(s);
      continue;
    }
    const intro = bar < 2;
    const thin = bar === 9 || bar === 10; // space for the live build
    const peak = (bar >= 6 && !thin) || bar === 4 || bar === 5;
    pad(s, c.map((f) => f / 2), BAR, intro ? 0.03 : 0.016);
    if (intro) {
      if (bar === 0) { kick(s + 0.02, 0.8, false); for (let k = 4; k < 16; k += 4) rim(s + k * six, 0.5); }
      else { CLAVE.forEach((k) => rim(s + k * six, 0.7)); LOG.forEach(([k, m]) => logDrum(s + k * six, root * m, 0.26, 0.5)); kick(s, 0.8); kick(s + 8 * six, 0.8); }
      continue;
    }
    for (let k = 0; k < 16; k++) shaker(s + k * six + (k % 2 ? 0.012 : 0), [1, 0.5, 1.15, 0.6][k % 4]);
    CLAVE.forEach((k) => rim(s + k * six, thin ? 0.5 : 0.85));
    LOG.forEach(([k, m]) => logDrum(s + k * six, root * m, 0.27, thin ? 0.45 : 0.8));
    GUITAR.forEach(([k, n]) => pluck(s + k * six, c[n] * 2, thin ? 0.35 : 0.55, 0.16));
    if (thin) continue;
    for (let b = 0; b < 4; b++) kick(s + b * BEAT, 0.85);
    kick(s + 7 * six, 0.5);
    clap(s + 4 * six, 0.6);
    clap(s + 12 * six, 0.7);
    if (peak) {
      for (let b = 0; b < 4; b++) openHat(s + b * BEAT + BEAT / 2, 0.7);
      stab(s + 3 * six, c, 0.55);
      stab(s + 6 * six, c, 0.45);
    }
    if (bar % 3 === 2) [13, 14, 15].forEach((k, i) => tom(s + k * six, 190 - i * 35, 0.9));
  }

  // picture-locked hits
  const cue = (beat) => beat * BEAT;
  impact(SPLIT); // "the rest is business" slams in
  riser(cue(6), BEAT * 3, 0.16);
  [9, 17.5, 23, 103].forEach((b) => impact(cue(b)));
  [35, 48, 58, 68, 84, 91].forEach((b) => { crash(cue(b), 0.8); whoosh(cue(b), 0.45, true); });
  riser(cue(100), BEAT * 3, 0.18);
  ROWS.forEach(([, , , at], k) => chime(cue(23) + at, [440 + k * 60, 587.33 + k * 60], 0.6));

  const build = cue(35);
  whoosh(build + 1.6, 0.4, true);
  for (const [a, b] of BUILD) for (let s = a; s < b; s += 0.045 + rand(s * 77) * 0.025) click(build + s);
  beep(build + BUG[0], 196, 0.16, 0.9);
  beep(build + BUG[0] + 0.18, 155.56, 0.24, 0.9);
  chime(build + BUG[1], [523.25, 659.25, 880], 1);

  whoosh(cue(23) + 1.35, 0.4, true);
  whoosh(cue(48) + 1.8, 0.4, true);
  TAGS.forEach(([, , , , at], k) => { click(cue(48) + at); pluck(cue(48) + at + 0.25, [587.33, 440, 440][k], 1.1, 0.25); });
  for (let k = 0; k < 6; k++) tom(cue(58) + NOTE_AT(k), 150 + (k % 2) * 50, 0.9);
  chime(cue(58) + MATCH + 0.3, [587.33, 698.46, 880, 1174.66], 1.1);
  CROWD.forEach(([, , , , at], k) => stab(cue(74) + at, CHORDS[k % 4], 1));
  tom(cue(91) + 4.7, 160, 1.2); tom(cue(91) + 5.15, 210, 1.2);
  chime(cue(103) + CALL, [587.33, 880, 1174.66], 0.9);
}

/* ───────────────────────── runtime ───────────────────────── */

async function loadImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

const ready = (async () => {
  const faces = [
    new FontFace('Chakra Petch', 'url(fonts/chakra-petch-latin-700-normal.woff2)', { weight: '700' }),
    new FontFace('Manrope', 'url(fonts/manrope-latin-wght-normal.woff2)', { weight: '200 800', unicodeRange: 'U+0000-00FF, U+2000-206F' }),
    new FontFace('Manrope', 'url(fonts/manrope-latin-ext-wght-normal.woff2)', { weight: '200 800', unicodeRange: 'U+0100-02FF, U+20A0-20CF' }),
    new FontFace('JetBrains Mono', 'url(fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
  ];
  await Promise.all(faces.map(async (f) => { await f.load(); document.fonts.add(f); }));
  const pics = ['coder', 'meeting', 'room', 'naira', 'build', 'feedback', 'notes', 'handshake', 'founder', 'engineers',
    'product', 'sales', 'student', 'investors', 'belong', 'ibadan'];
  const files = { tote: 'merch/tote-black-color-logo.png', ...Object.fromEntries(pics.map((k) => [k, `register/${k}.jpg`])) };
  await Promise.all(Object.entries(files).map(async ([k, f]) => { IMG[k] = await loadImage(`assets/${f}`); }));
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
