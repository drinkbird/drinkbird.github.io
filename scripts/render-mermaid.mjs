#!/usr/bin/env node
// Render every Mermaid diagram on the built site to assets/mermaid/<key>.svg.
//
//   npm run build && npm run mermaid && npm run build
//
// The first build leaves diagrams that have no SVG yet as source. This script
// finds them in _site/, renders each one in a headless browser with the same
// mermaid.min.js the site used to load, and writes the SVG. The second build
// puts the SVGs inline (_plugins/mermaid_svg.rb) and drops mermaid.min.js from
// those pages. Diagrams that already have an SVG are skipped, so it's quick to
// re-run after adding or editing one. Commit the new files in assets/mermaid/.
//
// `npm run mermaid -- --prune` also deletes SVGs that no page uses any more,
// such as the old render of an edited diagram.
//
// Labels use Nunito Sans, the site's own font, so the text fits its boxes the
// same way on the page as it did here. Set MERMAID_BROWSER to a Chrome or Edge
// executable if neither is found.
//
// keyFor() must match DrinkBird::MermaidSvg.key_for in _plugins/mermaid_svg.rb.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const siteDir = join(root, '_site');
const outDir = join(root, 'assets', 'mermaid');
const BLOCK = /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>|<div class="mermaid">([\s\S]*?)<\/div>/g;
const FONT_CSS = 'https://fonts.googleapis.com/css?family=Nunito+Sans';

// Same as Ruby's CGI.unescapeHTML for what kramdown writes.
function unescapeHtml(s) {
  return s.replace(/&(amp|lt|gt|quot|apos|#(\d+)|#x([0-9a-f]+));/gi, (m, name, dec, hex) => {
    if (dec) return String.fromCodePoint(Number(dec));
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[name.toLowerCase()];
  });
}

// Ruby's String#strip trims these characters only.
const strip = (s) => s.replace(/^[ \t\n\v\f\r\0]+|[ \t\n\v\f\r\0]+$/g, '');

export function keyFor(source) {
  const text = strip(unescapeHtml(source).replace(/\r\n/g, '\n'));
  return { key: createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16), text };
}

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

async function loadPlaywright() {
  try { return await import('playwright-core'); } catch { return import('playwright'); }
}

async function launch(chromium) {
  const attempts = [];
  if (process.env.MERMAID_BROWSER) attempts.push({ executablePath: process.env.MERMAID_BROWSER });
  attempts.push({ channel: 'msedge' }, { channel: 'chrome' }, {});
  if (existsSync('/opt/pw-browsers/chromium')) attempts.push({ executablePath: '/opt/pw-browsers/chromium' });
  let last;
  for (const opts of attempts) {
    try { return await chromium.launch({ ...opts, args: ['--no-sandbox'] }); } catch (e) { last = e; }
  }
  throw last;
}

async function main() {
  if (!existsSync(siteDir)) {
    console.error('No _site/ yet. Run `npm run build` first.');
    process.exit(1);
  }
  const todo = new Map();
  const used = new Set();
  for (const file of htmlFiles(siteDir)) {
    const html = readFileSync(file, 'utf8');
    for (const m of html.matchAll(/data-mermaid="([0-9a-f]{16})"/g)) used.add(m[1]);
    for (const m of html.matchAll(BLOCK)) {
      const { key, text } = keyFor(m[1] ?? m[2]);
      used.add(key);
      if (existsSync(join(outDir, `${key}.svg`)) || todo.has(key)) continue;
      todo.set(key, { text, page: relative(siteDir, file) });
    }
  }
  if (existsSync(outDir)) {
    const unused = readdirSync(outDir).filter((f) => f.endsWith('.svg') && !used.has(f.slice(0, -4)));
    if (unused.length && process.argv.includes('--prune')) {
      for (const f of unused) unlinkSync(join(outDir, f));
      console.log(`Deleted ${unused.length} SVG(s) that no page uses: ${unused.join(', ')}`);
    } else if (unused.length) {
      console.log(`${unused.length} SVG(s) no page uses any more; run with --prune to delete them.`);
    }
  }
  if (todo.size === 0) {
    console.log('Every diagram already has an SVG.');
    return;
  }
  console.log(`Rendering ${todo.size} diagram(s)...`);
  mkdirSync(outDir, { recursive: true });

  const { chromium } = await loadPlaywright();
  const browser = await launch(chromium);
  const page = await browser.newPage();
  await page.setContent(`<!DOCTYPE html><html><head><link rel="stylesheet" href="${FONT_CSS}">
    <style>body{font-family:"Nunito Sans",sans-serif}</style></head>
    <body><span style="font-family:'Nunito Sans'">Nunito Sans</span></body></html>`, { waitUntil: 'networkidle' });
  await page.addScriptTag({ path: join(root, 'assets', 'js', 'mermaid.min.js') });
  const fontOk = await page.evaluate(async () => {
    await document.fonts.load('16px "Nunito Sans"');
    await document.fonts.ready;
    return document.fonts.check('16px "Nunito Sans"');
  });
  if (!fontOk) {
    await browser.close();
    throw new Error(`Couldn't load Nunito Sans from ${FONT_CSS}; labels wouldn't fit the site's font.`);
  }
  await page.evaluate(() => {
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      fontFamily: '"Nunito Sans", sans-serif',
      themeVariables: { fontFamily: '"Nunito Sans", sans-serif' },
    });
  });

  let failed = 0;
  for (const [key, { text, page: from }] of todo) {
    try {
      const svg = await page.evaluate(async ({ id, text }) => (await window.mermaid.render(id, text)).svg, { id: `mermaid-${key}`, text });
      writeFileSync(join(outDir, `${key}.svg`), svg + '\n');
      console.log(`  ${key}.svg  (${from})`);
    } catch (e) {
      failed++;
      console.error(`  FAILED ${key} (${from}): ${e.message.split('\n')[0]}`);
    }
  }
  await browser.close();
  console.log(failed ? `${failed} diagram(s) failed; those pages keep loading Mermaid in the browser.` : 'Done. Build again to use them.');
  if (failed) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
