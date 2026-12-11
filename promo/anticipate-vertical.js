/*
 * Beyond Code 2027 — "Anticipate", vertical 9:16 cut for Instagram Reels and
 * TikTok (1080×1920).
 *
 * Loaded after anticipate.js with window.VERTICAL set, so it shares that
 * film's timeline, cuts, helpers and soundtrack, and only replaces the scene
 * layouts below. Website screens are the phone captures in
 * assets/site/*-mobile.png (`node shots.mjs <baseUrl> --mobile`).
 *
 * Safe area: Reels and TikTok put their own buttons down the right edge and
 * the caption along the bottom, so everything that must be read sits in
 * x 80–960, y 200–1500.
 */
'use strict';

const CX = W / 2;
const SAFE = { left: 80, right: 960, top: 200, bottom: 1500 };
const SAFE_W = SAFE.right - SAFE.left;

/** Largest display size (≤ max) at which every line fits `width`. */
function fit(lines, width, max, spacing = 0, font = FONT.display) {
  const widest = Math.max(...lines.map((l) => measure(l, font(100), spacing)));
  return Math.min(max, Math.floor((100 * width) / widest));
}
/** wipeText, centred on x. */
function wipeCentred(str, x, y, size, p, opts = {}) {
  const w = measure(str, FONT.display(size), opts.spacing ?? 0);
  wipeText(str, x - w / 2, y, size, p, opts);
}

/* ── motifs, re-laid for a tall frame ── */

function motifChart(p, color) {
  const n = 40;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    pts.push([SAFE.left + 20 + u * (SAFE_W - 40), 1380 - u * 520 - Math.sin(k * 1.7) * 34 - Math.sin(k * 0.6) * 26]);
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
  const str = Math.floor(eOut(p) * 1000000000).toLocaleString('en-US');
  const size = fit(['1,000,000,000'], SAFE_W, 140, 4);
  text(str, SAFE.left, 1000, { font: FONT.display(size), color, spacing: 4 });
  ['REVENUE', 'MARGIN', 'RUNWAY', 'PRICING'].forEach((w, k) => {
    text(w, SAFE.left + 4 + (k % 2) * 400, 1110 + Math.floor(k / 2) * 60, {
      font: FONT.mono(30), color, spacing: 4, alpha: 0.75 * prog(p, k * 0.15, k * 0.15 + 0.2),
    });
  });
}

