// Help ▸ Download manual (owner, 2026-12-02): the manual as a PDF, built in
// the browser for the signed-in user, never served as a file anyone could
// fetch. The same composition as the build script's (manualPdf.js), with the
// images Help shows, made JPEG here; each copy is stamped with whom it was
// prepared for and when, under the CONFIDENTIAL watermark.
import { PARTS } from '../../shared/markdown/markdown.js';
import { helpImageSize, helpImageSrc } from './helpChapters.js';
import { PARTNERS } from '../../shared/brand/partners.js';

const JPEG_QUALITY = 0.85;
const JPEG_MAX_WIDTH = 1800;

// An image of the manual as a JPEG, at most 1800 px wide (null when it is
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
    // Double-density images are laid out at their display size.
    const size = helpImageSize(`images/${name}`);
    return { data: canvas.toDataURL('image/jpeg', JPEG_QUALITY), w: size?.[0] || image.naturalWidth, h: size?.[1] || image.naturalHeight };
  } catch {
    return null;
  }
};

// The affiliations for the cover, as PNGs (the sign-in page's versions, for
// the dark cover).
const loadAffiliations = async () => Promise.all(PARTNERS.map(async (partner) => {
  if (partner.letters) return { id: partner.id, letters: partner.letters };
  try {
    const image = new Image();
    image.src = partner.wide;
    await image.decode();
    const height = partner.coverHeight || 30;
    const canvas = document.createElement('canvas');
    canvas.height = Math.round(height * 4);
    canvas.width = Math.round(canvas.height * ((image.naturalWidth || 1) / (image.naturalHeight || 1)));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return { id: partner.id, height, data: canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height };
  } catch {
    return null;
  }
})).then((items) => items.filter(Boolean));

export const manualStamp = (who, now = new Date()) => {
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return `Prepared for ${who || 'an authorised user'} on ${date}`;
};

export const manualFileName = (now = new Date()) => `Linkx-User-Manual-${now.toISOString().slice(0, 10)}.pdf`;

// Builds and saves the PDF. who: the signed-in user's name; chapters: the
// ones this account may read (useHelpChapters), never the whole manual
// (owner, 2026-12-24). Without them nothing is built.
export const downloadManual = async ({ who, chapters }) => {
  if (!Array.isArray(chapters) || !chapters.length) throw new Error('No chapters to print.');
  const [{ jsPDF }, { default: autoTable }, { buildManualPdf }] = await Promise.all([
    import('jspdf'), import('jspdf-autotable'), import('../../shared/manual/manualPdf.js'),
  ]);
  const now = new Date();
  const updated = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const affiliations = await loadAffiliations();
  const { doc } = await buildManualPdf({ JsPDF: jsPDF, autoTable, chapters, parts: PARTS, updated, loadImage, stamp: manualStamp(who, now), affiliations });
  doc.save(manualFileName(now));
};
