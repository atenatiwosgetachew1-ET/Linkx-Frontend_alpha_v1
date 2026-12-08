// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  annotationBoxKind, annotationBoxValues, annotationNode, attachmentPreview, attachmentPreviewKind, documentIconDataUri, hasAttachment,
  keepsLabel, normalizeExternalLink, oleIconRepair, openAttachment, themeLineEdge, themeLineOrder, toDateTimeLocalValue,
} from './graphAnnotations.js';
import { toCyEdge, toCyNode } from './graphElements.js';

afterEach(() => vi.restoreAllMocks());

describe('new annotations (production GA:3000-3250)', () => {
  it('label: text shape, Georgia 18, theme colour', () => {
    expect(annotationNode('add_label', 'Suspect', { dark: false })).toMatchObject({
      label: 'Suspect', shape: 'text', font: { color: '#1f2d3d', size: 18, face: 'Georgia' }, annotationType: 'label', borderWidth: 1.2, margin: 8, note: '',
    });
    expect(annotationNode('add_label', 'x', { dark: true }).font.color).toBe('#8fa4bd');
  });

  it('comment box and text block keep the text as their note', () => {
    expect(annotationNode('add_comment_box', 'Check this')).toMatchObject({
      shape: 'box', color: { background: '#fff9e6', border: '#b8860b' }, font: { color: '#4d3b00', size: 14 }, annotationType: 'comment_box', note: 'Check this',
    });
    expect(annotationNode('add_text_block', 'Note', { dark: true })).toMatchObject({ annotationType: 'text_block', note: 'Note', font: { color: '#c8d5e1', size: 13 } });
  });

  it('event frame: border 2 and empty date / types', () => {
    expect(annotationNode('add_event_frame', 'Meeting')).toMatchObject({
      annotationType: 'event_frame', borderWidth: 2, dashes: [8, 4], eventDateTime: '', eventTypes: [], color: { background: '#f8f8f8', border: '#555555' },
    });
  });

  it('OLE object: the document icon as an image, empty attachment', () => {
    const node = annotationNode('add_ole_object', 'Contract');
    expect(node).toMatchObject({ shape: 'image', image: documentIconDataUri('#4f6c86'), borderWidth: 0, borderWidthSelected: 0, annotationType: 'ole_object', attachmentAutoOpen: true, attachmentLink: '' });
    expect(node.size).toBeUndefined(); // production's size never reached the node
    expect(oleIconRepair(node)).toBeNull();
    expect(oleIconRepair({ shape: 'dot' })).toMatchObject({ shape: 'image', size: 34 });
  });
});

describe('theme lines (GA:3192)', () => {
  it('orders left to right, then top to bottom, then by id', () => {
    const at = { a: { x: 5, y: 0 }, b: { x: 1, y: 9 }, c: { x: 1, y: 2 }, n10: { x: 0, y: 0 }, n9: { x: 0, y: 0 } };
    expect(themeLineOrder(['a', 'b', 'c', 'n10', 'n9'], (id) => at[id])).toEqual(['n9', 'n10', 'c', 'b', 'a']);
  });

  it('draws dashed, grey, without arrow, curved', () => {
    const edge = { from: 'a', to: 'b', ...themeLineEdge() };
    expect(edge).toMatchObject({ label: 'Theme', edge_kind: 'theme_line', arrows: '', width: 2 });
    expect(toCyEdge('k', edge).data).toMatchObject({ arrow: 'none', lineStyle: 'dashed', dashPattern: [8, 6], color: '#6b7280', width: 2, label: 'Theme', curve: 0.18 });
  });
});

