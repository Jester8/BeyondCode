/*
 * Glossy extruded "3D" tech icons, drawn with plain canvas 2D.
 *
 *   Icon3D.draw(g, name, x, y, size, { color, rotY, rotX, depth, alpha })
 *
 * Each icon is a flat silhouette (100×100 box) that is stacked into a solid
 * with a shaded side, a lit front face, a specular highlight and a soft
 * ground shadow. rotY / rotX (radians, keep within about ±0.9) turn it.
 * Wrapped in an IIFE so it can share a page with the film scripts.
 */
(() => {
  'use strict';

  /* ── silhouettes (nonzero fill; holes are drawn counter-clockwise) ── */
  const circle = (p, cx, cy, r, hole = false) => {
    p.moveTo(cx + (hole ? -r : r), cy);
    p.arc(cx, cy, r, hole ? Math.PI : 0, hole ? -Math.PI : Math.PI * 2, hole);
  };
  const poly = (p, pts, hole = false) => {
    const list = hole ? [...pts].reverse() : pts;
    p.moveTo(list[0][0], list[0][1]);
    for (const [x, y] of list.slice(1)) p.lineTo(x, y);
    p.closePath();
  };
  const rect = (p, x, y, w, h, hole = false) => poly(p, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], hole);
  const rrect = (p, x, y, w, h, r, hole = false) => {
    if (!hole) {
      p.roundRect(x, y, w, h, r);
      return;
    }
    p.moveTo(x + r, y);
    p.arcTo(x, y, x, y + r, r);
    p.lineTo(x, y + h - r);
    p.arcTo(x, y + h, x + r, y + h, r);
    p.lineTo(x + w - r, y + h);
    p.arcTo(x + w, y + h, x + w, y + h - r, r);
    p.lineTo(x + w, y + r);
    p.arcTo(x + w, y, x + w - r, y, r);
    p.closePath();
  };
  const sector = (p, cx, cy, r1, r2, a0, a1) => {
    p.moveTo(cx + Math.cos(a0) * r2, cy + Math.sin(a0) * r2);
    p.arc(cx, cy, r2, a0, a1);
    p.arc(cx, cy, r1, a1, a0, true);
    p.closePath();
  };

  const BUILD = {
    code(p) {
      poly(p, [[30, 24], [41, 33], [22, 50], [41, 67], [30, 76], [4, 50]]);
      poly(p, [[70, 24], [96, 50], [70, 76], [59, 67], [78, 50], [59, 33]]);
      poly(p, [[55, 16], [66, 20], [45, 84], [34, 80]]);
    },
    chip(p) {
      rrect(p, 22, 22, 56, 56, 8);
      rrect(p, 33, 33, 34, 34, 5, true);
      rrect(p, 40, 40, 20, 20, 3);
      for (let k = 0; k < 4; k++) {
        const o = 27 + k * 13;
        rect(p, o, 7, 7, 13);
        rect(p, o, 80, 7, 13);
        rect(p, 7, o, 13, 7);
        rect(p, 80, o, 13, 7);
      }
    },
    cloud(p) {
      circle(p, 32, 60, 20);
      circle(p, 55, 44, 27);
      circle(p, 77, 61, 17);
      rect(p, 30, 58, 48, 22);
    },
    rocket(p) {
      p.moveTo(50, 4);
      p.bezierCurveTo(70, 18, 70, 44, 64, 70);
      p.lineTo(36, 70);
      p.bezierCurveTo(30, 44, 30, 18, 50, 4);
      p.closePath();
      circle(p, 50, 36, 9, true);
      poly(p, [[36, 50], [18, 72], [18, 86], [37, 74]]);
      poly(p, [[64, 50], [63, 74], [82, 86], [82, 72]]);
      poly(p, [[41, 75], [59, 75], [50, 96]]);
    },
    chart(p) {
      rect(p, 12, 58, 18, 30);
      rect(p, 41, 42, 18, 46);
      rect(p, 70, 22, 18, 66);
      rect(p, 6, 90, 88, 6);
    },
    chat(p) {
      rrect(p, 8, 12, 84, 60, 18);
      poly(p, [[22, 66], [18, 92], [46, 68]]);
      circle(p, 31, 42, 6.5, true);
      circle(p, 50, 42, 6.5, true);
      circle(p, 69, 42, 6.5, true);
    },
    lock(p) {
      p.moveTo(26, 48);
      p.lineTo(26, 34);
      p.arc(50, 34, 24, Math.PI, 0);
      p.lineTo(74, 48);
      p.lineTo(63, 48);
      p.lineTo(63, 34);
      p.arc(50, 34, 13, 0, Math.PI, true);
      p.lineTo(37, 48);
      p.closePath();
      rrect(p, 18, 44, 64, 48, 9);
      circle(p, 50, 62, 7, true);
      rect(p, 46.5, 62, 7, 16, true);
    },
    wifi(p) {
      const a0 = -Math.PI * 0.78;
      const a1 = -Math.PI * 0.22;
      sector(p, 50, 84, 62, 76, a0, a1);
      sector(p, 50, 84, 39, 53, a0, a1);
      sector(p, 50, 84, 16, 30, a0, a1);
      circle(p, 50, 84, 8);
    },
    gear(p) {
      const n = 8;
      for (let i = 0; i < n * 2; i++) {
        const a0 = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
        const a1 = ((i + 1) / (n * 2)) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 ? 34 : 46;
        if (i === 0) p.moveTo(50 + Math.cos(a0) * r, 50 + Math.sin(a0) * r);
        p.lineTo(50 + Math.cos(a0) * r, 50 + Math.sin(a0) * r);
        p.lineTo(50 + Math.cos(a1) * r, 50 + Math.sin(a1) * r);
      }
      p.closePath();
      circle(p, 50, 50, 14, true);
    },
    laptop(p) {
      rrect(p, 16, 16, 68, 48, 6);
      rect(p, 23, 23, 54, 34, true);
      poly(p, [[4, 70], [96, 70], [88, 84], [12, 84]]);
    },
    tag(p) {
      poly(p, [[10, 50], [48, 12], [88, 12], [88, 52], [50, 90]]);
      circle(p, 71, 29, 8, true);
    },
    sparkle(p) {
      const star = (cx, cy, R, r) => {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const rr = i % 2 ? r : R;
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr;
          if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
        }
        p.closePath();
      };
      star(44, 56, 40, 11);
      star(80, 18, 15, 4.5);
    },
    pin(p) {
      p.moveTo(50, 96);
      p.bezierCurveTo(36, 76, 18, 60, 18, 38);
      p.arc(50, 38, 32, Math.PI, 0);
      p.bezierCurveTo(82, 60, 64, 76, 50, 96);
      p.closePath();
      circle(p, 50, 38, 12, true);
    },
    calendar(p) {
      rrect(p, 8, 16, 84, 76, 10);
      rect(p, 16, 38, 68, 46, true);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) rect(p, 20 + c * 16, 42 + r * 14, 10, 9);
      }
      rrect(p, 26, 6, 9, 20, 4);
      rrect(p, 65, 6, 9, 20, 4);
    },
    users(p) {
      circle(p, 68, 30, 12);
      rrect(p, 50, 48, 40, 34, 15);
      circle(p, 36, 34, 15);
      rrect(p, 12, 56, 50, 34, 17);
    },
  };

  const PATHS = Object.fromEntries(
    Object.entries(BUILD).map(([k, fn]) => {
      const p = new Path2D();
      fn(p);
      return [k, p];
    }),
  );

  const NO_RIM = new Set(['cloud', 'users']);

  /* ── shading ── */
  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, amt) {
    const [r, g, b] = rgb(hex);
    const to = amt > 0 ? 255 : 0;
    const k = Math.abs(amt);
    const m = (c) => Math.round(c + (to - c) * k);
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }

  function draw(g, name, x, y, size, opts = {}) {
    const path = PATHS[name];
    if (!path) throw new Error(`Unknown icon: ${name}`);
    const { color = '#7F3AED', rotY = 0, rotX = 0, depth = 0.2, alpha = 1, shadow = true } = opts;
    const s = size / 100;
    const sx = Math.max(0.08, Math.cos(rotY));
    const sy = Math.max(0.08, Math.cos(rotX));
    // extrusion runs back and slightly down-right, turned by the rotation
    const d = depth * size;
    const dvx = (0.32 + Math.sin(rotY)) * d;
    const dvy = (0.5 + Math.sin(rotX)) * d;
    const layers = Math.max(6, Math.round(d / 2.2));

    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    if (shadow) {
      const sh = g.createRadialGradient(dvx * 0.6, size * 0.62 + dvy, 0, dvx * 0.6, size * 0.62 + dvy, size * 0.55);
      sh.addColorStop(0, 'rgba(0,0,0,0.38)');
      sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.save();
      g.scale(1, 0.28);
      g.fillStyle = sh;
      g.beginPath();
      g.arc(dvx * 0.6, (size * 0.62 + dvy) / 0.28, size * 0.55, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    const place = (ox, oy) => {
      g.translate(ox, oy);
      g.scale(s * sx, s * sy);
      g.translate(-50, -50);
    };
    // sides: back to front, darkest at the back
    for (let k = layers; k >= 1; k--) {
      const f = k / layers;
      g.save();
      place(dvx * f, dvy * f);
      g.fillStyle = shade(color, -0.25 - 0.35 * f);
      g.fill(path);
      g.restore();
    }
    // front face
    g.save();
    place(0, 0);
    const face = g.createLinearGradient(0, 0, 100, 100);
    face.addColorStop(0, shade(color, 0.35));
    face.addColorStop(0.45, color);
    face.addColorStop(1, shade(color, -0.18));
    g.fillStyle = face;
    g.fill(path);
    // specular highlight, clipped to the face
    g.clip(path);
    const hl = g.createRadialGradient(30 - rotY * 30, 22 - rotX * 30, 0, 30 - rotY * 30, 22 - rotX * 30, 55);
    hl.addColorStop(0, 'rgba(255,255,255,0.55)');
    hl.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = hl;
    g.fillRect(0, 0, 100, 100);
    g.restore();
    // rim light (skipped for shapes built from overlapping pieces)
    if (NO_RIM.has(name)) {
      g.restore();
      return;
    }
    g.save();
    place(0, 0);
    g.lineWidth = 1.6 / (s * Math.min(sx, sy));
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.stroke(path);
    g.restore();
    g.restore();
  }

  window.Icon3D = { draw, names: Object.keys(PATHS) };
})();
