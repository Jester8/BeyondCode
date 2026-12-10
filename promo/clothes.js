/*
 * Beyond Code merch "order now" cards: T-shirts, hoodies, polo shirts,
 * bucket hats, tote bags, bottles, jotters and pens.
 *
 * One 1080x1350 card per item, built from the real product mockups in
 * assets/merch/. `node clothes.mjs` exports them to ../output/merch-images/.
 * Open clothes.html?preview to see them in a browser.
 */
'use strict';

const C = {
  ink: '#07070A',
  white: '#FFFFFF',
  tangerine: '#FF4733',
  violet: '#7F3AED',
  lime: '#94CD01',
  navy: '#101C35',
};
const DOWN_ARROW = '↓';

/* ───────────── logo ───────────── */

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
const LOGO_PATHS = Object.values(LOGO).map((d) => new Path2D(d));

function drawLogo(g, cx, cy, width, color) {
  const s = width / 1570;
  g.save();
  g.translate(cx - 802 * s, cy - 330 * s);
  g.scale(s, s);
  g.fillStyle = color;
  for (const p of LOGO_PATHS) g.fill(p, 'evenodd');
  g.restore();
}

/* ───────────── helpers ───────────── */

const FONT = {
  display: (size, weight = 700) => `${weight} ${size}px "Chakra Petch"`,
  mono: (size) => `500 ${size}px "JetBrains Mono"`,
  body: (size, weight = 400) => `${weight} ${size}px "Sen"`,
};

function text(g, str, x, y, { font, color = C.white, align = 'left', spacing = 0, alpha = 1 } = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = font;
  g.fillStyle = color;
  g.textAlign = align;
  g.letterSpacing = `${spacing}px`;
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

/** Price with a drawn naira sign (the brand fonts have no naira glyph). */
function price(g, value, x, y, size, color) {
  const font = FONT.display(size);
  const wN = measure(g, 'N', font);
  text(g, 'N', x, y, { font, color });
  g.fillStyle = color;
  const bh = size * 0.055;
  for (const k of [0.27, 0.45]) g.fillRect(x - size * 0.08, y - size * k - bh / 2, wN + size * 0.16, bh);
  text(g, value, x + wN + size * 0.06, y, { font, color });
  return wN + size * 0.06 + measure(g, value, font);
}

/**
 * Draw the whole image (never cropped), as large as fits in the slot
 * (x, y, w, h) and centred in it, with a white frame and soft shadow.
 */
function photo(g, img, x, y, w, h, { frame = 12 } = {}) {
  const s = Math.min(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 40;
  g.shadowOffsetY = 18;
  g.fillStyle = C.white;
  g.fillRect(dx - frame, dy - frame, dw + frame * 2, dh + frame * 2);
  g.restore();
  g.drawImage(img, dx, dy, dw, dh);
}

/** Lay out one row of whole photos side by side inside (x, y, w, h). */
function photoRow(g, imgs, x, y, w, h, frame) {
  const gap = 30;
  const slot = (w - gap * (imgs.length - 1)) / imgs.length;
  imgs.forEach((img, i) => photo(g, img, x + i * (slot + gap), y, slot, h, { frame }));
}

function brackets(g, x, y, w, h, len, color, lw = 4) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.beginPath();
  g.moveTo(x, y + len); g.lineTo(x, y); g.lineTo(x + len, y);
  g.moveTo(x + w - len, y); g.lineTo(x + w, y); g.lineTo(x + w, y + len);
  g.moveTo(x + w, y + h - len); g.lineTo(x + w, y + h); g.lineTo(x + w - len, y + h);
  g.moveTo(x + len, y + h); g.lineTo(x, y + h); g.lineTo(x, y + h - len);
  g.stroke();
  g.restore();
}

function grid(g, w, h, color) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 0; x <= w; x += 54) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); }
  for (let y = 0; y <= h; y += 54) { g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); }
  g.stroke();
  g.restore();
}

/* ───────────── cards ───────────── */