describe('drawing annotations', () => {
  it('annotation labels show even with labels off; a box fits its text; a text node is text only', () => {
    expect(keepsLabel({ annotationType: 'label' })).toBe(true);
    expect(keepsLabel({ shape: 'text' })).toBe(true);
    expect(keepsLabel({ label: 'x' })).toBe(false);
    const comment = toCyNode('c', annotationNode('add_comment_box', 'Two words'), { showLabels: false });
    expect(comment.data).toMatchObject({ label: 'Two words', boxed: 1, fontSize: 14, fontColor: '#4d3b00', borderPx: 1.2 });
    expect(comment.data.boxWidth).toBeGreaterThan(comment.data.boxHeight);
    const label = toCyNode('l', annotationNode('add_label', 'Hi'), { showLabels: false });
    expect(label.data).toMatchObject({ label: 'Hi', textOnly: 1, fontFamily: 'Georgia', fontSize: 18 });
    // Clicked anywhere on its words (owner, 2026-12-04): sized to the text,
    // not a square of one letter.
    const long = toCyNode('l2', annotationNode('add_label', 'Suspicious cluster'), { showLabels: false });
    expect(long.data.textWidth).toBeGreaterThan(long.data.fontSize * 5);
    expect(long.data.textWidth).toBeGreaterThan(label.data.textWidth);
    expect(long.data.textHeight).toBeGreaterThanOrEqual(long.data.fontSize);
    const twoLines = toCyNode('l3', annotationNode('add_label', 'One\nTwo'), { showLabels: false });
    expect(twoLines.data.textHeight).toBeGreaterThan(long.data.textHeight);
    expect(toCyNode('o', annotationNode('add_ole_object', 'Doc')).data).toMatchObject({ imageOnly: 1, diameter: 50 });
    expect(toCyNode('n', { label: 'plain' }, { showLabels: false }).data.label).toBe('');
  });
});

describe('annotation boxes and attachments', () => {
  it('picks the box and its values per type', () => {
    expect(annotationBoxKind({ annotationType: 'text_block' })).toBe('note');
    expect(annotationBoxKind({ annotationType: 'generic' })).toBeNull();
    expect(annotationBoxValues({ annotationType: 'comment_box', label: 'L', note: 'N' })).toEqual({ title: 'Comment Box', label: 'L', note: 'N' });
    expect(annotationBoxValues({ annotationType: 'label', label: 'L', font: { color: 'red' } })).toEqual({ label: 'L', face: 'Georgia', size: 18, color: '#1f2d3d' });
    const local = toDateTimeLocalValue('2026-11-15T10:30:00.000Z');
    expect(local).toMatch(/^2026-11-15T\d\d:30$/);
    expect(annotationBoxValues({ annotationType: 'event_frame', eventDateTime: '2026-11-15T10:30:00.000Z', eventTypes: ['email'] })).toMatchObject({ datetime: local, types: ['email'] });
    expect(toDateTimeLocalValue('nonsense')).toBe('');
  });

  it('links: web and mail only (production also opened javascript:)', () => {
    expect(normalizeExternalLink('www.example.com/a')).toBe('https://www.example.com/a');
    expect(normalizeExternalLink('//cdn.example.com')).toBe('https://cdn.example.com/');
    expect(normalizeExternalLink('mailto:a@b.c')).toBe('mailto:a@b.c');
    expect(normalizeExternalLink('javascript:alert(1)')).toBe('');
    expect(normalizeExternalLink('')).toBe('');
  });

  it('previews image / audio / video from the type or the extension', () => {
    expect(attachmentPreviewKind('audio/mpeg', '')).toBe('audio');
    expect(attachmentPreviewKind('', 'https://x.org/clip.MP4?x=1')).toBe('video');
    expect(attachmentPreviewKind('', 'report.pdf')).toBe('');
    expect(attachmentPreview({ attachmentDataUrl: 'data:image/png;base64,AAA', attachmentName: 'a.png' })).toEqual({ kind: 'image', source: 'data:image/png;base64,AAA' });
    expect(attachmentPreview({ attachmentLink: 'example.com/p.jpg' })).toEqual({ kind: 'image', source: 'https://example.com/p.jpg' });
    expect(attachmentPreview({ attachmentLink: 'javascript:alert(1)//.png' })).toBeNull();
  });

  it('opens the file first, else the link', () => {
    const clicks = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() { clicks.push({ href: this.href, download: this.download }); });
    expect(hasAttachment({})).toBe(false);
    expect(openAttachment({})).toBe(false);
    expect(openAttachment({ attachmentDataUrl: 'data:text/plain;base64,QQ==', attachmentName: 'a.txt', attachmentLink: 'x.org' })).toBe(true);
    expect(clicks[0]).toEqual({ href: 'data:text/plain;base64,QQ==', download: 'a.txt' });
    expect(openAttachment({ attachmentLink: 'x.org' })).toBe(true);
    expect(clicks[1].href).toBe('https://x.org/');
  });
});

