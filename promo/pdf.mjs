// Prints the Beyond Code 2027 planning documents in docs/ to PDF with headless
// Chrome/Edge:   node pdf.mjs [budget|post-event ...]   (no argument = all)
// Output: ../output/pdf/
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const DOCS = {
  budget: 'Beyond_Code_2027_Budget_and_In-Kind_Support.pdf',
  'post-event': 'Beyond_Code_2027_Post-Event_Plan.pdf',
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

await mkdir(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  for (const name of names) {
    const page = await browser.newPage();
    page.on('pageerror', (err) => console.error('[page error]', err.message));
    const src = pathToFileURL(fileURLToPath(new URL(`docs/${name}.html`, import.meta.url))).href;
    await page.goto(src, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    const file = `${outDir}${DOCS[name]}`;
    await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
    console.log(file);
    await page.close();
  }
} finally {
  await browser.close();
}
