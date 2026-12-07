import React, { useEffect, useRef } from 'react';

import { drawAreas, onAreaPicture } from '../lib/graphAreaDrawing.js';

// One layer of the shapes and images (lib/graphAreaDrawing.js): a canvas
// of its own that takes no pointer events, behind the graph (layer 'back')
// or over it ('front'). Redrawn with the graph, and when the view, a shape
// or image, the selection or a loading picture changes; once per frame.
//
// cy: the Cytoscape instance; themeRef: the canvas's resolved theme.
export default function GraphAreaLayer({ cy, themeRef, layer }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cy) return undefined;
    let frame = 0;
    let areas = null; // found again after shapes or images come or go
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
      if (!areas) areas = cy.nodes('[area]').toArray();
      if (!areas.length) return;
      const zoom = cy.zoom();
      const pan = cy.pan();
      drawAreas(ctx, areas, {
        layer,
        toPx: (point) => ({ x: point.x * zoom + pan.x, y: point.y * zoom + pan.y }),
        unit: zoom,
        theme: themeRef.current || {},
        clip: { width, height },
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const drawNow = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const changed = () => {
      areas = null;
      schedule();
    };
    // Standard drawing announces each frame; GPU drawing announces none, so
    // what moves or changes a shape or image asks for a redraw too.
    cy.on('render', drawNow);
    cy.on('viewport resize', schedule);
    cy.on('position data select unselect', 'node[area]', schedule);
    cy.on('add remove', 'node', changed);
    const offPicture = onAreaPicture(schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      offPicture();
      if (!cy.destroyed()) {
        cy.off('render', drawNow);
        cy.off('viewport resize', schedule);
        cy.off('position data select unselect', 'node[area]', schedule);
        cy.off('add remove', 'node', changed);
      }
    };
  }, [cy, themeRef, layer]);

  return <canvas ref={canvasRef} className="graph_canvas_overlay" aria-hidden="true" />;
}
