#!/usr/bin/env node
/* ==========================================================================
   build-single.mjs: index.html + assets/ → ONE self-contained dist/index.html

     node tools/build-single.mjs            # → dist/index.html, with the personal travel song (don't publish dist/)
     node tools/build-single.mjs --no-song  # → dist-public/index.html, public version without the song
     … --out <file>                         # write somewhere else

   The multi-file project stays the editable source. This script inlines, in order:
   - every local <script src> / <link rel=stylesheet>, in page order: css/*.css, js/*.js, assets/photos/credits.js,
     assets/music/tracks.js, assets/movie/*.css|js, …
   - CDN libraries (Leaflet, GSAP) at the exact versions in index.html, downloaded once into tools/vendor/
   - assets/fonts/*.woff2 as base64 @font-face (the Google Fonts <link>s are dropped)
   - photos: assets/photos/<dest>/*.jpg → max 1024 px, JPEG q60 (macOS `sips`; lower only if over 20 MB) cached in tools/.cache/photos/,
     embedded as <script type="application/octet-stream" id="ph:<dest>:<id>" data-mime="image/jpeg">
   - the travel song as <script type="application/octet-stream" id="embedded-song" data-mime="audio/mpeg">
   The page's EMBED loader turns those into blob: URLs lazily, on first use.
   No npm dependencies: Node ≥ 18 (global fetch) and macOS `sips` for the photos.
   ========================================================================== */
import { readFile, writeFile, mkdir, stat, copyFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR = path.join(ROOT, 'tools', 'vendor');
const CACHE = path.join(ROOT, 'tools', '.cache', 'photos');
const argv = process.argv.slice(2), args = new Set(argv);
const NO_SONG = args.has('--no-song');
const OUT = argv.includes('--out') ? path.resolve(argv[argv.indexOf('--out') + 1] || '')
  : path.join(ROOT, NO_SONG ? 'dist-public' : 'dist', 'index.html');
const TARGET = 20_000_000;                 // keep the built file under 20 MB (decimal: 20,000,000 bytes)
// photo ladder, tried in order until the file fits the target: start at 1024 px q60, lower the quality first,
// then the size. (`sips` quality runs higher than libjpeg's: sips 60 ≈ libjpeg q85 to the eye.)
const LADDER = [{ max: 1024, q: 60 }, { max: 1024, q: 55 }, { max: 1024, q: 50 }, { max: 1024, q: 45 }, { max: 1024, q: 40 }, { max: 960, q: 40 }, { max: 880, q: 35 }, { max: 800, q: 30 }, { max: 720, q: 30 }];

const rel = p => path.relative(ROOT, p);
const kb = n => (n / 1000).toFixed(0).padStart(6) + ' kB';
const mb = n => (n / 1e6).toFixed(2) + ' MB';
const b64 = buf => Buffer.from(buf).toString('base64');
const isLocal = u => !/^[a-z][a-z0-9+.-]*:|^\/\//i.test(u);
/* Inline JS must not close its <script> early; CSS must not close its <style>. */
const safeJs = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const safeCss = s => s.replace(/<\/(style)/gi, '<\\/$1');

const size = { code: 0, libs: 0, fonts: 0, photos: 0, song: 0 };
const notes = [];

/* ---------- vendor libraries: download once, then reuse ---------- */
async function vendor(url) {
  const u = new URL(url);
  const file = path.join(VENDOR, u.hostname, ...u.pathname.split('/').filter(Boolean));
  if (!existsSync(file)) {
    process.stdout.write(`  downloading ${url} … `);
    const r = await fetch(url);
    if (!r.ok) throw new Error(`download failed ${r.status}: ${url}`);
    const buf = Buffer.from(await r.arrayBuffer());
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, buf);
    console.log(kb(buf.length).trim());
  }
  return { file, buf: await readFile(file) };
}
/* Leaflet's CSS points at images/*.png next to it: fetch those too and inline them as data: URIs. */
async function inlineCssUrls(css, baseUrl) {
  const out = [];
  let last = 0;
  for (const m of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    out.push(css.slice(last, m.index)); last = m.index + m[0].length;
    const ref = m[2];
    if (/^data:/.test(ref)) { out.push(m[0]); continue }
    const abs = new URL(ref, baseUrl).href;
    try {
      const { buf } = await vendor(abs);
      const mime = /\.png$/i.test(ref) ? 'image/png' : /\.svg$/i.test(ref) ? 'image/svg+xml' : /\.gif$/i.test(ref) ? 'image/gif' : 'application/octet-stream';
      out.push(`url(data:${mime};base64,${b64(buf)})`);
    } catch (e) { notes.push(`kept ${ref} (${e.message})`); out.push(m[0]) }
  }
  out.push(css.slice(last));
  return out.join('');
}

