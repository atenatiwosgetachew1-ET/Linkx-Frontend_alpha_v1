import { useEffect, useRef } from 'react';

import { gridGeometry, gridUnit, rulerLabel, rulerMarks } from '../lib/graphGrid.js';

// The grid lines behind the graph (toolbar ▸ On-graph components ▸ Grid
// lines). A plain layer under Cytoscape's canvases, so it is the same in
// standard and GPU mode; it follows the view without redrawing the graph.
// On screen only: snaps, prints and the report do not carry it.
// A small ruler runs along its top (owner, 2026-12-07): a tick at each fine
// line, and at each strong line how far it is from the graph's origin, in
// graph units.

// Draws the ruler for the view. Colours and the font come from the theme.
const drawRuler = (canvas, view, unitId) => {
  const context = canvas.getContext?.('2d');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!context || !width || !height) return;
  const ratio = globalThis.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const style = getComputedStyle(canvas);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.font = `${style.fontSize} ${style.fontFamily}`;
  context.textBaseline = 'top';
  context.fillStyle = style.color;
  context.strokeStyle = style.color;
  context.lineWidth = 1;
  context.beginPath();
  const { short } = gridUnit(unitId);
  rulerMarks(view, width, unitId).forEach((mark) => {
    const x = Math.round(mark.x) + 0.5;
    context.moveTo(x, height);
    context.lineTo(x, mark.major ? 0 : height - 4);
    // The unit is said once, at the origin.
    if (mark.major) context.fillText(`${rulerLabel(mark.value)}${short && mark.value === 0 ? ` ${short}` : ''}`, x + 3, 1);
  });
  context.stroke();
};

export default function GraphGrid({ cy, unit }) {
  const ref = useRef(null);
  const rulerRef = useRef(null);
  useEffect(() => {
    const layer = ref.current;
    if (!cy || !layer) return undefined;
    let frame = 0;
    const place = () => {
      frame = 0;
      if (cy.destroyed()) return;
      const view = { zoom: cy.zoom(), pan: cy.pan() };
      const grid = gridGeometry(view, unit);
      layer.style.setProperty('--graph-grid-cell', `${grid.cell}px`);
      layer.style.setProperty('--graph-grid-major', `${grid.major}px`);
      // The sub lines take their colour only while there is room for them.
      if (grid.sub) {
        layer.style.setProperty('--graph-grid-sub', `${grid.sub}px`);
        layer.style.setProperty('--graph-grid-sub-shown', 'var(--graph-grid-line-sub)');
      } else {
        layer.style.removeProperty('--graph-grid-sub-shown');
      }
      layer.style.setProperty('--graph-grid-x', `${grid.x}px`);
      layer.style.setProperty('--graph-grid-y', `${grid.y}px`);
      if (rulerRef.current) drawRuler(rulerRef.current, view, unit);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    place();
    cy.on('viewport resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      if (!cy.destroyed()) cy.removeListener('viewport resize', schedule);
    };
  }, [cy, unit]);
  return (
    <>
      <div ref={ref} className="graph_canvas_grid" aria-hidden="true" />
      <canvas ref={rulerRef} className="graph_canvas_ruler" aria-hidden="true" />
    </>
  );
}
