import { describe, expect, it } from 'vitest';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import { PARTS, readChapters } from '../markdown/markdown.js';
import { MANUAL_MARKING, buildManualPdf } from './manualPdf.js';

const chapters = readChapters([
  '---\nid: welcome\ntitle: Welcome\npart: General\norder: 1\nsummary: Start here.\n---\n## Signing in\n\nType your name.\n\n![The sign-in](images/sign-in.png "Sign in")',
]);

// The PDF's text, uncompressed, to look for words in it.
const textOf = (doc) => doc.output();

describe('the manual as a PDF (2026-12-01/02)', () => {
  it('carries the CONFIDENTIAL watermark and marking; an image not placed is a named template', async () => {
    const { doc, toPlace } = await buildManualPdf({ JsPDF: jsPDF, autoTable, chapters, parts: PARTS, updated: '2 December 2026', loadImage: async () => null });
    const text = textOf(doc);
    expect(text).toContain('CONFIDENTIAL');
    expect(text).toContain(MANUAL_MARKING.replace(/·/g, '|').split('|')[1].trim());
    expect(toPlace).toEqual(['sign-in.png']);
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(4);
  });

  it('a copy for a user is stamped with whom it was prepared for', async () => {
    const { doc } = await buildManualPdf({ JsPDF: jsPDF, autoTable, chapters, parts: PARTS, updated: '2 December 2026', loadImage: async () => null, stamp: 'Prepared for Ana on 2 December 2026' });
    expect(textOf(doc)).toContain('Prepared for Ana on 2 December 2026');
  });
});
