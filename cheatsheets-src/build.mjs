#!/usr/bin/env node
// Build the DrinkBird cheat sheets: PDFs, page previews and the card image.
//
//   npm run cheatsheets                    build every sheet
//   npm run cheatsheets -- claude-desktop  build one
//
// For each sheet in cheatsheets-src/<slug>/ it writes
//   assets/cheatsheets/<slug>/drinkbird-<slug>-cheat-sheet-{macos,windows}-{a4,letter}.pdf
//   assets/cheatsheets/<slug>/page-{1,2,...}.jpg       previews for the landing page
//   images/cheatsheet-<slug>-{1x,2x}.jpg               card and social image
//
// A sheet with no keyboard shortcuts sets "editions": false in its sheet.json.
// It gets one PDF per paper size, drinkbird-<slug>-cheat-sheet-{a4,letter}.pdf.
//
// It needs a Chromium-based browser. It tries, in order: CHEATSHEET_BROWSER
// (a path to chrome or msedge), installed Microsoft Edge, installed Google
// Chrome, then a browser that Playwright downloaded.
import { readdir, readFile, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');

async function loadPlaywright() {
  for (const name of ['playwright-core', 'playwright']) {
    try { return await import(name); } catch { /* try the next one */ }
  }
  throw new Error('Install the dev dependencies first: npm install');
}

async function launch(chromium) {
  const attempts = [];
  if (process.env.CHEATSHEET_BROWSER) attempts.push({ executablePath: process.env.CHEATSHEET_BROWSER });
  attempts.push({ channel: 'msedge' }, { channel: 'chrome' }, {});
  if (existsSync('/opt/pw-browsers/chromium')) attempts.push({ executablePath: '/opt/pw-browsers/chromium' });
  let last;
  for (const opts of attempts) {
    try { return await chromium.launch({ ...opts, args: ['--no-sandbox'] }); } catch (e) { last = e; }
  }
  throw new Error(`No Chromium-based browser found. Set CHEATSHEET_BROWSER to the path of chrome or msedge.\n${last}`);
}

const EDITIONS = [
  { os: 'mac', name: 'macos' },
  { os: 'win', name: 'windows' },
];
const ONE_EDITION = [{ os: 'mac', name: '' }];
const PAPERS = ['a4', 'letter'];

async function sheets(only) {
  const out = [];
  for (const entry of await readdir(here, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'brand' || entry.name === 'node_modules') continue;
    if (only.length && !only.includes(entry.name)) continue;
    const dir = path.join(here, entry.name);
    if (!existsSync(path.join(dir, 'sheet.html'))) continue;
    const meta = JSON.parse(await readFile(path.join(dir, 'sheet.json'), 'utf8'));
    out.push({ slug: entry.name, dir, meta });
  }
  return out;
}

// Fail the build when a column runs past the bottom of its page, rather than
// shipping a PDF with clipped text.
async function checkFit(page, label) {
  const problems = await page.evaluate(() => {
    const found = [];
    document.querySelectorAll('.page').forEach((p, i) => {
      p.querySelectorAll('.col').forEach((c, j) => {
        const over = c.scrollHeight - c.clientHeight;
        if (over > 1) found.push(`page ${i + 1}, column ${j + 1}: ${over}px too tall`);
      });
    });
    return found;
  });
  if (problems.length) throw new Error(`${label} doesn't fit:\n  ${problems.join('\n  ')}`);
}

async function slack(page) {
  return page.evaluate(() => [...document.querySelectorAll('.page')].map(p =>
    [...p.querySelectorAll('.col')].map(c => {
      const kids = [...c.children].filter(el => getComputedStyle(el).display !== 'none');
      const gaps = Math.max(0, kids.length - 1) * parseFloat(getComputedStyle(c).rowGap || 0);
      const used = kids.reduce((s, el) => s + el.getBoundingClientRect().height, 0) + gaps;
      return Math.round(c.clientHeight - used);
    })));
}

async function main() {
  const only = process.argv.slice(2);
  const list = await sheets(only);
  if (!list.length) throw new Error(only.length ? `No sheet named ${only.join(', ')}` : 'No sheets found');

  const { chromium } = await loadPlaywright();
  const browser = await launch(chromium);
  try {
    for (const { slug, dir, meta } of list) {
      const outDir = path.join(repo, 'assets', 'cheatsheets', slug);
      await mkdir(outDir, { recursive: true });
      const src = pathToFileURL(path.join(dir, 'sheet.html')).href;

      const editions = meta.editions === false ? ONE_EDITION : EDITIONS;
      for (const ed of editions) {
        for (const paper of PAPERS) {
          const page = await browser.newPage();
          await page.emulateMedia({ media: 'print' });
          await page.goto(`${src}?os=${ed.os}&paper=${paper}`, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const label = [slug, ed.name, paper].filter(Boolean).join(' ');
          await checkFit(page, label);
          const file = path.join(outDir, `drinkbird-${slug}-cheat-sheet-${ed.name ? `${ed.name}-` : ''}${paper}.pdf`);
          await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
          const kb = Math.round((await stat(file)).size / 1024);
          console.log(`${label}: ${path.relative(repo, file)} (${kb} KB). Spare px per column: ${JSON.stringify(await slack(page))}`);
          await page.close();
        }
      }

      // Page previews for the landing page: A4, and the macOS edition if there are two.
      const prev = await browser.newPage({ deviceScaleFactor: 1.25 });
      await prev.emulateMedia({ media: 'print' });
      await prev.goto(`${src}?os=mac&paper=a4`, { waitUntil: 'load' });
      await prev.evaluate(() => document.fonts.ready);
      const pages = await prev.$$('.page');
      for (let i = 0; i < pages.length; i++) {
        const file = path.join(outDir, `page-${i + 1}.jpg`);
        await pages[i].screenshot({ path: file, type: 'jpeg', quality: 80 });
        console.log(`${slug}: ${path.relative(repo, file)}`);
      }
      await prev.close();

      // Card image, used on the index page and for social previews.
      const card = await browser.newPage({ viewport: { width: 710, height: 360 } });
      const q = new URLSearchParams({ title: meta.card.title, sub: meta.card.sub, label: meta.card.label || 'Free cheat sheet' });
      await card.goto(`${pathToFileURL(path.join(here, 'brand', 'card.html')).href}?${q}`, { waitUntil: 'load' });
      await card.evaluate(() => document.fonts.ready);
      for (const [scale, suffix] of [[1, '1x'], [2, '2x']]) {
        const cardPage = scale === 1 ? card : await browser.newPage({ viewport: { width: 710, height: 360 }, deviceScaleFactor: 2 });
        if (scale === 2) {
          await cardPage.goto(`${pathToFileURL(path.join(here, 'brand', 'card.html')).href}?${q}`, { waitUntil: 'load' });
          await cardPage.evaluate(() => document.fonts.ready);
        }
        const file = path.join(repo, 'images', `cheatsheet-${slug}-${suffix}.jpg`);
        await cardPage.screenshot({ path: file, type: 'jpeg', quality: 88 });
        console.log(`${slug}: ${path.relative(repo, file)}`);
        await cardPage.close();
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch(e => { console.error(e.message || e); process.exit(1); });
