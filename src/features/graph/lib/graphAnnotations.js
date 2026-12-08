// Annotations (G3.3), ported from production graphs_adjuster.js GA:938-987
// (OLE icon and theme), GA:2497-2620 (font, event frame, attachments),
// GA:3000-3250 (createAnnotationNode and the Add handlers) and
// graphs_basic.html GB:1113-1200 (their adjust boxes), GB:1900-2090
// (date, event types, attachment preview).

// The Add prompts (production requestUserInput title / message / default).
export const ANNOTATION_PROMPTS = {
  add_label: { title: 'Add Label', label: 'Label text', value: 'Label' },
  add_comment_box: { title: 'Add Comment Box', label: 'Comment', value: 'New comment' },
  add_text_block: { title: 'Add Text Block', label: 'Text block', value: 'Analyst note' },
  add_event_frame: { title: 'Add Event Frame', label: 'Event frame title', value: 'Event Frame' },
  add_ole_object: { title: 'Add OLE Object', label: 'OLE object title', value: 'External Object' },
};
export const ANNOTATION_ACTIONS = new Set(Object.keys(ANNOTATION_PROMPTS));

export const FONT_FACES = ['Georgia', 'Times New Roman', 'Arial', 'Verdana', 'Courier New', 'Tahoma'];
// The kinds of event, in groups (each group has a colour of its own on the
// graph and the timeline chart). The first six are production's.
export const EVENT_GROUPS = Object.freeze([
  { id: 'communication', label: 'Communication' },
  { id: 'money', label: 'Money' },
  { id: 'movement', label: 'Movement' },
  { id: 'enforcement', label: 'Enforcement' },
  { id: 'records', label: 'Records' },
]);
export const EVENT_TYPES = Object.freeze([
  { value: 'meeting', label: 'Meeting', group: 'communication' },
  { value: 'calling', label: 'Calling', group: 'communication' },
  { value: 'email', label: 'Email', group: 'communication' },
  { value: 'message', label: 'Message', group: 'communication' },
  { value: 'interview', label: 'Interview', group: 'communication' },
  { value: 'payment', label: 'Payment', group: 'money' },
  { value: 'deposit', label: 'Cash deposit', group: 'money' },
  { value: 'withdrawal', label: 'Cash withdrawal', group: 'money' },
  { value: 'transfer', label: 'Transfer', group: 'money' },
  { value: 'loan', label: 'Loan', group: 'money' },
  { value: 'purchase', label: 'Purchase', group: 'money' },
  { value: 'sale', label: 'Sale', group: 'money' },
  { value: 'travel', label: 'Travel', group: 'movement' },
  { value: 'border', label: 'Border crossing', group: 'movement' },
  { value: 'shipment', label: 'Shipment', group: 'movement' },
  { value: 'surveillance', label: 'Surveillance', group: 'enforcement' },
  { value: 'arrest', label: 'Arrest', group: 'enforcement' },
  { value: 'seizure', label: 'Seizure or freeze', group: 'enforcement' },
  { value: 'court', label: 'Court', group: 'enforcement' },
  { value: 'report', label: 'Report filed', group: 'enforcement' },
  { value: 'account_opened', label: 'Account opened', group: 'records' },
  { value: 'account_closed', label: 'Account closed', group: 'records' },
  { value: 'registration', label: 'Registration', group: 'records' },
  { value: 'document', label: 'Document', group: 'records' },
  { value: 'online', label: 'Online activity', group: 'records' },
]);
// The first of a frame's types that is known: what it is drawn as.
export const eventTypeOf = (node) => {
  const types = Array.isArray(node?.eventTypes) ? node.eventTypes.map(String) : [];
  return EVENT_TYPES.find((type) => types.includes(type.value)) || null;
};
// Each type's small picture, as a path in a box from -6 to 6 around its
// middle, drawn as lines: the same in the Event Frame's box, on the frame
// on the graph and on its flag on the timeline chart. '' is an event of no
// named type (a flag).
const RING = 'M5.5 0a5.5 5.5 0 1 0 -11 0a5.5 5.5 0 1 0 11 0Z';
export const EVENT_TYPE_ICONS = Object.freeze({
  meeting: 'M-1 -2.5a2 2 0 1 0 -4 0a2 2 0 1 0 4 0Z M5 -2.5a2 2 0 1 0 -4 0a2 2 0 1 0 4 0Z M-6.2 5.5a3.2 3.2 0 0 1 6.4 0 M-0.2 5.5a3.2 3.2 0 0 1 6.4 0',
  calling: 'M-4.5 -5.5h2l1 2.6l-1.4 1.1a7 7 0 0 0 4.2 4.2l1.1 -1.4l2.6 1v2a1 1 0 0 1 -1 1A9.5 9.5 0 0 1 -5.5 -4.5a1 1 0 0 1 1 -1Z',
  email: 'M-5.5 -4h11v8h-11Z M-5.5 -4l5.5 4.8l5.5 -4.8',
  message: 'M-5.5 -4.5h11v7h-6l-3 3v-3h-2Z',
  interview: 'M-1.8 -3.7a1.8 1.8 0 0 1 3.6 0v3.4a1.8 1.8 0 0 1 -3.6 0Z M-4 -0.5a4 4 0 0 0 8 0 M0 3.5v2.5 M-2.5 6h5',
  payment: 'M5.2 0a5.2 5.2 0 1 0 -10.4 0a5.2 5.2 0 1 0 10.4 0Z M-2.4 -1.3h4.8 M-2.4 1.3h4.8',
  deposit: 'M0 -6v7 M-3 -2l3 3l3 -3 M-5.5 2v3.5h11v-3.5',
  withdrawal: 'M0 1v-7 M-3 -3l3 -3l3 3 M-5.5 2v3.5h11v-3.5',
  transfer: 'M-5.5 -2.5h10 M2 -5l2.5 2.5l-2.5 2.5 M5.5 2.5h-10 M-2 0l-2.5 2.5l2.5 2.5',
  loan: 'M-4.5 4.5l9 -9 M-2 -3.5a1.5 1.5 0 1 0 -3 0a1.5 1.5 0 1 0 3 0Z M5 3.5a1.5 1.5 0 1 0 -3 0a1.5 1.5 0 1 0 3 0Z',
  purchase: 'M-4.5 -2.5h9l-0.8 8h-7.4Z M-2.2 -2.5v-1a2.2 2.2 0 0 1 4.4 0v1',
  sale: 'M-5.5 -5.5h5.5l5.5 5.5l-5.5 5.5l-5.5 -5.5Z M-2 -3.2a0.6 0.6 0 1 0 -1.2 0a0.6 0.6 0 1 0 1.2 0Z',
  travel: 'M-5.5 -0.8l11 -4.2l-4.3 10.5l-1.8 -4.7Z M-0.6 0.8l6.1 -5.8',
  border: 'M-5.5 5.5v-9 M-5.5 -2.5h11v3h-11 M-2.5 -2.5l-3 3 M1.5 -2.5l-3 3 M5.5 -2.5l-3 3',
  shipment: 'M-5 -3l5 -2.5l5 2.5v6l-5 2.5l-5 -2.5Z M-5 -3l5 2.5l5 -2.5 M0 -0.5v6',
  surveillance: 'M-6 0q6 -6.5 12 0q-6 6.5 -12 0Z M1.8 0a1.8 1.8 0 1 0 -3.6 0a1.8 1.8 0 1 0 3.6 0Z',
  arrest: 'M0.5 0a3 3 0 1 0 -6 0a3 3 0 1 0 6 0Z M5.5 0a3 3 0 1 0 -6 0a3 3 0 1 0 6 0Z',
  seizure: 'M-4 -0.5h8v6h-8Z M-2.5 -0.5v-2a2.5 2.5 0 0 1 5 0v2',
  court: 'M0 -5.5v11 M-3 5.5h6 M-5 -3.5h10 M-5 -3.5l-1.5 4a1.6 1.6 0 0 0 3 0Z M5 -3.5l-1.5 4a1.6 1.6 0 0 0 3 0Z',
  report: 'M0 -5.5l6 10.5h-12Z M0 -1.5v3 M0 3.2v0.3',
  account_opened: `${RING} M0 -2.8v5.6 M-2.8 0h5.6`,
  account_closed: `${RING} M-2 -2l4 4 M2 -2l-4 4`,
  registration: 'M-5 5.5v-8l5 -3l5 3v8Z M-2 5.5v-3h4v3 M-2.5 -1.5h1 M1.5 -1.5h1',
  document: 'M-4 -5.5h5.5l2.5 2.5v8.5h-8Z M1.5 -5.5v2.5h2.5 M-2 0h4 M-2 2.5h4',
  online: `${RING} M-5.5 0h11 M0 -5.5c-3 3 -3 8 0 11 M0 -5.5c3 3 3 8 0 11`,
  '': 'M-3.5 5.5v-11l8 2.7l-8 2.8',
});
// A type's picture as an image in one colour (the frame on the graph).
const iconUris = new Map();
export const eventIconDataUri = (type, colour) => {
  const key = `${type}|${colour}`;
  if (!iconUris.has(key)) {
    const path = EVENT_TYPE_ICONS[type] || EVENT_TYPE_ICONS[''];
    iconUris.set(key, `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -7 14 14" width="56" height="56"><path d="${path}" fill="none" stroke="${colour}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`)}`);
  }
  return iconUris.get(key);
};
// The theme's colour of a group ('' or unknown: the plain event colour):
// the name it has in the canvas's theme (lib/graphTheme.js).
export const eventColourName = (group) => (EVENT_GROUPS.some((entry) => entry.id === group) ? `timelineEvent${group.charAt(0).toUpperCase()}${group.slice(1)}` : 'timelineEvent');
// An event frame's own colour ('#rrggbb'), '' when it takes its group's.
export const eventOwnColour = (node) => (/^#[0-9a-f]{6}$/i.test(String(node?.eventColour || '')) ? String(node.eventColour) : '');
// How sure the event is ('' on frames made before this was asked: confirmed).
export const EVENT_STATUSES = Object.freeze([
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'probable', label: 'Probable' },
  { value: 'unconfirmed', label: 'Unconfirmed' },
]);
export const eventStatusOf = (node) => (EVENT_STATUSES.some((status) => status.value === node?.eventStatus) ? node.eventStatus : 'confirmed');
// "2 days 3 hours" between two moments (anything Date reads); '' when
// either is missing or the end is not after the start.
export const eventDurationText = (from, to) => {
  const start = from ? new Date(from).getTime() : NaN;
  const end = to ? new Date(to).getTime() : NaN;
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return '';
  const minutes = Math.round((end - start) / 60000);
  const parts = [[Math.floor(minutes / 1440), 'day'], [Math.floor((minutes % 1440) / 60), 'hour'], [minutes % 60, 'minute']]
    .filter(([count]) => count)
    .slice(0, 2)
    .map(([count, name]) => `${count} ${name}${count === 1 ? '' : 's'}`);
  return parts.join(' ') || 'under a minute';
};

/* ── OLE object icon (GA:942 getDocumentOneIconDataUri) ─────────────── */

const DOCUMENT_PATH = 'M19.5 3h0.5l6 7v18.009c0 1.093-0.894 1.991-1.997 1.991h-15.005c-1.107 0-1.997-0.899-1.997-2.007v-22.985c0-1.109 0.897-2.007 2.003-2.007h10.497zM19 4h-10.004c-0.55 0-0.996 0.455-0.996 0.995v23.009c0 0.55 0.455 0.995 1 0.995h15c0.552 0 1-0.445 1-0.993v-17.007h-4.002c-1.103 0-1.998-0.887-1.998-2.006v-4.994zM20 4.5v4.491c0 0.557 0.451 1.009 0.997 1.009h3.703l-4.7-5.5z';
// Polished (owner, 2026-12-08): a rounded page with a soft tint, its
// corner folded and filled, and three lines of text, all in one colour.
const SVG_PREFIX = 'data:image/svg+xml;charset=UTF-8,';
const safeColour = (fill) => (/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(String(fill)) ? String(fill) : '#4f6c86');
export const documentIconDataUri = (fill = '#4f6c86') => {
  const colour = safeColour(fill);
  const line = `stroke="${colour}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" data-linkx="document-2">`
    + `<path d="M9.5 3H19l8 8v15.5A2.5 2.5 0 0 1 24.5 29h-15A2.5 2.5 0 0 1 7 26.5v-21A2.5 2.5 0 0 1 9.5 3Z" fill="${colour}" fill-opacity=".12" ${line}/>`
    + `<path d="M19 3v5.5a2.5 2.5 0 0 0 2.5 2.5H27Z" fill="${colour}" fill-opacity=".38" ${line}/>`
    + `<path d="M11.5 16.5h9M11.5 20.5h9M11.5 24.5h5.5" fill="none" ${line}/>`
    + '</svg>';
  return `${SVG_PREFIX}${encodeURIComponent(svg)}`;
};

// A document's icon as saved before the polish (the old outline): drawn
// as the new one, in its colour. Anything else is kept as it is.
export const modernDocumentIcon = (uri) => {
  const text = String(uri || '');
  if (!text.startsWith(SVG_PREFIX)) return text;
  let svg = '';
  try { svg = decodeURIComponent(text.slice(SVG_PREFIX.length)); } catch { return text; }
  if (!svg.includes(DOCUMENT_PATH)) return text;
  return documentIconDataUri(svg.match(/fill="([^"]+)"/)?.[1]);
};

// GA:949 getOleObjectThemeDefaults
export const oleThemeDefaults = (dark) => (dark
  ? { iconFill: '#d5e1ec', fontColor: '#a9bdd1', shadowColor: 'rgba(111, 139, 164, 0.34)', accentColor: '#8ca9c4' }
  : { iconFill: '#4f6c86', fontColor: '#2f4a63', shadowColor: 'rgba(79, 108, 134, 0.24)', accentColor: '#4f6c86' });

/* ── New annotation nodes (GA:3000 createAnnotationNode + handlers) ──── */

// Attributes of a new annotation; `text` is what the analyst typed, `dark`
// the theme when it was made (production picked colours then).
export const annotationNode = (action, text, { dark = false } = {}) => {
  const label = String(text);
  const build = ({ shape = 'box', image = '', color = { background: '#fffdf2', border: '#8b7d4f' }, font = { color: '#333333', size: 14 }, extra = {} }) => ({
    label,
    shape,
    ...(shape === 'image' ? { image } : {}),
    color,
    font,
    borderWidth: extra.borderWidth ?? (shape === 'image' ? 0 : 1.2),
    borderWidthSelected: extra.borderWidthSelected ?? (shape === 'image' ? 0 : 2),
    margin: extra.margin ?? 8,
    annotationType: extra.annotationType || 'generic',
    note: extra.note || '',
    ...extra,
  });
  if (action === 'add_label') {
    return build({ shape: 'text', font: { color: dark ? '#8fa4bd' : '#1f2d3d', size: 18, face: 'Georgia' }, extra: { annotationType: 'label' } });
  }
  if (action === 'add_comment_box') {
    return build({
      color: dark
        ? { background: 'rgba(34, 47, 60, 0.42)', border: 'rgba(137, 157, 178, 0.42)', hover: { background: 'rgba(46, 62, 78, 0.54)', border: 'rgba(154, 178, 201, 0.50)' }, highlight: { background: 'rgba(50, 67, 84, 0.58)', border: 'rgba(168, 191, 213, 0.56)' } }
        : { background: '#fff9e6', border: '#b8860b' },
      font: { color: dark ? '#c4d1dd' : '#4d3b00', size: 14 },
      extra: { annotationType: 'comment_box', note: label },
    });
  }
  if (action === 'add_text_block') {
    return build({
      color: dark
        ? { background: 'rgba(30, 42, 55, 0.40)', border: 'rgba(126, 151, 175, 0.40)', hover: { background: 'rgba(41, 57, 73, 0.52)', border: 'rgba(146, 172, 197, 0.48)' }, highlight: { background: 'rgba(44, 62, 79, 0.56)', border: 'rgba(162, 188, 212, 0.54)' } }
        : { background: '#f3f7ff', border: '#4a6fa5' },
      font: { color: dark ? '#c8d5e1' : '#1b3558', size: 13 },
      extra: { annotationType: 'text_block', note: label },
    });
  }
  if (action === 'add_event_frame') {
    return build({
      color: dark
        ? { background: 'rgba(24, 35, 46, 0.34)', border: 'rgba(121, 146, 170, 0.46)', hover: { background: 'rgba(33, 48, 62, 0.44)', border: 'rgba(145, 170, 194, 0.52)' }, highlight: { background: 'rgba(37, 53, 68, 0.50)', border: 'rgba(160, 185, 208, 0.58)' } }
        : { background: '#f8f8f8', border: '#555555' },
      font: { color: dark ? '#b8c9da' : '#333333', size: 13 },
      extra: { annotationType: 'event_frame', borderWidth: 2, dashes: [8, 4], eventDateTime: '', eventTypes: [] },
    });
  }
  if (action === 'add_ole_object') {
    // Production passed size / shadow beside createAnnotationNode's options,
    // which ignored them: the node took vis's image defaults.
    const theme = oleThemeDefaults(dark);
    return build({
      shape: 'image',
      image: documentIconDataUri(theme.iconFill),
      font: { color: theme.fontColor, size: 13, face: 'Georgia' },
      extra: {
        annotationType: 'ole_object',
        accentColor: theme.accentColor,
        attachmentLink: '',
        attachmentDataUrl: '',
        attachmentName: '',
        attachmentMime: '',
        attachmentAutoOpen: true,
      },
    });
  }
  return null;
};

// Production's OLE click (GB:2430): an object that lost its icon gets the
// document icon back, at size 34.
export const oleIconRepair = (node = {}, { dark = false } = {}) => (
  node.shape !== 'image' || !node.image
    ? { shape: 'image', image: documentIconDataUri(oleThemeDefaults(dark).iconFill), size: node.size || 34, borderWidth: 0, borderWidthSelected: 0 }
    : null
);

/* ── Theme lines (GA:3192 handleAddThemeLine) ───────────────────────── */

// Left to right, then top to bottom, then by id (numeric aware).
export const themeLineOrder = (ids, positionOf) => [...ids].sort((a, b) => {
  const pa = positionOf(a) || { x: 0, y: 0 };
  const pb = positionOf(b) || { x: 0, y: 0 };
  if (pa.x !== pb.x) return pa.x - pb.x;
  if (pa.y !== pb.y) return pa.y - pb.y;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
});

// The theme line edge (its look is also an edit, so it wins over any
// semantic styling, as production's edge options did).
export const themeLineEdge = () => ({
  label: 'Theme',
  width: 2,
  dashes: [8, 6],
  color: { color: '#6b7280', inherit: false },
  arrows: '',
  smooth: { type: 'curvedCW', roundness: 0.18 },
  physics: false,
  edge_kind: 'theme_line',
  __edits: { width: 2, dashes: [8, 6], color: '#6b7280', arrow: false, curve: 0.18 },
});

/* ── Annotation box values and helpers ──────────────────────────────── */

// GA:2607 shouldKeepNodeLabelVisible: annotations and text nodes always show
// their label, whatever "Show labels" says.
export const keepsLabel = (node) => Boolean(node && (node.annotationType || String(node.shape || '').toLowerCase() === 'text'));

export const annotationTypeOf = (node) => String(node?.annotationType || '').toLowerCase();
// The types with their own adjust box (others use the node box).
export const BOXED_ANNOTATIONS = new Set(['label', 'comment_box', 'text_block', 'event_frame', 'ole_object']);

// GB:1900 toDateTimeLocalValue (local time, minutes).
export const toDateTimeLocalValue = (raw) => {
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
export const fromDateTimeLocalValue = (value) => (value ? new Date(value).toISOString() : '');

// GA:2547 normalizeExternalLink, limited to web and mail links: production
// opened any scheme (javascript: included) in a new tab.
export const normalizeExternalLink = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    candidate = trimmed.startsWith('//') ? `https:${trimmed}` : `https://${trimmed.replace(/^\/+/, '')}`;
  }
  try {
    const url = new URL(candidate);
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};

