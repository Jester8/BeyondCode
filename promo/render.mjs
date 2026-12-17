// Exports promo.html (picture + synthesised soundtrack) to a fast-start MP4
// using a locally installed Chrome/Edge in headless mode (WebCodecs +
// Mediabunny). No ffmpeg required.
//
//   cd promo && npm install && npm run render        # main promo
//   node render.mjs merch                            # merch drop film
//   node render.mjs teaser                           # 20 s Anticipate teaser
//   node render.mjs anticipate                       # Anticipate film (16:9)
//   node render.mjs academy                          # Beyond Code Academy promo (48 s)
//   node render.mjs register                         # Why register for Beyond Code 2027 (60 s)
//   node render.mjs anticipate-vertical              # Anticipate, 9:16 for Reels / TikTok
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

const film = process.argv[2] ?? 'promo';
if (!['promo', 'merch', 'teaser', 'anticipate', 'anticipate-vertical', 'academy', 'register'].includes(film)) throw new Error(`Unknown film: ${film}`);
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

  const tmpPath = `${outDir}beyond-code-${film}.part`;
  file = await open(tmpPath, 'w');
  await page.exposeFunction('__saveChunk', async (b64) => {
    const buf = Buffer.from(b64, 'base64');
    bytes += buf.length;
    await file.write(buf);
  });

  await page.goto(`http://127.0.0.1:${port}/${film}.html`, { waitUntil: 'networkidle0' });
  console.log(`Recording with ${executablePath} …`);
  const started = Date.now();
  const result = await page.evaluate(() => window.exportMp4());
  await file.close();
  file = null;

  const finalPath = `${outDir}beyond-code-${film}.mp4`;
  const { rename } = await import('node:fs/promises');
  await rename(tmpPath, finalPath);
  console.log(
    JSON.stringify({
      file: finalPath,
      video: result.videoCodec,
      audio: result.audioCodec,
      frames: result.frames,
      sizeMB: +(bytes / 1e6).toFixed(1),
      seconds: +((Date.now() - started) / 1000).toFixed(1),
    }),
  );
} finally {
  if (file) await file.close();
  await browser.close();
  server.close();
}
