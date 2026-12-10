// Exports the clothing images (product shots + order-now cards) to
// ../output/merch-images/ using headless Chrome/Edge:   node clothes.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const outDir = fileURLToPath(new URL('../output/merch-images/', import.meta.url));
const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));

const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  page.on('pageerror', (err) => console.error('[page error]', err.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/clothes.html`, { waitUntil: 'networkidle0' });
  const images = await page.evaluate(() => window.renderClothes());
  for (const { name, dataUrl } of images) {
    const file = outDir + name;
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log(name);
  }
} finally {
  await browser.close();
  server.close();
}
