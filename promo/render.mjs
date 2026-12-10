// Records promo.html (picture + synthesised soundtrack) to an MP4 using a
// locally installed Edge/Chrome in headless mode. No ffmpeg required.
//
//   cd promo && npm install && npm run render
//
import { mkdir, open } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const browsers = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const executablePath = browsers.find((path) => existsSync(path));
if (!executablePath) throw new Error('No Chrome/Edge found; set BROWSER_PATH.');

const outDir = fileURLToPath(new URL('../output/video/', import.meta.url));
await mkdir(outDir, { recursive: true });

const server = await startServer(0);
const port = server.address().port;
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: [
    '--autoplay-policy=no-user-gesture-required',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--enable-gpu-rasterization',
    '--ignore-gpu-blocklist',
    '--window-size=1920,1080',
  ],
});

let file;
let bytes = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  page.on('console', (msg) => console.log('[page]', msg.text()));
  page.on('pageerror', (err) => console.error('[page error]', err.message));

  const tmpPath = `${outDir}beyond-code-promo.part`;
  file = await open(tmpPath, 'w');
  await page.exposeFunction('__saveChunk', async (b64) => {
    const buf = Buffer.from(b64, 'base64');
    bytes += buf.length;
    await file.write(buf);
  });

  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle0' });
  console.log(`Recording with ${executablePath} …`);
  const started = Date.now();
  const result = await page.evaluate(() => window.record());
  await file.close();
  file = null;

  const ext = result.mime.includes('mp4') ? 'mp4' : 'webm';
  const finalPath = `${outDir}beyond-code-promo.${ext}`;
  const { rename } = await import('node:fs/promises');
  await rename(tmpPath, finalPath);
  console.log(
    JSON.stringify({
      file: finalPath,
      mime: result.mime,
      sizeMB: +(bytes / 1e6).toFixed(1),
      framesDrawn: result.frames,
      slowFrames: result.slowFrames,
      seconds: +((Date.now() - started) / 1000).toFixed(1),
    }),
  );
} finally {
  if (file) await file.close();
  await browser.close();
  server.close();
}