function motifNodes(p, color) {
  const nodes = [];
  for (let k = 0; k < 15; k++) nodes.push([SAFE.left + 30 + rand(k * 3.3) * (SAFE_W - 60), 760 + rand(k * 5.9) * 640]);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let a = 0; a < nodes.length; a++) {
    for (let b = a + 1; b < nodes.length; b++) {
      const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
      if (d > 320) continue;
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
  const n = 7;
  const gap = 28;
  const bw = (SAFE_W - (n - 1) * gap) / n;
  for (let k = 0; k < n; k++) {
    const bp = eOutExpo(prog(p, k * 0.07, k * 0.07 + 0.45));
    const h = (110 + k * 80) * bp;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.35 + 0.65 * (k / (n - 1));
    ctx.fillRect(SAFE.left + k * (bw + gap), 1420 - h, bw, h);
  }
  ctx.globalAlpha = 1;
}

/* ── scenes ── */

function sceneCode(lt, t) {
  background(t, { aurora: 0.3 + 0.3 * prog(lt, 0, 3), grid: 0.6 });
  for (let k = 0; k < 26; k++) {
    const line = CODE_LINES[k % CODE_LINES.length];
    const y = ((k * 74 + lt * 60) % (H + 100)) - 20;
    text(line, 60 + (k % 4) * 70, y, { font: FONT.mono(26), color: k % 5 === 0 ? C.lime : C.white, alpha: 0.05 + 0.04 * (k % 3) });
  }
  const lines = [['EVERY GREAT', C.white], ['PRODUCT', C.white], ['STARTS WITH', C.lime], ['CODE.', C.lime]];
  const size = fit(lines.map(([l]) => l), SAFE_W, 130, 2);
  const total = lines.reduce((n, [l]) => n + l.length, 0);
  let done = 0;
  const p = prog(lt, 0.9, 2.8);
  lines.forEach(([l, color], k) => {
    const lp = clamp((p * total - done) / l.length);
    const active = lp > 0 && (lp < 1 || k === lines.length - 1);
    typeOn(l, SAFE.left, 680 + k * size * 1.08, lp, t, {
      font: FONT.display(size), color, spacing: 2, cursor: active && lt < 3.2 ? C.lime : 'transparent',
    });
    done += l.length;
  });
  const y0 = 680 + lines.length * size * 1.08 + 40;
  text('$ git push origin main', SAFE.left + 4, y0, { font: FONT.mono(32), color: C.white, alpha: 0.6 * prog(lt, 2.6, 2.8), spacing: 2 });
  text('✓ shipped', SAFE.left + 4, y0 + 56, { font: FONT.mono(32), color: C.lime, alpha: prog(lt, 3.1, 3.25), spacing: 2 });
}

function sceneQuestion(lt, t) {
  background(t, { aurora: 0.55, grid: 0.8 });
  const lines = ['BUT WHAT', 'HAPPENS', 'AFTER THE', 'CODE?'];
  const size = fit(lines, SAFE_W, 170);
  text('// THE QUESTION', SAFE.left, 560, { font: FONT.mono(30), color: C.lime, spacing: 5, alpha: prog(lt, 0, 0.3) });
  lines.forEach((l, k) => {
    const at = k < 2 ? 0.1 + k * 0.12 : 0.6 + (k - 2) * 0.12;
    wipeText(l, SAFE.left - 8, 740 + k * size * 1.05, size, prog(lt, at, at + 0.3), { color: k < 2 ? C.white : C.lime });
  });
  const bp = eOutExpo(prog(lt, 1.0, 1.5));
  ctx.fillStyle = C.tangerine;
  ctx.fillRect(SAFE.left, 740 + 3 * size * 1.05 + 50, SAFE_W * 0.75 * bp, 14);
}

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
  text(`// THE BUSINESS OF TECH — 0${i + 1}`, SAFE.left, 300, { font: FONT.mono(28), color: th.fg, spacing: 4, alpha: 0.8 });
  const size = fit(THEMES.map((x) => x.word), SAFE_W, 230);
  wipeText(th.word, SAFE.left - 8, 300 + size * 1.15, size, prog(l, 0, 0.2), { color: th.fg });
  const mp = prog(l, 0.08, 0.95);
  if (th.motif === 'chart') motifChart(mp, th.accent);
  if (th.motif === 'counter') motifCounter(mp, th.accent);
  if (th.motif === 'nodes') motifNodes(mp, th.accent);
  if (th.motif === 'bars') motifBars(mp, th.accent);
}

/** A phone showing the mobile site, screen by screen. */
function phoneFrame(x, y, w, h, t) {
  const bez = 18;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.roundRect(x - bez + 26, y - bez + 34, w + bez * 2, h + bez * 2, 64);
  ctx.fill();
  ctx.fillStyle = '#16161C';
  ctx.beginPath();
  ctx.roundRect(x - bez, y - bez, w + bez * 2, h + bez * 2, 64);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 48);
  ctx.clip();
  ctx.fillStyle = C.ink;
  ctx.fillRect(x, y, w, h);
  const now = SITE.findLastIndex(([, s]) => t >= s);
  const [key, start] = SITE[Math.max(0, now)];
  const p = eInOut(prog(t, start, start + 0.4));
  const prev = SITE[now - 1];
  const drift = Math.min((t - start) * 14, 30);
  if (prev && p < 1) ctx.drawImage(IMG[prev[0]], x, y - p * h - 20, w, h);
  ctx.drawImage(IMG[key], x, y + (1 - p) * h - drift * p, w, h);
  ctx.restore();
  // the notch
  ctx.fillStyle = '#16161C';
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 70, y + 14, 140, 34, 17);
  ctx.fill();
}

