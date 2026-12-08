// A picture of a Cytoscape graph as a data URL.
//
// Cytoscape ignores maxWidth / maxHeight when a scale is given, so a large
// graph drawn whole at 2x asked the browser for a canvas beyond its limits and
// got the empty "data:," back (the report then failed: "addImage does not
// support files of type 'UNKNOWN'"). The scale is worked out here instead.

import { drawEdgeSubTexts } from './edgeSubText.js';
import { drawAreas } from './graphAreaDrawing.js';
import { drawGeoHalos } from './graphGeo.js';
import { drawTimelineChart } from './graphTimelineChart.js';
import { drawEventTies, eventTieNodes, tieEntityOf } from './graphEventTies.js';

const isPicture = (url) => /^data:image\/(png|jpeg);base64,[\w+/]{16}/.test(url || '');

// Pixels per graph unit for the whole graph, the longer side within maxSide.
// The current view keeps its scale exactly (Take a snap draws cards on it).
export const pictureScale = (cy, { full = false, scale = 2, maxSide = 8000 } = {}) => {
  if (!full) return scale;
  const box = cy.elements().boundingBox();
  return Math.min(scale, maxSide / Math.max(box.w || 1, box.h || 1, 1));
};

// The picture with what Cytoscape does not draw: the link sub texts
// (lib/edgeSubText.js) and the shapes and images (lib/graphAreaDrawing.js),
// behind the graph and over it. It is Cytoscape's own picture canvas, which
// png() / jpg() only encode, with the same placing as it uses (the whole
// graph from its bounding box, the view from its zoom and pan). null when
// there is nothing to add or that canvas cannot be had; the plain picture
// is used then.
const pictureWithExtras = (cy, options, format, { subText, areas, geo, timeline }) => {
  const edges = subText ? cy.edges('[sub]') : cy.collection();
  const areaNodes = areas ? cy.nodes('[area]').toArray() : [];
  const renderer = cy.renderer?.();
  // The geo location halos of the selected entities (lib/graphGeo.js).
  const located = geo ? cy.nodes(':selected[geo]').toArray() : [];
  // The event frames' ties to the entities they involve (lib/graphEventTies.js;
  // the timeline chart says it with its markers).
  const tied = areas && !timeline ? eventTieNodes(cy) : [];
  if ((edges.empty() && !areaNodes.length && !located.length && !timeline && !tied.length) || typeof renderer?.bufferCanvasImage !== 'function') return null;
  // The background goes in last, under the shapes and images at the back.
  const canvas = renderer.bufferCanvasImage({ ...options, bg: undefined });
  const ctx = canvas?.getContext?.('2d');
  if (!ctx || !canvas.width || !canvas.height) return null;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const size = options.scale;
  const box = options.full ? cy.elements().boundingBox() : null;
  const zoom = cy.zoom();
  const pan = cy.pan();
  const placing = {
    toPx: box
      ? (point) => ({ x: (point.x - box.x1) * size, y: (point.y - box.y1) * size })
      : (point) => ({ x: (point.x * zoom + pan.x) * size, y: (point.y * zoom + pan.y) * size }),
    unit: box ? size : size * zoom,
    clip: { width: canvas.width, height: canvas.height },
  };
  // Line widths as Cytoscape draws the entities' in the picture.
  const pixel = box ? size / zoom : size;
  // Nothing is drawn as selected in a picture.
  const theme = { ...areas, selected: areas?.areaBorder };
  ctx.globalCompositeOperation = 'source-over';
  if (areaNodes.length) drawAreas(ctx, areaNodes, { ...placing, layer: 'front', theme, pixel });
  if (!edges.empty()) drawEdgeSubTexts(ctx, edges.toArray(), { ...placing, size: subText.size, color: subText.color, gap: subText.gap });
  if (areaNodes.length || located.length || timeline || tied.length) {
    // Behind the graph: drawn on a canvas of its own (the nearest last),
    // then put under what is there.
    const back = document.createElement('canvas');
    back.width = canvas.width;
    back.height = canvas.height;
    const backCtx = back.getContext('2d');
    if (backCtx) {
      if (areaNodes.length) drawAreas(backCtx, areaNodes, { ...placing, layer: 'back', theme, pixel });
      // At full strength: a picture has no pointer to bring them out.
      if (located.length) drawGeoHalos(backCtx, located, { ...placing, theme: geo.theme, spanKm: geo.span, pixel, fullStrength: true });
      if (tied.length) drawEventTies(backCtx, tied, { ...placing, pixel, theme: areas, entityOf: tieEntityOf(cy) });
      // The timeline chart's lines and scale (lib/graphTimelineChart.js),
      // the scale along the top of the picture.
      if (timeline) {
        drawTimelineChart(backCtx, timeline.plan, {
          ...placing,
          pixel,
          theme: timeline.theme,
          rowY: (id) => {
            const node = cy.getElementById(id);
            return node.nonempty() ? node.position('y') : null;
          },
        });
      }
      ctx.globalCompositeOperation = 'destination-over';
      ctx.drawImage(back, 0, 0);
    }
  }
  if (options.bg) {
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = options.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.globalCompositeOperation = 'source-over';
  return format === 'jpg' ? canvas.toDataURL('image/jpeg', 0.9) : canvas.toDataURL('image/png');
};

// null when the browser cannot make one, even smaller.
// subText: { color, size } draws the link sub texts on the picture; areas:
// the graph's theme (areaFill, areaBorder, areaTitle) draws the shapes and
// images; geo: { theme, span } the geo location halos of the selected
// entities; timeline: { theme, plan } the timeline chart's lines and scale.
export const graphPicture = (cy, { full = false, scale = 2, maxSide = 8000, format = 'png', bg = '#ffffff', subText = null, areas = null, geo = null, timeline = null } = {}) => {
  let size = pictureScale(cy, { full, scale, maxSide });
  for (let attempt = 0; attempt < (full ? 3 : 1); attempt += 1, size /= 2) {
    try {
      // maxWidth only keeps the screen's pixel ratio out of it.
      const options = { output: 'base64uri', bg, full, scale: size, maxWidth: maxSide, maxHeight: maxSide };
      if (subText || areas || geo || timeline) {
        let url = null;
        try {
          url = pictureWithExtras(cy, options, format, { subText, areas, geo, timeline });
        } catch { /* the plain picture below */ }
        if (isPicture(url)) return url;
      }
      const url = format === 'jpg' ? cy.jpg({ ...options, quality: 0.9 }) : cy.png(options);
      if (isPicture(url)) return url;
    } catch { /* tried smaller */ }
  }
  return null;
};
