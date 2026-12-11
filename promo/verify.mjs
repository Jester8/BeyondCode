// Decodes the rendered MP4 in headless Chrome/Edge and saves stills, to check
// the file plays back correctly:  node verify.mjs [film] [seconds...]
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const film = args[0] && Number.isNaN(Number(args[0])) ? args.shift() : 'promo';
const video = fileURLToPath(new URL(`../output/video/beyond-code-${film}.mp4`, import.meta.url));
const stillsDir = fileURLToPath(new URL(`../output/video/stills/${film}/`, import.meta.url));
const times = args.map(Number);
const at = times.length ? times : [1.8, 5.5, 8.2, 13.8, 18.6, 22.5, 26.6, 30.0, 34.0];

const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));

await mkdir(stillsDir, { recursive: true });
await copyFile(video, `${here}_verify.mp4`);
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/promo.html`);
  page.on('pageerror', (err) => console.error('[page error]', err.message));
  const report = await page.evaluate(async (times) => {
    // Decode with WebCodecs (via Mediabunny), independent of <video> playback.
    const mb = await import('/vendor/mediabunny.min.mjs');
    const input = new mb.Input({ source: new mb.UrlSource('/_verify.mp4'), formats: mb.ALL_FORMATS });
    const videoTrack = await input.getPrimaryVideoTrack();
    const audioTrack = await input.getPrimaryAudioTrack();
    const sw = videoTrack.displayWidth / 2;
    const sh = videoTrack.displayHeight / 2;
    const sink = new mb.CanvasSink(videoTrack, { width: sw, height: sh, fit: 'fill', poolSize: 1 });
    const c = document.createElement('canvas');
    c.width = sw; c.height = sh;
    const g = c.getContext('2d');
    const stills = [];
    let i = 0;
    for await (const wrapped of sink.canvasesAtTimestamps(times)) {
      const t = times[i++];
      if (!wrapped) { stills.push({ t, brightness: null, png: null }); continue; }
      g.drawImage(wrapped.canvas, 0, 0);
      const px = g.getImageData(0, 0, sw, sh).data;
      let sum = 0;
      for (let k = 0; k < px.length; k += 400) sum += px[k] + px[k + 1] + px[k + 2];
      stills.push({ t, brightness: +(sum / (px.length / 400) / 3).toFixed(1), png: c.toDataURL('image/png') });
    }
    let audioPeak = null;
    if (audioTrack) {
      const asink = new mb.AudioBufferSink(audioTrack);
      let peak = 0;
      for await (const { buffer } of asink.buffers(8, 12)) {
        const d = buffer.getChannelData(0);
        for (let k = 0; k < d.length; k += 16) peak = Math.max(peak, Math.abs(d[k]));
      }
      audioPeak = +peak.toFixed(3);
    }
    return {
      duration: await input.computeDuration(),
      width: videoTrack.displayWidth,
      height: videoTrack.displayHeight,
      videoCodec: await videoTrack.getCodecParameterString(),
      audioCodec: audioTrack ? await audioTrack.getCodecParameterString() : null,
      audioPeak,
      stills,
    };
  }, at);
  for (const s of report.stills) {
    if (!s.png) continue;
    await writeFile(`${stillsDir}t${String(s.t).replace('.', '_')}.png`, Buffer.from(s.png.split(',')[1], 'base64'));
  }
  console.log(JSON.stringify({
    duration: report.duration,
    size: `${report.width}x${report.height}`,
    videoCodec: report.videoCodec,
    audioCodec: report.audioCodec,
    audioPeak: report.audioPeak,
    stills: report.stills.map(({ t, brightness }) => ({ t, brightness })),
  }));
} finally {
  await browser.close();
  server.close();
  await rm(`${here}_verify.mp4`, { force: true });
}
