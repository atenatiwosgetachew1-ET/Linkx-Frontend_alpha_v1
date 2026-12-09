// Drawing the shapes and images (lib/graphAreas.js; owner, 2026-12-07).
//
// Cytoscape keeps them as nodes (so they are selected, dragged, laid over
// and under, and measured like anything else) but does not draw them: its
// GPU drawing keeps every element as a small picture (about 230 pixels
// tall) and stretches it, which blurs anything large. They are drawn here
// instead, as outlines and pictures at the size they have on screen, the
// same in standard and GPU drawing, on the screen (GraphAreaLayer) and in
// pictures of the graph (graphPicture).
import { areaShape } from './graphAreas.js';
import { MARKER_STYLES, NODE_BORDER_PX, NODE_BORDER_SELECTED_PX } from './graphElements.js';

const FONT = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const MIN_TITLE_PX = 5;
const KEPT_PICTURES = 24;

// The pictures of the images, loaded once each: src -> { image, ready }.
const pictures = new Map();
const listeners = new Set();
// Told when a picture has loaded and can be drawn. -> unsubscribe
export const onAreaPicture = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const pictureOf = (src) => {
  let entry = pictures.get(src);
  if (!entry) {
    if (typeof Image === 'undefined') return null;
    if (pictures.size >= KEPT_PICTURES) pictures.delete(pictures.keys().next().value);
    const image = new Image();
    entry = { image, ready: false };
    pictures.set(src, entry);
    image.onload = () => {
      entry.ready = true;
      listeners.forEach((listener) => listener());
    };
    image.src = src;
  }
  return entry.ready ? entry.image : null;
};

// The outline of `shape` in the box x, y, w, h, as the context's path.
export const traceArea = (ctx, shape, x, y, w, h) => {
  const entry = areaShape(shape);
  const corner = Math.min(w, h) * 0.07;
  ctx.beginPath();
  if (entry.points) {
    const points = entry.points.map(([px, py]) => [x + px * w, y + py * h]);
    if (entry.round) {
      // From the middle of the last side, round each corner in turn.
      const last = points[points.length - 1];
      ctx.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
      points.forEach((point, index) => {
        const next = points[(index + 1) % points.length];
        ctx.arcTo(point[0], point[1], next[0], next[1], corner);
      });
    } else {
      points.forEach((point, index) => (index ? ctx.lineTo(point[0], point[1]) : ctx.moveTo(point[0], point[1])));
    }
    ctx.closePath();
  } else if (entry.value === 'ellipse') {
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (entry.value === 'square') {
    ctx.rect(x, y, w, h);
  } else {
    ctx.moveTo(x + corner, y);
    ctx.arcTo(x + w, y, x + w, y + h, corner);
    ctx.arcTo(x + w, y + h, x, y + h, corner);
    ctx.arcTo(x, y + h, x, y, corner);
    ctx.arcTo(x, y, x + w, y, corner);
    ctx.closePath();
  }
};

// Draws the shapes and images of one layer ('back' | 'front'), the furthest
// first. nodes: Cytoscape nodes with data `area`; toPx: a graph point to
// the context's pixels; unit: pixels per graph unit; theme: areaFill,
// areaBorder, areaTitle, selected; clip: { width, height } of the context;
// pixel: how many of the context's pixels a screen pixel is (a picture is
// drawn larger). The border is an entity's: as thin on screen at any zoom.
export const drawAreas = (ctx, nodes, { layer, toPx, unit, theme = {}, clip = null, pixel = 1 }) => {
  const mine = nodes.filter((node) => (node.data('layer') === 'front' ? 'front' : 'back') === layer);
  if (!mine.length) return;
  mine.sort((a, b) => (a.data('z') || 0) - (b.data('z') || 0));
  ctx.save();
  mine.forEach((node) => {
    const data = node.data();
    if (data.visualGroupHidden) return;
    const centre = toPx(node.position());
    const w = data.areaWidth * unit;
    const h = data.areaHeight * unit;
    const x = centre.x - w / 2;
    const y = centre.y - h / 2;
    if (clip && (x > clip.width || y > clip.height || x + w < 0 || y + h < 0)) return;
    const selected = node.selected();
    // Flagged (an alert, a path…): its own outline in the flag's colour,
    // with a soft glow; being selected shows over it.
    const flag = !selected && MARKER_STYLES[data.marker];
    const line = (selected || flag ? NODE_BORDER_SELECTED_PX : NODE_BORDER_PX) * pixel;
    const glow = (on) => {
      ctx.shadowColor = on && flag ? flag.glow : 'transparent';
      ctx.shadowBlur = on && flag ? 8 * pixel : 0;
    };
    if (data.area === 'image') {
      const picture = data.areaSrc ? pictureOf(data.areaSrc) : null;
      if (picture) {
        ctx.globalAlpha = data.areaOpacity;
        ctx.drawImage(picture, x, y, w, h);
        ctx.globalAlpha = 1;
      }
      // Its frame while selected, or while its picture is not there yet.
      if (selected || flag || !picture) {
        ctx.lineWidth = line;
        ctx.strokeStyle = selected ? theme.selected : flag ? flag.border : theme.areaBorder;
        glow(true);
        ctx.strokeRect(x, y, w, h);
        glow(false);
      }
      return;
    }
    traceArea(ctx, data.areaShape, x, y, w, h);
    if (data.areaOpacity > 0) {
      ctx.globalAlpha = data.areaOpacity;
      ctx.fillStyle = data.fill || theme.areaFill;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = line;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = selected ? theme.selected : flag ? flag.border : data.border || theme.areaBorder;
    if (data.visualGroupMembers) ctx.setLineDash([5 * pixel, 3 * pixel]);
    glow(true);
    ctx.stroke();
    glow(false);
    if (data.visualGroupMembers) ctx.setLineDash([]);
    const size = (data.fontSize || 14) * unit;
    if (data.areaTitle && size >= MIN_TITLE_PX) {
      ctx.font = `${size}px ${data.fontFamily || FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = data.fontColor || theme.areaTitle;
      ctx.fillText(data.areaTitle, centre.x, y + 8 * unit, Math.max(1, w - 16 * unit));
    }
  });
  ctx.restore();
};
