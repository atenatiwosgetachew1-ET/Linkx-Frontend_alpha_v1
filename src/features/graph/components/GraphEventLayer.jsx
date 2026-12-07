import React, { useEffect, useRef } from 'react';

import { drawEventTies, eventTieNodes, tieEntityOf } from '../lib/graphEventTies.js';

// The event frames' ties to the entities they involve
// (lib/graphEventTies.js): a canvas behind the graph that takes no pointer
// events. Redrawn with the graph and when the view, a place, the selection
// or what a frame involves changes; once per frame.
//
// cy: the Cytoscape instance; themeRef: the canvas's resolved theme.
export default function GraphEventLayer({ cy, themeRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cy) return undefined;
    let frame = 0;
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
      const frames = eventTieNodes(cy);
      if (!frames.length) return;
      const zoom = cy.zoom();
      const pan = cy.pan();
      drawEventTies(ctx, frames, {
        entityOf: tieEntityOf(cy),
        toPx: (point) => ({ x: point.x * zoom + pan.x, y: point.y * zoom + pan.y }),
        unit: zoom,
        theme: themeRef.current || {},
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const drawNow = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    cy.on('render', drawNow);
    cy.on('viewport resize add remove', schedule);
    cy.on('position select unselect data', 'node', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      if (!cy.destroyed()) {
        cy.off('render', drawNow);
        cy.off('viewport resize add remove', schedule);
        cy.off('position select unselect data', 'node', schedule);
      }
    };
  }, [cy, themeRef]);

  return <canvas ref={canvasRef} className="graph_canvas_overlay" aria-hidden="true" />;
}