// GB:1935 inferAttachmentPreviewKind
export const attachmentPreviewKind = (mime, reference) => {
  const type = String(mime || '').toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('audio/')) return 'audio';
  if (type.startsWith('video/')) return 'video';
  const ref = String(reference || '').toLowerCase().split(/[?#]/)[0];
  const ext = ref.includes('.') ? ref.split('.').pop() : '';
  if (['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg', 'avif'].includes(ext)) return 'image';
  if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'opus'].includes(ext)) return 'audio';
  if (['mp4', 'webm', 'mov', 'm4v', 'ogv', 'avi', 'mkv'].includes(ext)) return 'video';
  return '';
};

// Only data URLs of a media type are previewed or downloaded from a file.
const SAFE_DATA_URL = /^data:(image|audio|video|application|text)\/[\w.+-]+[;,]/i;

// What the object box previews: { kind, source } or null.
export const attachmentPreview = (node = {}) => {
  const dataUrl = String(node.attachmentDataUrl || '').trim();
  const link = String(node.attachmentLink || '').trim();
  const mime = node.attachmentMime;
  const name = String(node.attachmentName || '').trim();
  let source = '';
  let kind = '';
  if (dataUrl && SAFE_DATA_URL.test(dataUrl)) {
    source = dataUrl;
    kind = attachmentPreviewKind(mime, name || dataUrl);
  } else if (link) {
    source = normalizeExternalLink(link);
    kind = source && !source.startsWith('mailto:') ? attachmentPreviewKind(mime, source) : '';
  }
  return source && kind ? { kind, source } : null;
};