function sceneSite(lt, t) {
  background(t, { aurora: 0.9, grid: 1 });
  text('// ONE DAY. ONE ROOM.', SAFE.left, 250, { font: FONT.mono(30), color: C.lime, spacing: 5, alpha: prog(lt, 0, 0.3) });
  const pw = 560;
  const ph = (pw * 2330) / 1075;
  const enter = eOutExpo(prog(lt, 0, 0.6));
  const px = CX - pw / 2;
  const py = 320 + (1 - enter) * 900;
  ctx.save();
  ctx.globalAlpha = clamp(enter * 2);
  phoneFrame(px, py, pw, ph, t);
  brackets(px - 50, py - 50, pw + 100, ph + 100, 54, C.lime, 4, enter);
  ctx.restore();
  chip('REAL NUMBERS', 330, 760, { bg: C.lime, fg: C.ink, size: 40, p: prog(t, 13, 13.3), rot: -4 });
  chip('HONEST FEEDBACK', 680, 1010, { bg: C.tangerine, fg: C.white, size: 40, p: prog(t, 14.5, 14.8), rot: 3 });
  chip('USEFUL INTRODUCTIONS', 470, 1260, { bg: C.white, fg: C.ink, size: 38, p: prog(t, 16, 16.3), rot: -2 });
}

function sceneBusiness(lt, t) {
  background(t, { aurora: 0.6, grid: 0.8 });
  const lines = ['THE', 'BUSINESS', 'OF TECH.'];
  const size = fit(lines, SAFE_W, 210, 4);
  const y0 = 800;
  text('THIS IS', CX, y0 - size - 40, { font: FONT.mono(38), color: C.lime, align: 'center', spacing: 10, alpha: prog(lt, 0, 0.2) });
  wipeCentred('THE', CX, y0, size, prog(lt, 0.1, 0.4), { spacing: 4 });
  wipeCentred('BUSINESS', CX, y0 + size * 1.05, size, prog(lt, 0.2, 0.5), { spacing: 4 });
  wipeCentred('OF TECH.', CX, y0 + size * 2.1, size, prog(lt, 0.6, 0.9), { color: C.lime, spacing: 4 });
  const bw = measure('BUSINESS', FONT.display(size), 4);
  const bp = eOutExpo(prog(lt, 1.0, 1.5));
  ctx.fillStyle = C.tangerine;
  ctx.fillRect(CX - (bw / 2) * bp, y0 + size * 2.1 + 50, bw * bp, 14);
}

function scenePlace(lt, t) {
  const mid = 980;
  ctx.fillStyle = C.violet;
  ctx.fillRect(0, 0, W, mid);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, mid, W, H - mid);
  const sweep = eOutExpo(prog(t, PLACE.ibadan - 0.1, PLACE.ibadan + 0.25));
  ctx.fillStyle = C.tangerine;
  ctx.fillRect(0, mid, W * sweep, H - mid);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(cache.gridDark, 0, 0);
  ctx.restore();

  const big = fit(['APRIL', '2027', 'IBADAN'], SAFE_W, 250);
  text('// WHEN', SAFE.left, 300, { font: FONT.mono(30), color: C.white, spacing: 5, alpha: 0.8 });
  wipeText('APRIL', SAFE.left - 8, 300 + big * 1.05, big, prog(t, PLACE.april, PLACE.april + 0.3));
  wipeText('2027', SAFE.left - 8, 300 + big * 2.05, big, prog(t, PLACE.year, PLACE.year + 0.3), { color: C.lime });

  text('// WHERE', SAFE.left, mid + 110, { font: FONT.mono(30), color: C.white, spacing: 5, alpha: 0.8 });
  const coords = decode('7.3775° N   3.9470° E', prog(t, PLACE.coords, PLACE.ibadan - 0.2), 5);
  text(coords, SAFE.left, mid + 190, { font: FONT.mono(40), color: sweep > 0.5 ? C.white : C.lime, spacing: 3 });
  wipeText('IBADAN', SAFE.left - 8, mid + 190 + big * 1.05, big, prog(t, PLACE.ibadan, PLACE.ibadan + 0.3));
  text('OYO STATE, NIGERIA', SAFE.left + 4, mid + 190 + big * 1.05 + 80, {
    font: FONT.mono(34), color: C.white, spacing: 6, alpha: prog(t, PLACE.ibadan + 0.2, PLACE.ibadan + 0.45),
  });
}

