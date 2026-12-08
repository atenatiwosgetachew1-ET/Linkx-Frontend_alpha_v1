import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

import { drawEdgeSubTexts } from '../lib/edgeSubText.js';

// What is drawn over the graph, on a canvas of its own that takes no
// pointer events (owner, 2026-12-07):
//   - the link sub texts (lib/edgeSubText.js), redrawn whenever the graph
//     is drawn or something that places a link changes;
//   - the link being drawn by dragging from an entity that is not selected
//     (GraphCanvas): a line from it to the pointer, with an arrowhead.
//
// cy: the Cytoscape instance; themeRef: the canvas's resolved theme
// (subText, subTextSize, selected). ref.setLink({ from, at, over } | null).
const ARROW_PX = 9;

const drawLink = (ctx, cy, link, color) => {
  const from = cy.getElementById(String(link.from));
  if (from.empty()) return;
  const start = from.renderedPosition();
  // Onto the entity it would end at, else to the pointer.
  const target = link.over ? cy.getElementById(String(link.over)) : null;
  const end = target?.nonempty() ? target.renderedPosition() : link.at;
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  if (length < 2) return;
  const ux = (end.x - start.x) / length;
  const uy = (end.y - start.y) / length;
  // From the entity's edge to the other's edge (circles, near enough).
  const startGap = Math.min(length / 2, from.renderedWidth() / 2);
  const endGap = target?.nonempty() ? Math.min(length / 2, target.renderedWidth() / 2) : 0;
  const a = { x: start.x + ux * startGap, y: start.y + uy * startGap };
  const b = { x: end.x - ux * endGap, y: end.y - uy * endGap };
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.5;
  ctx.setLineDash(target?.nonempty() ? [] : [5, 4]);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.lineTo(b.x - ux * ARROW_PX - uy * ARROW_PX * 0.45, b.y - uy * ARROW_PX + ux * ARROW_PX * 0.45);
  ctx.lineTo(b.x - ux * ARROW_PX + uy * ARROW_PX * 0.45, b.y - uy * ARROW_PX - ux * ARROW_PX * 0.45);
  ctx.closePath();
  ctx.fill();
  if (target?.nonempty()) {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(end.x, end.y, target.renderedWidth() / 2 + 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
};

const GraphCanvasOverlay = forwardRef(function GraphCanvasOverlay({ cy, themeRef }, ref) {
  const canvasRef = useRef(null);
  const linkRef = useRef(null);
  const drawRef = useRef(() => {});

  useImperativeHandle(ref, () => ({
    setLink: (link) => {
      linkRef.current = link;
      drawRef.current();
    },
  }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cy) return undefined;
    let frame = 0;
    // The links with a sub text, found again after the elements change.
    let subs = null;
    const draw = () => {
      frame = 0;
      if (cy.destroyed()) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const theme = themeRef.current || {};
      if (!subs) subs = cy.edges('[sub]').toArray();
      if (subs.length) {
        const zoom = cy.zoom();
        const pan = cy.pan();
        drawEdgeSubTexts(ctx, subs, {
          toPx: (point) => ({ x: point.x * zoom + pan.x, y: point.y * zoom + pan.y }),
          unit: zoom,
          size: theme.subTextSize || 8,
          gap: theme.subTextGap,
          color: theme.subText || '#555555',
          clip: { width, height },
        });
      }
      if (linkRef.current?.at) drawLink(ctx, cy, linkRef.current, theme.selected || '#2563eb');
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    drawRef.current = schedule;
    // Standard drawing announces each frame it draws: the texts are drawn
    // with it. GPU drawing announces none, so what moves a link asks for a
    // redraw too: the view, a node's place (a drag, a layout, physics) and
    // the elements themselves. At most one drawing per frame either way.
    const drawNow = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const changed = () => {
      subs = null;
      schedule();
    };
    cy.on('render', drawNow);
    cy.on('viewport resize', schedule);
    cy.on('position data', 'node', schedule);
    cy.on('add remove data', 'edge', changed);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      drawRef.current = () => {};
      if (!cy.destroyed()) {
        cy.off('render', drawNow);
        cy.off('viewport resize', schedule);
        cy.off('position data', 'node', schedule);
        cy.off('add remove data', 'edge', changed);
      }
    };
  }, [cy, themeRef]);

  return <canvas ref={canvasRef} className="graph_canvas_overlay" aria-hidden="true" />;
});

export default GraphCanvasOverlay;
