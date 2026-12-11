// Captures 1920×1080 screenshots of the running site for the films:
//   node shots.mjs [baseUrl]            (default http://localhost:3001)
//   node shots.mjs [baseUrl] --mobile   phone screens (430×932 @2.5x) for the
//                                       vertical cut → assets/site/<name>-mobile.png
// → assets/site/<name>.png. People-focused sections (speakers, team,
// conversations, sponsors) are deliberately left out.
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const mobile = process.argv.includes('--mobile');
const base = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'http://localhost:3001';
const outDir = fileURLToPath(new URL('./assets/site/', import.meta.url));
const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));

// [file name, page path, start of the section's <h2> (null = top of page)]
const SHOTS = [
  ['hero', '/', null],
  ['countdown', '/', 'The room opens in'],
  ['what', '/', 'Code is half the job'],
  ['programme', '/', 'Four sessions'],
  ['merch', '/', 'A little piece of the room'],
  ['programme-page', '/programme', null],
  ['register', '/register', null],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The teasers name only the month, so the exact day is swapped for
// "April 2027" in the captures. Dev-only overlays are hidden.
function scrub() {
  const rules = [
    [/(Saturday|Sat\.?)\s+3\s+April\s+2027/gi, 'April 2027'],
    [/\bSAT\s+03\.04\.2027\b/g, 'APRIL 2027'],
    [/\bSat\s+03\.04\.2027\b/g, 'April 2027'],
    [/\b03\.04\.2027\b/g, 'APRIL 2027'],
    [/\b3\s+April\s+2027\b/g, 'April 2027'],
  ];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    let v = n.nodeValue;
    for (const [re, to] of rules) v = v.replace(re, to);
    if (v !== n.nodeValue) n.nodeValue = v;
  }
  if (!document.getElementById('__shots-style')) {
    const s = document.createElement('style');
    s.id = '__shots-style';
    s.textContent = 'nextjs-portal{display:none!important}button[aria-label*="top" i]{display:none!important}';
    document.head.appendChild(s);
  }
}

await mkdir(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport(
    mobile
      ? { width: 430, height: 932, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true }
      : { width: 1920, height: 1080 },
  );
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('beyond-code-community-invite-hidden', 'true');
  });
  let current = null;
  for (const [name, path, anchor] of SHOTS) {
    if (current !== path) {
      await page.goto(base + path, { waitUntil: 'networkidle0' });
      await sleep(5600); // site loader runs for 5 s
      current = path;
    }
    const found = await page.evaluate(async (anchor) => {
      if (!anchor) {
        window.scrollTo(0, 0);
        return true;
      }
      const el = [...document.querySelectorAll('main h2')].find((n) =>
        n.textContent.trim().toUpperCase().startsWith(anchor.toUpperCase()),
      );
      if (!el) return false;
      const section = el.closest('section') ?? el;
      // walk down the page first so scroll-triggered animations have run
      for (let y = 0; y < section.offsetTop; y += 500) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY - 70);
      return true;
    }, anchor);
    if (!found) {
      console.warn(`skipped ${name}: "${anchor}" not found`);
      continue;
    }
    await sleep(1500);
    await page.evaluate(scrub);
    await sleep(100);
    await page.screenshot({ path: `${outDir}${name}${mobile ? '-mobile' : ''}.png` });
    console.log(`${name}${mobile ? '-mobile' : ''}.png`);
  }
} finally {
  await browser.close();
}
