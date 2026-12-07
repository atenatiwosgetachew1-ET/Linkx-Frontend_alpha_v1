import React, { useEffect, useRef } from 'react';

import { onGeoDetail } from '../lib/graphGeoDetail.js';
import { drawGeoHalos, easeStrength, GEO_MAX_HALOS, haloAt, loadWorldMap, worldMap } from '../lib/graphGeo.js';

// The geo location halos (lib/graphGeo.js): a canvas behind the graph that
// takes no pointer events, with a ring of map around entities that have
// coordinates. The outline map is fetched (from the app's own files) the
// first time a halo is due.
//
// cy: the Cytoscape instance; themeRef: the canvas's resolved theme;
// show: whose halo is drawn:
//   'selected': each selected entity's, faint until the pointer is over it;
//   'pointer': the one under the pointer's, at full strength. It stays while
//     the pointer is anywhere on the halo, and moves on with the pointer;
// Halos fade in, up and out (the theme's geoFade; at once for people who
// asked their system for less motion).
// spanKm: how much of the map a halo shows, across.
export default function GraphGeoLayer({ cy, themeRef, show = 'pointer', spanKm }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !cy) return undefined;
    let frame = 0;
    const following = show === 'pointer';
    // Whose halos: the selected entities with coordinates (read again when
    // null), or the one the pointer is on.
    let located = following ? [] : null;
    let hovered = null;
    let alive = true;
    let mapped = Boolean(worldMap());
    // Each halo's strength now (0-1), eased toward where it is going: in when
    // its entity is picked, up under the pointer, out when it is let go. A
    // halo on its way out is drawn until it is gone. id -> { node, value }
    const strengths = new Map();
    let drawnAt = 0;
    // This layer's halo pictures, and when the view last moved: a map is
    // drawn again only once the view has been still this long (while it
    // moves, the picture there is is stretched).
    const pictures = new Map();
    const SETTLE_MS = 160;
    let movedAt = 0;
    let settling = 0;
    const moved = () => {
      movedAt = performance.now();
      schedule();
    };
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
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
      if (!located) located = cy.nodes(':selected[geo]').toArray();
      if (!located.length) hovered = null;
      const theme = themeRef.current || {};
      const now = performance.now();
      // A frame's worth when nothing was moving; never a jump after a pause.
      const elapsed = drawnAt ? Math.min(64, now - drawnAt) : 16;
      const duration = still ? 0 : theme.geoFade ?? 260;
      const wanted = new Map(located.slice(0, GEO_MAX_HALOS).map((node) => [node.id(), node]));
      wanted.forEach((node, id) => {
        if (!strengths.has(id)) strengths.set(id, { node, value: 0 });
      });
      let moving = false;
      strengths.forEach((entry, id) => {
        const target = !wanted.has(id) || entry.node.removed() ? 0 : following || hovered === id ? 1 : theme.geoOpacity ?? 0.45;
        entry.value = entry.node.removed() ? 0 : easeStrength(entry.value, target, elapsed, duration);
        if (entry.value !== target) moving = true;
        else if (target === 0) strengths.delete(id);
      });
      drawnAt = moving ? now : 0;
      if (moving) schedule();
      if (!strengths.size) return;
      // The map, the first time a halo is due: drawn again once it is here.
      if (!mapped) {
        loadWorldMap().then((map) => {
          if (!alive || !map || mapped) return;
          mapped = true;
          schedule();
        });
      }
      const zoom = cy.zoom();
      const pan = cy.pan();
      // Those wanted first: past the most drawn at once, those leaving go.
      const shown = [...wanted.values(), ...[...strengths.values()].filter((entry) => !wanted.has(entry.node.id())).map((entry) => entry.node)];
      const settled = now - movedAt >= SETTLE_MS;
      const { stale } = drawGeoHalos(ctx, shown, {
        toPx: (point) => ({ x: point.x * zoom + pan.x, y: point.y * zoom + pan.y }),
        unit: zoom,
        theme,
        spanKm,
        strengthOf: (id) => strengths.get(id)?.value ?? 0,
        density: ratio,
        clip: { width, height },
        pictures,
        settled,
        budget: 1,
      });
      // A map still to be drawn: the next one next frame; those waiting for
      // the view to stop, once it has.
      clearTimeout(settling);
      if (stale && settled) schedule();
      else if (stale) settling = setTimeout(schedule, SETTLE_MS - (now - movedAt) + 1);
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const drawNow = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const changed = () => {
      if (following) located = located.filter((node) => node.inside() && node.data('geo'));
      else located = null;
      schedule();
    };
    // Following the pointer: onto an entity with a place, its halo; onto
    // one with none, no halo (the last one goes). Shapes and images are not
    // entities: over them nothing changes.
    const onOver = (event) => {
      const node = event.target;
      if (node.data('area')) return;
      const next = node.data('geo') ? [node] : [];
      if (next[0] === located[0]) return;
      located = next;
      schedule();
    };
    // Selected: over a halo, it shows at full strength. Following: off the
    // halo altogether, it goes.
    const onMove = (event) => {
      if (!located?.length) return;
      const next = haloAt(located, event.position, themeRef.current?.geoRadius || 170);
      if (following) {
        if (next !== null) return;
        located = [];
        schedule();
        return;
      }
      if (next === hovered) return;
      hovered = next;
      schedule();
    };
    const onLeave = () => {
      if (following ? !located.length : hovered === null) return;
      if (following) located = [];
      hovered = null;
      schedule();
    };
    const container = cy.container();
    cy.on('render', drawNow);
    cy.on('viewport', moved);
    cy.on('resize', schedule);
    cy.on('position', 'node[geo]', schedule);
    cy.on('select unselect add remove data', 'node', changed);
    cy.on('mousemove', onMove);
    if (following) cy.on('mouseover', 'node', onOver);
    container?.addEventListener('mouseleave', onLeave);
    // More of the detailed map has arrived: the halos are drawn with it.
    const offDetail = onGeoDetail(schedule);
    schedule();
    return () => {
      alive = false;
      offDetail();
      clearTimeout(settling);
      cancelAnimationFrame(frame);
      container?.removeEventListener('mouseleave', onLeave);
      if (!cy.destroyed()) {
        cy.off('render', drawNow);
        cy.off('viewport', moved);
        cy.off('resize', schedule);
        cy.off('position', 'node[geo]', schedule);
        cy.off('select unselect add remove data', 'node', changed);
        cy.off('mousemove', onMove);
        cy.off('mouseover', 'node', onOver);
      }
    };
  }, [cy, themeRef, show, spanKm]);

  return <canvas ref={canvasRef} className="graph_canvas_overlay" aria-hidden="true" />;
}
