// Help ▸ Download manual (owner, 2026-12-02): the manual as a PDF, built in
// the browser for the signed-in user, never served as a file anyone could
// fetch. The same composition as the build script's (manualPdf.js), with the
// images Help shows, made JPEG here; each copy is stamped with whom it was
// prepared for and when, under the CONFIDENTIAL watermark.
import { PARTS } from '../../shared/markdown/markdown.js';
import { HELP_CHAPTERS, helpImageSrc } from './helpChapters.js';

const JPEG_QUALITY = 0.8;
const JPEG_MAX_WIDTH = 1100;

// An image of the manual as a JPEG, at most 1100 px wide (null when it is
// not placed yet).
const loadImage = async (name) => {
  const src = helpImageSrc(`images/${name}`);
  if (!src) return null;
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    const scale = Math.min(1, JPEG_MAX_WIDTH / image.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL('image/jpeg', JPEG_QUALITY), w: image.naturalWidth, h: image.naturalHeight };
  } catch {
    return null;
  }
};

export const manualStamp = (who, now = new Date()) => {
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return `Prepared for ${who || 'an authorised user'} on ${date}`;
};

export const manualFileName = (now = new Date()) => `Linkx-User-Manual-${now.toISOString().slice(0, 10)}.pdf`;

// Builds and saves the PDF. who: the signed-in user's name.
export const downloadManual = async ({ who }) => {
  const [{ jsPDF }, { default: autoTable }, { buildManualPdf }] = await Promise.all([
    import('jspdf'), import('jspdf-autotable'), import('../../shared/manual/manualPdf.js'),
  ]);
  const now = new Date();
  const updated = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const { doc } = await buildManualPdf({ JsPDF: jsPDF, autoTable, chapters: HELP_CHAPTERS, parts: PARTS, updated, loadImage, stamp: manualStamp(who, now) });
  doc.save(manualFileName(now));
};
