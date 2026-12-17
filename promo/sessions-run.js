/*
 * Footage-led session promos and Ask Board film.
 *
 * Look: full-frame stock photos and clips in natural colour, slow push-ins,
 * soft dissolves, one clean lower-third caption per shot, a small logo in the
 * corner, and the full logo only on the end card. Brand colour is limited to
 * one thin accent line per film and the logo itself.
 *
 * Copy and timeline live in sessions.js; footage in media/ (see SOURCES.md);
 * the soundtrack in sessions-audio.js.
 */

const accentOf = (c) => (c === C.paper || c === C.ink ? C.white : c);

/* ───────────────────────── text helpers ───────────────────────── */

/** Wrap, then narrow the width as far as the line count allows, so lines come
 *  out even instead of leaving one word alone on the last line. */
function balancedWrap(str, font, maxW) {
  const n = wrap(str, font, maxW).length;
  let lo = maxW * 0.4;
  let hi = maxW;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (wrap(str, font, mid).length <= n) hi = mid;
    else lo = mid;
  }
  return wrap(str, font, hi);
}

/** Break after each full sentence first ("A real feature. / Built live."). */
function sentenceWrap(str, font, maxW) {
  return str.split(/(?<=[.?!])\s+/).flatMap((part) => balancedWrap(part, font, maxW));
}

/* ───────────────────────── layout ───────────────────────── */
// Tall keeps everything inside the Reels / Shorts safe area (about y 250 → 1540).

const L = FEED
  ? { x: 90, bottom: 1235, w: 900, hook: 88, title: 92, head: 76, sub: 36, kick: 22, kickSp: 3, logoCx: 175, logoCy: 105, logoW: 170, tagY: 115 }
  : TALL
  ? { x: 90, bottom: 1470, w: 900, hook: 92, title: 96, head: 80, sub: 38, kick: 22, kickSp: 3, logoCx: 175, logoCy: 205, logoW: 170, tagY: 215 }
  : { x: 110, bottom: 950, w: 1250, hook: 116, title: 120, head: 90, sub: 40, kick: 22, kickSp: 4, logoCx: 185, logoCy: 84, logoW: 150, tagY: 92 };

const HEAD = (size) => FONT.body(size, 700);

/**
 * One lower-third caption, anchored to the bottom of the frame: accent line,
 * small label, headline (rises in line by line), supporting sentence.
 */
function caption(local, dur, { kicker, head, sub, headSize, accent, exit = true }) {
  const hf = HEAD(headSize);
  const sf = FONT.body(L.sub);
  const headLines = sentenceWrap(head, hf, L.w);
  const subLines = sub ? balancedWrap(sub, sf, L.w) : [];
  const hLh = headSize * 1.12;
  const sLh = L.sub * 1.4;
  const lastSub = L.bottom;
  const firstSub = lastSub - (subLines.length - 1) * sLh;
  const lastHead = subLines.length ? firstSub - L.sub - 30 : L.bottom;
  const firstHead = lastHead - (headLines.length - 1) * hLh;
  const kickY = firstHead - headSize * 0.95 - 30;
  const barY = kickY - L.kick - 22;

  const out = exit ? 1 - prog(local, dur - 0.4, dur - 0.08) : 1;
  ctx.save();
  ctx.globalAlpha *= out;

  const bw = 64 * eOut(prog(local, 0.1, 0.55));
  ctx.fillStyle = accent;
  ctx.fillRect(L.x, barY, bw, 4);
  const kf = FONT.mono(L.kick);
  text(`// ${kicker}`, L.x, kickY, {
    font: kf, color: 'rgba(255,255,255,0.86)', spacing: L.kickSp, alpha: prog(local, 0.2, 0.6),
  });
  if (Math.floor(local * 2.5) % 2 === 0 && local > 0.5) {
    text('_', L.x + measure(`// ${kicker}`, kf, L.kickSp) + 8, kickY, { font: kf, color: accent, spacing: 0 });
  }

  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 28;
  headLines.forEach((line, i) => {
    const p = prog(local, 0.3 + i * 0.12, 0.85 + i * 0.12);
    text(line, L.x, lastHead - (headLines.length - 1 - i) * hLh + (1 - eOut(p)) * 30, {
      font: hf, color: C.white, alpha: p,
    });
  });
  ctx.shadowBlur = 16;
  subLines.forEach((line, j) => {
    const p = prog(local, 0.95 + j * 0.1, 1.45 + j * 0.1);
    text(line, L.x, firstSub + j * sLh + (1 - eOut(p)) * 14, {
      font: sf, color: 'rgba(255,255,255,0.88)', alpha: p,
    });
  });
  ctx.restore();
}