const V_LENS_R = 205;
const V_LENS_Y = 860;

function sceneBuild(lt, t) {
  background(t, { aurora: 0.25 + 0.4 * prog(lt, 0, 1.4), grid: 0.6 });
  const cy = V_LENS_Y;
  const r = 300;
  const fade = 1 - prog(lt, 1.35, 1.75);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(CX, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * Math.PI * 2;
    const len = k % 5 === 0 ? 30 : 12;
    ctx.strokeStyle = k % 5 === 0 ? C.white : 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.moveTo(CX + Math.sin(a) * (r - len), cy - Math.cos(a) * (r - len));
    ctx.lineTo(CX + Math.sin(a) * r, cy - Math.cos(a) * r);
    ctx.stroke();
  }
  const ha = (0.2 * lt + 1.2 * lt * lt) * Math.PI * 2;
  ctx.strokeStyle = C.lime;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(CX, cy);
  ctx.lineTo(CX + Math.sin(ha) * (r - 40), cy - Math.cos(ha) * (r - 40));
  ctx.stroke();
  ctx.fillStyle = C.lime;
  ctx.beginPath();
  ctx.arc(CX, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  const pct = Math.min(99, Math.round(prog(lt, 0, 1.4) * 99));
  text(`WHAT'S NEXT  ·  ${String(pct).padStart(2, '0')}%`, CX, cy + r + 110, {
    font: FONT.mono(36), color: C.white, align: 'center', spacing: 6,
  });
  ctx.restore();
  const meet = eOutExpo(prog(lt, 1.3, 1.9));
  if (meet > 0) {
    for (const side of [-1, 1]) lens(CX + side * (V_LENS_R * 0.92 + (1 - meet) * 700), V_LENS_Y, V_LENS_R, t);
  }
}

function sceneAnticipate(lt, t) {
  background(t, { aurora: 0.5 + 0.5 * prog(lt, 0, 1), grid: 0.7 });
  const grow = eOutExpo(prog(lt, 0, 0.8));
  const iris = eInOut(prog(lt, 3.3, 4));
  const r = V_LENS_R + grow * 40 + iris * 1100;
  const ringA = 1 - iris;
  for (const side of [-1, 1]) lens(CX + side * r * 0.92, V_LENS_Y, r, t, `rgba(148,205,1,${0.75 * ringA})`, ringA);
  ctx.save();
  ctx.globalAlpha = 0.35 * grow * ringA;
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, V_LENS_Y); ctx.lineTo(W, V_LENS_Y);
  ctx.moveTo(CX, V_LENS_Y - r); ctx.lineTo(CX, V_LENS_Y + r);
  ctx.stroke();
  ctx.restore();

  const size = fit(['ANTICIPATE'], 840, 200, 8);
  const f = FONT.display(size);
  const slam = eOutExpo(prog(lt, 0, 0.3));
  const scale = (1.7 - 0.7 * slam) * (1 + 0.05 * prog(lt, 0.3, 4));
  const split = 20 * (1 - slam) + 3 + 8 * Math.max(0, beatPulse(t, 0) - 0.6);
  ctx.save();
  ctx.translate(CX, V_LENS_Y + size * 0.36);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(slam * 2) * (1 - iris);
  ctx.globalCompositeOperation = 'screen';
  text('ANTICIPATE', -split, 0, { font: f, color: C.violet, align: 'center', spacing: 8 });
  text('ANTICIPATE', split, 0, { font: f, color: C.tangerine, align: 'center', spacing: 8, alpha: 0.8 });
  ctx.globalCompositeOperation = 'source-over';
  text('ANTICIPATE', 0, 0, { font: f, color: C.lime, align: 'center', spacing: 8 });
  ctx.restore();
  const sp = ((t - S.anticipate) % (BEAT * 2)) / (BEAT * 2);
  ctx.save();
  ctx.globalAlpha = 0.25 * (1 - iris);
  ctx.fillStyle = C.white;
  ctx.fillRect(0, V_LENS_Y - 90 + sp * 180, W, 3);
  ctx.restore();

  const top = prog(lt, 0.5, 1.3);
  text(decode('BEYOND CODE 2027', top, 3), CX, V_LENS_Y - 330, {
    font: FONT.mono(40), color: C.white, align: 'center', spacing: 12, alpha: clamp(top * 3) * (1 - iris),
  });
  const sub = prog(lt, 0.9, 1.3);
  const subSize = fit(['THE BUSINESS OF TECH'], 820, 56, 12);
  text('THE BUSINESS OF TECH', CX, V_LENS_Y + 380 + (1 - eOutExpo(sub)) * 30, {
    font: FONT.display(subSize), color: C.white, align: 'center', spacing: 12, alpha: sub * (1 - iris),
  });
  ctx.save();
  ctx.globalAlpha = 1 - iris;
  chip('APRIL 2027', CX - 190, V_LENS_Y + 520, { bg: C.lime, fg: C.ink, size: 40, p: prog(lt, 1.5, 1.8) });
  chip('IBADAN', CX + 175, V_LENS_Y + 520, { bg: C.tangerine, fg: C.white, size: 40, p: prog(lt, 1.75, 2.05) });
  ctx.restore();
}

