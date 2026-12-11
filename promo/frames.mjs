// Grabs preview frames from a film without encoding it, for quick checks:
//   node frames.mjs merch 2.5 5 9.1   → ../output/video/frames/merch/t2_5.png …
// Each argument after the film name is a time in seconds. Frames are half size.
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const [film = 'promo', ...rest] = process.argv.slice(2);
const times = rest.map(Number);
const outDir = fileURLToPath(new URL(`../output/video/frames/${film}/`, import.meta.url));
const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));

await mkdir(outDir, { recursive: true });
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  page.on('pageerror', (err) => console.error('[page error]', err.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/${film}.html`, { waitUntil: 'networkidle0' });
  for (const t of times) {
    const png = await page.evaluate(async (t) => {
      await window.drawAt(t);
      const stage = document.getElementById('stage');
      const c = document.createElement('canvas');
      c.width = stage.width / 2; c.height = stage.height / 2;
      c.getContext('2d').drawImage(stage, 0, 0, c.width, c.height);
      return c.toDataURL('image/png');
    }, t);
    const file = `${outDir}t${String(t).replace('.', '_')}.png`;
    await writeFile(file, Buffer.from(png.split(',')[1], 'base64'));
    console.log(file);
  }
} finally {
  await browser.close();
  server.close();
}
