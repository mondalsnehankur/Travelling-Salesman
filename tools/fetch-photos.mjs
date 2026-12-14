#!/usr/bin/env node
/**
 * fetch-photos.mjs — download one free-licensed photo per built-in attraction
 * for offline classroom use.
 *
 *   node tools/fetch-photos.mjs           # fetch only what is missing
 *   node tools/fetch-photos.mjs --force   # re-fetch everything
 *
 * Source of truth: the PLACES object inside ../index.html (each spot has a `wiki` title).
 * Pipeline per attraction:
 *   1. Wikipedia REST summary  → page image file name
 *   2. Wikimedia Commons API   → 1280px thumbnail URL + Artist + LicenseShortName
 *      (a page image that is not on Commons, e.g. a non-free en.wiki file, is rejected)
 *   3. Fallback: Commons search "<attraction> <destination>" → first bitmap File: result
 *   4. Download, then shrink with macOS `sips` to <= 1280px wide, ~200 KB JPEG
 * Output:
 *   assets/photos/<destination>/<spot-slug>.jpg
 *   assets/photos/credits.json  (artist, license, source page per attraction id)
 *   assets/photos/credits.js    (same data as window.PHOTO_CREDITS, so file:// pages can read it)
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'photos');
const FORCE = process.argv.includes('--force');
const UA = 'TSP-Story-Planner/1.0 (educational classroom app; offline photo cache)';
const TARGET_BYTES = 210 * 1024;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const stripHtml = s => String(s || '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ').trim();

// ---- 1. Read PLACES from index.html (single source of truth) ----
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const m = html.match(/const PLACES=(\{[\s\S]*?\n\});\nconst CHIP_KEYS/);
if (!m) { console.error('Could not find `const PLACES=` in index.html'); process.exit(1); }
const PLACES = new Function('return ' + m[1])();

// ---- HTTP helpers (polite: UA header, small delay, retry on 429/5xx) ----
async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: 'application/json' } });
    if (r.ok) return r.json();
    if (r.status === 404) return null;
    await sleep(800 * (i + 1) ** 2);
  }
  throw new Error('HTTP failed: ' + url);
}
async function getBytes(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    await sleep(1000 * (i + 1) ** 2);
  }
  throw new Error('Download failed: ' + url);
}

const fileFromUrl = u => {
  const mm = String(u).match(/\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/);
  return mm ? decodeURIComponent(mm[1]) : null;
};

const COMMONS = 'https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&origin=*';
function pickInfo(page) {
  const ii = page && page.imageinfo && page.imageinfo[0];
  if (!ii) return null;
  const mime = ii.mime || '';
  if (!/^image\/(jpeg|png|webp)$/.test(mime)) return null; // skip SVG maps, TIFF, video
  const em = ii.extmetadata || {};
  if (em.NonFree && String(em.NonFree.value).toLowerCase() === 'true') return null;
  const license = stripHtml(em.LicenseShortName && em.LicenseShortName.value) || 'see source';
  return {
    title: page.title,
    url: ii.thumburl || ii.url,
    width: ii.thumbwidth || ii.width,
    height: ii.thumbheight || ii.height,
    artist: stripHtml(em.Artist && em.Artist.value) || 'Unknown author',
    license,
    licenseUrl: (em.LicenseUrl && em.LicenseUrl.value) || '',
    source: ii.descriptionurl || ('https://commons.wikimedia.org/wiki/' + encodeURIComponent(page.title.replace(/ /g, '_')))
  };
}
async function commonsInfo(fileName) {
  const url = `${COMMONS}&action=query&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280&titles=${encodeURIComponent('File:' + fileName)}`;
  const j = await getJson(url);
  const page = j && j.query && j.query.pages && j.query.pages[0];
  if (!page || page.missing) return null; // not on Commons (e.g. non-free local en.wiki file)
  return pickInfo(page);
}
async function commonsSearch(q) {
  const url = `${COMMONS}&action=query&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
  const j = await getJson(url);
  const pages = (j && j.query && j.query.pages) || [];
  pages.sort((a, b) => (a.index || 0) - (b.index || 0));
  for (const p of pages) { const info = pickInfo(p); if (info) return info; }
  return null;
}
async function wikiSummaryFile(title) {
  const j = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')));
  if (!j) return null;
  const src = (j.originalimage && j.originalimage.source) || (j.thumbnail && j.thumbnail.source);
  return src ? fileFromUrl(src) : null;
}

// ---- Image shrink with sips (macOS). Without sips, a JPEG is kept as downloaded. ----
let hasSips = true;
try { execFileSync('sips', ['--help'], { stdio: 'ignore' }); } catch { hasSips = false; }
function shrinkTo(srcPath, outPath) {
  if (!hasSips) { fs.copyFileSync(srcPath, outPath); return; }
  for (const q of [72, 62, 52, 44, 36]) {
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(q), '-Z', '1280', srcPath, '--out', outPath], { stdio: 'ignore' });
    if (fs.statSync(outPath).size <= TARGET_BYTES) return;
  }
  // still big: shrink dimensions too
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '50', '-Z', '1024', srcPath, '--out', outPath], { stdio: 'ignore' });
}

// ---- Main ----
const creditsPath = path.join(OUT, 'credits.json');
const credits = (!FORCE && fs.existsSync(creditsPath)) ? JSON.parse(fs.readFileSync(creditsPath, 'utf8')) : {};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tsp-photos-'));
const failed = [];
let done = 0, skipped = 0;

for (const [key, place] of Object.entries(PLACES)) {
  fs.mkdirSync(path.join(OUT, key), { recursive: true });
  for (const sp of place.spots) {
    const id = `${slug(place.name)}:${slug(sp.name)}`;
    const rel = `${key}/${slug(sp.name)}.jpg`;
    const abs = path.join(OUT, rel);
    const overrideChanged = sp.photo && credits[id] && credits[id].title !== 'File:' + sp.photo;
    if (!FORCE && !overrideChanged && credits[id] && fs.existsSync(abs)) { skipped++; continue; }
    let info = null, via = '';
    try {
      if (sp.photo) { // hand-picked Commons file when the page image is a poor fit
        info = await commonsInfo(sp.photo); via = 'commons-file';
      }
      if (!info && sp.wiki) {
        const fname = await wikiSummaryFile(sp.wiki);
        await sleep(250);
        if (fname) { info = await commonsInfo(fname); via = 'wikipedia-summary'; }
      }
      if (!info) {
        await sleep(250);
        info = await commonsSearch(`${sp.name} ${place.name}`); via = 'commons-search';
      }
      if (!info) throw new Error('no free image found');
      const raw = await getBytes(info.url);
      const tmpIn = path.join(tmp, slug(sp.name) + path.extname(new URL(info.url).pathname || '.jpg'));
      fs.writeFileSync(tmpIn, raw);
      shrinkTo(tmpIn, abs);
      const bytes = fs.statSync(abs).size;
      credits[id] = {
        dest: key, name: sp.name, wiki: sp.wiki || null, file: rel,
        title: info.title, artist: info.artist, license: info.license, licenseUrl: info.licenseUrl,
        source: info.source, via, bytes
      };
      done++;
      console.log(`✓ ${id.padEnd(42)} ${String(Math.round(bytes / 1024)).padStart(4)} KB  ${info.license}  (${via})`);
    } catch (e) {
      failed.push(id);
      console.log(`✗ ${id.padEnd(42)} ${e.message}`);
    }
    await sleep(350);
  }
}

// Tidy free-text Artist fields ("This photo was taken by X. Feel free to…", "Unknown author Unknown author")
function cleanArtist(a) {
  let s = String(a || '').replace(/^(this (photo|image|picture) (was )?(taken|created|made) by|photo(graph)? by|taken by)\s*/i, '');
  s = s.split(/\s\.\s|\.\s+(?=[A-Z][a-z]+\s+[a-z])/)[0].trim(); // cut at " . " or a new sentence, keep initials like "A. Name"
  s = s.replace(/\b(.+?)\s+\1\b/i, '$1').replace(/\s*\(\s*talk\s*\)\s*/gi, ' ').replace(/\s+/g, ' ').trim();
  if (s.length > 70) s = s.slice(0, 67).replace(/\s+\S*$/, '') + '…';
  return s || 'Unknown author';
}
for (const v of Object.values(credits)) v.artist = cleanArtist(v.artist);
const sorted = Object.fromEntries(Object.keys(credits).sort().map(k => [k, credits[k]]));
fs.writeFileSync(creditsPath, JSON.stringify(sorted, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'credits.js'),
  '/* Generated by tools/fetch-photos.mjs: do not edit by hand. Same data as credits.json, loadable from file:// pages. */\n' +
  'window.PHOTO_CREDITS=' + JSON.stringify(sorted) + ';\n');
fs.rmSync(tmp, { recursive: true, force: true });
const total = Object.values(PLACES).reduce((s, p) => s + p.spots.length, 0);
console.log(`\n${done} downloaded, ${skipped} already present, ${failed.length} failed; ${Object.keys(sorted).length}/${total} attractions have a photo.`);
if (failed.length) { console.log('Missing (the app will use the live API, then the SVG vignette):\n  ' + failed.join('\n  ')); process.exitCode = 2; }
