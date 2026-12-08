// Info ▸ Overview (owner, 2026-12-08): the last selected entity close up,
// drawn by the right panel itself, not cut from the canvas: the entity in
// the middle with its look (colour, border, icon, label), and its direct
// links fanning out to its neighbours, links to one neighbour taken
// together (how many, which ways). Its links in the whole graph, whatever
// the window shows now.

import { annotationTypeOf, eventOwnColour, eventTypeOf } from './graphAnnotations.js';
import { areaTypeOf } from './graphAreas.js';
import { labelFor, toCyNode } from './graphElements.js';

export const OVERVIEW_MAX_NEIGHBOURS = 10;

// How a node is drawn, as the canvas draws it (toCyNode), for the panel:
//   figure: 'entity' (a shape: ellipse, box, diamond…, maybe an icon; a
//           box holds its label), 'image' (an icon alone), 'text' (words
//           alone: a label), 'box' (a note: words in a box), 'event' (an
//           event frame: its type's pill, or a broken box), 'object' (an
//           attached document: its icon), 'area' (a shape or an image of
//           the graph's own)
const lookOf = (id, node, { labels, iconMode }) => {
  const data = toCyNode(id, node, { showLabels: true, labels, iconMode, plainDot: true }).data;
  const annotation = annotationTypeOf(node);
  const area = areaTypeOf(node);
  const label = String(labelFor(node, labels) || (annotation || area ? '' : id));
  const figure = area ? 'area'
    : annotation === 'event_frame' ? 'event'
      : annotation === 'ole_object' ? 'object'
        : annotation === 'label' || data.textOnly ? 'text'
          : annotation ? 'box'
            : data.imageOnly ? 'image' : 'entity';
  const event = figure === 'event' ? eventTypeOf(node) : null;
  return {
    id: String(id),
    label,
    figure,
    shape: data.shape || 'ellipse',
    boxed: Boolean(data.boxed),
    fill: data.fill || '',
    border: data.border || '',
    image: data.image || '',
    plain: Boolean(data.plain),
    fontColor: data.fontColor || '',
    ...(event ? { eventType: event.value, eventGroup: event.group, eventColour: eventOwnColour(node) } : {}),
    ...(area ? {
      areaType: area,
      areaShape: data.areaShape || 'box',
      areaWidth: data.areaWidth,
      areaHeight: data.areaHeight,
      areaOpacity: data.areaOpacity,
      areaSrc: data.areaSrc || '',
    } : {}),
  };
};

// store, id -> { centre, neighbours: [{ ...look, out, in, tie }], more,
// links, ties } or null. kind: 'entity', 'area' (a shape or image),
// 'annotation' (a label, a note, an event frame, a document): any of them
// with its links. An event frame's ties to the entities it involves
// (lib/graphEventTies.js) are neighbours too, `tie` (not links).
export const overviewOf = (store, id, { labels = {}, iconMode = 'light', max = OVERVIEW_MAX_NEIGHBOURS } = {}) => {
  if (id == null) return null;
  const graph = store.graph();
  const key = String(id);
  if (!graph.hasNode(key)) return null;
  const node = graph.getNodeAttributes(key);
  const kind = areaTypeOf(node) ? 'area' : annotationTypeOf(node) ? 'annotation' : 'entity';
  const centre = { ...lookOf(key, node, { labels, iconMode }), kind };
  const byNeighbour = new Map();
  let links = 0;
  graph.forEachEdge(key, (edge, attributes, source, target) => {
    const other = source === key ? target : source;
    if (other === key) return;
    links += 1;
    const entry = byNeighbour.get(other) || { out: 0, in: 0 };
    if (source === key) entry.out += 1;
    else entry.in += 1;
    byNeighbour.set(other, entry);
  });
  // An event frame's involved entities that are on the graph.
  let ties = 0;
  if (annotationTypeOf(node) === 'event_frame' && Array.isArray(node.eventEntities)) {
    node.eventEntities.map(String).forEach((other) => {
      if (other === key || !graph.hasNode(other)) return;
      ties += 1;
      const entry = byNeighbour.get(other) || { out: 0, in: 0 };
      byNeighbour.set(other, { ...entry, tie: true });
    });
  }
  // The most linked first, then those it involves, then by name.
  const all = [...byNeighbour.entries()].map(([other, counts]) => ({ tie: false, ...lookOf(other, graph.getNodeAttributes(other), { labels, iconMode }), ...counts }))
    .sort((a, b) => (b.out + b.in) - (a.out + a.in) || Number(b.tie) - Number(a.tie) || a.label.localeCompare(b.label));
  return { centre, neighbours: all.slice(0, max), more: Math.max(0, all.length - max), links, ties };
};

// Where the neighbours sit around the middle of a width × height view: on
// an ellipse (a circle in the square view), the first at the top, then round clockwise.
export const overviewPlaces = (count, { width, height, margin }) => {
  const rx = width / 2 - margin;
  const ry = height / 2 - margin;
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + (index / Math.max(1, count)) * Math.PI * 2;
    return { x: width / 2 + rx * Math.cos(angle), y: height / 2 + ry * Math.sin(angle) };
  });
};
