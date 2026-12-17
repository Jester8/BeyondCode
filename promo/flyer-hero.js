/*
 * Beyond Code 2027 — "Anticipate" flyer on the website hero image, 1080×1350.
 *
 * The hero image (public/assets/business-of-tech-event.png, 4:5) fills the
 * flyer and already carries the logo, so only the teaser copy is added over a
 * dark fade at the bottom. `node flyer-hero.mjs` exports it to
 * ../output/flyers/anticipate-flyer-hero.png.
 */
(() => {
  'use strict';
  const FW = 1080;
  const FH = 1350;
  const C = { ink: '#07070A', white: '#FFFFFF', tangerine: '#FF4733', violet: '#7F3AED', lime: '#94CD01' };
  const FONT = {
    display: (size) => `700 ${size}px "Chakra Petch"`,
    mono: (size) => `500 ${size}px "JetBrains Mono"`,
  };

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

  function drawHeroFlyer(g, img) {
    g.save();
    // hero image, cover-fit (it is 4:5, so this is an exact fill)
    const s = Math.max(FW / img.width, FH / img.height);
    const w = img.width * s;
    const h = img.height * s;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, (FW - w) / 2, (FH - h) / 2, w, h);

    // dark fade from the lower middle so the copy reads over the audience
    const fade = g.createLinearGradient(0, 640, 0, FH);
    fade.addColorStop(0, 'rgba(7,7,10,0)');
    fade.addColorStop(0.32, 'rgba(7,7,10,0.6)');
    fade.addColorStop(0.58, 'rgba(7,7,10,0.9)');
    fade.addColorStop(1, 'rgba(7,7,10,0.97)');
    g.fillStyle = fade;
    g.fillRect(0, 640, FW, FH - 640);
    // a light touch at the very top for the frame
    const top = g.createLinearGradient(0, 0, 0, 200);
    top.addColorStop(0, 'rgba(7,7,10,0.45)');
    top.addColorStop(1, 'rgba(7,7,10,0)');
    g.fillStyle = top;
    g.fillRect(0, 0, FW, 200);

    // kicker
    text(g, '> WHAT HAPPENS AFTER THE CODE?', FW / 2, 905, { font: FONT.mono(28), color: C.white, align: 'center', spacing: 3, alpha: 0.92 });

    // headline with a small chromatic split
    const hf = FONT.display(150);
    g.save();
    g.globalCompositeOperation = 'screen';
    text(g, 'ANTICIPATE', FW / 2 - 6, 1030, { font: hf, color: C.violet, align: 'center', spacing: 6 });
    text(g, 'ANTICIPATE', FW / 2 + 6, 1030, { font: hf, color: C.tangerine, align: 'center', spacing: 6, alpha: 0.7 });
    g.restore();
    text(g, 'ANTICIPATE', FW / 2, 1030, { font: hf, color: C.lime, align: 'center', spacing: 6 });
    text(g, 'BEYOND CODE 2027  ·  THE BUSINESS OF TECH', FW / 2, 1092, { font: FONT.display(31), color: C.white, align: 'center', spacing: 4 });

    // when / where
    const chip = (label, cx, cy, bg, fg) => {
      const f = FONT.display(46);
      const cw = measure(g, label, f, 8) + 80;
      chamfer(g, cx - cw / 2, cy - 42, cw, 84, 16);
      g.fillStyle = bg;
      g.fill();
      text(g, label, cx, cy + 16, { font: f, color: fg, align: 'center', spacing: 8 });
    };
    chip('APRIL 2027', FW / 2 - 200, 1165, C.lime, C.ink);
    chip('IBADAN', FW / 2 + 225, 1165, C.tangerine, C.white);

    // loading bar with the registration link
    const by = 1290;
    text(g, 'LOADING 2027', 64, by - 18, { font: FONT.mono(20), color: 'rgba(255,255,255,0.75)', spacing: 4 });
    text(g, 'REGISTER  luma.com/xulrf8xs', FW - 64, by - 18, { font: FONT.mono(20), color: 'rgba(255,255,255,0.85)', align: 'right', spacing: 3 });
    g.fillStyle = 'rgba(255,255,255,0.15)';
    g.fillRect(64, by, FW - 128, 8);
    g.fillStyle = C.lime;
    g.fillRect(64, by, (FW - 128) * 0.87, 8);
    g.restore();
  }

  window.drawHeroFlyer = drawHeroFlyer;
})();
