import React, { useEffect, useRef } from 'react';

import { cornerResize } from '../lib/graphAreas.js';

// The corner handles of a selected shape or image (lib/graphAreas.js;
// owner, 2026-12-07): four small squares over the graph, shown while one
// shape or image alone is selected. Dragging one resizes it, the opposite
// corner staying where it is. An image keeps its proportions and a shape
// does not; Shift turns that round. Escape while dragging puts it back.
//
// cy: the Cytoscape instance. onResize(id, { width, height, position }):
// once, when the handle is let go; until then only the drawing changes.
const CORNERS = [
  { sx: -1, sy: -1, name: 'top left' },
  { sx: 1, sy: -1, name: 'top right' },
  { sx: -1, sy: 1, name: 'bottom left' },
  { sx: 1, sy: 1, name: 'bottom right' },
];

export default function GraphAreaHandles({ cy, onResize }) {
  const layerRef = useRef(null);
  const onResizeRef = useRef(onResize);
  onResizeRef.current = onResize;

  useEffect(() => {
    const layer = layerRef.current;
    if (!cy || !layer) return undefined;
    const handles = [...layer.children];
    let frame = 0;
    let target = null; // the one selected shape or image
    let drag = null;
    // The selection is read again at the next frame, however many elements
    // changed since (a graph loading announces each one).
    let stale = true;

    const place = () => {
      frame = 0;
      if (cy.destroyed()) return;
      if (stale && !drag) {
        stale = false;
        const selected = cy.elements(':selected');
        target = selected.length === 1 && selected[0].isNode() && selected[0].data('area') && !selected[0].data('visualGroupMembers') ? selected[0] : null;
      }
      if (!target || target.removed()) {
        layer.hidden = true;
        return;
      }
      layer.hidden = false;
      const centre = target.renderedPosition();
      const zoom = cy.zoom();
      const halfW = (target.data('areaWidth') * zoom) / 2;
      const halfH = (target.data('areaHeight') * zoom) / 2;
      CORNERS.forEach((corner, index) => {
        handles[index].style.transform = `translate(${centre.x + corner.sx * halfW}px, ${centre.y + corner.sy * halfH}px)`;
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    const pick = () => {
      stale = true;
      schedule();
    };

    const show = (id, size) => {
      const node = cy.getElementById(id);
      if (node.empty()) return;
      node.data({ areaWidth: size.width, areaHeight: size.height, diameter: Math.min(size.width, size.height) });
      node.position(size.position);
      place();
    };
    const stop = (event, keep) => {
      if (!drag) return;
      const done = drag;
      drag = null;
      done.handle.releasePointerCapture?.(event?.pointerId ?? done.pointerId);
      document.removeEventListener('keydown', onKey, true);
      if (keep && done.last) onResizeRef.current?.(done.id, done.last);
      else show(done.id, done.from);
      pick();
    };
    function onKey(event) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      stop(null, false);
    }
    const downs = CORNERS.map((corner, index) => (event) => {
      if (event.button !== 0 || !target) return;
      event.preventDefault();
      event.stopPropagation();
      const handle = handles[index];
      handle.setPointerCapture?.(event.pointerId);
      const from = { width: target.data('areaWidth'), height: target.data('areaHeight'), position: { ...target.position() } };
      drag = { id: target.id(), handle, pointerId: event.pointerId, corner, from, image: target.data('area') === 'image', last: null };
      document.addEventListener('keydown', onKey, true);
    });
    const move = (event) => {
      if (!drag) return;
      const box = layer.getBoundingClientRect();
      const zoom = cy.zoom();
      const pan = cy.pan();
      const pointer = { x: (event.clientX - box.left - pan.x) / zoom, y: (event.clientY - box.top - pan.y) / zoom };
      drag.last = cornerResize(drag.from, drag.corner, pointer, { keepRatio: drag.image !== event.shiftKey });
      show(drag.id, drag.last);
    };
    const up = (event) => stop(event, true);
    const cancel = (event) => stop(event, false);

    handles.forEach((handle, index) => {
      handle.addEventListener('pointerdown', downs[index]);
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', cancel);
    });
    cy.on('select unselect add remove', pick);
    cy.on('viewport resize', schedule);
    cy.on('position data', 'node[area]', schedule);
    pick();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey, true);
      handles.forEach((handle, index) => {
        handle.removeEventListener('pointerdown', downs[index]);
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', cancel);
      });
      if (!cy.destroyed()) {
        cy.off('select unselect add remove', pick);
        cy.off('viewport resize', schedule);
        cy.off('position data', 'node[area]', schedule);
      }
    };
  }, [cy]);

  return (
    <div ref={layerRef} className="graph_area_handles" hidden>
      {CORNERS.map((corner) => (
        <span key={corner.name} className={`graph_area_handle${corner.sx === corner.sy ? ' is-nwse' : ' is-nesw'}`} title={`Drag to resize (${corner.name})`} />
      ))}
    </div>
  );
}
