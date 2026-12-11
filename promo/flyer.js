/*
 * Beyond Code 2027 — "Anticipate" flyer, 1080×1350.
 *
 *   drawFlyer(g, t)   draws the flyer into a 2D context; t (seconds) only
 *                     moves the floating 3D icons and the lens glints, so
 *                     the film can show it alive. t = 0 is the still.
 *
 * Needs icons3d.js and the brand fonts loaded. `node flyer.mjs` exports the
 * still to ../output/flyers/anticipate-flyer.png.
 */
(() => {
  'use strict';
  const FW = 1080;
  const FH = 1350;
  const C = {
    ink: '#07070A',
    white: '#FFFFFF',
    tangerine: '#FF4733',
    violet: '#7F3AED',
    lime: '#94CD01',
  };
  const FONT = {
    display: (size) => `700 ${size}px "Chakra Petch"`,
    mono: (size) => `500 ${size}px "JetBrains Mono"`,
    body: (size) => `400 ${size}px "Sen"`,
  };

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
  const ACCENT = { y: C.violet, c: C.violet, o: C.tangerine, arrow: C.lime };
  const PATHS = Object.entries(LOGO).map(([k, d]) => [k, new Path2D(d)]);

  function logo(g, x, y, width) {
    const s = width / 1570;
    g.save();
    g.translate(x - 17 * s, y - 18 * s);
    g.scale(s, s);
    for (const [k, p] of PATHS) {
      g.fillStyle = ACCENT[k] ?? C.white;
      g.fill(p, 'evenodd');
    }
    g.restore();
  }

  function text(g, str, x, y, { font, color = C.white, align = 'left', spacing = 0, alpha = 1 } = {}) {
    g.save();
    g.globalAlpha *= alpha;
    g.font = font;
    g.textAlign = align;
    g.letterSpacing = `${spacing}px`;
    g.fillStyle = color;
    g.fillText(str, x, y);
    g.restore();
  }
  function measure(g, str, font, spacing = 0) {
    g.save();
    g.font = font;
    g.letterSpacing = `${spacing}px`;
    const w = g.measureText(str).width;
    g.restore();
    return w;
  }
  function chamfer(g, x, y, w, h, c) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w - c, y);
    g.lineTo(x + w, y + c);
    g.lineTo(x + w, y + h);
    g.lineTo(x + c, y + h);
    g.lineTo(x, y + h - c);
    g.closePath();
  }
  function blob(g, x, y, r, rgbStr, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${rgbStr},${a})`);
    gr.addColorStop(0.55, `rgba(${rgbStr},${a * 0.35})`);
    gr.addColorStop(1, `rgba(${rgbStr},0)`);
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // [icon, x, y, size, colour, phase] — placed around the headline
  const ICONS = [
    ['chip', 860, 330, 190, C.violet, 0.0],
    ['rocket', 190, 360, 175, C.tangerine, 1.3],
    ['sparkle', 560, 255, 92, C.lime, 2.1],
    ['code', 175, 975, 150, C.lime, 0.7],
    ['cloud', 905, 965, 165, '#E9E6F5', 2.6],
    ['chart', 540, 985, 120, C.tangerine, 1.9],
    ['lock', 74, 640, 80, C.violet, 3.1],
    ['chat', 1006, 650, 84, C.lime, 0.4],
  ];

  function drawFlyer(g, t = 0) {
    g.save();
    // background
    g.fillStyle = C.ink;
    g.fillRect(0, 0, FW, FH);
    g.globalCompositeOperation = 'screen';
    blob(g, 160 + Math.sin(t * 0.4) * 40, 240, 760, '127,58,237', 0.75);
    blob(g, 1000, 520 + Math.cos(t * 0.35) * 40, 640, '255,71,51', 0.5);
    blob(g, 560, 1380, 700, '148,205,1', 0.34);
    g.globalCompositeOperation = 'source-over';
    // grid, fading out from the centre
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 0; x <= FW; x += 54) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, FH); }
    for (let y = 0; y <= FH; y += 54) { g.moveTo(0, y + 0.5); g.lineTo(FW, y + 0.5); }
    g.stroke();
    g.restore();
    const vig = g.createRadialGradient(FW / 2, FH / 2, FH * 0.3, FW / 2, FH / 2, FH * 0.75);
    vig.addColorStop(0, 'rgba(7,7,10,0)');
    vig.addColorStop(1, 'rgba(7,7,10,0.7)');
    g.fillStyle = vig;
    g.fillRect(0, 0, FW, FH);

    // header
    logo(g, 64, 62, 250);
    text(g, 'OFFICIAL // 2027', FW - 64, 104, { font: FONT.mono(22), color: 'rgba(255,255,255,0.75)', align: 'right', spacing: 4 });
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.fillRect(64, 160, FW - 128, 2);

    // binocular lenses behind the headline
    const ly = 640;
    const lr = 228;
    g.save();
    g.strokeStyle = 'rgba(148,205,1,0.55)';
    g.lineWidth = 4;
    for (const dx of [-212, 212]) {
      const cx = FW / 2 + dx;
      g.beginPath();
      g.arc(cx, ly, lr, 0, Math.PI * 2);
      g.stroke();
      // tick marks
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        const len = k % 6 === 0 ? 22 : 10;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * (lr - len), ly + Math.sin(a) * (lr - len));
        g.lineTo(cx + Math.cos(a) * lr, ly + Math.sin(a) * lr);
        g.stroke();
      }
      // moving glint
      const ga = t * 0.8 + (dx > 0 ? 0.6 : 0);
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(cx, ly, lr - 14, ga - 0.35, ga);
      g.stroke();
      g.strokeStyle = 'rgba(148,205,1,0.55)';
      g.lineWidth = 4;
    }
    g.restore();

    // floating 3D icons
    for (const [name, x, y, size, color, ph] of ICONS) {
      window.Icon3D.draw(g, name, x, y + Math.sin(t * 1.4 + ph) * 12, size, {
        color,
        rotY: Math.sin(t * 0.9 + ph) * 0.45 - 0.15,
        rotX: Math.cos(t * 0.7 + ph) * 0.2,
        depth: 0.24,
      });
    }

    // headline
    text(g, '> WHAT HAPPENS AFTER THE CODE?', FW / 2, 520, { font: FONT.mono(28), color: C.white, align: 'center', spacing: 3, alpha: 0.9 });
    const hf = FONT.display(134);
    // chromatic split behind the word
    g.save();
    g.globalCompositeOperation = 'screen';
    text(g, 'ANTICIPATE', FW / 2 - 6, 690, { font: hf, color: C.violet, align: 'center', spacing: 6 });
    text(g, 'ANTICIPATE', FW / 2 + 6, 690, { font: hf, color: C.tangerine, align: 'center', spacing: 6, alpha: 0.7 });
    g.restore();
    text(g, 'ANTICIPATE', FW / 2, 690, { font: hf, color: C.lime, align: 'center', spacing: 6 });
    text(g, 'BEYOND CODE 2027  ·  THE BUSINESS OF TECH', FW / 2, 772, { font: FONT.display(31), color: C.white, align: 'center', spacing: 4 });

    // when / where
    const chip = (label, cx, cy, bg, fg) => {
      const f = FONT.display(46);
      const w = measure(g, label, f, 8) + 80;
      chamfer(g, cx - w / 2, cy - 42, w, 84, 16);
      g.fillStyle = bg;
      g.fill();
      text(g, label, cx, cy + 16, { font: f, color: fg, align: 'center', spacing: 8 });
    };
    chip('APRIL 2027', FW / 2 - 200, 1152, C.lime, C.ink);
    chip('IBADAN', FW / 2 + 225, 1152, C.tangerine, C.white);

    // loading bar
    const by = 1262;
    text(g, 'LOADING 2027', 64, by - 18, { font: FONT.mono(20), color: 'rgba(255,255,255,0.75)', spacing: 4 });
    text(g, 'STAY TUNED', FW - 64, by - 18, { font: FONT.mono(20), color: 'rgba(255,255,255,0.75)', align: 'right', spacing: 4 });
    g.fillStyle = 'rgba(255,255,255,0.15)';
    g.fillRect(64, by, FW - 128, 8);
    const pct = 0.87 + 0.02 * Math.sin(t * 2);
    g.fillStyle = C.lime;
    g.fillRect(64, by, (FW - 128) * pct, 8);
    text(g, `${Math.round(pct * 100)}%`, 64 + (FW - 128) * pct, by + 40, { font: FONT.mono(20), color: C.lime, align: 'right', spacing: 2 });
    g.restore();
  }

  window.drawFlyer = drawFlyer;
  window.FLYER_SIZE = [FW, FH];
})();