/* ---------- fonts: url('assets/fonts/x.woff2') or url('../assets/fonts/x.woff2') → data: ---------- */
async function inlineFonts(css, baseDir = '') {   // baseDir: folder of the CSS file, relative to the project root
  const parts = [];
  let last = 0;
  for (const m of css.matchAll(/url\((['"]?)((?:\.\.\/|\.\/)*assets\/fonts\/[^'")]+)\1\)/g)) {
    parts.push(css.slice(last, m.index)); last = m.index + m[0].length;
    const buf = await readFile(path.join(ROOT, baseDir, m[2]));
    const mime = /\.woff2$/i.test(m[2]) ? 'font/woff2' : /\.woff$/i.test(m[2]) ? 'font/woff' : 'font/ttf';
    const data = `url(data:${mime};base64,${b64(buf)})`;
    size.fonts += data.length;
    parts.push(data);
  }
  parts.push(css.slice(last));
  return parts.join('');
}

/* ---------- photos ---------- */
function sipsDims(file) {
  const o = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return { w: +(/pixelWidth: (\d+)/.exec(o) || [])[1], h: +(/pixelHeight: (\d+)/.exec(o) || [])[1] };
}
async function compressPhoto(src, dest, { max, q }) {
  const out = path.join(CACHE, `${max}q${q}`, dest);
  const s = await stat(src);
  if (existsSync(out) && (await stat(out)).mtimeMs >= s.mtimeMs) return readFile(out);
  await mkdir(path.dirname(out), { recursive: true });
  const { w, h } = sipsDims(src);
  const a = ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(q)];
  if (Math.max(w, h) > max) a.unshift('-Z', String(max));      // only ever shrink
  execFileSync('sips', [...a, src, '--out', out], { stdio: 'ignore' });
  // an already-small original can be smaller than the re-encode: keep whichever is smaller
  if ((await stat(out)).size > s.size && Math.max(w, h) <= max) await copyFile(src, out);
  return readFile(out);
}
async function photoList() {
  const credits = JSON.parse(await readFile(path.join(ROOT, 'assets/photos/credits.json'), 'utf8'));
  const list = [];
  for (const [key, c] of Object.entries(credits)) {
    if (!c || !c.file) continue;
    const src = path.join(ROOT, 'assets/photos', c.file);
    if (!existsSync(src)) { notes.push(`photo missing: ${c.file} (${key})`); continue }
    list.push({ id: 'ph:' + c.file.replace(/\.[a-z0-9]+$/i, '').replace('/', ':'), file: c.file, src });
  }
  return list;
}

/* ---------- song ---------- */
async function songEntry() {
  const t = JSON.parse(await readFile(path.join(ROOT, 'assets/music/tracks.json'), 'utf8')).find(x => x && x.id === 'travel');
  return t || null;
}

/* ---------- main ---------- */
async function build(level) {
  for (const k in size) size[k] = 0;
  let html = await readFile(path.join(ROOT, 'index.html'), 'utf8');

  // 1) Google Fonts (and their preconnects) are replaced by the embedded Kalam woff2 files
  html = html.replace(/[ \t]*<link[^>]+(fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>\s*\n?/g, '');

  // 2) stylesheets: local → <style>; CDN → vendor copy (+ its images) → <style>
  const linkRe = /<link\b[^>]*\brel=["']stylesheet["'][^>]*>/g;
  for (const tag of html.match(linkRe) || []) {
    const href = (/\bhref=["']([^"']+)["']/.exec(tag) || [])[1];
    if (!href) continue;
    let css, kind;
    if (isLocal(href)) { css = await readFile(path.join(ROOT, href), 'utf8'); kind = 'code' }
    else { css = (await vendor(href)).buf.toString('utf8'); css = await inlineCssUrls(css, href); kind = 'libs' }
    css = await inlineFonts(css, isLocal(href) ? path.dirname(href) : '');
    const block = `<style data-src="${isLocal(href) ? href : new URL(href).pathname.split('/').slice(-3).join('/')}">\n${safeCss(css)}\n</style>`;
    size[kind] += css.length;
    html = html.replace(tag, () => block);
  }

  // 3) scripts with src: local → inline; CDN → vendor copy → inline (order preserved: replaced in place)
  const scriptRe = /<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/g;
  const tags = [...html.matchAll(scriptRe)];
  for (const m of tags) {
    const src = m[2];
    let js, kind;
    if (isLocal(src)) { js = await readFile(path.join(ROOT, src), 'utf8'); kind = 'code' }
    else { js = (await vendor(src)).buf.toString('utf8'); kind = 'libs' }
    size[kind] += js.length;
    const label = isLocal(src) ? src : new URL(src).pathname.split('/').slice(-3).join('/');
    html = html.replace(m[0], () => `<script data-src="${label}">\n${safeJs(js)}\n</script>`);
  }

  // 4) fonts referenced by inline <style> blocks of index.html
  html = await inlineFonts(html);

  // 5) embedded binary assets, appended before </body> (parsed after the page has painted)
  const blocks = [], ids = [];
  const photos = await photoList();
  for (const p of photos) {
    const buf = await compressPhoto(p.src, p.file, level);
    const blk = `<script type="application/octet-stream" id="${p.id}" data-mime="image/jpeg">${b64(buf)}</script>`;
    size.photos += blk.length; blocks.push(blk); ids.push(p.id);
  }
  let songInfo = 'not embedded (--no-song)';
  if (!NO_SONG) {
    const t = await songEntry();
    const f = t && t.file ? path.join(ROOT, 'assets/music', t.file) : null;
    if (f && existsSync(f)) {
      const buf = await readFile(f);
      const mime = /\.mp3$/i.test(f) ? 'audio/mpeg' : /\.m4a$|\.aac$/i.test(f) ? 'audio/mp4' : /\.ogg$/i.test(f) ? 'audio/ogg' : /\.wav$/i.test(f) ? 'audio/wav' : 'audio/mpeg';
      const blk = `<script type="application/octet-stream" id="embedded-song" data-mime="${mime}">${b64(buf)}</script>`;
      size.song += blk.length; blocks.push(blk); ids.push('embedded-song');
      songInfo = `${rel(f)} (${kb(buf.length).trim()}, personal: do not publish)`;
    } else songInfo = 'no song file found: the build plays procedural themes only';
  }

  // 6) build flags + the embed manifest, placed before the EMBED loader
  const flags = `<script>window.TSP_SINGLE=true;window.EMBED_IDS=${JSON.stringify(ids)};window.TSP_BUILD=${JSON.stringify({
    built: new Date().toISOString(), song: !NO_SONG && ids.includes('embedded-song'), photos: photos.length, photoLevel: level })};</script>\n`;
  const at = html.indexOf('<!-- EMBED:');
  if (at < 0) throw new Error('EMBED loader comment not found in index.html');
  html = html.slice(0, at) + flags + html.slice(at);
  const end = html.lastIndexOf('</body>');
  if (end < 0) throw new Error('</body> not found');
  html = html.slice(0, end) + `<!-- Embedded assets (decoded lazily by EMBED) -->\n<div hidden id="embedded-assets">\n${blocks.join('\n')}\n</div>\n` + html.slice(end);

  // 7) nothing may still point at a local file or a CDN
  const leftovers = [...html.matchAll(/<(?:script|link|img)\b[^>]*\s(?:src|href)=["']((?:assets\/|css\/|js\/|https:\/\/cdnjs|https:\/\/fonts\.)[^"']*)["']/g)].map(m => m[1]);
  return { html, photos: photos.length, songInfo, leftovers };
}

const t0 = Date.now();
let res, level;
for (level of LADDER) {
  res = await build(level);
  const bytes = Buffer.byteLength(res.html);
  if (bytes < TARGET) break;
  console.log(`  ${mb(bytes)} at photos ${level.max}px q${level.q}: over ${mb(TARGET)}, trying smaller photos …`);
}
const out = OUT;
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, res.html);
const total = (await stat(out)).size;
// code = everything that is not a library, font, photo or song
const other = total - size.libs - size.fonts - size.photos - size.song;
console.log(`\n✔ ${rel(out)}  ${mb(total)}${total < TARGET ? '  (target < 20 MB ✓)' : '  ⚠ over 20 MB'}`);
console.log(`  code   ${kb(other)}  app HTML/CSS/JS (index.html, css/, js/, assets/movie/*, credits.js, tracks.js)`);
console.log(`  libs   ${kb(size.libs)}  Leaflet 1.9.4 (JS+CSS+images), GSAP 3.12.5`);
console.log(`  fonts  ${kb(size.fonts)}  Kalam 400/700 woff2 (base64)`);
console.log(`  photos ${kb(size.photos)}  ${res.photos} photos, ≤${level.max}px JPEG q${level.q} (base64)`);
console.log(`  song   ${kb(size.song)}  ${res.songInfo}`);
if (res.leftovers.length) console.log('  ⚠ still referenced:', res.leftovers.join(', '));
for (const n of notes) console.log('  note:', n);
console.log(`  built in ${((Date.now() - t0) / 1000).toFixed(1)} s${NO_SONG ? '  (public build: no song)' : '  · dist/ contains a personal song: don\'t publish it'}`);
