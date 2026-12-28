#!/usr/bin/env node
// Make a WebP copy of every feature image, next to the original in images/.
//
//   npm run webp
//
// The post lists and the post and page headers serve the WebP copy in a
// <picture> when it exists (_plugins/webp_version.rb) and fall back to the
// original, which also stays the social preview image. Copies that are
// already up to date are skipped, and a copy that wouldn't be smaller than
// its original isn't written. Commit the new .webp files.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const imagesDir = join(root, 'images');
const SKIP_DIRS = new Set(['_site', 'node_modules', 'vendor', '.git', '.jekyll-cache', '_cheatsheets', 'cheatsheets-src', 'assets', 'images']);
const QUALITY = 82;

function* contentFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(name)) yield* contentFiles(p); }
    else if (/\.(md|markdown|html)$/.test(name)) yield p;
  }
}

// The feature: line under image: in a file's front matter.
function featureOf(file) {
  const text = readFileSync(file, 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return null;
  const m = fm[1].match(/^image:[ \t]*\r?\n((?:[ \t]+.*\r?\n?)*)/m);
  const f = m && m[1].match(/^[ \t]+feature:[ \t]*["']?([^"'\r\n#]+?)["']?[ \t]*$/m);
  return f ? f[1].trim() : null;
}

const names = new Set();
for (const file of contentFiles(root)) {
  const name = featureOf(file);
  if (!name || name.includes('://') || /\.(webp|svg|gif)$/i.test(name)) continue;
  names.add(name);
  const twoX = name.replace('-1x.', '-2x.');
  if (twoX !== name) names.add(twoX);
}

let made = 0, current = 0, bigger = 0, saved = 0;
for (const name of [...names].sort()) {
  const src = join(imagesDir, name);
  if (!existsSync(src)) continue;
  const out = join(imagesDir, name.replace(/\.[^./]+$/, '.webp'));
  if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) { current++; continue; }
  const buf = await sharp(src).webp({ quality: QUALITY, effort: 5 }).toBuffer();
  const before = statSync(src).size;
  if (buf.length >= before) { bigger++; continue; }
  writeFileSync(out, buf);
  made++; saved += before - buf.length;
  console.log(`  ${name} -> ${Math.round(before / 1024)} KB to ${Math.round(buf.length / 1024)} KB`);
}
console.log(`${made} new WebP copies (${Math.round(saved / 1024)} KB smaller in all), ${current} already up to date${bigger ? `, ${bigger} left as they are because WebP wasn't smaller` : ''}.`);