describe('the event frame’s box', () => {
  it('gives every field, a frame made before them reading as confirmed and empty', async () => {
    const { annotationBoxValues, eventDurationText } = await import('./graphAnnotations.js');
    expect(annotationBoxValues({ annotationType: 'event_frame', label: 'Old' })).toMatchObject({ endDatetime: '', place: '', status: 'confirmed', source: '', description: '' });
    expect(annotationBoxValues({ annotationType: 'event_frame', eventPlace: 'Bole', eventStatus: 'probable', eventSource: 'Case 12', eventDescription: 'Seen twice' }))
      .toMatchObject({ place: 'Bole', status: 'probable', source: 'Case 12', description: 'Seen twice' });
    expect(eventDurationText('2026-11-06T10:00', '2026-11-08T13:00')).toBe('2 days 3 hours');
    expect(eventDurationText('2026-11-06T10:00', '2026-11-06T10:01')).toBe('1 minute');
    expect(eventDurationText('2026-11-06T10:00', '2026-11-05T10:00')).toBe('');
    expect(eventDurationText('2026-11-06T10:00', '')).toBe('');
  });

  it('has many event types, each in a group, with a picture, and draws a frame as its first known type', async () => {
    const { EVENT_GROUPS, EVENT_TYPES, EVENT_TYPE_ICONS, annotationBoxValues, eventColourName, eventIconDataUri, eventTypeOf } = await import('./graphAnnotations.js');
    expect(EVENT_TYPES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(EVENT_TYPES.map((type) => type.value)).size).toBe(EVENT_TYPES.length);
    EVENT_TYPES.forEach((type) => {
      expect(EVENT_GROUPS.some((group) => group.id === type.group)).toBe(true);
      expect(EVENT_TYPE_ICONS[type.value]).toMatch(/^M/);
    });
    // Production's six are still there.
    expect(['meeting', 'calling', 'email', 'payment', 'travel', 'surveillance'].every((value) => EVENT_TYPES.some((type) => type.value === value))).toBe(true);
    expect(eventTypeOf({ eventTypes: ['unknown', 'transfer', 'meeting'] })).toMatchObject({ value: 'meeting', group: 'communication' });
    expect(eventTypeOf({ eventTypes: [] })).toBeNull();
    expect(eventColourName('money')).toBe('timelineEventMoney');
    expect(eventColourName('')).toBe('timelineEvent');
    expect(eventIconDataUri('email', 'rgb(1, 2, 3)')).toMatch(/^data:image\/svg\+xml;utf8,/);
    expect(annotationBoxValues({ annotationType: 'event_frame', eventEntities: [3, 'A'] }).entities).toEqual(['3', 'A']);
  });
});

describe('the attached document icon (polished 2026-12-08)', () => {
  it('is a tinted page with a folded corner and lines; one saved with the old icon is drawn as the new, in its colour', async () => {
    const { modernDocumentIcon } = await import('./graphAnnotations.js');
    const { toCyNode } = await import('./graphElements.js');
    const svg = decodeURIComponent(documentIconDataUri('#d5e1ec').split(',')[1]);
    expect(svg).toContain('fill-opacity=".12"');
    expect(svg).toContain('stroke="#d5e1ec"');
    expect(decodeURIComponent(documentIconDataUri('"><script>').split(',')[1])).toContain('stroke="#4f6c86"');
    const old = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="#d5e1ec" d="M19.5 3h0.5l6 7v18.009c0 1.093-0.894 1.991-1.997 1.991h-15.005c-1.107 0-1.997-0.899-1.997-2.007v-22.985c0-1.109 0.897-2.007 2.003-2.007h10.497zM19 4h-10.004c-0.55 0-0.996 0.455-0.996 0.995v23.009c0 0.55 0.455 0.995 1 0.995h15c0.552 0 1-0.445 1-0.993v-17.007h-4.002c-1.103 0-1.998-0.887-1.998-2.006v-4.994zM20 4.5v4.491c0 0.557 0.451 1.009 0.997 1.009h3.703l-4.7-5.5z"/></svg>')}`;
    expect(modernDocumentIcon(old)).toBe(documentIconDataUri('#d5e1ec'));
    expect(modernDocumentIcon('/icons/x.svg')).toBe('/icons/x.svg');
    expect(toCyNode('o', { annotationType: 'ole_object', shape: 'image', image: old, label: 'Deed' }).data.image).toBe(documentIconDataUri('#d5e1ec'));
  });
});
