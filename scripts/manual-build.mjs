// Builds the Linkx user manual from its one source, manual/
// (owner, 2026-12-01): the same chapters the in-app Help shows.
//   npm run manual:build   ->  manual/dist/index.html (+ images/)  and
//                              manual/dist/linkx-user-manual.pdf
// The PDF is made with jsPDF, as the app's other PDFs are. An image that is
// not taken yet shows as a marked slot in both.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import { PARTS, blocksToHtml, readChapters } from '../src/shared/markdown/markdown.js';
import { buildManualPdf } from '../src/shared/manual/manualPdf.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'manual');
const chaptersDir = join(root, 'chapters');
const imagesDir = join(root, 'images');
// Images taken at double density show at their display size (sizes.json).
const imageSizes = existsSync(join(imagesDir, 'sizes.json')) ? JSON.parse(readFileSync(join(imagesDir, 'sizes.json'), 'utf8')) : {};
const displaySize = (name) => (Array.isArray(imageSizes[name]) ? { w: imageSizes[name][0], h: imageSizes[name][1] } : null);
const out = join(root, 'dist');
// JPEG copies of the screenshots for the PDF, so it stays small enough to
// e-mail; the web manual and the in-app Help keep the PNGs.
const pdfImagesDir = join(root, '.pdf-images');

const chapters = readChapters(readdirSync(chaptersDir).filter((name) => name.endsWith('.md')).sort().map((name) => readFileSync(join(chaptersDir, name), 'utf8')));
const imageFile = (src) => {
  const name = String(src || '').split('/').pop();
  return name && existsSync(join(imagesDir, name)) ? name : '';
};
const updated = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'images'), { recursive: true });
if (existsSync(imagesDir)) readdirSync(imagesDir).forEach((name) => copyFileSync(join(imagesDir, name), join(out, 'images', name)));

/* ── Web manual ──────────────────────────────────────────────────────── */

const escape = (value) => String(value).replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[char]));
const contents = PARTS.map((part) => {
  const items = chapters.filter((chapter) => chapter.part === part);
  if (!items.length) return '';
  return `<section><h2>${part}</h2><ol>${items.map((chapter) => `<li><a href="#${escape(chapter.id)}">${escape(chapter.title)}</a></li>`).join('')}</ol></section>`;
}).join('');
const body = chapters.map((chapter) => `
<article id="${escape(chapter.id)}">
  <p class="part">${escape(chapter.part)}</p>
  <h1>${escape(chapter.title)}</h1>
  ${chapter.summary ? `<p class="summary">${escape(chapter.summary)}</p>` : ''}
  ${blocksToHtml(chapter.blocks, { chapterId: chapter.id, imageSrc: (src) => (imageFile(src) ? `images/${imageFile(src)}` : ''), imageSize: (src) => { const size = displaySize(String(src).split('/').pop()); return size ? [size.w, size.h] : null; } })}
</article>`).join('\n');