// GA:2540 nodeHasAttachment
export const hasAttachment = (node = {}) => Boolean(String(node.attachmentLink || '').trim() || String(node.attachmentDataUrl || '').trim());

// GA:2555-2595: the file first (downloaded), else the link (new tab).
// -> true when something was opened
export const openAttachment = (node = {}, { file = true, link = true } = {}) => {
  const open = (href, download) => {
    const anchor = document.createElement('a');
    anchor.href = href;
    if (download) anchor.download = download;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    return true;
  };
  const dataUrl = String(node.attachmentDataUrl || '').trim();
  if (file && dataUrl && SAFE_DATA_URL.test(dataUrl)) return open(dataUrl, String(node.attachmentName || 'attachment'));
  const href = link ? normalizeExternalLink(node.attachmentLink) : '';
  return href ? open(href) : false;
};

// Which box an annotation opens, and its fields (GB:2400-2447).
export const annotationBoxKind = (node) => ({
  label: 'label', comment_box: 'note', text_block: 'note', event_frame: 'event', ole_object: 'object',
}[annotationTypeOf(node)] || null);

export const annotationBoxValues = (node = {}) => {
  const kind = annotationBoxKind(node);
  const label = node.label == null ? '' : String(node.label);
  if (kind === 'label') {
    const color = String(node.font?.color || '');
    return { label, face: node.font?.face || 'Georgia', size: Number(node.font?.size) || 18, color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#1f2d3d' };
  }
  if (kind === 'note') return { title: annotationTypeOf(node) === 'comment_box' ? 'Comment Box' : 'Analyst Note', label, note: node.note == null ? '' : String(node.note) };
  if (kind === 'event') {
    const text = (value) => (value == null ? '' : String(value));
    return {
      label,
      datetime: toDateTimeLocalValue(node.eventDateTime),
      endDatetime: toDateTimeLocalValue(node.eventEndDateTime),
      types: Array.isArray(node.eventTypes) ? node.eventTypes.map(String) : [],
      // The entities it involves (none: all of them).
      entities: Array.isArray(node.eventEntities) ? node.eventEntities.map(String) : [],
      // Its own colour ('' : its group's), and what is attached to it.
      colour: eventOwnColour(node),
      link: text(node.attachmentLink),
      attachmentName: text(node.attachmentName),
      hasFile: Boolean(node.attachmentDataUrl),
      place: text(node.eventPlace),
      status: eventStatusOf(node),
      source: text(node.eventSource),
      description: text(node.eventDescription),
    };
  }
  if (kind === 'object') {
    return { label, link: String(node.attachmentLink || ''), name: String(node.attachmentName || ''), preview: attachmentPreview(node) };
  }
  return null;
};