const CARDS = {
  't-shirt': {
    name: 'T-SHIRTS',
    line: 'Logo tees in navy, black and white.',
    price: '8,000',
    bg: C.violet,
    photos: [['tshirt-navy-logo'], ['tshirt-black-logo', 'tshirt-white-geometric']],
    colours: [['NAVY', '#101C35'], ['BLACK', '#111114'], ['WHITE', '#FFFFFF']],
  },
  hoodie: {
    name: 'HOODIES',
    line: 'Heavyweight hoodies, full-colour logo.',
    price: '15,000',
    bg: C.tangerine,
    photos: [['hoodie-navy.jpg'], ['hoodie-black.jpg', 'hoodie-white.jpg']],
    colours: [['NAVY', '#101C35'], ['BLACK', '#111114'], ['WHITE', '#FFFFFF']],
  },
  polo: {
    name: 'POLO SHIRTS',
    line: 'Piqué polos with an embroidered logo.',
    price: '15,000',
    bg: C.navy,
    photos: [['polo-navy.jpg'], ['polo-black.jpg', 'polo-white.jpg']],
    colours: [['NAVY', '#101C35'], ['BLACK', '#111114'], ['WHITE', '#FFFFFF']],
  },
  'bucket-hat': {
    name: 'BUCKET HATS',
    line: 'Everyday bucket hats in black or white.',
    price: '5,000',
    bg: C.navy,
    photos: [['bucket-hat']],
    colours: [['WHITE', '#FFFFFF'], ['BLACK', '#111114']],
  },
  'tote-bag': {
    name: 'TOTE BAGS',
    line: 'Totes in navy, black, white and natural.',
    price: '5,000',
    bg: C.tangerine,
    photos: [['tote-navy'], ['tote-black-color-logo', 'tote-natural-canvas']],
    colours: [['NAVY', '#101C35'], ['BLACK', '#111114'], ['WHITE', '#FFFFFF'], ['NATURAL', '#E8DCC7']],
  },
  bottle: {
    name: 'BOTTLES',
    line: 'Reusable branded bottles in two finishes.',
    price: '10,000',
    bg: '#121218',
    photos: [['bottles']],
    colours: [['WHITE', '#FFFFFF'], ['BLACK', '#111114']],
  },
  jotter: {
    name: 'JOTTERS',
    line: 'Wire-bound jotters in white and navy.',
    price: '3,000',
    bg: C.violet,
    photos: [['jotter-white', 'jotter-navy']],
    colours: [['WHITE', '#FFFFFF'], ['NAVY', '#101C35']],
  },
  pen: {
    name: 'PENS',
    line: 'Branded pens in assorted colours.',
    price: 'FREE',
    bg: C.tangerine,
    photos: [['pen-colors'], ['pen-purple']],
    colours: [['NAVY', '#101C35'], ['WHITE', '#FFFFFF'], ['PURPLE', '#7C3AED']],
  },
  bundle: {
    name: 'ALL-IN BUNDLE',
    line: 'One of everything: all 8 items, one price.',
    price: '45,000',
    worth: '61,000',
    saving: '16,000',
    bg: C.ink,
    even: true,
    photos: [
      ['tshirt-navy-logo', 'hoodie-navy.jpg', 'polo-navy.jpg', 'bucket-hat'],
      ['tote-navy', 'bottles', 'jotter-navy', 'pen-colors'],
    ],
    colours: [],
  },
};

/*
 * `photos` is a list of rows of image keys. The first row is the large main
 * row; an optional second row shows the other colourways smaller beneath it.
 * Every photo is shown whole; nothing is cropped or overlapped.
 */

