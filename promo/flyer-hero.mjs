// Exports the hero-image "Anticipate" flyer (1080×1350) to ../output/flyers/
// using headless Chrome/Edge:   node flyer-hero.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const outDir = fileURLToPath(new URL('../output/flyers/', import.meta.url));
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
  await page.goto(`http://127.0.0.1:${server.address().port}/flyer-hero.html`, { waitUntil: 'networkidle0' });
  const dataUrl = await page.evaluate(() => window.renderFlyer());
  const file = `${outDir}anticipate-flyer-hero.png`;
  await writeFile(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log(file);
} finally {
  await browser.close();
  server.close();
}
