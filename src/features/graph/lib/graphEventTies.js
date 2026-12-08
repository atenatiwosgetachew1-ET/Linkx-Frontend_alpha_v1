// An event frame's ties to the entities it involves (owner, 2026-12-07):
// outside the timeline chart, where its marker and beads say it, a broken
// line runs from the frame to each of them and a ring goes round each, in
// the colour of the event's group. They are drawn by Linkx behind the
// graph, not links of the graph: nothing counts them, lays out by them or
// exports them as data.

import { eventColourName } from './graphAnnotations.js';

// The event frames of a drawn graph that involve entities (Cytoscape nodes
// with data `involves`, set by lib/graphElements.js).
export const eventTieNodes = (cy) => cy.nodes('[involves]').toArray();

// frames: eventTieNodes(cy); entityOf(id): that entity's node as
// { position: { x, y }, size, selected } or null when it is not drawn;
// toPx: a graph point to the context's pixels; unit: pixels per graph unit;
// pixel: the context's pixels per screen pixel; theme: timelineEvent and
// timelineEvent<Group>.
// A tie is stronger while its frame or its entity is selected.
export const drawEventTies = (ctx, frames, { entityOf, toPx, unit, pixel = 1, theme = {} }) => {
  ctx.save();
  ctx.lineCap = 'round';
  frames.forEach((frame) => {
    const from = toPx(frame.position());
    const colour = frame.data('eventColour') || theme[eventColourName(frame.data('eventGroup'))] || theme.timelineEvent;
    ctx.strokeStyle = colour;
    (frame.data('involves') || []).forEach((id) => {
      const entity = entityOf(id);
      if (!entity) return;
      const to = toPx(entity.position);
      const strong = frame.selected() || entity.selected;
      ctx.globalAlpha = strong ? 0.95 : 0.55;
      ctx.lineWidth = (strong ? 2.2 : 1.4) * pixel;
      ctx.setLineDash([6 * pixel, 5 * pixel]);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      // The ring round the entity, a little off it.
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(to.x, to.y, (entity.size / 2 + 5) * unit, 0, Math.PI * 2);
      ctx.stroke();
    });
  });
  ctx.restore();
};

// entityOf for a Cytoscape instance.
export const tieEntityOf = (cy) => (id) => {
  const node = cy.getElementById(String(id));
  if (node.empty() || !node.visible()) return null;
  return { position: node.position(), size: Math.max(node.width(), node.height()), selected: node.selected() };
};