function orderCard(key, IMG) {
  const W = 1080;
  const H = 1350;
  const spec = CARDS[key];
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = spec.bg;
  g.fillRect(0, 0, W, H);
  grid(g, W, H, 'rgba(255,255,255,0.08)');
  const glow = g.createRadialGradient(W / 2, 700, 40, W / 2, 700, 700);
  glow.addColorStop(0, 'rgba(255,255,255,0.18)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // header
  drawLogo(g, 140, 96, 170, C.white);
  text(g, 'OFFICIAL MERCH // 2027', W - 60, 104, { font: FONT.mono(22), color: 'rgba(255,255,255,0.75)', align: 'right', spacing: 3 });
  text(g, spec.name, 60, 262, { font: FONT.display(spec.name.length > 9 ? 112 : 132), color: C.white, spacing: 1 });
  text(g, spec.line, 62, 318, { font: FONT.body(30), color: 'rgba(255,255,255,0.85)' });

  // photos
  const px = 72;
  const py = 470;
  const pw = W - 144;
  const ph = 545;
  const [main, extra] = spec.photos;
  if (spec.even) {
    // two equal rows (the bundle)
    const rh = 150;
    const gapY = 50;
    const top = py + (ph - rh * 2 - gapY) / 2;
    photoRow(g, main.map((k) => IMG[k]), px, top, pw, rh, 8);
    photoRow(g, extra.map((k) => IMG[k]), px, top + rh + gapY, pw, rh, 8);
  } else {
    const mainH = extra ? 360 : ph;
    photoRow(g, main.map((k) => IMG[k]), px, py, pw, mainH, 12);
    if (extra) photoRow(g, extra.map((k) => IMG[k]), px + 120, py + mainH + 30, pw - 240, ph - mainH - 30, 8);
  }
  brackets(g, px - 34, py - 34, pw + 68, ph + 68, 54, C.lime, 5);

  // price sticker (sits above the photos so it never covers one)
  g.save();
  g.translate(W - 50, 392);
  g.rotate(4 * Math.PI / 180);
  const free = spec.price === 'FREE';
  const label = free ? 'FREE' : `N${spec.price}`;
  const sw = measure(g, label, FONT.display(64)) + 70;
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 20;
  g.shadowOffsetY = 8;
  chamfer(g, -sw, -62, sw, 92, 18);
  g.fillStyle = free ? C.lime : C.white;
  g.fill();
  g.shadowColor = 'transparent';
  if (free) text(g, 'FREE', -sw / 2, 6, { font: FONT.display(64), color: C.ink, align: 'center' });
  else price(g, spec.price, -sw + 35, 6, 64, C.ink);
  g.restore();

  // colour swatches
  let sx = 60;
  for (const [name, hex] of spec.colours) {
    g.fillStyle = hex;
    g.fillRect(sx, 1060, 40, 40);
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 3;
    g.strokeRect(sx, 1060, 40, 40);
    text(g, name, sx + 54, 1090, { font: FONT.mono(22), color: C.white, spacing: 2 });
    sx += 54 + measure(g, name, FONT.mono(22), 2) + 40;
  }

  // bundle saving line: "WORTH N61,000" struck through, then "SAVE N16,000"
  if (spec.worth) {
    const size = 40;
    const font = FONT.display(size);
    let x = 60;
    text(g, 'WORTH ', x, 1098, { font, color: 'rgba(255,255,255,0.7)' });
    x += measure(g, 'WORTH ', font);
    const ww = price(g, spec.worth, x, 1098, size, 'rgba(255,255,255,0.7)');
    g.fillStyle = C.tangerine;
    g.fillRect(x - 6, 1083, ww + 12, 4);
    x += ww + 40;
    text(g, 'SAVE ', x, 1098, { font, color: C.lime });
    price(g, spec.saving, x + measure(g, 'SAVE ', font), 1098, size, C.lime);
  }

  // call to action
  chamfer(g, 60, 1140, W - 120, 104, 22);
  g.fillStyle = C.lime;
  g.fill();
  text(g, 'ORDER NOW', W / 2, 1210, { font: FONT.display(52), color: C.ink, align: 'center', spacing: 6 });
  text(g, `CLICK THE LINK BELOW ${DOWN_ARROW}`, W / 2, 1300, { font: FONT.mono(28), color: C.white, align: 'center', spacing: 5 });
  return c;
}

/* ───────────── runtime ───────────── */

async function loadImage(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

const ready = (async () => {
  const fonts = [
    ['Chakra Petch', 'fonts/chakra-petch-latin-700-normal.woff2', '700'],
    ['JetBrains Mono', 'fonts/jetbrains-mono-latin-500-normal.woff2', '500'],
    ['Sen', 'fonts/sen-latin-400-normal.woff2', '400'],
  ];
  await Promise.all(fonts.map(async ([family, url, weight]) => {
    const face = new FontFace(family, `url(${url})`, { weight });
    await face.load();
    document.fonts.add(face);
  }));
  const keys = new Set(Object.values(CARDS).flatMap((s) => s.photos.flat()));
  const IMG = {};
  await Promise.all([...keys].map(async (k) => { IMG[k] = await loadImage(`assets/merch/${k.includes('.') ? k : `${k}.png`}`); }));
  return IMG;
})();

/** Returns [{ name, dataUrl }] for every card. */
window.renderClothes = async () => {
  const IMG = await ready;
  return Object.keys(CARDS).map((key) => ({
    name: `${key}-order-now.png`,
    dataUrl: orderCard(key, IMG).toDataURL('image/png'),
  }));
};

if (new URLSearchParams(location.search).has('preview')) {
  ready.then((IMG) => {
    for (const key of Object.keys(CARDS)) {
      const card = orderCard(key, IMG);
      card.style.cssText = 'width:360px;margin:8px';
      document.body.append(card);
    }
  });
}