/* ───────────────────────── scenes ───────────────────────── */

function drawHook(sc, local) {
  const acc = accentOf(sc.accent);
  sc.phrases.forEach((ph, k) => {
    if (local < ph.from || local >= ph.to) return;
    caption(local - ph.from, ph.to - ph.from, {
      kicker: sc.tag, head: ph.text, headSize: L.hook, accent: acc, exit: k < sc.phrases.length - 1 || ph.to < sc.dur - 0.2,
    });
  });
}

function drawTitle(sc, local) {
  const S = sc.S;
  caption(local, sc.dur, {
    kicker: `SESSION ${String(S.n).padStart(2, '0')} OF 04  ·  ${S.label}`,
    head: S.main, sub: S.sub, headSize: L.title, accent: accentOf(S.accent),
  });
}

function drawBeat(sc, local) {
  caption(local, sc.dur, { kicker: sc.kicker, head: sc.head, sub: sc.sub, headSize: L.head, accent: accentOf(sc.accent) });
}

function drawEnd(sc, local) {
  const acc = accentOf(sc.accent);
  const cx = W / 2;
  const P = FEED
    ? { kick: 270, logoY: 500, logoW: 760, rule: 720, date: 800, place: 860, cta: 985, note: 1075 }
    : TALL
    ? { kick: 560, logoY: 790, logoW: 800, rule: 1010, date: 1100, place: 1170, cta: 1310, note: 1410 }
    : { kick: 230, logoY: 420, logoW: 760, rule: 600, date: 690, place: 752, cta: 860, note: 960 };

  text(`${sc.chipTop}  ·  ${sc.tagline}`, cx, P.kick, {
    font: FONT.mono(L.kick), color: 'rgba(255,255,255,0.8)', align: 'center', spacing: L.kickSp,
    alpha: prog(local, 0.15, 0.6),
  });
  drawLogo(cx, P.logoY, P.logoW, (i) => prog(local, 0.2 + i * 0.045, 0.7 + i * 0.045));
  const rw = 120 * eOut(prog(local, 0.9, 1.3));
  ctx.fillStyle = acc;
  ctx.fillRect(cx - rw / 2, P.rule, rw, 4);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 20;
  text('SATURDAY 3 APRIL 2027', cx, P.date, {
    font: HEAD(TALL ? 44 : 50), align: 'center', spacing: 2, alpha: prog(local, 1.0, 1.4),
  });
  text('10AM – 3PM  ·  IBADAN, OYO STATE', cx, P.place, {
    font: FONT.mono(TALL ? 24 : 26), color: 'rgba(255,255,255,0.85)', align: 'center', spacing: 4, alpha: prog(local, 1.15, 1.55),
  });
  ctx.restore();

  // Registration link (pass ?link=... in the page URL; see render-sessions.mjs).
  const link = (Q.get('link') || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const cp = prog(local, 1.6, 2.1);
  if (cp > 0 && link) {
    ctx.save();
    ctx.globalAlpha *= cp;
    ctx.translate(0, (1 - eOut(cp)) * 14);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    text('REGISTER', cx, P.cta, {
      font: FONT.mono(TALL ? 22 : 24), color: 'rgba(255,255,255,0.7)', align: 'center', spacing: 5,
    });
    const size = TALL ? 46 : 52;
    const f = HEAD(size);
    text(link, cx, P.cta + size + 22, { font: f, align: 'center', spacing: 1 });
    const lw = measure(link, f, 1);
    ctx.shadowBlur = 0;
    ctx.fillStyle = acc;
    ctx.fillRect(cx - lw / 2, P.cta + size + 40, lw, 3);
    ctx.restore();
  }
}

/* ───────────────────────── stock footage ───────────────────────── */
// Free-licence Pexels photos and clips; sources in media/SOURCES.md.
// `fx` is the horizontal focal point used when a 16:9 shot is cropped to 9:16.

const MEDIA = {
  'lagos-street': { ext: 'mp4' },
  'conference-room': { ext: 'mp4' },
  'event-audience': { ext: 'mp4' },
  'speaker': { ext: 'mp4', fx: 0.36 },
  'laptop-office': { ext: 'mp4', fx: 0.45 },
  'code-closeup': { ext: 'mp4', fx: 0.4 },
  'code-laptop': { ext: 'mp4', fx: 0.5 },
  'programmer': { ext: 'mp4', fx: 0.62 },
  'contract-handshake': { ext: 'mp4' },
  'signing': { ext: 'mp4', fx: 0.45 },
  'handshake': { ext: 'mp4' },
  'conference-people': { ext: 'mp4' },
  'conference-talk': { ext: 'mp4', fx: 0.45 },
  'three-talking': { ext: 'mp4', fx: 0.5 },
  'group-meeting': { ext: 'mp4' },
  'people-room': { ext: 'mp4' },
  'meeting-discussion': { ext: 'mp4', fx: 0.55 },
  'lagos-team-laptop': { ext: 'jpg' },
  'lagos-man-laptop': { ext: 'jpg', fx: 0.4 },
  'lagos-two-women': { ext: 'jpg' },
  'lagos-meeting': { ext: 'jpg' },
  'lagos-businesswomen': { ext: 'jpg' },
  'pay-cafe': { ext: 'jpg' },
  'pay-contactless': { ext: 'jpg' },
  'shop-phone-street': { ext: 'jpg', fx: 0.62 },
  'shop-phone-card': { ext: 'jpg', fx: 0.62 },
};

// One shot per scene, in order: [media, start offset in seconds]. Neighbouring
// scenes never share a clip (they dissolve into each other), and every offset
// leaves enough clip for the length of its scene.
const PLAN = {
  ask: [['people-room', 0], ['meeting-discussion', 3], ['three-talking', 2], ['contract-handshake', 8], ['lagos-two-women', 0]],
  perception: [['lagos-street', 0], ['shop-phone-street', 0], ['pay-cafe', 0], ['pay-contactless', 0], ['three-talking', 3], ['group-meeting', 2], ['lagos-two-women', 0]],
  build: [['programmer', 0], ['code-closeup', 0], ['code-laptop', 0], ['laptop-office', 3], ['code-closeup', 12], ['lagos-man-laptop', 0], ['lagos-team-laptop', 0]],
  ethics: [['signing', 0], ['handshake', 0], ['shop-phone-card', 0], ['contract-handshake', 4], ['conference-room', 3], ['lagos-meeting', 0], ['lagos-businesswomen', 0]],
  panel: [['speaker', 0], ['conference-people', 0], ['speaker', 2], ['conference-talk', 0], ['event-audience', 0], ['people-room', 4], ['event-audience', 5]],
};

const DISSOLVE = 0.5;
const GRADE = 'saturate(0.92) contrast(1.06) brightness(0.9)';
const loaded = {};
const sceneMedia = new Map();

async function loadMedia() {
  const names = new Set(PLAN[FILM].map(([n]) => n));
  await Promise.all([...names].map(async (name) => {
    const { ext, fx = 0.5 } = MEDIA[name];
    const blob = await (await fetch(`media/${name}.${ext}`)).blob();
    if (ext === 'mp4') {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = URL.createObjectURL(blob);
      await new Promise((res, rej) => {
        video.onloadeddata = res;
        video.onerror = () => rej(new Error(`cannot decode ${name}`));
      });
      loaded[name] = { el: video, w: video.videoWidth, h: video.videoHeight, dur: video.duration, video: true, fx, at: -1 };
    } else {
      const bmp = await createImageBitmap(blob);
      loaded[name] = { el: bmp, w: bmp.width, h: bmp.height, fx };
    }
  }));
  F.scenes.forEach((sc, i) => {
    const [name, offset] = PLAN[FILM][i];
    sceneMedia.set(sc, { m: loaded[name], offset });
  });
}

async function seekTo(m, time) {
  if (Math.abs(m.at - time) < 1e-3) return;
  m.at = time;
  const v = m.el;
  await new Promise((res) => {
    const done = () => { v.removeEventListener('seeked', done); res(); };
    v.addEventListener('seeked', done);
    v.currentTime = time;
    setTimeout(done, 3000);
  });
}

const sceneFor = (t) => F.scenes.find((x) => t >= x.start && t < x.end) ?? F.scenes.at(-1);
const clipTime = (sc, t) => {
  const { m, offset } = sceneMedia.get(sc);
  return (offset + Math.max(0, t - sc.start)) % Math.max(0.5, m.dur - 0.1);
};

/** Seeks the clip(s) behind `t` so the next draw shows the right frame. */
async function prepareFrame(t) {
  const sc = sceneFor(t);
  const i = F.scenes.indexOf(sc);
  if (sceneMedia.get(sc).m.video) await seekTo(sceneMedia.get(sc).m, clipTime(sc, t));
  if (i > 0 && t - sc.start < DISSOLVE) {
    const prev = F.scenes[i - 1];
    if (sceneMedia.get(prev).m.video) await seekTo(sceneMedia.get(prev).m, clipTime(prev, t));
  }
}

/** One full-frame shot: cover-fit with a slow push-in. */
function shot(sc, t, alpha) {
  const { m } = sceneMedia.get(sc);
  const zoom = 1.04 + 0.08 * clamp((t - sc.start) / (sc.dur + DISSOLVE));
  const scale = Math.max(W / m.w, H / m.h) * zoom;
  const dw = m.w * scale;
  const dh = m.h * scale;
  const dx = clamp(W / 2 - m.fx * dw, W - dw, 0);
  const dy = (H - dh) / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.filter = GRADE;
  ctx.drawImage(m.el, dx, dy, dw, dh);
  ctx.restore();
}

function footage(sc, t) {
  const i = F.scenes.indexOf(sc);
  const local = t - sc.start;
  if (i > 0 && local < DISSOLVE) {
    shot(F.scenes[i - 1], t, 1);
    shot(sc, t, eInOut(prog(local, 0, DISSOLVE)));
  } else {
    shot(sc, t, 1);
  }
}

/** Soft darkening so captions stay readable without boxes or colour. */
function scrim(sc) {
  if (sc.kind === 'end') {
    ctx.fillStyle = 'rgba(7,7,10,0.78)';
    ctx.fillRect(0, 0, W, H);
    return;
  }
  const dark = (a) => `rgba(7,7,10,${a})`;
  let g = ctx.createLinearGradient(0, H, 0, H * (FEED ? 0.45 : TALL ? 0.36 : 0.32));
  g.addColorStop(0, dark(0.88));
  g.addColorStop(1, dark(0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (TALL) {
    g = ctx.createLinearGradient(0, 0, 0, H * 0.2);
    g.addColorStop(0, dark(0.5));
    g.addColorStop(1, dark(0));
  } else {
    g = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    g.addColorStop(0, dark(0.55));
    g.addColorStop(1, dark(0));
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Small logo top-left and a quiet counter top-right. */
function chrome(t) {
  const end = F.scenes.at(-1).start;
  const a = prog(t, 0.5, 1.0) * (1 - prog(t, end - 0.1, end + 0.3));
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  drawLogo(L.logoCx, L.logoCy, L.logoW, () => 1, { mono: C.white });
  const label = F.session ? `SESSION ${String(F.session.n).padStart(2, '0')} / 04` : 'THE ASK BOARD';
  const right = W - (TALL ? 90 : 110);
  text(label, right, L.tagY, {
    font: FONT.mono(20), color: 'rgba(255,255,255,0.8)', align: 'right', spacing: 3,
  });
  const clock = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  text(`${clock(t)} / ${clock(DURATION)}`, right, L.tagY + 34, {
    font: FONT.mono(17), color: 'rgba(255,255,255,0.55)', align: 'right', spacing: 3,
  });
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(right - 230, L.tagY + 54, 230, 2);
  ctx.fillStyle = accentOf(F.accent);
  ctx.fillRect(right - 230, L.tagY + 54, 230 * clamp(t / DURATION), 2);
  ctx.restore();
}

/* ── light tech layer: scanlines, accent glow, corner marks ── */

let scanPattern = null;
function scanlines() {
  if (!scanPattern) {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 4, 1);
    scanPattern = ctx.createPattern(c, 'repeat');
  }
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = scanPattern;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** A soft wash of the film's accent colour from the lower-left, screened into the picture. */
function glow() {
  const g = ctx.createRadialGradient(0, H, 0, 0, H, Math.max(W, H) * 0.75);
  g.addColorStop(0, accentOf(F.accent));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Thin viewfinder corners. */
function corners(t) {
  const a = prog(t, 0.3, 0.9) * (1 - prog(t, DURATION - 1.2, DURATION - 0.6));
  if (a <= 0) return;
  const x0 = TALL ? 44 : 48;
  const y0 = FEED ? 48 : TALL ? 150 : 48;
  const x1 = W - x0;
  const y1 = H - (FEED ? 48 : TALL ? 150 : 48);
  const s = 28;
  ctx.save();
  ctx.globalAlpha *= a * 0.5;
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 2;
  ctx.beginPath();
  [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([x, y, dx, dy]) => {
    ctx.moveTo(x + dx * s, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * s);
  });
  ctx.stroke();
  ctx.restore();
}

const KINDS = { hook: drawHook, title: drawTitle, beat: drawBeat, end: drawEnd };

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, H);

  const sc = sceneFor(t);
  footage(sc, t);
  glow();
  scrim(sc);
  scanlines();
  KINDS[sc.kind](sc, t - sc.start);
  corners(t);
  chrome(t);

  const black = Math.max(1 - prog(t, 0, 0.4), prog(t, DURATION - 0.9, DURATION));
  if (black > 0) {
    ctx.fillStyle = `rgba(0,0,0,${black})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ───────────────────────── runtime ───────────────────────── */

const ready = (async () => {
  const fonts = [
    ['Chakra Petch', 'fonts/chakra-petch-latin-700-normal.woff2', '700'],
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
  await loadMedia();
  await prepareFrame(0);
  draw(0);
})();

window.drawAt = async (t) => {
  await ready;
  await prepareFrame(t);
  draw(t);
  return true;
};
window.filmInfo = () => ({
  film: FILM,
  tall: TALL,
  width: W,
  height: H,
  duration: DURATION,
  scenes: F.scenes.map((s, i) => ({ kind: s.kind, start: s.start, end: s.end, media: PLAN[FILM][i][0] })),
});

/** Soundtrack levels, so a render can be checked without listening to it. */
function audioReport(buffer) {
  const sr = buffer.sampleRate;
  const secs = Math.ceil(buffer.duration);
  const perSecond = [];
  let peak = 0;
  for (let s = 0; s < secs; s++) {
    let sum = 0;
    let n = 0;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const d = buffer.getChannelData(ch);
      for (let i = s * sr; i < Math.min(d.length, (s + 1) * sr); i += 4) {
        const v = d[i];
        sum += v * v;
        n++;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
    }
    perSecond.push(+(20 * Math.log10(Math.sqrt(sum / Math.max(n, 1)) + 1e-9)).toFixed(1));
  }
  return { peak: +peak.toFixed(3), rmsDbPerSecond: perSecond };
}

/**
 * Offline export: soundtrack from an OfflineAudioContext, every frame encoded
 * with WebCodecs (H.264 + AAC), fast-start MP4 muxed by Mediabunny. Streams the
 * finished file out through `window.__saveChunk(base64)`.
 */
window.exportMp4 = async ({ fps = 30, videoBitrate = 12_000_000 } = {}) => {
  await ready;
  const mb = await import('./vendor/mediabunny.min.mjs');

  const sampleRate = 48000;
  const offline = new OfflineAudioContext(2, Math.ceil(sampleRate * DURATION), sampleRate);
  buildAudio(offline, 0, offline.destination);
  const soundtrack = await offline.startRendering();
  const audio = audioReport(soundtrack);

  const videoCodec = (await mb.canEncodeVideo('avc', { width: W, height: H, bitrate: videoBitrate })) ? 'avc' : 'vp9';
  const audioCodec = (await mb.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate, bitrate: 192_000 })) ? 'aac' : 'opus';

  const output = new mb.Output({
    format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new mb.BufferTarget(),
  });
  const video = new mb.CanvasSource(canvas, { codec: videoCodec, bitrate: videoBitrate, keyFrameInterval: 2 });
  const audioSource = new mb.AudioBufferSource({ codec: audioCodec, bitrate: 192_000 });
  output.addVideoTrack(video, { frameRate: fps });
  output.addAudioTrack(audioSource);
  await output.start();

  const total = Math.round(DURATION * fps);
  for (let i = 0; i < total; i++) {
    await prepareFrame(i / fps);
    draw(i / fps);
    await video.add(i / fps, 1 / fps);
    if (i % 150 === 0) console.log(`frame ${i}/${total}`);
  }
  await audioSource.add(soundtrack);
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
  return { videoCodec, audioCodec, frames: total, bytes: bytes.length, width: W, height: H, audio };
};

/* preview UI: ?preview shows a scrubber; Play runs picture and sound together */
if (Q.has('preview')) {
  document.body.classList.add('preview');
  const scrub = document.getElementById('scrub');
  const clock = document.getElementById('clock');
  scrub.max = String(DURATION);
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
    let busy = false;
    const loop = async () => {
      const t = clamp(actx.currentTime - startAt, 0, DURATION);
      if (!busy) {
        busy = true;
        await prepareFrame(t);
        draw(t);
        busy = false;
      }
      scrub.value = String(t);
      clock.textContent = `${t.toFixed(2)}s`;
      if (t < DURATION) requestAnimationFrame(loop);
      else actx.close();
    };
    requestAnimationFrame(loop);
  });
}
