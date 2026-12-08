import React, { useEffect, useRef } from 'react';

import { drawTimelineChart, formatEventDate } from '../lib/graphTimelineChart.js';

// The timeline chart's own parts (lib/graphTimelineChart.js), on canvases
// that take no pointer events:
//   layer 'back' (behind the graph): each entity's line and the marks of
//   the scale;
//   layer 'front' (over the graph): the scale along the top, the entities'
//   names kept at the left edge once the entities are out of sight, and the
//   dates of the link under the pointer and of the selected links.
// Redrawn with the graph and when the view changes; once per frame.
//
// cy: the Cytoscape instance; themeRef: the canvas's resolved theme;
// plan: timelineChartPlan().
export default function GraphTimelineLayer({ cy, themeRef, plan, layer = 'back' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cy || !plan) return undefined;
    const front = layer === 'front';
    let frame = 0;
    // The link under the pointer (front only).
    let pointed = null;
    const markOf = (edge) => {
      if (!edge || edge.removed()) return null;
      const x = plan.events.get(edge.id());
      if (x === undefined) return null;
      const ms = plan.dates.get(edge.id());
      return {
        x,
        y: Math.min(edge.source().position('y'), edge.target().position('y')),
        label: ms === undefined ? 'No date' : formatEventDate(ms),
      };
    };
    // The selected links, found again only when the selection changes (not
    // on every frame: a search of every link).
    let picked = null;
    const selectedEdges = () => {
      if (!picked) picked = cy.edges(':selected').toArray();
      return picked;
    };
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
      const zoom = cy.zoom();
      const pan = cy.pan();
      drawTimelineChart(ctx, plan, {
        part: layer,
        // Where the entity is drawn now (not yet, while the view is built).
        rowY: (id) => {
          const node = cy.getElementById(id);
          return node.nonempty() ? node.position('y') : null;
        },
        nameOf: (id) => cy.getElementById(id).data('label') || id,
        toPx: (point) => ({ x: point.x * zoom + pan.x, y: point.y * zoom + pan.y }),
        unit: zoom,
        clip: { width, height },
        isSelected: (id) => cy.getElementById(id).selected(),
        hover: front ? markOf(pointed) : null,
        // The selected links keep their dates.
        selected: front ? selectedEdges().filter((edge) => edge !== pointed).map(markOf).filter(Boolean) : [],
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
    const reselected = () => {
      picked = null;
      schedule();
    };
    const onOver = (event) => {
      pointed = event.target;
      schedule();
    };
    const onOut = () => {
      pointed = null;
      schedule();
    };
    cy.on('render', drawNow);
    cy.on('viewport resize add remove', schedule);
    cy.on('position', 'node', schedule);
    // A selected event frame's marker is stronger.
    cy.on('select unselect', 'node', schedule);
    if (front) {
      cy.on('mouseover', 'edge', onOver);
      cy.on('mouseout', 'edge', onOut);
      cy.on('select unselect add remove', 'edge', reselected);
    }
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      if (!cy.destroyed()) {
        cy.off('render', drawNow);
        cy.off('viewport resize add remove', schedule);
        cy.off('position', 'node', schedule);
        cy.off('select unselect', 'node', schedule);
        cy.off('mouseover', 'edge', onOver);
        cy.off('mouseout', 'edge', onOut);
        cy.off('select unselect add remove', 'edge', reselected);
      }
    };
  }, [cy, themeRef, plan, layer]);

  return <canvas ref={canvasRef} className="graph_canvas_overlay" aria-hidden="true" />;
}