function sceneEnd(lt, t) {
  background(t, { aurora: 1, grid: 1 });
  drawLogo(CX, 700, 760, (k) => prog(lt, 0.05 + k * 0.03, 0.45 + k * 0.03), {
    split: Math.max(0, 16 * (1 - prog(lt, 0.05, 0.7))),
  });
  const tp = prog(lt, 0.5, 0.9);
  const ts = fit(['2027  ·  THE BUSINESS OF TECH'], 780, 50, 6);
  text('2027  ·  THE BUSINESS OF TECH', CX, 1000 + (1 - eOutExpo(tp)) * 30, {
    font: FONT.display(ts), color: C.white, align: 'center', spacing: 6, alpha: tp,
  });
  const bp = prog(lt, 0.8, 1.1);
  if (bp > 0) {
    const pulse = 1 + 0.025 * beatPulse(lt, 0);
    const label = 'RESERVE YOUR SEAT';
    const bf = FONT.display(50);
    const w = measure(label, bf, 6) + 140;
    const h = 112;
    ctx.save();
    ctx.translate(CX, 1170);
    ctx.scale(pulse * (0.7 + 0.3 * eBack(bp)), pulse * (0.7 + 0.3 * eBack(bp)));
    ctx.globalAlpha = clamp(bp * 3);
    chamferPath(-w / 2, -h / 2, w, h, 18);
    ctx.fillStyle = C.lime;
    ctx.fill();
    text(label, 0, 18, { font: bf, color: C.ink, align: 'center', spacing: 6 });
    ctx.restore();
  }
  chip('APRIL 2027', CX - 190, 1330, { bg: C.white, fg: C.white, size: 36, p: prog(lt, 1.1, 1.4), outline: true });
  chip('IBADAN', CX + 190, 1330, { bg: C.white, fg: C.white, size: 36, p: prog(lt, 1.25, 1.55), outline: true });
}

function hud(t) {
  if (t >= S.build + 1.3) return;
  const col = 'rgba(255,255,255,0.55)';
  const y = 170;
  text('BEYOND CODE // 2027', SAFE.left, y, { font: FONT.mono(22), color: col, spacing: 3 });
  const sec = Math.floor(t);
  const fr = Math.floor((t % 1) * 30);
  const tc = `00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
  text(tc, SAFE.right, y, { font: FONT.mono(22), color: col, align: 'right', spacing: 2 });
  if (Math.floor(t / BEAT) % 2 === 0) {
    ctx.fillStyle = C.tangerine;
    ctx.fillRect(SAFE.right - measure(tc, FONT.mono(22), 2) - 30, y - 16, 14, 14);
  }
}
