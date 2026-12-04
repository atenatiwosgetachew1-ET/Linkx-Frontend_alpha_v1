// The Linkx User Manual as a PDF (owner, 2026-12-01), from the manual's own
// chapters: the same composition for the build script (scripts/manual-build.mjs,
// manual/dist/linkx-user-manual.pdf) and for Help's Download manual, which
// builds it in the browser for the signed-in user (2026-12-02).
//
// Every page but the cover carries the CONFIDENTIAL watermark the reports use,
// and every page the confidentiality marking; a copy built for a user is also
// stamped with whom it was prepared for and when, so a forwarded copy says
// whose it was.
//
// loadImage(name) -> Promise<{ data: 'data:image/jpeg;base64,…', w, h } | null>
// (null: not placed yet, drawn as a named template).
import { imageFileName, spansText } from '../markdown/markdown.js';

export const MANUAL_VERSION = '1.0';
export const MANUAL_TITLE = 'Linkx User Manual';
export const MANUAL_MARKING = 'CONFIDENTIAL · For authorised users only · Do not distribute';
const VERSION = MANUAL_VERSION;
const TITLE = MANUAL_TITLE;

// As the reports' watermark (graphReportPdf.js drawWatermark): grey, 45°,
// centred, faint.
const WATERMARK = 'CONFIDENTIAL';
const drawWatermark = (doc, PAGE) => {
  const size = 92;
  doc.saveGraphicsState();
  if (typeof doc.GState === 'function') doc.setGState(new doc.GState({ opacity: 0.12 }));
  doc.setTextColor(141, 151, 163);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(size);
  const width = doc.getTextWidth(WATERMARK);
  const half = width / 2 / Math.SQRT2;
  const lift = (size * 0.3528 * 0.35) / Math.SQRT2;
  doc.text(WATERMARK, PAGE.w / 2 - half + lift, PAGE.h / 2 + half + lift, { angle: 45 });
  doc.restoreGraphicsState();
};

// -> { doc, toPlace: [file names still to place] }
// affiliations: [{ id, letters } | { id, data: PNG data URL, w, h, height }] for the cover.
export const buildManualPdf = async ({ JsPDF, autoTable, chapters, parts, updated, loadImage, stamp = '', affiliations = [] }) => {
  // The PDF's standard font draws only Latin-1 (and a few more, like – and ’).
  const MARKING = MANUAL_MARKING.replace(/·/g, '|');
  const doc = new JsPDF({ unit: 'pt', format: 'a4' });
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
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...GOLD);
  doc.text(MARKING, PAGE.margin, PAGE.h - PAGE.margin - 34);
  if (stamp) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(232, 239, 247);
    doc.text(pdfText(stamp), PAGE.margin, PAGE.h - PAGE.margin - 50);
  }
  // The affiliations, in a row above (owner, 2026-12-02): the logos as on the
  // dark sign-in page; CTMS as gold letters.
  if (affiliations.length) {
    const middle = PAGE.h - PAGE.margin - (stamp ? 66 : 50) - 30;
    let x = PAGE.margin;
    affiliations.forEach((item) => {
      if (item.letters) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.setTextColor(217, 189, 140);
        doc.setCharSpace(1.6);
        doc.text(item.letters, x, middle + 5.4);
        x += doc.getTextWidth(item.letters) + item.letters.length * 1.6 + 22;
        doc.setCharSpace(0);
        return;
      }
      const h = item.height || 30;
      const w = (item.w / item.h) * h;
      doc.addImage(item.data, 'PNG', x, middle - h / 2, w, h, `affiliation-${item.id}`);
      x += w + 22;
    });
  }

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
  const contentsLines = parts.filter((part) => chapters.some((chapter) => chapter.part === part)).length * 2 + chapters.length;
  const contentsPerPage = Math.floor((PAGE.h - PAGE.margin * 2 - 40) / 18);
  const contentsPages = Math.max(1, Math.ceil(contentsLines / contentsPerPage));
  const contentsStart = doc.getNumberOfPages() + 1;
  for (let page = 0; page < contentsPages; page += 1) doc.addPage();

  const chapterPage = new Map();
  const runningTitle = new Map(); // page -> chapter title
  let figure = 0;
  const toPlace = new Set(); // images still to place by hand

  for (const [chapterIndex, chapter] of chapters.entries()) {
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
    for (const block of chapter.blocks) {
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
        const name = imageFileName(block.src);
        figure += 1;
        const picture = name ? await loadImage(name) : null;
        if (picture) {
          const w = Math.min(WIDTH, picture.w * 0.6);
          const h = (picture.h / picture.w) * w;
          ensure(h + 30);
          const x = PAGE.margin + (WIDTH - w) / 2; // centred
          doc.addImage(picture.data, 'JPEG', x, y, w, h, name);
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
    }
    for (let page = startPage; page <= doc.getNumberOfPages(); page += 1) runningTitle.set(page, `${number}. ${chapter.title}`);
  }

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
  parts.forEach((part) => {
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
    doc.text(`Version ${VERSION}  |  ${updated}  |  ${stamp ? `CONFIDENTIAL  |  ${pdfText(stamp)}` : MARKING}`, PAGE.margin, PAGE.h - 28);
    doc.text(`Page ${page - 1} of ${pages - 1}`, PAGE.w - PAGE.margin, PAGE.h - 28, { align: 'right' });
    drawWatermark(doc, PAGE);
  }

  return { doc, toPlace: [...toPlace].sort() };
};
