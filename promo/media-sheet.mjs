// Makes a contact sheet PNG of everything in media/ (3 frames per clip) so the
// footage can be reviewed quickly:  node media-sheet.mjs <out.png>
import { readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const out = process.argv[2] ?? 'sheet.png';
const files = (await readdir(fileURLToPath(new URL('./media/', import.meta.url)))).filter((f) => /\.(mp4|jpg)$/.test(f));
const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath, headless: true, protocolTimeout: 0 });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1800, height: 1000 });
  await page.goto(`http://127.0.0.1:${server.address().port}/sessions.html`, { waitUntil: 'networkidle0' });
  const dataUrl = await page.evaluate(async (list) => {
    const cw = 330, ch = 186, cols = 5, pad = 8, lab = 22;
    const per = (f) => (f.endsWith('.mp4') ? 3 : 1);
    const cells = list.flatMap((f) => Array.from({ length: per(f) }, (_, i) => [f, i]));
    const rows = Math.ceil(cells.length / cols);
    const c = document.createElement('canvas');
    c.width = cols * (cw + pad);
    c.height = rows * (ch + lab + pad);
    const x = c.getContext('2d');
    x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
    const vids = {};
    for (let n = 0; n < cells.length; n++) {
      const [f, i] = cells[n];
      const px = (n % cols) * (cw + pad), py = Math.floor(n / cols) * (ch + lab + pad);
      let el, w, h;
      if (f.endsWith('.mp4')) {
        let v = vids[f];
        if (!v) {
          v = document.createElement('video'); v.muted = true;
          v.src = `media/${f}`; await new Promise((r) => { v.onloadeddata = r; });
          vids[f] = v;
        }
        await new Promise((r) => { v.onseeked = r; v.currentTime = v.duration * [0.15, 0.5, 0.85][i]; setTimeout(r, 2000); });
        el = v; w = v.videoWidth; h = v.videoHeight;
      } else {
        const b = await createImageBitmap(await (await fetch(`media/${f}`)).blob());
        el = b; w = b.width; h = b.height;
      }
      const s = Math.max(cw / w, ch / h);
      x.save(); x.beginPath(); x.rect(px, py + lab, cw, ch); x.clip();
      x.drawImage(el, px + (cw - w * s) / 2, py + lab + (ch - h * s) / 2, w * s, h * s); x.restore();
      x.fillStyle = '#fff'; x.font = '15px sans-serif';
      x.fillText(i === 0 ? f + (f.endsWith('.mp4') ? ` (${vids[f].duration.toFixed(0)}s)` : '') : '', px + 2, py + 16);
    }
    return c.toDataURL('image/jpeg', 0.85);
  }, files);
  await writeFile(out, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log(out, files.length, 'files');
} finally {
  await browser.close();
  server.close();
}
