// Renders the Ask Board explainer (20 s) and the four session promos (30 s each),
// each in two shapes, to fast-start MP4s. Needs only a locally installed
// Chrome/Edge (WebCodecs + Mediabunny); no ffmpeg.
//
//   node render-sessions.mjs                       # all 5 films, both shapes (10 files)
//   node render-sessions.mjs ask both              # one film, both shapes
//   node render-sessions.mjs build wide            # one film, one shape
//
// Films:  ask | perception | build | ethics | panel
// Shapes: wide  (16:9, 1920x1080, YouTube)
//         tall  (9:16, 1080x1920, Instagram Reels / YouTube Shorts)
//         feed  (4:5, 1080x1350, Instagram feed)  -- "both" = wide + tall, "all" = all three
//
import { mkdir, open, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const NAMES = {
  ask: 'ask-board',
  perception: 'session-1-perception-marketing',
  build: 'session-2-the-build',
  ethics: 'session-3-communication-and-ethics',
  panel: 'session-4-the-honest-panel',
};
const SHAPES = {
  wide: { width: 1920, height: 1080, label: 'youtube-16x9' },
  tall: { width: 1080, height: 1920, label: 'instagram-reels-9x16' },
  feed: { width: 1080, height: 1350, label: 'instagram-feed-4x5' },
};

const browsers = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const executablePath = browsers.find((path) => existsSync(path));
if (!executablePath) throw new Error('No Chrome/Edge found; set BROWSER_PATH.');

const filmArg = process.argv[2] ?? 'all';
const shapeArg = process.argv[3] ?? 'both';
// Registration link shown on the end card: 4th argument or PROMO_LINK.
const registrationLink = process.argv[4] ?? process.env.PROMO_LINK ?? '';
const films = filmArg === 'all' ? Object.keys(NAMES) : [filmArg];
const shapes = shapeArg === 'both' ? ['wide', 'tall'] : shapeArg === 'all' ? Object.keys(SHAPES) : [shapeArg];
for (const f of films) if (!NAMES[f]) throw new Error(`Unknown film: ${f}`);
for (const s of shapes) if (!SHAPES[s]) throw new Error(`Unknown shape: ${s}`);

const outDir = fileURLToPath(new URL('../output/video/sessions/', import.meta.url));
await mkdir(outDir, { recursive: true });

const server = await startServer(0);
const port = server.address().port;
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  protocolTimeout: 0, // a 30 s film with video seeking takes several minutes in one call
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

const report = [];
try {
  for (const film of films) {
    for (const shape of shapes) {
      const { width, height, label } = SHAPES[shape];
      const base = `beyond-code-${NAMES[film]}-${label}`;
      const page = await browser.newPage();
      let file;
      let bytes = 0;
      try {
        await page.setViewport({ width, height });
        page.on('console', (msg) => {
          const text = msg.text();
          if (!text.startsWith('frame ') && !text.includes('404')) console.log('[page]', text);
        });
        page.on('pageerror', (err) => console.error('[page error]', err.message));
        const tmpPath = `${outDir}${base}.part`;
        file = await open(tmpPath, 'w');
        await page.exposeFunction('__saveChunk', async (b64) => {
          const buf = Buffer.from(b64, 'base64');
          bytes += buf.length;
          await file.write(buf);
        });
        await page.goto(`http://127.0.0.1:${port}/sessions.html?film=${film}&fmt=${shape}&link=${encodeURIComponent(registrationLink)}`, { waitUntil: 'networkidle0' });
        const started = Date.now();
        const result = await page.evaluate(() => window.exportMp4());
        await file.close();
        file = null;
        const finalPath = `${outDir}${base}.mp4`;
        await rename(tmpPath, finalPath);
        const entry = {
          file: finalPath,
          size: `${result.width}x${result.height}`,
          video: result.videoCodec,
          audio: result.audioCodec,
          frames: result.frames,
          sizeMB: +(bytes / 1e6).toFixed(1),
          seconds: +((Date.now() - started) / 1000).toFixed(1),
          peak: result.audio.peak,
          rmsDb: result.audio.rmsDbPerSecond.join(' '),
        };
        report.push(entry);
        console.log(JSON.stringify(entry));
      } finally {
        if (file) await file.close();
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`Done: ${report.length} file(s) in ${outDir}`);