writeFileSync(join(out, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Linkx user manual</title>
<style>
:root { --navy: #131E2A; --gold: #AE874F; --bronze: #7F5523; --ice: #E8EFF7; --muted: #54595F; --bg: #F4F7FA; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--navy); font: 15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
header { padding: 28px 24px; background: var(--navy); color: #fff; }
header h1 { margin: 0; font-size: 26px; } header p { margin: 4px 0 0; color: var(--gold); }
.layout { display: grid; grid-template-columns: 260px minmax(0, 1fr); max-width: 1180px; margin: 0 auto; }
nav { position: sticky; top: 0; align-self: start; max-height: 100vh; overflow-y: auto; padding: 20px 16px; border-right: 1px solid var(--ice); }
nav h2 { margin: 14px 0 4px; color: var(--gold); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; }
nav ol { margin: 0; padding-left: 18px; } nav a { color: var(--navy); text-decoration: none; } nav a:hover { color: var(--bronze); text-decoration: underline; }
main { padding: 8px 32px 64px; min-width: 0; }
article { padding: 24px 0; border-bottom: 1px solid var(--ice); }
article .part { margin: 0; color: var(--gold); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
article h1 { margin: 2px 0 4px; font-size: 24px; } .summary { margin: 0 0 12px; color: var(--muted); }
h3 { margin: 18px 0 6px; color: var(--bronze); font-size: 17px; } h4 { margin: 14px 0 4px; font-size: 15px; }
code { padding: 0 4px; border-radius: 3px; background: var(--ice); }
kbd { display: inline-block; min-width: 20px; padding: 0 6px; border: 1px solid #c9d3df; border-bottom-width: 2px; border-radius: 3px; background: #fff; font: 600 12px/20px inherit; text-align: center; }
.note { margin: 12px 0; padding: 8px 12px; border-left: 3px solid var(--gold); background: rgba(174,135,79,.08); }
.note.is-warning { border-left-color: #b45309; background: rgba(180,83,9,.08); }
table { width: 100%; margin: 10px 0; border-collapse: collapse; font-size: 14px; }
th, td { padding: 6px 10px; border-bottom: 1px solid var(--ice); text-align: left; vertical-align: top; } th { background: var(--ice); }
body::before { content: 'CONFIDENTIAL'; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font: 700 120px/1 system-ui, sans-serif; color: rgba(141, 151, 163, 0.1); pointer-events: none; z-index: 0; white-space: nowrap; } figure { margin: 14px 0; text-align: center; } figure img { max-width: 100%; height: auto; border: 1px solid var(--ice); border-radius: 3px; }
figcaption { color: var(--muted); font-size: 13px; }
.shot-to-come { display: grid; place-content: center; justify-items: center; gap: 4px; aspect-ratio: 16 / 10; max-width: 100%; border: 1px dashed #c9d3df; border-radius: 3px; background: #f7f9fc; color: var(--muted); } .shot-to-come strong { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; } .shot-to-come code { color: var(--navy); }
@media (max-width: 800px) { .layout { grid-template-columns: 1fr; } nav { position: static; max-height: none; border-right: 0; border-bottom: 1px solid var(--ice); } main { padding: 8px 16px 48px; } }
</style>
</head>
<body>
<header><h1>Linkx user manual</h1><p>Updated ${escape(updated)}</p><p class="marking">CONFIDENTIAL · For authorised users only · Do not distribute</p></header>
<div class="layout">
<nav aria-label="Contents">${contents}</nav>
<main>${body}</main>
</div>
</body>
</html>
`);

/* ── PDF ─────────────────────────────────────────────────────────────── */

// Make the missing or stale JPEG copies (in a headless browser's canvas: no
// image library needed), at most 1800 px wide (owner, 2026-12-03: double-density shots), about 260 dpi at the page's
// image width, and quality 0.85, which keeps screen text sharp.
const JPEG_QUALITY = 0.85;
const JPEG_MAX_WIDTH = 1800;
const jpegOf = (name) => join(pdfImagesDir, name.replace(/\.png$/i, '.jpg'));
mkdirSync(pdfImagesDir, { recursive: true });
const stale = existsSync(imagesDir) ? readdirSync(imagesDir).filter((name) => name.toLowerCase().endsWith('.png')
  && (!existsSync(jpegOf(name)) || statSync(jpegOf(name)).mtimeMs < statSync(join(imagesDir, name)).mtimeMs)) : [];
if (stale.length) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const name of stale) {
    const png = `data:image/png;base64,${readFileSync(join(imagesDir, name)).toString('base64')}`;
    const jpeg = await page.evaluate(async ({ png, quality, maxWidth }) => {
      const image = new Image();
      image.src = png;
      await image.decode();
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, maxWidth / image.naturalWidth);
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', quality);
    }, { png, quality: JPEG_QUALITY, maxWidth: JPEG_MAX_WIDTH });
    writeFileSync(jpegOf(name), Buffer.from(jpeg.split(',')[1], 'base64'));
  }
  await browser.close();
}

// The PDF itself: the shared composition (src/shared/manual/manualPdf.js),
// fed the JPEG copies from disk.
const pngSize = (buffer) => ({ w: buffer.readUInt32BE(16), h: buffer.readUInt32BE(20) });
const loadImage = async (name) => {
  if (!name.toLowerCase().endsWith('.png') || !existsSync(join(imagesDir, name)) || !existsSync(jpegOf(name))) return null;
  const size = displaySize(name) || pngSize(readFileSync(join(imagesDir, name)));
  return { data: `data:image/jpeg;base64,${readFileSync(jpegOf(name)).toString('base64')}`, w: size.w, h: size.h };
};
// The affiliations on the cover, in the order of src/shared/brand/partners.js
// (that file uses Vite imports, so the files are named here): each drawn into
// a PNG in the headless browser (the NBE lockup is an SVG, which jsPDF cannot
// embed). height: on the cover, in points, as on the sign-in page.
const AFFILIATIONS = [
  { id: 'nbe', file: 'src/features/graph/report/nbe_logo.svg', type: 'image/svg+xml', height: 30 },
  { id: 'insa', file: 'public/site_images/Logo_of_Ethiopian_INSA.png', type: 'image/png', height: 36 },
  { id: 'ctms', letters: 'CTMS' },
  { id: 'linkx', file: 'public/site_images/Linkx square Icon (256x256).png', type: 'image/png', height: 26 },
];
const projectDir = join(root, '..');
const affiliations = await (async () => {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const drawn = [];
  for (const item of AFFILIATIONS) {
    if (item.letters) { drawn.push(item); continue; }
    const source = `data:${item.type};base64,${readFileSync(join(projectDir, item.file)).toString('base64')}`;
    const png = await page.evaluate(async ({ source, height }) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const ratio = (image.naturalWidth || 1) / (image.naturalHeight || 1);
      const canvas = document.createElement('canvas');
      canvas.height = Math.round(height * 4);
      canvas.width = Math.round(canvas.height * ratio);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      return { data: canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height };
    }, { source, height: item.height });
    drawn.push({ id: item.id, height: item.height, ...png });
  }
  await browser.close();
  return drawn;
})();
const { doc, toPlace } = await buildManualPdf({ JsPDF: jsPDF, autoTable, chapters, parts: PARTS, updated, loadImage, affiliations });
writeFileSync(join(out, 'linkx-user-manual.pdf'), Buffer.from(doc.output('arraybuffer')));

console.log(`Manual built: ${chapters.length} chapters -> ${out}/index.html and linkx-user-manual.pdf`);
// The images still to place by hand: their names, for manual/images/.
const placeList = toPlace;
writeFileSync(join(out, 'images-to-place.txt'), placeList.length ? `${placeList.join('\n')}\n` : '');
if (placeList.length) console.log(`Images to place in manual/images/ (${placeList.length}): ${placeList.join(', ')}`);
