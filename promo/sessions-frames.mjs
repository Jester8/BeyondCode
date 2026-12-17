// Saves PNG stills of a session film at given times, with no encoding, to check
// the picture quickly.
//
//   node sessions-frames.mjs <film> <wide|tall> <outDir> <t1> <t2> ...
//
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const [film = 'ask', fmt = 'wide', outDir = '.', ...times] = process.argv.slice(2);
const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));
if (!executablePath) throw new Error('No Chrome/Edge found; set BROWSER_PATH.');

await mkdir(outDir, { recursive: true });
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--window-size=1920,1080'] });
try {
  const page = await browser.newPage();
  const size = { wide: [1920, 1080], tall: [1080, 1920], feed: [1080, 1350] }[fmt];
  await page.setViewport({ width: size[0], height: size[1] });
  page.on('console', (msg) => console.log('[page]', msg.text()));
  page.on('pageerror', (err) => console.error('[page error]', err.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/sessions.html?film=${film}&fmt=${fmt}&link=${encodeURIComponent(process.env.PROMO_LINK ?? '')}`, { waitUntil: 'networkidle0' });
  console.log(JSON.stringify(await page.evaluate(() => window.filmInfo())));
  for (const t of times.map(Number)) {
    await page.evaluate((x) => window.drawAt(x), t);
    const data = await page.evaluate(() => document.getElementById('stage').toDataURL('image/png'));
    const file = `${outDir}/${film}-${fmt}-${String(t).replace('.', '_')}.png`;
    await writeFile(file, Buffer.from(data.split(',')[1], 'base64'));
    console.log(file);
  }
} finally {
  await browser.close();
  server.close();
}
