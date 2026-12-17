/*
 * Beyond Code Academy: launch promo.
 *
 * 48 s at 120 BPM (24 bars). Drawn on a 1920x1080 canvas as a pure function of
 * time (`draw(t)`), with a synthesised soundtrack locked to the same grid.
 * `node render.mjs academy` exports it to MP4. Photo credits: assets/academy/SOURCES.md
 *
 * Open academy.html?preview to scrub and play in a browser.
 */
const W = 1920;
const H = 1080;
const DURATION = 48; // 24 bars at 120 BPM
const BEAT = 60 / 120;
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
  const font = FONT.display(size, opts.weight ?? 800);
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

/** Full-bleed photograph with a slow push and a gradient for the copy. */
function photo(img, lt, dur, { from = 1.1, to = 1.02, fx = 0.5, fy = 0.5, shade = 0.82 } = {}) {
  const z = from + (to - from) * prog(lt, 0, dur);
  const s = Math.max(W / img.width, H / img.height) * z;
  const w = img.width * s;
  const h = img.height * s;
  ctx.drawImage(img, (W - w) * fx, (H - h) * fy, w, h);
  const g = ctx.createLinearGradient(0, H * 0.25, 0, H);
  g.addColorStop(0, 'rgba(11,10,18,0.05)');
  g.addColorStop(0.55, `rgba(11,10,18,${shade * 0.72})`);
  g.addColorStop(1, `rgba(11,10,18,${shade})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function tick(x, y, r, p, bg = C.lime, fg = C.white) {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(eBack(clamp(p)), eBack(clamp(p)));
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = fg;
  ctx.lineWidth = r * 0.22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.4, r * 0.03);
  ctx.lineTo(-r * 0.1, r * 0.33);
  ctx.lineTo(r * 0.42, -r * 0.3);
  ctx.stroke();
  ctx.restore();
}

function cursor(x, y, press = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(2.3 * (1 - 0.14 * press), 2.3 * (1 - 0.14 * press));
  ctx.beginPath();
  for (const [k, [px, py]] of [[0, 0], [0, 24], [6, 18.5], [10, 27], [14, 25], [10, 17], [18, 17]].entries()) {
    if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

function stripe(p, h = 16) {
  [C.violet, C.tangerine, C.lime].forEach((c, k) => {
    ctx.fillStyle = c;
    ctx.fillRect((W / 3) * k, H - h, (W / 3) * eOutExpo(prog(p, k * 0.2, k * 0.2 + 0.6)), h);
  });
}

const fill = (color) => { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); };
const M = 130; // page margin

/* ───────────────────────── scenes ───────────────────────── */

// 0 – 4 s · the problem
function sceneHook(lt) {
  if (lt < 2) {
    photo(IMG.hands, lt, 2, { fx: 0.3, fy: 0.75, shade: 0.95 });
    rise('You learned the skill.', M, 900, 150, prog(lt, 0.35, 0.95));
  } else {
    photo(IMG.code, lt - 2, 2, { from: 1.02, to: 1.1, fx: 0.9, shade: 0.94 });
    rise('Can you sell it?', M, 900, 190, prog(lt, 2.05, 2.6), { color: C.limeSoft });
  }
}

// 4 – 8 s · the name
function sceneTitle(lt) {
  fill(C.ink);
  drawLogo(W / 2, 360, 780, (k) => prog(lt, 0.05 + k * 0.045, 0.75 + k * 0.045));
  rise('Academy', W / 2, 730, 170, prog(lt, 0.8, 1.4), { align: 'center' });
  const a = 'Learn the skill.';
  const b = 'Learn how to sell it.';
  const f = FONT.display(54, 700);
  const gap = 20;
  const x = W / 2 - (measure(a, f) + gap + measure(b, f)) / 2;
  note(a, x, 870, 54, prog(lt, 1.6, 2.0), { weight: 700 });
  note(b, x + measure(a, f) + gap, 870, 54, prog(lt, 2.0, 2.4), { weight: 700, color: C.limeSoft });
  stripe(prog(lt, 0.9, 2));
}

// 8 – 12 s · onboarding
function scenePath(lt) {
  fill(C.paper);
  rise('Choose', M, 470, 160, prog(lt, 0.15, 0.7), { color: C.ink });
  rise('your path.', M, 640, 160, prog(lt, 0.27, 0.82), { color: C.ink });
  note('Beginner, intermediate,', M, 750, 42, prog(lt, 0.7, 1.1), { color: C.muted });
  note('or not in tech at all.', M, 808, 42, prog(lt, 0.8, 1.2), { color: C.muted });

  const e = eOutExpo(prog(lt, 0.2, 0.9));
  const x = 1010;
  const w = 780;
  const y = 150 + (1 - e) * 900;
  panel(x, y, w, 780, 28, C.white);
  text('Step 1 of 4', x + 60, y + 92, { font: FONT.display(28, 700), color: C.violet });
  box(x + 60, y + 118, w - 120, 10, 5, '#ebe7f3');
  box(x + 60, y + 118, (w - 120) * 0.25 * eOut(prog(lt, 0.8, 1.4)), 10, 5, C.violet);
  text('Where are you now?', x + 60, y + 222, { font: FONT.display(52), color: C.ink, spacing: -1 });
  const picked = lt >= 2.1;
  ['Just starting in tech', 'Intermediate', 'I am not in tech'].forEach((label, k) => {
    const p = eOut(prog(lt, 0.65 + k * 0.12, 1.05 + k * 0.12));
    if (p <= 0) return;
    const oy = y + 272 + k * 116;
    const on = picked && k === 0;
    ctx.save();
    ctx.globalAlpha *= p;
    ctx.translate((1 - p) * 60, 0);
    box(x + 60, oy, w - 120, 96, 14, on ? '#f1ebfe' : '#f7f5fb');
    if (on) { ctx.strokeStyle = C.violet; ctx.lineWidth = 4; ctx.stroke(); }
    text(label, x + 92, oy + 61, { font: FONT.display(34, on ? 800 : 600), color: on ? '#4c1d95' : C.ink });
    if (on) tick(x + w - 112, oy + 48, 22, prog(lt, 2.1, 2.4), C.violet);
    ctx.restore();
  });
  const press = Math.max(prog(lt, 2.95, 3.05) - prog(lt, 3.05, 3.2), 0);
  box(x + 60, y + 640, w - 120, 90, 14, picked ? C.violet : '#cfc8dd');
  text('Continue', x + w / 2, y + 697, { font: FONT.display(34), align: 'center' });
  const m1 = eInOut(prog(lt, 1.25, 1.95));
  const m2 = eInOut(prog(lt, 2.35, 2.9));
  const cx = 1860 + (1560 - 1860) * m1 + (1480 - 1560) * m2;
  const cy = 980 + (470 - 980) * m1 + (840 - 470) * m2;
  if (lt > 1.1) cursor(cx, cy, Math.max(press, prog(lt, 2.0, 2.1) - prog(lt, 2.1, 2.25)));
}

// 12 – 16 s · the catalogue
const COURSES = [
  ['DA101', 'Data Analytics', 'v'], ['FE101', 'Frontend Development', 'v'],
  ['PD101', 'Product Design', 'v'], ['AI101', 'Prompt Engineering', 'l'],
  ['MK101', 'Marketing Yourself', 't'], ['SL101', 'Finding Clients', 't'],
  ['SL102', 'Pricing and Proposals', 't'], ['AI102', 'Working with Claude', 'l'],
];
const TONE = { v: ['#6d28d9', C.white], t: ['#d93a28', C.white], l: [C.lime, C.ink] };
function sceneCourses(lt) {
  fill(C.ink);
  rise('Tech. Marketing. Sales. AI.', M, 270, 124, prog(lt, 0.15, 0.75));
  const w = 393;
  const h = 290;
  COURSES.forEach(([code, name, tone], k) => {
    const p = prog(lt, 0.5 + k * 0.125, 1.0 + k * 0.125);
    if (p <= 0) return;
    const e = eOutExpo(p);
    const x = M + (k % 4) * (w + 29);
    const y = 360 + Math.floor(k / 4) * (h + 29) + (1 - e) * 140;
    const [bg, fg] = TONE[tone];
    ctx.save();
    ctx.globalAlpha *= clamp(p * 3);
    box(x, y, w, h, 20, bg);
    text(code, x + 34, y + 102, { font: FONT.display(74), color: fg, spacing: -2 });
    text(name, x + 34, y + h - 40, { font: FONT.display(30, 700), color: fg });
    ctx.restore();
  });
}

// 16 – 20 s · the rule that makes it different
function scenePair(lt) {
  fill(C.paper);
  rise('Every tech course', M, 270, 130, prog(lt, 0.1, 0.65), { color: C.ink });
  rise('teaches you to sell.', M, 420, 130, prog(lt, 0.22, 0.77), { color: '#d93a28' });
  const cards = [
    ['DA101', 'Data Analytics', 'The skill', '#6d28d9'],
    ['MK101', 'Marketing', 'Get noticed', '#d93a28'],
    ['SL101', 'Sales', 'Get paid', '#d93a28'],
  ];
  const w = 490;
  const gap = 95;
  cards.forEach(([code, name, what, bg], k) => {
    const at = 0.75 + k * 0.5;
    const p = prog(lt, at, at + 0.45);
    if (p <= 0) return;
    const x = M + k * (w + gap);
    const s = 0.8 + 0.2 * eBack(p);
    if (k) text('+', x - gap / 2, 775, { font: FONT.display(90), color: C.ink, align: 'center', alpha: clamp(p * 3) });
    ctx.save();
    ctx.translate(x + w / 2, 740);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(p * 3);
    box(-w / 2, -190, w, 380, 24, bg);
    text(code, -w / 2 + 44, -80, { font: FONT.display(96), spacing: -3 });
    text(name, -w / 2 + 46, -14, { font: FONT.display(38, 700) });
    text(what, -w / 2 + 46, 142, { font: FONT.display(44, 800) });
    ctx.restore();
  });
}

// 20 – 26 s · playground
const KW = '#c9adff';
const SQL = [
  [['SELECT ', KW], ['city, ', '#fff'], ['SUM', KW], ['(amount) ', '#fff'], ['AS ', KW], ['total', '#fff']],
  [['FROM ', KW], ['sales', '#fff']],
  [['GROUP BY ', KW], ['city', '#fff']],
  [['ORDER BY ', KW], ['total ', '#fff'], ['DESC', KW], [';', '#fff']],
];
const SQL_LEN = SQL.flat().reduce((n, [s]) => n + s.length, 0);
const TYPE = [0.8, 2.9]; // seconds into the scene
function scenePlayground(lt) {
  fill(C.ink);
  rise('Practise', M, 440, 132, prog(lt, 0.15, 0.7));
  rise('as you', M, 586, 132, prog(lt, 0.25, 0.8));
  rise('learn.', M, 732, 132, prog(lt, 0.35, 0.9));
  note('Real code, in your browser.', M, 830, 38, prog(lt, 0.9, 1.3), { color: '#b9b4c9' });

  const e = eOutExpo(prog(lt, 0.1, 0.8));
  const x = 800 + (1 - e) * 1200;
  const y = 130;
  const w = 990;
  panel(x, y, w, 820, 26, C.white);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, 820, 26);
  ctx.clip();
  ctx.fillStyle = '#2b2838';
  ctx.fillRect(x, y, w, 84);
  ctx.fillStyle = '#15131f';
  ctx.fillRect(x, y + 84, w, 330);
  ctx.restore();
  text('Playground', x + 44, y + 55, { font: FONT.display(30) });
  text('DA101', x + w - 44, y + 55, { font: FONT.display(28, 700), color: '#b9b4c9', align: 'right' });

  let left = Math.floor(SQL_LEN * prog(lt, ...TYPE));
  const mono = FONT.mono(36);
  let cx = x + 100;
  let cy = y + 156;
  SQL.forEach((line, r) => {
    const ly = y + 156 + r * 66;
    text(String(r + 1), x + 44, ly, { font: FONT.mono(28), color: '#6b6780' });
    let lx = x + 100;
    for (const [s, color] of line) {
      const part = s.slice(0, left);
      left -= part.length;
      text(part, lx, ly, { font: mono, color });
      if (part) { lx += measure(part, mono); cx = lx; cy = ly; }
    }
  });
  if (lt < 3.3 && Math.floor(lt * 4) % 2 === 0) { ctx.fillStyle = C.lime; ctx.fillRect(cx + 4, cy - 31, 5, 40); }

  const press = Math.max(0, prog(lt, 3.35, 3.45) - prog(lt, 3.45, 3.6));
  ctx.save();
  ctx.translate(x + 124, y + 476);
  ctx.scale(1 - 0.06 * press, 1 - 0.06 * press);
  box(-80, -36, 160, 72, 12, C.violet);
  text('Run', 0, 12, { font: FONT.display(34), align: 'center' });
  ctx.restore();
  const ok = prog(lt, 4.1, 4.5);
  tick(x + w - 206, y + 476, 24, ok);
  text('Correct', x + w - 168, y + 488, { font: FONT.display(34), color: '#466200', alpha: ok });

  [['Ibadan', 420000], ['Lagos', 385000]].forEach(([city, v], k) => {
    const p = prog(lt, 3.65 + k * 0.15, 4.35 + k * 0.15);
    if (p <= 0) return;
    const ry = y + 560 + k * 118;
    text(city, x + 44, ry + 56, { font: FONT.display(36), color: C.ink, alpha: clamp(p * 3) });
    box(x + 220, ry + 14, (500 * v * eOutExpo(p)) / 420000, 60, 8, k ? '#b794f6' : C.violet);
    text(Math.round(v * eOutExpo(p)).toLocaleString('en-US'), x + w - 44, ry + 56, { font: FONT.display(36, 700), color: C.ink, align: 'right', alpha: clamp(p * 3) });
  });
  const mv = eInOut(prog(lt, 2.75, 3.3));
  if (lt > 2.7) cursor(x + w - 60 + (x + 130 - (x + w - 60)) * mv, y + 760 + (y + 480 - (y + 760)) * mv, press);
}

// 26 – 30 s · exam, project, certificate
function sceneProof(lt) {
  fill('#6d28d9');
  rise('Finish', M, 330, 136, prog(lt, 0.1, 0.65));
  rise('with proof.', M, 478, 136, prog(lt, 0.22, 0.77));
  ['Pass the exam', 'Build a project', 'Get certified'].forEach((s, k) => {
    const at = 0.8 + k * 0.5;
    tick(M + 32, 620 + k * 96, 30, prog(lt, at, at + 0.35), C.lime, C.ink);
    note(s, M + 92, 636 + k * 96, 46, prog(lt, at, at + 0.35), { weight: 700 });
  });
  const p = prog(lt, 1.5, 2.2);
  if (p <= 0) return;
  ctx.save();
  ctx.translate(1390, 540 + (1 - eOutExpo(p)) * 900);
  ctx.rotate((-3 + 1.5 * eOut(prog(lt, 1.5, 4))) * (Math.PI / 180));
  panel(-430, -320, 860, 640, 2, C.white);
  drawLogo(-235, -215, 270, () => 1, { mono: null, ink: true });
  text('This certifies that', -370, -72, { font: FONT.display(28, 600), color: C.muted });
  text('Ada Example', -372, 14, { font: FONT.display(76), color: C.ink, spacing: -2 });
  text('has completed Data Analytics (DA101),', -370, 80, { font: FONT.display(30, 600), color: C.text });
  text('with Marketing and Sales', -370, 124, { font: FONT.display(30, 600), color: C.text });
  text('Cohort 1', -370, 226, { font: FONT.display(28, 800), color: C.ink });
  text('Certificate sample', 370, 226, { font: FONT.display(26, 600), color: C.muted, align: 'right' });
  [C.violet, C.tangerine, C.lime].forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(-430 + (860 / 3) * k, 296, 860 / 3, 24); });
  ctx.restore();
}

// 30 – 34 s · the people
function scenePeople(lt) {
  if (lt < 2) {
    photo(IMG.workshop, lt, 2, { fy: 0.35 });
    rise('Learn with real tutors.', M, 940, 136, prog(lt, 0.2, 0.75));
  } else {
    photo(IMG.network, lt - 2, 2, { from: 1.02, to: 1.09, fy: 0.3 });
    rise('Then go and win the client.', M, 940, 124, prog(lt, 2.08, 2.6));
  }
}

// 34 – 38 s · the community (whole product images, never cropped)
function sceneMerch(lt) {
  fill(C.paper);
  rise('Join the community.', M, 270, 140, prog(lt, 0.1, 0.65), { color: C.ink });
  const h = 520;
  let x = M + 4;
  [IMG.tee, IMG.jotter, IMG.tote].forEach((img, k) => {
    const w = (img.width / img.height) * h;
    const p = prog(lt, 0.4 + k * 0.25, 1.0 + k * 0.25);
    if (p > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(p * 3);
      const y = 390 + (1 - eOutExpo(p)) * 260;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 18);
      ctx.save();
      ctx.shadowColor = 'rgba(11,10,18,0.2)';
      ctx.shadowBlur = 50;
      ctx.shadowOffsetY = 20;
      ctx.fillStyle = '#e9e8ee';
      ctx.fill();
      ctx.restore();
      ctx.clip();
      ctx.drawImage(img, x, y, w, h);
      ctx.restore();
    }
    x += w + 30;
  });
}

// 38 – 42 s · the offer
function sceneFree(lt) {
  fill('#d93a28');
  rise('Cohort 1', M, 360, 190, prog(lt, 0.05, 0.55));
  rise('is free.', M, 560, 190, prog(lt, 0.17, 0.67));
  note('For everyone who attends', M, 700, 46, prog(lt, 0.8, 1.2), { weight: 700 });
  note('Beyond Code 2027.', M, 762, 46, prog(lt, 0.9, 1.3), { weight: 700 });
  const p = prog(lt, 0.4, 1.1);
  if (p <= 0) return;
  ctx.save();
  ctx.translate(1390 + (1 - eOutExpo(p)) * 900, 540);
  ctx.rotate((3 - eOut(prog(lt, 0.4, 4)) * 1.5) * (Math.PI / 180));
  panel(-390, -290, 780, 580, 26, C.white);
  text('Your promo code', -325, -196, { font: FONT.display(32, 700), color: C.muted });
  box(-330, -160, 660, 120, 14, '#f1ebfe');
  text(typed('BC27-••••-••••', prog(lt, 1.1, 1.9)), -300, -84, { font: FONT.display(50), color: '#4c1d95' });
  const ap = prog(lt, 2, 2.3);
  tick(278, -100, 28, ap);
  ctx.fillStyle = '#e4e1ea';
  ctx.fillRect(-325, 20, 650, 3);
  text('You pay', -325, 190, { font: FONT.display(50), color: C.ink });
  const z = 1.5 - 0.5 * eOutExpo(ap);
  ctx.translate(325, 200);
  ctx.scale(z, z);
  text('₦0', 0, 0, { font: FONT.display(150), color: C.ink, align: 'right', spacing: -4, alpha: ap });
  ctx.restore();
}

// 42 – 48 s · end card
function sceneEnd(lt) {
  fill(C.ink);
  drawLogo(W / 2, 300, 660, (k) => prog(lt, 0.02 + k * 0.03, 0.6 + k * 0.03));
  rise('Academy', W / 2, 615, 140, prog(lt, 0.5, 1.05), { align: 'center' });
  note('Learn the skill. Learn how to sell it.', W / 2, 715, 48, prog(lt, 1, 1.4), { align: 'center', weight: 700, color: C.limeSoft });
  const p = prog(lt, 1.6, 2.05);
  if (p > 0) {
    const label = 'Get your code at Beyond Code 2027';
    const f = FONT.display(44);
    const w = measure(label, f) + 110;
    const s = 0.85 + 0.15 * eBack(p);
    ctx.save();
    ctx.translate(W / 2, 850);
    ctx.scale(s, s);
    ctx.globalAlpha *= clamp(p * 3);
    box(-w / 2, -54, w, 108, 16, C.violet);
    text(label, 0, 16, { font: f, align: 'center' });
    ctx.restore();
  }
  note('3 April 2027, Ibadan', W / 2, 980, 38, prog(lt, 2.1, 2.5), { align: 'center', weight: 700, color: '#cfcbdc' });
  stripe(prog(lt, 0.4, 1.6));
}

/* ───────────────────────── compositor ───────────────────────── */

const SCENES = [
  [0, sceneHook], [4, sceneTitle], [8, scenePath], [12, sceneCourses], [16, scenePair], [20, scenePlayground],
  [26, sceneProof], [30, scenePeople], [34, sceneMerch], [38, sceneFree], [42, sceneEnd],
];

/** Three brand-coloured bands sweep across and cover the cut. */
function stripeWipe(t, ct) {
  if (t < ct - 0.34 || t > ct + 0.42) return;
  [C.violet, C.tangerine, C.lime].forEach((c, k) => {
    const head = eInOut(prog(t, ct - 0.34 + k * 0.05, ct - 0.02));
    const tail = eInOut(prog(t, ct + 0.02 + k * 0.05, ct + 0.32 + k * 0.05));
    ctx.fillStyle = c;
    ctx.fillRect(W * tail, (H / 3) * k, W * (head - tail), H / 3 + 1);
  });
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const [at, scene] = SCENES.findLast(([s]) => t >= s);
  ctx.save();
  scene(t - at);
  ctx.restore();
  for (const [ct] of SCENES.slice(1)) stripeWipe(t, ct);
  const black = Math.max(1 - prog(t, 0, 0.35), prog(t, DURATION - 0.7, DURATION));
  if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
}

/* ───────────────────────── soundtrack ───────────────────────── */
// 120 BPM, warm afro-house: plucked chords, log drum and shakers. Every
// interface click, tick and reveal on screen has a matching sound.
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
    for (const [m, g0, d] of [[1, 0.13, dur], [4, 0.03, dur * 0.25]]) {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = m === 1 ? 'triangle' : 'sine';
      o.frequency.value = freq * m;
      env(g, s, g0 * v, 0.004, d);
      o.connect(g); g.connect(duck);
      o.start(T(s)); o.stop(T(s) + d + 0.05);
    }
  }
  const chime = (s, freqs, v = 1) => freqs.forEach((f, k) => pluck(s + k * 0.075, f, 1.3 * v, 0.7));

  // F – G – Em – Am, one chord per bar: bright, always moving forward
  const ROOTS = [43.65, 49, 41.2, 55];
  const CHORDS = [
    [349.23, 440, 523.25, 659.25],
    [392, 493.88, 587.33, 739.99 / 1.0594631],
    [329.63, 392, 493.88, 587.33],
    [440, 523.25, 659.25, 783.99],
  ];
  const six = BEAT / 4;
  const PATTERN = [0, -1, 2, -1, 1, -1, 3, 2, -1, 1, -1, 2, 3, -1, 1, -1];
  const LOG = [0, 3, 6, 8, 11, 14];

  for (let bar = 0; bar < DURATION / BAR; bar++) {
    const s = bar * BAR;
    const c = CHORDS[bar % 4];
    const root = ROOTS[bar % 4];
    const last = s >= 46;
    const intro = s < 8;
    const breakdown = s >= 20 && s < 24;
    const full = s >= 12 && s < 42 && !breakdown;
    if (last) continue;
    pad(s, c.map((f) => f / 2), BAR, intro || breakdown ? 0.026 : 0.018);
    PATTERN.forEach((n, k) => { if (n >= 0 && !(s < 2 && k % 4)) pluck(s + k * six, c[n], (intro ? 0.75 : 0.9) * (k % 4 ? 0.8 : 1)); });
    if (intro) continue;
    for (let k = 0; k < 16; k++) shaker(s + k * six, k % 4 === 2 ? 1.2 : 0.6);
    if (breakdown) { LOG.slice(0, 3).forEach((k) => logDrum(s + k * six, root, 0.3, 0.5)); continue; }
    for (let b = 0; b < 4; b++) {
      kick(s + b * BEAT, full ? 0.85 : 0.7);
      if (full) openHat(s + b * BEAT + BEAT / 2, 0.75);
      if (b % 2) clap(s + b * BEAT, full ? 0.6 : 0.4);
    }
    LOG.forEach((k, i) => logDrum(s + k * six, root * (i === 4 ? 1.5 : 1), 0.28, full ? 0.75 : 0.5));
    if (full && bar % 2) { tom(s + 13 * six, 165, 0.8); tom(s + 14 * six, 130, 0.8); tom(s + 15 * six, 110, 0.9); }
  }

  // transitions
  for (const [at] of SCENES.slice(1)) whoosh(at - 0.32, 0.34, true);
  riser(2.4, 1.6, 0.16);
  riser(24.6, 1.4, 0.16);
  riser(36.6, 1.4, 0.18);
  impact(4); impact(12); impact(26); impact(38); impact(42);
  crash(8, 0.6); crash(16, 0.6); crash(30, 0.7); crash(34, 0.6);

  // interface sounds, locked to the picture
  click(10.05); click(10.06); chime(10.1, [659.25, 783.99], 0.8);
  click(11.0); click(11.01);
  for (let k = 0; k < 8; k++) pluck(12.5 + k * 0.125, [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5, 1174.66][k], 0.7, 0.25);
  for (let k = 0; k < 3; k++) tom(16.75 + k * 0.5, 120 + k * 30, 1.2);
  for (let s = 20 + TYPE[0]; s < 20 + TYPE[1]; s += 0.048 + rand(s * 91) * 0.03) click(s);
  click(23.4); click(23.41);
  chime(24.1, [523.25, 659.25, 783.99, 1046.5]);
  for (let k = 0; k < 3; k++) chime(26.8 + k * 0.5, [[659.25, 783.99], [783.99, 987.77], [987.77, 1318.5]][k], 0.8);
  for (let s = 39.1; s < 39.9; s += 0.057) click(s);
  chime(40, [659.25, 783.99, 1046.5, 1318.5]);
  // final chord rings out under the end card
  pad(46, [174.61, 220, 261.63, 329.63], 2, 0.04);
  chime(46, [349.23, 440, 523.25, 659.25, 1046.5], 0.9);
  kick(46, 0.8, false);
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
    new FontFace('Manrope', 'url(fonts/manrope-latin-wght-normal.woff2)', { weight: '200 800', unicodeRange: 'U+0000-00FF, U+2000-206F' }),
    new FontFace('Manrope', 'url(fonts/manrope-latin-ext-wght-normal.woff2)', { weight: '200 800', unicodeRange: 'U+0100-02FF, U+20A0-20CF' }),
    new FontFace('JetBrains Mono', 'url(fonts/jetbrains-mono-latin-500-normal.woff2)', { weight: '500' }),
  ];
  await Promise.all(faces.map(async (f) => { await f.load(); document.fonts.add(f); }));
  const files = {
    hands: 'academy/laptop-hands.jpg', code: 'academy/code-macro.jpg',
    workshop: 'academy/workshop.jpg', network: 'academy/networking.jpg',
    tee: 'merch/tshirt-black-logo.png', jotter: 'merch/jotter-white.png', tote: 'merch/tote-black-color-logo.png',
  };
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
