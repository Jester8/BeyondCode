// Prints the Beyond Code 2027 planning documents in docs/ to PDF with headless
// Chrome/Edge:   node pdf.mjs [budget|post-event|lms|academy-brand ...]   (no argument = all)
// Output: ../output/pdf/
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const DOCS = {
  budget: 'Beyond_Code_2027_Budget_and_In-Kind_Support.pdf',
  'post-event': 'Beyond_Code_2027_Post-Event_Plan.pdf',
  lms: 'Beyond_Code_Academy_LMS_Overview.pdf',
  'academy-brand': 'Beyond_Code_Academy_Brand_Guidelines.pdf',
};

const outDir = fileURLToPath(new URL('../output/pdf/', import.meta.url));
const executablePath = [
  process.env.BROWSER_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((p) => existsSync(p));

const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : Object.keys(DOCS);
for (const n of names) if (!DOCS[n]) throw new Error(`Unknown document "${n}". Use: ${Object.keys(DOCS).join(', ')}`);

// A docs/<name>.tpl is compiled to a self-contained docs/<name>.html: every
// relative url('…') becomes a data URI, so fonts and images travel with it.
const MIME = { woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml' };
async function compile(name) {
  const tpl = new URL(`docs/${name}.tpl`, import.meta.url);
  if (!existsSync(tpl)) return;
  let html = await readFile(tpl, 'utf8');
  for (const [, ref] of html.matchAll(/url\('(\.[^']+)'\)/g)) {
    const data = await readFile(new URL(ref, tpl));
    html = html.replaceAll(`'${ref}'`, `'data:${MIME[ref.split('.').pop()]};base64,${data.toString('base64')}'`);
  }
  await writeFile(new URL(`docs/${name}.html`, import.meta.url), html);
}

await mkdir(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  for (const name of names) {
    await compile(name);
    const page = await browser.newPage();
    page.on('pageerror', (err) => console.error('[page error]', err.message));
    const src = pathToFileURL(fileURLToPath(new URL(`docs/${name}.html`, import.meta.url))).href;
    await page.goto(src, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const spills = await page.evaluate(() => [...document.querySelectorAll('.page:not(.cover)')].flatMap((p, i) => {
      const foot = p.querySelector('.foot').getBoundingClientRect().top;
      const end = Math.max(...[...p.children].filter((e) => !e.matches('.foot')).map((e) => e.getBoundingClientRect().bottom));
      return [`p${i + 2}: ${Math.round((foot - end) / 3.78)}mm free`];
    }));
    if (spills.length) console.log(spills.join(' | '));
    const file = `${outDir}${DOCS[name]}`;
    await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
    console.log(file);
    await page.close();
  }
} finally {
  await browser.close();
}
