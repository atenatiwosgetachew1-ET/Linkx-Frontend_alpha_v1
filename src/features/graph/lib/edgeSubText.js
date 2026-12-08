// Link sub text (owner, 2026-12-07): a second, smaller line under a link's
// label, e.g. its date and time.
//
// What it says: the link's own `subLabel` (typed in Customize), else the
// value of the graph's sub text property (Settings ▸ Edges): a chosen one,
// or "auto", the date property most of the view's links carry.
//
// Cytoscape draws every label of an element at one font size, so the sub
// text is drawn over the graph instead: on the canvas's overlay on screen
// (GraphCanvasOverlay) and onto the picture for snaps, prints and reports
// (graphPicture).

import { DATE_NAME, parseTimelineDate, timelineKeys } from './graphTimeline.js';

export const SUB_TEXT_AUTO = 'auto';
export const SUB_TEXT_OFF = 'off';
export const SUB_TEXT_MAX = 40;
// Cytoscape's edge label size here (graphElements: edge[label]) and the
// smallest sub text still drawn, in screen pixels.
export const EDGE_LABEL_SIZE = 10;
export const SUB_TEXT_MIN_PX = 5;
const LABEL_FONT = '"Helvetica Neue", Helvetica, sans-serif';

const pad = (value) => String(value).padStart(2, '0');
const DATE_TEXT = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/;

// A property's value as sub text: dates as "2026-03-04 14:22" (the time
// only when there is one), anything else as it is, shortened.
export const formatSubText = (value, key = '') => {
  if (value == null || value === '' || typeof value === 'object') return '';
  const text = String(value).trim();
  const written = DATE_TEXT.exec(text);
  if (written && parseTimelineDate(text) != null) return written[2] ? `${written[1]} ${written[2]}` : written[1];
  const ms = parseTimelineDate(value, { numeric: DATE_NAME.test(key) });
  if (ms != null) {
    const date = new Date(ms);
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    return date.getHours() || date.getMinutes() ? `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
  }
  return text.length > SUB_TEXT_MAX ? `${text.slice(0, SUB_TEXT_MAX - 1)}…` : text;
};

// The property the view's links take their sub text from ('' for none).
const autoKeys = new WeakMap(); // view.edgeIds -> key
export const subTextKey = (graph, view, setting = SUB_TEXT_AUTO) => {
  if (setting === SUB_TEXT_OFF) return '';
  if (setting && setting !== SUB_TEXT_AUTO) return setting;
  const edgeIds = view?.edgeIds || [];
  if (!edgeIds.length) return '';
  if (!autoKeys.has(edgeIds)) autoKeys.set(edgeIds, timelineKeys(graph, { nodeIds: [], edgeIds })[0]?.key || '');
  return autoKeys.get(edgeIds);
};

// One link's sub text. Its own wins, also with sub text switched off.
export const subTextOf = (edge, key = '') => {
  const own = edge?.subLabel == null ? '' : String(edge.subLabel).trim();
  if (own) return own.slice(0, SUB_TEXT_MAX);
  return key ? formatSubText(edge?.[key], key) : '';
};

// Draws the sub texts of the links that have one (data `sub`).
//   toPx({ x, y }) -> the picture's pixel for a graph point
//   unit: picture pixels per graph unit
//   size: the font size in graph units; color: a CSS colour
//   clip: { width, height } of what is seen (links outside are skipped)
//   gap: graph units between the label (its plate) and the sub text
export const SUB_TEXT_GAP = 5;
export const drawEdgeSubTexts = (ctx, edges, { toPx, unit, size = 8, color = '#555555', clip = null, gap = SUB_TEXT_GAP } = {}) => {
  const px = size * unit;
  if (!ctx || !edges?.length || px < SUB_TEXT_MIN_PX) return 0;
  ctx.save();
  ctx.font = `300 ${px}px ${LABEL_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.75;
  let drawn = 0;
  edges.forEach((edge) => {
    const text = edge.data('sub');
    if (!text || !edge.visible()) return;
    const middle = edge.midpoint();
    if (!middle || !Number.isFinite(middle.x) || !Number.isFinite(middle.y)) return;
    const at = toPx(middle);
    // Under the label when there is one, else on the link's middle.
    const y = at.y + (edge.data('label') ? (EDGE_LABEL_SIZE / 2 + gap + size / 2) * unit : 0);
    if (clip && (at.x < -80 || at.x > clip.width + 80 || y < -px || y > clip.height + px)) return;
    // Its own colour (Customize ▸ Link), else the theme's.
    ctx.fillStyle = edge.data('subColor') || color;
    ctx.fillText(text, at.x, y);
    drawn += 1;
  });
  ctx.restore();
  return drawn;
};
