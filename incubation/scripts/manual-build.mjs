// Builds the Linkx user manual from its one source, incubation/manual/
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

import { PARTS, blocksToHtml, imageFileName, readChapters, spansText } from '../src/shared/markdown/markdown.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'manual');
const chaptersDir = join(root, 'chapters');
const imagesDir = join(root, 'images');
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
  ${blocksToHtml(chapter.blocks, { imageSrc: (src) => (imageFile(src) ? `images/${imageFile(src)}` : '') })}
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
figure { margin: 14px 0; text-align: center; } figure img { max-width: 100%; border: 1px solid var(--ice); border-radius: 3px; }
figcaption { color: var(--muted); font-size: 13px; }
.shot-to-come { display: grid; place-content: center; justify-items: center; gap: 4px; aspect-ratio: 16 / 10; max-width: 100%; border: 1px dashed #c9d3df; border-radius: 3px; background: #f7f9fc; color: var(--muted); } .shot-to-come strong { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; } .shot-to-come code { color: var(--navy); }
@media (max-width: 800px) { .layout { grid-template-columns: 1fr; } nav { position: static; max-height: none; border-right: 0; border-bottom: 1px solid var(--ice); } main { padding: 8px 16px 48px; } }
</style>
</head>
<body>
<header><h1>Linkx user manual</h1><p>Updated ${escape(updated)}</p></header>
<div class="layout">
<nav aria-label="Contents">${contents}</nav>
<main>${body}</main>
</div>
</body>
</html>
`);

/* ── PDF ─────────────────────────────────────────────────────────────── */

// Make the missing or stale JPEG copies (in a headless browser's canvas: no
// image library needed), at most 1100 px wide: about 160 dpi at the page's
// image width, and quality 0.8, which keeps screen text sharp.
const JPEG_QUALITY = 0.8;
const JPEG_MAX_WIDTH = 1100;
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

const doc = new jsPDF({ unit: 'pt', format: 'a4' });
doc.setProperties({ title: 'Linkx User Manual', subject: 'User manual', creator: 'Linkx' });
const PAGE = { w: doc.internal.pageSize.getWidth(), h: doc.internal.pageSize.getHeight(), margin: 56 };
const WIDTH = PAGE.w - PAGE.margin * 2;
const NAVY = [19, 30, 42];
const GOLD = [174, 135, 79];
const BRONZE = [127, 85, 35];
const MUTED = [84, 89, 95];
let y = PAGE.margin;

// The PDF's standard font draws only Latin-1 (and a few more, like – and ’):
// the symbols the chapters use are put in words.
const SYMBOLS = { '↑': 'Up', '↓': 'Down', '←': 'Left', '→': '->', '▸': '>', '…': '...', '✓': 'v', '×': 'x', '—': '-' };
const pdfText = (value) => String(value).replace(/[↑↓←→▸…✓×—]/g, (char) => SYMBOLS[char]);

const ensure = (height) => {
  if (y + height <= PAGE.h - PAGE.margin) return;
  doc.addPage();
  y = PAGE.margin;
};
const write = (text, { size = 10.5, style = 'normal', color = NAVY, indent = 0, gap = 6, align = 'left' } = {}) => {
  doc.setFont('helvetica', style);
  doc.setFontSize(size);
  doc.setTextColor(...color);
  const lines = doc.splitTextToSize(pdfText(text), WIDTH - indent);
  const lineHeight = size * 1.4;
  lines.forEach((line) => {
    ensure(lineHeight);
    if (align === 'center') doc.text(line, PAGE.w / 2, y + size, { align: 'center' });
    else doc.text(line, PAGE.margin + indent, y + size);
    y += lineHeight;
  });
  y += gap;
};
// PNG size from its header (no image library needed).
const pngSize = (buffer) => ({ w: buffer.readUInt32BE(16), h: buffer.readUInt32BE(20) });

// The document's identity (owner, 2026-12-01: written for a national buyer).
const VERSION = '1.0';
const TITLE = 'Linkx User Manual';

// Cover.
doc.setFillColor(...NAVY);
doc.rect(0, 0, PAGE.w, PAGE.h, 'F');
doc.setFillColor(...GOLD);
doc.rect(PAGE.margin, PAGE.h / 2 - 70, 48, 4, 'F');
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(34);
doc.text('Linkx', PAGE.margin, PAGE.h / 2 - 28);
doc.setFontSize(20);
doc.setTextColor(...GOLD);
doc.text('User Manual', PAGE.margin, PAGE.h / 2 + 4);
doc.setFont('helvetica', 'normal');
doc.setFontSize(11);
doc.setTextColor(232, 239, 247);
doc.text('Link analysis for anti-money laundering investigations', PAGE.margin, PAGE.h / 2 + 30);
doc.setFontSize(9.5);
doc.text(`Version ${VERSION}  |  ${updated}`, PAGE.margin, PAGE.h - PAGE.margin - 14);
doc.text('For authorised users: analysts, managers and administrators', PAGE.margin, PAGE.h - PAGE.margin);

// Document control.
doc.addPage();
y = PAGE.margin;
write('Document control', { size: 20, style: 'bold', gap: 12 });
autoTable(doc, {
  startY: y,
  margin: { left: PAGE.margin, right: PAGE.margin },
  body: [
    ['Document', TITLE],
    ['Version', VERSION],
    ['Date', updated],
    ['Applies to', 'Linkx web application, all access levels'],
    ['Audience', 'Analysts, managers, administrators and superusers'],
    ['Screenshots', 'Invented demonstration data; no real records are shown'],
  ],
  styles: { font: 'helvetica', fontSize: 9.5, textColor: NAVY, cellPadding: 5 },
  columnStyles: { 0: { fontStyle: 'bold', cellWidth: 120, fillColor: [244, 247, 251] } },
  theme: 'grid',
});
y = doc.lastAutoTable.finalY + 22;
write('Revision history', { size: 13, style: 'bold', color: BRONZE, gap: 6 });
autoTable(doc, {
  startY: y,
  margin: { left: PAGE.margin, right: PAGE.margin },
  head: [['Version', 'Date', 'Changes']],
  body: [[VERSION, updated, 'First release.']],
  styles: { font: 'helvetica', fontSize: 9.5, textColor: NAVY, cellPadding: 5 },
  headStyles: { fillColor: [232, 239, 247], textColor: NAVY, fontStyle: 'bold' },
  theme: 'grid',
});
y = doc.lastAutoTable.finalY + 22;

// Contents: pages kept now, written once the chapters' pages are known.
const contentsLines = PARTS.filter((part) => chapters.some((chapter) => chapter.part === part)).length * 2 + chapters.length;
const contentsPerPage = Math.floor((PAGE.h - PAGE.margin * 2 - 40) / 18);
const contentsPages = Math.max(1, Math.ceil(contentsLines / contentsPerPage));
const contentsStart = doc.getNumberOfPages() + 1;
for (let page = 0; page < contentsPages; page += 1) doc.addPage();

const chapterPage = new Map();
const runningTitle = new Map(); // page -> chapter title
let figure = 0;
const toPlace = new Set(); // images still to place by hand

chapters.forEach((chapter, chapterIndex) => {
  const number = chapterIndex + 1;
  let section = 0;
  figure = 0;
  doc.addPage();
  y = PAGE.margin + 6;
  chapterPage.set(chapter.id, doc.getNumberOfPages());
  doc.outline.add(null, pdfText(`${number}. ${chapter.title}`), { pageNumber: doc.getNumberOfPages() });
  write(`${chapter.part.toUpperCase()}  |  CHAPTER ${number}`, { size: 9, style: 'bold', color: GOLD, gap: 2 });
  write(chapter.title, { size: 22, style: 'bold', gap: 4 });
  if (chapter.summary) write(chapter.summary, { color: MUTED, gap: 6 });
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(1);
  doc.line(PAGE.margin, y, PAGE.margin + 48, y);
  y += 14;
  const startPage = doc.getNumberOfPages();
  chapter.blocks.forEach((block) => {
    if (block.type === 'heading') {
      // A heading never stays alone at the foot of a page.
      ensure(140);
      y += 6;
      const top = block.level <= 2;
      if (top) section += 1;
      write(top ? `${number}.${section}  ${spansText(block.spans)}` : spansText(block.spans), { size: top ? 14 : 12, style: 'bold', color: BRONZE, gap: 4 });
    } else if (block.type === 'paragraph') {
      write(spansText(block.spans));
    } else if (block.type === 'list') {
      block.items.forEach((item, index) => write(`${block.ordered ? `${index + 1}.` : '•'}  ${spansText(item)}`, { indent: 12, gap: 3 }));
      y += 4;
    } else if (block.type === 'note') {
      // A boxed callout: Tip, Note or Warning.
      const label = `${block.kind[0].toUpperCase()}${block.kind.slice(1)}`;
      const warn = block.kind === 'warning';
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(pdfText(spansText(block.spans)), WIDTH - 28);
      const height = 22 + lines.length * 14;
      ensure(height + 8);
      doc.setFillColor(...(warn ? [253, 241, 238] : [250, 246, 238]));
      doc.rect(PAGE.margin, y, WIDTH, height, 'F');
      doc.setFillColor(...(warn ? [178, 59, 46] : GOLD));
      doc.rect(PAGE.margin, y, 3, height, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...(warn ? [178, 59, 46] : BRONZE));
      doc.text(label.toUpperCase(), PAGE.margin + 14, y + 14);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...NAVY);
      lines.forEach((line, index) => doc.text(line, PAGE.margin + 14, y + 28 + index * 14));
      y += height + 10;
    } else if (block.type === 'table') {
      autoTable(doc, {
        startY: y,
        margin: { left: PAGE.margin, right: PAGE.margin, top: PAGE.margin + 10 },
        head: [block.head.map((cell) => pdfText(spansText(cell)))],
        body: block.rows.map((row) => row.map((cell) => pdfText(spansText(cell)))),
        styles: { font: 'helvetica', fontSize: 9, textColor: NAVY, cellPadding: 4, lineColor: [214, 222, 232] },
        headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
        alternateRowStyles: { fillColor: [247, 249, 252] },
        theme: 'grid',
      });
      y = doc.lastAutoTable.finalY + 12;
    } else if (block.type === 'image') {
      const name = imageFile(block.src);
      figure += 1;
      if (name && name.toLowerCase().endsWith('.png')) {
        const buffer = readFileSync(join(imagesDir, name));
        const size = pngSize(buffer);
        const w = Math.min(WIDTH, size.w * 0.6);
        const h = (size.h / size.w) * w;
        ensure(h + 30);
        const jpeg = readFileSync(jpegOf(name));
        const x = PAGE.margin + (WIDTH - w) / 2; // centred
        doc.addImage(`data:image/jpeg;base64,${jpeg.toString('base64')}`, 'JPEG', x, y, w, h, name);
        doc.setDrawColor(214, 222, 232);
        doc.setLineWidth(0.5);
        doc.rect(x, y, w, h);
        y += h + 6;
      } else {
        // An image to place by hand later: a frame the size the screenshot
        // will take (16:10), naming its file.
        const fileName = imageFileName(block.src);
        toPlace.add(fileName);
        const w = WIDTH;
        const h = w * (10 / 16);
        ensure(h + 30);
        doc.setFillColor(247, 249, 252);
        doc.rect(PAGE.margin, y, w, h, 'F');
        doc.setDrawColor(201, 211, 223);
        doc.setLineDashPattern([4, 3], 0);
        doc.rect(PAGE.margin, y, w, h);
        doc.setLineDashPattern([], 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...MUTED);
        doc.text('IMAGE TO PLACE', PAGE.w / 2, y + h / 2 - 14, { align: 'center' });
        doc.setFont('courier', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...NAVY);
        doc.text(pdfText(`images/${fileName}`), PAGE.w / 2, y + h / 2 + 2, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...MUTED);
        doc.text(doc.splitTextToSize(pdfText(block.alt), w - 60), PAGE.w / 2, y + h / 2 + 18, { align: 'center' });
        y += h + 6;
      }
      write(`Figure ${number}.${figure}  ${block.caption || block.alt}`, { size: 9, style: 'italic', color: MUTED, gap: 10, align: 'center' });
    }
  });
  for (let page = startPage; page <= doc.getNumberOfPages(); page += 1) runningTitle.set(page, `${number}. ${chapter.title}`);
});

// The contents, now that each chapter's page is known (linked).
const shown = (page) => page - 1; // the cover has no number
doc.setPage(contentsStart);
y = PAGE.margin;
write('Contents', { size: 20, style: 'bold', gap: 12 });
let contentsPage = contentsStart;
const contentsLine = (text, page, { bold = false, color = NAVY, indent = 0 } = {}) => {
  if (y + 18 > PAGE.h - PAGE.margin) { contentsPage += 1; doc.setPage(contentsPage); y = PAGE.margin; }
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(bold ? 9 : 10.5);
  doc.setTextColor(...color);
  doc.text(pdfText(text), PAGE.margin + indent, y + 12);
  if (page) {
    doc.setTextColor(...MUTED);
    doc.text(String(shown(page)), PAGE.w - PAGE.margin, y + 12, { align: 'right' });
    const textWidth = doc.getTextWidth(pdfText(text));
    doc.setDrawColor(214, 222, 232);
    doc.setLineDashPattern([1, 2], 0);
    doc.line(PAGE.margin + indent + textWidth + 6, y + 11, PAGE.w - PAGE.margin - 18, y + 11);
    doc.setLineDashPattern([], 0);
    doc.link(PAGE.margin, y, WIDTH, 16, { pageNumber: page });
  }
  y += 18;
};
let chapterNumber = 0;
PARTS.forEach((part) => {
  const items = chapters.filter((chapter) => chapter.part === part);
  if (!items.length) return;
  y += 6;
  contentsLine(part === 'Appendix' ? 'APPENDIX' : `PART: ${part.toUpperCase()}`, null, { bold: true, color: GOLD });
  items.forEach((chapter) => {
    chapterNumber += 1;
    contentsLine(`${chapterNumber}.  ${chapter.title}`, chapterPage.get(chapter.id), { indent: 10 });
  });
});

// Running header and footer (not on the cover).
const pages = doc.getNumberOfPages();
for (let page = 2; page <= pages; page += 1) {
  doc.setPage(page);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.setDrawColor(214, 222, 232);
  doc.setLineWidth(0.5);
  doc.text(TITLE, PAGE.margin, 30);
  const running = runningTitle.get(page);
  if (running) doc.text(pdfText(running), PAGE.w - PAGE.margin, 30, { align: 'right' });
  doc.line(PAGE.margin, 36, PAGE.w - PAGE.margin, 36);
  doc.line(PAGE.margin, PAGE.h - 40, PAGE.w - PAGE.margin, PAGE.h - 40);
  doc.text(`Version ${VERSION}  |  ${updated}`, PAGE.margin, PAGE.h - 28);
  doc.text(`Page ${page - 1} of ${pages - 1}`, PAGE.w - PAGE.margin, PAGE.h - 28, { align: 'right' });
}
writeFileSync(join(out, 'linkx-user-manual.pdf'), Buffer.from(doc.output('arraybuffer')));

console.log(`Manual built: ${chapters.length} chapters -> ${out}/index.html and linkx-user-manual.pdf`);
// The images still to place by hand: their names, for manual/images/.
const placeList = [...toPlace].sort();
writeFileSync(join(out, 'images-to-place.txt'), placeList.length ? `${placeList.join('\n')}\n` : '');
if (placeList.length) console.log(`Images to place in manual/images/ (${placeList.length}): ${placeList.join(', ')}`);
