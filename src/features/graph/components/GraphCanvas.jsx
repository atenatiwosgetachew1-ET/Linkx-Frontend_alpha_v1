import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { createGraph, releaseGraph } from '../lib/cytoscapeInstance.js';
import { graphPicture, pictureScale } from '../lib/graphPicture.js';
import { buildElements, buildStylesheet, edgeCurveFor } from '../lib/graphElements.js';
import { GRAPH_LIMITS, layoutSignatureOf } from '../lib/graphSettings.js';
import GraphEventLayer from './GraphEventLayer.jsx';
import { hideLinkLabelsWhileMoving } from '../lib/graphCanvasSpeed.js';
import GraphTimelineLayer from './GraphTimelineLayer.jsx';
import { TIMELINE_CHART } from '../lib/graphTimelineChart.js';
import { forgetLayoutOwner, requestLayout, startPhysics } from '../lib/layoutClient.js';
import { updateLinkRoutes } from '../lib/graphRouting.js';
import { bindVisualGroupDrag, fitVisualGroups } from '../lib/graphVisualGroups.js';
import { neighbourIndex, placeNear } from '../lib/layouts.js';
import { getNodeValue } from '../lib/graphModel.js';
import { nodeTypeOf } from '../lib/graphAnalysis.js';
import { RENDERERS } from '../lib/rendererPreference.js';
import { subscribeIconThemes } from '../lib/graphIcons.js';
import { readGraphTheme } from '../lib/graphTheme.js';
import { snapToGrid as nearestGridPoint } from '../lib/graphGrid.js';
import GraphAreaHandles from './GraphAreaHandles.jsx';
import GraphAreaLayer from './GraphAreaLayer.jsx';
import GraphGeoLayer from './GraphGeoLayer.jsx';
import GraphCanvasOverlay from './GraphCanvasOverlay.jsx';
import GraphGrid from './GraphGrid.jsx';
import GraphMinimap from './GraphMinimap.jsx';

// The only on-screen user of the rendering library (graph-chart-plan §3.2;
// lib/offscreenSnapshot.js draws report snapshots without a window).
// Cytoscape draws on canvas by default; WebGL is opt-in. Lessons from G0
// (§5.3): WebGL contexts are released explicitly on destroy, and a lost
// context hands the window back to canvas.

// Replaces an element's data. Cytoscape's data() only merges, so keys the
// new data no longer has (a cleared highlight, a title switched off) are
// removed explicitly.
const FIXED_DATA_KEYS = new Set(['id', 'source', 'target', 'parent']);
const syncData = (element, next) => {
  const stale = Object.keys(element.data()).filter((key) => !(key in next) && !FIXED_DATA_KEYS.has(key));
  if (stale.length) element.removeData(stale.join(' '));
  element.data(next);
};

const layoutInfo = (node, data, type, { layerMode, layerKey }) => {
  if (type === 'grouped') {
    return { group: layerMode === 'by_key' && layerKey ? getNodeValue(node, layerKey) : nodeTypeOf(node) };
  }
  const lines = String(data.label || '').split('\n');
  const labelWidth = lines.reduce((longest, line) => Math.max(longest, line.length * 9), 0);
  return {
    identity: node?.node_identity,
    layerValue: layerKey ? getNodeValue(node, layerKey) : undefined,
    width: Math.max(data.boxWidth || data.textWidth || data.diameter || 30, labelWidth),
    height: (data.boxHeight || data.textHeight || data.diameter || 30) + (labelWidth && !data.boxed && !data.textOnly ? lines.length * 20 + 5 : 0),
  };
};

// A click zooms in first when the node is drawn narrower than this, or a
// link is clicked below this zoom.
const FAR_NODE_PX = 14;
const FAR_EDGE_ZOOM = 0.6;
// The zoom such a click goes to.
const FAR_TAP_ZOOM = 0.5;

// The canvas as an image, on its own background colour.
const capture = (cy, { full, scale, maxSide, format, subText = null, areas = null, geo = null, timeline = null }) => {
  let element = cy.container();
  let background = '';
  while (element && (!background || background === 'transparent' || background === 'rgba(0, 0, 0, 0)')) {
    background = getComputedStyle(element).backgroundColor;
    element = element.parentElement;
  }
  return graphPicture(cy, { full, scale, maxSide, format, bg: background || '#ffffff', subText, areas, geo, timeline });
};

// Pointer travel before a drag from an entity counts as drawing a link.
const LINK_DRAG_PX = 6;

// A stable empty list (a default prop must not change every render).
const EMPTY_LIST = [];

function resizeCanvas(cy, sizeRef, fit = false) {
  cy.resize();
  const before = sizeRef.current;
  const width = cy.width();
  const height = cy.height();
  if (width && height && (before?.width !== width || before?.height !== height)) {
    if (fit && cy.elements().length) {
      cy.fit(undefined, 30);
    } else if (before?.width) {
      // Keep the same graph point at the centre when the canvas changes size.
      cy.panBy({ x: (width - before.width) / 2, y: (height - before.height) / 2 });
    }
  }
  sizeRef.current = { width, height };
}

const GraphCanvas = forwardRef(function GraphCanvas({ windowId, store, view, settings, renderer, isCdr, onRendererFailed, onLayoutState, onViewDrawn, onContextMenu, onNodeDoubleClick, onElementTap, tapZoomsTo, onEdgeSelection, onViewportChange, onEdgeDoubleClick, onCanvasDoubleClick, expandedLinks = EMPTY_LIST, onLinkDrag, linkByDrag = false, onAreaResize, onRecordVisualGroupMove, timelineChart = null, onTimelineReorder, showGrid = false, gridUnit = 'units', snapToGrid = false, showMinimap = true, showGlyphs = true, fitKey = '', autoFitOnResize = false, nodeDragging = true, preserveNativePixelRatio = false }, ref) {
  const containerRef = useRef(null);
  const cyRef = useRef(null);
  // The same instance as state, for the minimap (follows renderer switches).
  const [cyInstance, setCyInstance] = useState(null);
  // Read when a drag ends (the handlers are set once per renderer).
  const snapRef = useRef({ on: false, unit: 'units' });
  snapRef.current = { on: snapToGrid, unit: gridUnit };
  const themeRef = useRef(null);
  useEffect(() => () => forgetLayoutOwner(`${windowId}:selection`), [windowId]);
  const overlayRef = useRef(null);
  // Whether dragging from an entity that is not selected draws a link.
  // The geo halo setting, for pictures of the graph.
  const geoRef = useRef(settings.geo);
  geoRef.current = settings.geo;
  const linkByDragRef = useRef(linkByDrag);
  linkByDragRef.current = linkByDrag;
  const nodeDraggingRef = useRef(nodeDragging);
  nodeDraggingRef.current = nodeDragging;
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    if (nodeDragging) cy.nodes(':selected').grabify();
    else cy.nodes().ungrabify();
  }, [nodeDragging]);
  // The timeline chart while that layout is on (lib/graphTimelineChart.js):
  // read by the drag rules and by pictures of the graph; and the chart last
  // fitted to the view.
  const timelineRef = useRef(timelineChart);
  timelineRef.current = timelineChart;
  const timelineFittedRef = useRef('');
  // The selected nodes in the order they were selected (Link Nodes runs
  // from the first selected).
  const selectionOrderRef = useRef([]);
  const batchingSelection = useRef(false);
  const selectedInOrder = useCallback(() => {
    const cy = cyRef.current;
    if (!cy) return [];
    const now = cy.nodes(':selected').map((node) => node.id());
    const present = new Set(now);
    const kept = selectionOrderRef.current.filter((id) => present.has(id));
    const known = new Set(kept);
    selectionOrderRef.current = [...kept, ...now.filter((id) => !known.has(id))];
    return [...selectionOrderRef.current];
  }, []);
  const updateSelection = useCallback((update, order) => {
    const cy = cyRef.current;
    if (!cy) return;
    batchingSelection.current = true;
    try {
      cy.batch(() => update(cy));
    } finally {
      batchingSelection.current = false;
    }
    if (order) selectionOrderRef.current = order.map(String);
    store.setSelection(selectedInOrder());
  }, [selectedInOrder, store]);
  const needsFitRef = useRef(true);
  const curveRef = useRef('bezier');
  // The running physics simulation ({ stop, moveNode }) while physics is on.
  const physicsRef = useRef(null);
  // True once the drawn positions are physics-settled: a re-run (labels,
  // theme…) then continues from them without refitting the view.
  // Kept in the window's store, so a remount (docked <-> floating, docked
  // tab switch) neither re-stabilises nor refits.
  const physicsSettledRef = useRef(store.getUi('canvasPhysicsSettled', false));
  const setPhysicsSettled = useCallback((value) => {
    physicsSettledRef.current = value;
    store.setUi('canvasPhysicsSettled', value);
  }, [store]);
  // The largest zoom the next fit may reach (vis-network fitted up to 1; a
  // restored view that showed the whole graph refits up to its own zoom).
  const fitCapRef = useRef(1);
  // The canvas size last seen, so resizes keep the view's centre.
  const sizeRef = useRef(null);
  const tooltipRef = useRef(null);
  // Restyles for the current zoom (set by the renderer effect).
  const zoomStyleRef = useRef(() => {});
  // Bumped when a theme change or a recoloured icon needs the elements redrawn.
  const [themeVersion, setThemeVersion] = useState(0);
  useEffect(() => subscribeIconThemes(() => setThemeVersion((value) => value + 1)), []);
  const callbacksRef = useRef({});
  callbacksRef.current = { onRendererFailed, onLayoutState, onViewDrawn, onContextMenu, onNodeDoubleClick, onElementTap, tapZoomsTo, onEdgeSelection, onViewportChange, onEdgeDoubleClick, onCanvasDoubleClick, onLinkDrag, onTimelineReorder, onRecordVisualGroupMove };

  const visibleCount = view.nodeIds.length;
  // Many links weigh as many entities do (owner, 2026-12-08).
  const manyLinks = view.edgeIds.length > GRAPH_LIMITS.CANVAS_FAST_LINKS_ABOVE;
  const fast = renderer === RENDERERS.CANVAS && (visibleCount > GRAPH_LIMITS.CANVAS_FAST_ABOVE || manyLinks);
  const quietLabels = renderer === RENDERERS.CANVAS && manyLinks;
  const hideEdgesWhileMoving = renderer === RENDERERS.CANVAS && visibleCount > GRAPH_LIMITS.CANVAS_HIDE_EDGES_ABOVE;
  const curve = edgeCurveFor(visibleCount);
  curveRef.current = curve;

  useImperativeHandle(ref, () => ({
    // Fits the whole view, or the given node ids (production network.fit).
    fit: (ids) => {
      const cy = cyRef.current;
      if (!cy) return;
      const eles = ids?.length ? cy.collection(ids.map((id) => cy.getElementById(String(id))).filter((ele) => ele.nonempty())) : undefined;
      cy.animate({ fit: { eles, padding: 30 } }, { duration: 300 });
    },
    fitIfZoomedOut: () => {
      const cy = cyRef.current;
      if (!cy) return null;
      resizeCanvas(cy, sizeRef);
      const elements = cy.elements(':visible');
      if (!elements.length) return null;
      const fitted = cy.getFitViewport(elements, 30);
      const scale = cy.zoom();
      if (!fitted || scale >= fitted.zoom * 0.9) return null;
      const pan = cy.pan();
      const camera = {
        position: { x: (cy.width() / 2 - pan.x) / scale, y: (cy.height() / 2 - pan.y) / scale },
        scale,
      };
      cy.stop();
      cy.viewport(fitted);
      return camera;
    },
    // Centres one node at a zoom level (production network.focus, scale 1.2).
    focus: (id, scale = 1.2) => {
      const cy = cyRef.current;
      const node = cy?.getElementById(String(id));
      if (!node || node.empty()) return;
      cy.animate({ center: { eles: node }, zoom: scale }, { duration: 300 });
    },
    // Production saved views: the view's centre in graph coordinates and the
    // zoom (network.getViewPosition / getScale), and what is selected.
    getCamera: () => {
      const cy = cyRef.current;
      if (!cy) return null;
      const zoom = cy.zoom();
      const pan = cy.pan();
      return {
        position: { x: (cy.width() / 2 - pan.x) / zoom, y: (cy.height() / 2 - pan.y) / zoom },
        scale: zoom,
        selectedNodes: cy.nodes(':selected').map((node) => node.id()),
        selectedEdges: cy.edges(':selected').map((edge) => edge.id()),
      };
    },
    // Back to a camera the store kept ({ zoom, pan, width, height }): undo /
    // redo (owner, 2026-12-04). The same point stays in the middle when the
    // canvas size differs.
    setViewport: (saved) => {
      const cy = cyRef.current;
      if (!cy || !saved || !Number.isFinite(saved.zoom) || !saved.pan) return;
      const shift = saved.width && cy.width() ? { x: (cy.width() - saved.width) / 2, y: (cy.height() - saved.height) / 2 } : { x: 0, y: 0 };
      cy.animate({ zoom: saved.zoom, pan: { x: saved.pan.x + shift.x, y: saved.pan.y + shift.y } }, { duration: 250 });
    },
    // Production network.moveTo({ position, scale }).
    moveTo: ({ position, scale, duration = 280 }) => {
      const cy = cyRef.current;
      if (!cy || !position || !Number.isFinite(scale)) return;
      if (duration === 0) resizeCanvas(cy, sizeRef);
      const viewport = { zoom: scale, pan: { x: cy.width() / 2 - position.x * scale, y: cy.height() / 2 - position.y * scale } };
      if (duration === 0) {
        cy.stop();
        cy.viewport(viewport);
      } else {
        cy.animate(viewport, { duration });
      }
    },
    // What is selected now (production network.getSelectedNodes / Edges).
    selectedIds: ({ visibleOnly = false } = {}) => {
      const cy = cyRef.current;
      if (!cy) return { nodes: [], edges: [] };
      const nodes = selectedInOrder();
      return {
        nodes: visibleOnly ? nodes.filter((id) => cy.getElementById(id).visible()) : nodes,
        edges: cy.edges(visibleOnly ? ':selected:visible' : ':selected').map((edge) => edge.id()),
      };
    },
    // How an element is drawn now, from its render data (not the selection
    // highlight): the Customize popup's preview. null colours are the theme's.
    lookOf: (kind, id) => {
      const element = cyRef.current?.getElementById(String(id));
      if (!element || element.empty()) return null;
      const data = element.data();
      return kind === 'edge'
        ? { color: data.color || null, arrow: data.arrow !== 'none' }
        : { fill: data.fill || null, border: data.border || null };
    },
    // A PNG of the current view (production captureGraphSnapshot: the
    // canvas as drawn), on the canvas colour, at twice the screen size for
    // a sharp print. null while nothing is drawn. maxSide bounds the
    // longer side in pixels; format 'jpg' (quality 0.9) for a small file
    // (the report: a PNG of a large graph made a PDF of tens of MB).
    // nameOf(id): a label to draw each labelled node with in the picture
    // only (the graph report names entities by its chosen column); the
    // canvas's own labels are put back at once.
    snapshot: ({ full = false, scale = 2, maxSide = 8000, format = 'png', nameOf = null } = {}) => {
      const cy = cyRef.current;
      if (!cy || cy.nodes().empty()) return null;
      const restore = [];
      if (nameOf) {
        cy.batch(() => {
          cy.nodes().forEach((node) => {
            const label = node.data('label');
            if (!label) return;
            const name = nameOf(node.id());
            if (!name || name === label) return;
            restore.push([node, label]);
            node.data('label', name);
          });
        });
      }
      // Drawn smaller than on screen: widths follow the picture's scale, so
      // thin links do not vanish.
      const pictured = full ? pictureScale(cy, { full, scale, maxSide }) : scale;
      const restyled = full && pictured < cy.zoom();
      try {
        if (restyled) cy.style(buildStylesheet(themeRef.current, { curve: curveRef.current, zoom: pictured }));
        return capture(cy, { full, scale, maxSide, format, subText: themeRef.current ? { color: themeRef.current.subText, size: themeRef.current.subTextSize, gap: themeRef.current.subTextGap } : null, areas: themeRef.current, geo: themeRef.current && geoRef.current?.show === 'selected' ? { theme: themeRef.current, span: geoRef.current?.span } : null, timeline: themeRef.current && timelineRef.current ? { theme: themeRef.current, plan: timelineRef.current } : null });
      } finally {
        if (restyled) zoomStyleRef.current();
        if (restore.length) cy.batch(() => restore.forEach(([node, label]) => node.data('label', label)));
      }
    },

    // The canvas's element (what a snapshot is taken of; the snap reads the
    // profile cards over it relative to its box).
    container: () => cyRef.current?.container() || null,
    // Where a node is drawn on the canvas, in screen pixels from its top-left
    // (the snap draws a node's profile card beside it); null when not drawn.
    renderedPositionOf: (id) => {
      const cy = cyRef.current;
      const node = cy?.getElementById(String(id));
      if (!node || node.empty() || !node.visible()) return null;
      const { x, y } = node.renderedPosition();
      return { x, y };
    },
    // Replaces the selection (production network.selectNodes).
    select: (ids) => {
      updateSelection((cy) => {
        cy.elements(':selected').unselect();
        ids.forEach((id) => cy.getElementById(String(id)).select());
      }, ids);
    },
    selectAll: () => {
      updateSelection((cy) => {
        cy.elements(':selected:hidden').unselect();
        cy.elements(':visible').select();
      });
    },
    pasteObstacles: () => {
      const cy = cyRef.current;
      if (!cy) return [];
      const boxes = cy.nodes(':visible').map((node) => [
        node.id(), node.boundingBox({ includeLabels: true, includeOverlays: false }),
      ]);
      cy.edges(':visible').forEach((edge) => {
        if (!edge.data('label')) return;
        const box = edge.boundingBox({ includeEdges: false, includeLabels: true, includeOverlays: false });
        if (box.w > 0 && box.h > 0) boxes.push([edge.id(), box]);
      });
      return boxes;
    },
    revealPasted: (ids) => {
      const cy = cyRef.current;
      if (!cy) return;
      const nodes = cy.collection(ids.map((id) => cy.getElementById(id))).filter(':visible');
      if (nodes.empty()) return;
      const box = nodes.boundingBox({ includeLabels: true, includeOverlays: false });
      const view = cy.extent();
      if (box.x1 < view.x1 || box.y1 < view.y1 || box.x2 > view.x2 || box.y2 > view.y2) {
        cy.animate({ fit: { eles: nodes, padding: 30 } }, { duration: 300 });
      }
    },
    // Focuses the given nodes (the timeline's Play step): fits them to the
    // view, animated, zooming in no further than maxZoom so a lone node is
    // not blown up.
    focusOn: (ids, { duration = 300, maxZoom = 1.5, padding = 60 } = {}) => {
      const cy = cyRef.current;
      if (!cy || !ids?.length) return;
      const nodes = cy.collection(ids.map((id) => cy.getElementById(String(id))).filter((ele) => ele.nonempty()));
      if (nodes.empty()) return;
      const box = nodes.boundingBox({ includeLabels: false, includeOverlays: false });
      const fitZoom = Math.min((cy.width() - 2 * padding) / Math.max(box.w, 1), (cy.height() - 2 * padding) / Math.max(box.h, 1));
      const level = Math.max(cy.minZoom(), Math.min(fitZoom, maxZoom, cy.maxZoom()));
      const centre = { x: (box.x1 + box.x2) / 2, y: (box.y1 + box.y2) / 2 };
      cy.stop();
      cy.animate({ zoom: level, pan: { x: cy.width() / 2 - centre.x * level, y: cy.height() / 2 - centre.y * level } }, { duration });
    },
    // A point on the canvas (pixels) in graph coordinates (production
    // network.DOMtoCanvas), e.g. where a node is added or pasted.
    toGraphPosition: ({ x, y }) => {
      const cy = cyRef.current;
      if (!cy) return { x: 0, y: 0 };
      const zoom = cy.zoom();
      const pan = cy.pan();
      return { x: (x - pan.x) / zoom, y: (y - pan.y) / zoom };
    },
    // Zoom to area (after i2 Analyst's Notebook): fits the box drawn on the
    // canvas, in canvas pixels { x1, y1, x2, y2 }, to the view.
    zoomToRect: (box) => {
      const cy = cyRef.current;
      if (!cy) return;
      const width = Math.abs(box.x2 - box.x1);
      const height = Math.abs(box.y2 - box.y1);
      if (width < 1 || height < 1) return;
      const zoom = cy.zoom();
      const pan = cy.pan();
      const centre = {
        x: ((box.x1 + box.x2) / 2 - pan.x) / zoom,
        y: ((box.y1 + box.y2) / 2 - pan.y) / zoom,
      };
      const level = Math.min(cy.maxZoom(), Math.max(cy.minZoom(), zoom * Math.min(cy.width() / width, cy.height() / height)));
      cy.animate({ zoom: level, pan: { x: cy.width() / 2 - centre.x * level, y: cy.height() / 2 - centre.y * level } }, { duration: 280 });
    },
    // Where the given nodes stand: [[id, { x, y }]] (Alignment / Spacing).
    positionsOf: (ids) => {
      const cy = cyRef.current;
      if (!cy) return [];
      return (ids || []).map((id) => cy.getElementById(String(id))).filter((node) => node.nonempty() && node.isNode()).map((node) => [node.id(), { ...node.position() }]);
    },
    // Moves nodes to the given places, kept as a drag's are.
    placeNodes: (entries) => {
      const cy = cyRef.current;
      if (!cy || !entries?.length) return;
      const moved = [];
      cy.batch(() => entries.forEach(([id, position]) => {
        const node = cy.getElementById(String(id));
        if (node.empty() || node.locked()) return;
        node.position(position);
        moved.push([String(id), { ...position }]);
        physicsRef.current?.moveNode(node.id(), { ...position }, false);
      }));
      store.setPositions(moved);
      store.setPositions(fitVisualGroups(cy));
      if (cy.scratch('linkxRouteLinks')) updateLinkRoutes(cy, true);
    },
    layoutSelection: async (ids, type) => {
      const cy = cyRef.current;
      if (!cy) return null;
      const revision = cy.scratch('linkxLayoutRevision');
      const selected = ids.map((id) => cy.getElementById(id))
        .filter((node) => node.nonempty() && node.visible() && !node.locked() && !node.data('area'));
      if (selected.length < 2) return null;
      const nodeIds = selected.map((node) => node.id());
      const included = new Set(nodeIds);
      const edgePairs = cy.edges().filter((edge) => included.has(edge.data('source')) && included.has(edge.data('target')))
        .map((edge) => [edge.data('source'), edge.data('target')]);
      const placed = selected.map((node) => ({ ...node.position() }));
      const centre = (points) => points.reduce((sum, point) => ({ x: sum.x + point.x / points.length, y: sum.y + point.y / points.length }), { x: 0, y: 0 });
      const info = Object.fromEntries(selected.map((node) => [
        node.id(), layoutInfo(store.getNode(node.id()), node.data(), type, settings.layout),
      ]));
      const positions = await requestLayout(`${windowId}:selection`, type, nodeIds, edgePairs, { ...settings.layout, info });
      if (!positions || cyRef.current !== cy || cy.scratch('linkxLayoutRevision') !== revision) return null;
      if (!settings.physics && selected.some((node, index) => {
        const current = node.position();
        return current.x !== placed[index].x || current.y !== placed[index].y;
      })) return null;
      const origin = centre(placed);
      const target = centre(Object.values(positions));
      return nodeIds.flatMap((id) => {
        const point = positions[id];
        return point ? [[id, { x: origin.x + point.x - target.x, y: origin.y + point.y - target.y }]] : [];
      });
    },
    zoomBy: (factor) => {
      const cy = cyRef.current;
      if (!cy) return;
      const center = { x: cy.width() / 2, y: cy.height() / 2 };
      cy.zoom({ level: cy.zoom() * factor, renderedPosition: center });
    },
  }), [store, selectedInOrder, settings.layout, settings.physics, updateSelection, windowId]);

  // (Re)create the renderer: on mount, renderer switch, or crossing the
  // canvas speed threshold (those options are fixed at creation). The view
  // and selection survive (G0: switch kept both).
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    themeRef.current = readGraphTheme(container);
    const previous = cyRef.current;
    // Previous renderer's view, else the view saved when the window was last
    // shown (docked <-> floating, docked tab switch), else fit once the
    // elements are in.
    const saved = previous ? null : store.getViewport();
    const viewport = previous ? { zoom: previous.zoom(), pan: { ...previous.pan() } } : saved;
    releaseGraph(previous);
    let cy;
    try {
      cy = createGraph({
        container,
        style: buildStylesheet(themeRef.current, { curve, zoom: 1 }),
        layout: { name: 'preset' },
        boxSelectionEnabled: true,
        // A click selects that node or link alone, moving the selection to
        // it; Ctrl (or Cmd / Shift) + click adds to it (production vis
        // multiselect; analyst decision 2026-11-16, was additive).
        selectionType: 'single',
        // No textureOnViewport: it draws a cached snapshot while zooming and
        // fills around it with grey (visible when zooming out fast). Large
        // canvas views (by entities or by links) use pixel ratio 1, and hide
        // edges while moving only above 1 000 nodes.
        motionBlur: false,
        ...(fast && !preserveNativePixelRatio ? { pixelRatio: 1 } : {}),
        ...(hideEdgesWhileMoving ? { hideEdgesOnViewport: true } : {}),
      }, { gpu: renderer === RENDERERS.WEBGL });
    } catch (error) {
      setCyInstance(null);
      if (renderer === RENDERERS.WEBGL) callbacksRef.current.onRendererFailed?.(error);
      callbacksRef.current.onViewDrawn?.(false);
      return undefined;
    }
    cyRef.current = cy;
    setCyInstance(cy);
    // Many links: their labels are left out while the view moves.
    const undoQuietLabels = quietLabels ? hideLinkLabelsWhileMoving(cy) : () => {};
    needsFitRef.current = !viewport;
    fitCapRef.current = 1;
    if (saved?.whole) {
      // The whole graph was in view: show it whole again in this canvas.
      needsFitRef.current = true;
      fitCapRef.current = Math.max(1, saved.zoom || 1);
      cy.viewport({ zoom: saved.zoom, pan: saved.pan });
    } else if (viewport) {
      // The same point stays in the middle when the canvas size differs.
      const shift = saved?.width && cy.width() ? { x: (cy.width() - saved.width) / 2, y: (cy.height() - saved.height) / 2 } : { x: 0, y: 0 };
      cy.viewport({ zoom: viewport.zoom, pan: { x: viewport.pan.x + shift.x, y: viewport.pan.y + shift.y } });
    }
    sizeRef.current = { width: cy.width(), height: cy.height() };
    cy.on('viewport', () => {
      store.setViewport({ zoom: cy.zoom(), pan: { ...cy.pan() }, width: cy.width(), height: cy.height() });
      // Things placed by an element (the actor profile) are let go.
      callbacksRef.current.onViewportChange?.();
    });

    // Constant on-screen border / minimum edge widths (vis-network): restyle
    // for the new zoom every frame on normal views, after the zoom settles on
    // large ones, by entities or by links (a full restyle of thousands of
    // elements per frame is costly).
    let zoomFrame = 0;
    let zoomTimer = 0;
    let styledZoom = 1;
    const applyZoomStyle = () => {
      zoomFrame = 0;
      const zoom = cy.zoom();
      if (Math.abs(zoom - styledZoom) / styledZoom < 0.02) return;
      styledZoom = zoom;
      cy.style(buildStylesheet(themeRef.current, { curve: curveRef.current, zoom }));
    };
    cy.on('zoom', () => {
      if (cy.nodes().length > GRAPH_LIMITS.CANVAS_FAST_ABOVE || cy.edges().length > GRAPH_LIMITS.LINKS_RESTYLE_SETTLED_ABOVE) {
        clearTimeout(zoomTimer);
        zoomTimer = setTimeout(applyZoomStyle, 120);
      } else if (!zoomFrame) {
        zoomFrame = requestAnimationFrame(applyZoomStyle);
      }
    });
    zoomStyleRef.current = () => {
      styledZoom = cy.zoom();
      cy.style(buildStylesheet(themeRef.current, { curve: curveRef.current, zoom: styledZoom }));
    };
    // A restored view (previous renderer / docked tab switch) has its own zoom.
    if (viewport) zoomStyleRef.current();

    const syncSelection = () => {
      if (!batchingSelection.current) store.setSelection(selectedInOrder());
    };
    cy.on('select unselect', 'node', syncSelection);
    // An entity is dragged only once it is selected (owner, 2026-12-07):
    // a click selects it, then it (and whatever else is selected) moves.
    // With Ctrl (Cmd on a Mac) held, any entity is dragged without being
    // selected first. The press is seen before Cytoscape decides what it
    // grabs (capture), and the nodes are only gone through when Ctrl's
    // state differs from the last press.
    let ctrlDrags = false;
    const followCtrl = (event) => {
      const held = Boolean(event.ctrlKey || event.metaKey);
      if (held === ctrlDrags) return;
      ctrlDrags = held;
      if (!nodeDraggingRef.current) return;
      if (held) {
        cy.nodes().grabify();
        cy.nodes('[area]').unpanify();
      } else {
        cy.nodes(':unselected').ungrabify();
        cy.nodes('[area]:unselected').panify();
      }
    };
    container.addEventListener('mousedown', followCtrl, { capture: true });
    // A shape or an image (data `area`) may lie under everything: while it
    // is not selected, a drag on it moves the view, as on the empty canvas
    // (Cytoscape never drags what it pans by, so that ends once selected).
    cy.on('select', 'node', (event) => {
      if (nodeDraggingRef.current) event.target.grabify();
      else event.target.ungrabify();
      if (event.target.data('area')) event.target.unpanify();
    });
    cy.on('unselect', 'node', (event) => {
      if (ctrlDrags) return;
      event.target.ungrabify();
      if (event.target.data('area')) event.target.panify();
    });
    cy.on('add', 'node', (event) => {
      if (ctrlDrags || event.target.selected()) return;
      event.target.ungrabify();
      if (event.target.data('area')) event.target.panify();
    });
    if (!nodeDraggingRef.current) cy.nodes().ungrabify();
    // Cytoscape turns a Ctrl + drag into a box selection, also when it
    // starts on a node: for a press on a node, the box is switched off
    // until the pointer is released (from the empty canvas it stays).
    let boxPaused = false;
    cy.on('tapstart', 'node', (event) => {
      const original = event.originalEvent;
      if (!original || original.shiftKey || !(original.ctrlKey || original.metaKey)) return;
      boxPaused = true;
      cy.boxSelectionEnabled(false);
    });
    cy.on('tapend', () => {
      if (!boxPaused) return;
      boxPaused = false;
      cy.boxSelectionEnabled(true);
    });
    // Dragging from one that is not selected draws a link instead, which
    // follows the pointer and ends on the entity it is released over
    // (nowhere else: nothing is made). Not with Shift (the box selection)
    // nor with Ctrl / Cmd (the entity is moved).
    let linking = null; // { from, start, at, over }
    const endLinking = () => {
      linking = null;
      overlayRef.current?.setLink(null);
    };
    cy.on('tapstart', 'node', (event) => {
      const original = event.originalEvent;
      linking = null;
      // No link starts from (or ends on) a shape or an image.
      if (!linkByDragRef.current || event.target.selected() || event.target.data('area') || !original) return;
      if ((original.button ?? 0) !== 0 || original.shiftKey || original.ctrlKey || original.metaKey) return;
      linking = { from: event.target.id(), start: { ...event.renderedPosition }, at: null, over: null };
    });
    cy.on('tapdrag', (event) => {
      if (!linking) return;
      const at = event.renderedPosition;
      if (!linking.at && Math.hypot(at.x - linking.start.x, at.y - linking.start.y) < LINK_DRAG_PX) return;
      const target = event.target;
      linking.at = { x: at.x, y: at.y };
      linking.over = target !== cy && target.isNode?.() && !target.data('area') && target.id() !== linking.from ? target.id() : null;
      overlayRef.current?.setLink({ ...linking });
    });
    cy.on('tapend', () => {
      if (!linking) return;
      const { from, at, over } = linking;
      endLinking();
      if (at && over) callbacksRef.current.onLinkDrag?.(from, over);
    });
    // The selected links (the toolbar's Customize button follows them).
    let edgeSync = 0;
    cy.on('select unselect', 'edge', () => {
      if (edgeSync) return;
      edgeSync = requestAnimationFrame(() => {
        edgeSync = 0;
        if (!cy.destroyed()) callbacksRef.current.onEdgeSelection?.(cy.edges(':selected').map((edge) => edge.id()));
      });
    });
    // Production (vis) physics while dragging: the node is pinned at the
    // pointer and the others follow live; released, it settles with them.
    cy.on('grab', 'node', (event) => physicsRef.current?.moveNode(event.target.id(), { ...event.target.position() }, true));
    cy.on('drag', 'node', (event) => physicsRef.current?.moveNode(event.target.id(), { ...event.target.position() }));
    cy.on('free', 'node', (event) => physicsRef.current?.moveNode(event.target.id(), { ...event.target.position() }, false));
    const groupDrag = bindVisualGroupDrag(cy, {
      canMove: () => Boolean(callbacksRef.current.onRecordVisualGroupMove),
      recordMove: () => Boolean(callbacksRef.current.onRecordVisualGroupMove?.()),
      store,
      movePhysics: (id, position, fixed) => physicsRef.current?.moveNode(id, position, fixed),
    });
    // On a timeline chart an entity moves only up and down, between the
    // lines; let go, the lines take the order they are then in. Its place in
    // the other layouts is not touched.
    const onChart = (node) => (timelineRef.current && !node.data('area') && timelineRef.current.positions[node.id()] ? timelineRef.current : null);
    cy.on('drag', 'node', (event) => {
      if (onChart(event.target) && event.target.position('x') !== 0) event.target.position('x', 0);
    });
    let reorder = 0;
    const reorderLines = () => {
      reorder = 0;
      const chart = timelineRef.current;
      if (cy.destroyed() || !chart) return;
      const before = chart.rows.map((row) => row.id);
      const after = before
        .map((id, index) => ({ id, index, y: cy.getElementById(id).position('y') ?? chart.positions[id].y }))
        .sort((a, b) => a.y - b.y || a.index - b.index)
        .map((entry) => entry.id);
      const changed = after.some((id, index) => id !== before[index]);
      if (changed && callbacksRef.current.onTimelineReorder) callbacksRef.current.onTimelineReorder(after);
      // Not moved past another line (or not allowed to): back on its own.
      else before.forEach((id) => cy.getElementById(id).position(chart.positions[id]));
    };
    cy.on('dragfree', 'node', (event) => {
      if (onChart(event.target)) {
        if (!reorder) reorder = requestAnimationFrame(reorderLines);
        return;
      }
      // A dated event frame stays at its date on the chart.
      const framePlace = timelineRef.current?.framePlaces[event.target.id()];
      if (framePlace) {
        event.target.position(framePlace);
        return;
      }
      // Snap to grid (On-graph components): it settles on the nearest
      // crossing of the grid's fine lines.
      if (snapRef.current.on) {
        const snapped = nearestGridPoint(event.target.position(), snapRef.current.unit);
        event.target.position(snapped);
        physicsRef.current?.moveNode(event.target.id(), snapped, false);
      }
      if (event.target.data('visualGroupMembers')) groupDrag.settle(event.target);
      else store.setPositions([[event.target.id(), { ...event.target.position() }]]);
      if (cy.scratch('linkxRouteLinks')) updateLinkRoutes(cy, true);
    });

    // Hover titles (production "Show titles"): plain text, never HTML.
    const tooltip = tooltipRef.current;
    const hideTooltip = () => {
      if (tooltip) tooltip.hidden = true;
    };
    cy.on('mouseover', 'node, edge', (event) => {
      const title = event.target.data('title');
      if (!tooltip || !title) return;
      tooltip.textContent = String(title).trim();
      tooltip.hidden = false;
      // Beside the pointer, flipped to the other side where it would leave
      // the canvas, and never past its edges.
      const { x, y } = event.renderedPosition || event.target.renderedPosition();
      const gap = 14;
      const margin = 4;
      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;
      const maxX = container.clientWidth - width - margin;
      const maxY = container.clientHeight - height - margin;
      const left = x + gap <= maxX ? x + gap : x - gap - width;
      const top = y + gap <= maxY ? y + gap : y - gap - height;
      tooltip.style.left = `${Math.round(Math.max(margin, Math.min(left, maxX)))}px`;
      tooltip.style.top = `${Math.round(Math.max(margin, Math.min(top, maxY)))}px`;
    });
    cy.on('mouseout', 'node, edge', hideTooltip);
    cy.on('viewport grab', hideTooltip);

    // Production right-click (GB:2096 oncontext): a node outside the
    // selection becomes the selection; the menu itself is the window's.
    const blockBrowserMenu = (event) => event.preventDefault();
    container.addEventListener('contextmenu', blockBrowserMenu);

    // Cytoscape caches where the canvas is on the page and only forgets it on
    // a resize, a scroll or a CSS transition. A workspace window dragged (or
    // a docked layout shifting) moves the canvas without any of those, and
    // clicks, the tap circle, wheel zoom and hover then landed off the
    // pointer. Forget it whenever the pointer enters, presses or wheels
    // (capture: before Cytoscape's own handlers read it).
    const refreshPlace = () => cy.renderer()?.invalidateContainerClientCoordsCache?.();
    const placeEvents = ['pointerenter', 'pointerdown', 'mousedown', 'touchstart', 'wheel'];
    placeEvents.forEach((name) => container.addEventListener(name, refreshPlace, { capture: true, passive: true }));
    cy.on('cxttap', (event) => {
      hideTooltip();
      const target = event.target;
      const kind = target === cy ? 'canvas' : target.isNode() ? 'node' : 'edge';
      if (kind === 'node' && !target.selected()) {
        cy.nodes(':selected').unselect();
        target.select();
      }
      callbacksRef.current.onContextMenu?.({
        kind,
        id: kind === 'canvas' ? null : target.id(),
        selection: selectedInOrder(),
        edgeSelection: cy.edges(':selected').map((edge) => edge.id()),
        x: event.renderedPosition.x,
        y: event.renderedPosition.y,
      });
    });
    cy.on('tap viewport', () => callbacksRef.current.onContextMenu?.(null));
    // Production doubleClick (GB:2536): expand one hidden neighbour.
    cy.on('dbltap', 'node', (event) => callbacksRef.current.onNodeDoubleClick?.(event.target.id(), { position: { ...event.position }, x: event.renderedPosition.x, y: event.renderedPosition.y }));
    // Link aggregation: a double-click expands / collapses a pair.
    // Elsewhere on a link: its text is edited there (the place is passed).
    cy.on('dbltap', 'edge', (event) => callbacksRef.current.onEdgeDoubleClick?.(event.target.id(), { ...event.renderedPosition }));
    // The empty canvas: a node is added there (Add Node's popup).
    cy.on('dbltap', (event) => {
      if (event.target === cy) callbacksRef.current.onCanvasDoubleClick?.({ position: { ...event.position }, x: event.renderedPosition.x, y: event.renderedPosition.y });
    });
    // Production click (GB:2374): an annotation opens its box (by the
    // node); the background closes it. Plain nodes and links are customized
    // from the toolbar instead (analyst decision 2026-11-16).
    //
    // Clicked from far out (the node a few pixels wide), the view first zooms
    // in to an annotation (to zoom 0.5, centred; tapZoomsTo says which), and
    // the box opens once there. Shift / Ctrl / Cmd clicks (adding to the
    // selection) leave the view alone.
    cy.on('tap', (event) => {
      const target = event.target;
      if (target === cy) {
        callbacksRef.current.onElementTap?.(null);
        return;
      }
      const isNode = target.isNode();
      const report = () => {
        if (cy.destroyed() || target.removed()) return;
        const at = isNode ? target.renderedPosition() : { x: event.position.x * cy.zoom() + cy.pan().x, y: event.position.y * cy.zoom() + cy.pan().y };
        callbacksRef.current.onElementTap?.({ kind: isNode ? 'node' : 'edge', id: target.id(), x: at.x, y: at.y, adding: Boolean(adding) });
      };
      const original = event.originalEvent;
      const adding = original && (original.shiftKey || original.ctrlKey || original.metaKey);
      const far = isNode ? target.renderedWidth() < FAR_NODE_PX : cy.zoom() < FAR_EDGE_ZOOM;
      const wanted = callbacksRef.current.tapZoomsTo ? callbacksRef.current.tapZoomsTo({ kind: isNode ? 'node' : 'edge', id: target.id() }) : true;
      if (adding || !far || !wanted) {
        report();
        return;
      }
      const zoom = Math.min(cy.maxZoom(), Math.max(cy.zoom(), FAR_TAP_ZOOM));
      const point = isNode ? target.position() : event.position;
      cy.stop();
      cy.animate(
        { zoom, pan: { x: cy.width() / 2 - point.x * zoom, y: cy.height() / 2 - point.y * zoom } },
        { duration: 350, complete: report },
      );
    });

    const onContextLost = (event) => {
      event.preventDefault();
      callbacksRef.current.onRendererFailed?.(new Error('The GPU context was lost.'));
    };
    const canvases = renderer === RENDERERS.WEBGL ? [...container.querySelectorAll('canvas')] : [];
    canvases.forEach((canvas) => canvas.addEventListener('webglcontextlost', onContextLost));

    return () => {
      groupDrag.dispose();
      undoQuietLabels();
      cancelAnimationFrame(zoomFrame);
      clearTimeout(zoomTimer);
      canvases.forEach((canvas) => canvas.removeEventListener('webglcontextlost', onContextLost));
      container.removeEventListener('contextmenu', blockBrowserMenu);
      container.removeEventListener('mousedown', followCtrl, { capture: true });
      placeEvents.forEach((name) => container.removeEventListener(name, refreshPlace, { capture: true }));
    };
    // `store` is per window and stable; elements are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderer, fast, hideEdgesWhileMoving, quietLabels]);

  useEffect(() => () => {
    const cy = cyRef.current;
    // Kept for the next mount: the view, the canvas size and whether the
    // whole graph was in view.
    if (cy && !cy.destroyed() && cy.nodes().length) {
      const box = cy.nodes().boundingBox({ includeLabels: false, includeOverlays: false });
      const extent = cy.extent();
      const whole = box.x1 >= extent.x1 && box.y1 >= extent.y1 && box.x2 <= extent.x2 && box.y2 <= extent.y2;
      store.setViewport({ zoom: cy.zoom(), pan: { ...cy.pan() }, width: cy.width(), height: cy.height(), whole });
    }
    releaseGraph(cy);
    cyRef.current = null;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Cytoscape only follows browser-window resizes; the workspace window can
  // be resized, docked or maximised on its own.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const cy = cyRef.current;
        if (!cy || cy.destroyed()) return;
        resizeCanvas(cy, sizeRef, autoFitOnResize);
      });
    });
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [autoFitOnResize]);

  // Theme switches (light / dark / custom themes) restyle without redrawing data.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const restyle = () => {
      const previousMode = themeRef.current?.mode;
      themeRef.current = readGraphTheme(container);
      zoomStyleRef.current();
      if (previousMode && previousMode !== themeRef.current.mode) setThemeVersion((value) => value + 1);
    };
    restyle();
    const observer = new MutationObserver(restyle);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    return () => observer.disconnect();
  }, [curve, renderer, fast, hideEdgesWhileMoving]);

  // A new fitKey (another relationship tab) fits the view it brings, also
  // when its nodes kept their positions: they may lie outside what was in
  // view (owner's report 2026-11-30). Before the sync below, in the same commit.
  const fitKeyRef = useRef(fitKey);
  useLayoutEffect(() => {
    if (fitKeyRef.current === fitKey) return;
    fitKeyRef.current = fitKey;
    needsFitRef.current = true;
    fitCapRef.current = 1;
  }, [fitKey]);

  // Sync the visible view: remove what left, add what came, update the rest;
  // lay out (in the worker) only when some visible node has no position yet.
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return undefined;
    let cancelled = false;
    cy.scratch('linkxLayoutRevision', {});
    const iconMode = themeRef.current?.mode || 'light';
    const { nodes, edges } = buildElements(store, view, {
      showLabels: settings.showLabels,
      labels: settings.labels,
      isCdr,
      iconMode,
      edgeWeight: settings.edgeWeight,
      showTitles: settings.showTitles,
      edgeBundling: settings.edgeBundling,
      edgeBundleMin: settings.edgeBundleMin,
      edgeSubText: settings.edgeSubText,
      geo: settings.geo?.show !== 'off',
      aggregation: settings.linkAggregation?.on ? { ...settings.linkAggregation, expanded: expandedLinks } : null,
      formatting: settings.formatting,
      glyphColors: showGlyphs && themeRef.current ? {
        alert: themeRef.current.glyphAlert,
        pinned: themeRef.current.glyphPinned,
        flag: themeRef.current.glyphFlag,
        note: themeRef.current.glyphNote,
        group: themeRef.current.glyphGroup,
        merged: themeRef.current.glyphMerged,
      } : null,
    });
    // The timeline chart: each link's place along time goes with it (the
    // stylesheet draws it there), and the entities go to their lines. Their
    // places in the store are left as they are: they are back when the
    // layout is changed again.
    const chart = settings.layout.type === 'timeline' ? timelineChart : null;
    const routeLinks = settings.layout.routeLinks && !chart && !settings.physics && renderer === RENDERERS.CANVAS;
    cy.scratch('linkxRouteLinks', routeLinks);
    if (chart) {
      edges.forEach((edge) => {
        const x = chart.events.get(edge.data.id);
        if (x !== undefined) edge.data.tlx = Math.round(x * 10) / 10;
      });
    }
    if (chart?.idle.size) {
      nodes.forEach((node) => {
        if (chart.idle.has(node.data.id)) node.data.tlIdle = 1;
      });
    }
    cy.scratch('linkxTimeline', chart);
    const edgePairs = edges.map((edge) => [edge.data.source, edge.data.target]);
    // Layouts and physics place the entities; shapes and images stay where
    // they were put (lib/graphAreas.js).
    const placedIds = nodes.some((node) => node.data.area) ? nodes.filter((node) => !node.data.area).map((node) => node.data.id) : view.nodeIds;
    const fixed = new Set(settings.layout.fixedIds);
    const stopPhysics = () => {
      physicsRef.current?.stop();
      physicsRef.current = null;
    };
    if (!settings.physics && physicsSettledRef.current) setPhysicsSettled(false);

    // Production physics (vis barnesHut, in the worker): 350 stabilisation
    // iterations, the view fitted to the result (stabilization.fit), then
    // live until every node is slower than minVelocity.
    const runPhysics = () => {
      stopPhysics();
      if (!settings.physics || cyRef.current !== cy || !placedIds.length) return;
      const positions = {};
      placedIds.forEach((id) => {
        const node = cy.getElementById(id);
        if (node.nonempty()) positions[id] = { ...node.position() };
      });
      const draw = (next) => {
        cy.batch(() => {
          Object.entries(next).forEach(([id, position]) => {
            const node = cy.getElementById(id);
            if (node.nonempty() && !node.grabbed()) node.position(position);
          });
        });
      };
      const live = () => !cancelled && cyRef.current === cy;
      // Settled positions continue live, without stabilising again.
      physicsRef.current = startPhysics(windowId, { nodeIds: placedIds, edgePairs, positions, fixed: [...fixed], stabilize: !physicsSettledRef.current }, {
        onStabilized: (next) => {
          if (!live()) return;
          draw(next);
          if (!physicsSettledRef.current) cy.fit(undefined, 30);
          setPhysicsSettled(true);
        },
        onFrame: (next) => {
          if (live()) draw(next);
        },
        onSettled: (next) => {
          if (live()) store.setPositions(Object.entries(next));
        },
      });
    };

    // Applies the view. New nodes are only added once they have a position:
    // adding them first would draw them piled on one point until the layout
    // arrives, then jump (the "zoom out" effect).
    const apply = (positioned, { fit }) => {
      const wanted = new Set([...positioned, ...edges].map((element) => element.data.id));
      cy.batch(() => {
        cy.elements().filter((element) => !wanted.has(element.id())).remove();
        const additions = [];
        positioned.forEach((element) => {
          const existing = cy.getElementById(element.data.id);
          if (existing.nonempty()) {
            syncData(existing, element.data);
            existing.unlock();
            if (element.position) existing.position(element.position);
            if (!chart && fixed.has(existing.id())) existing.lock();
          } else additions.push({ ...element, locked: !chart && fixed.has(element.data.id) });
        });
        if (additions.length) cy.add(additions);
        const edgeAdditions = edges.filter((element) => cy.getElementById(element.data.id).empty());
        edges.forEach((element) => {
          const existing = cy.getElementById(element.data.id);
          if (existing.nonempty()) syncData(existing, element.data);
        });
        if (edgeAdditions.length) cy.add(edgeAdditions);
      });
      store.setPositions(fitVisualGroups(cy));
      if (routeLinks) updateLinkRoutes(cy, true);
      if (fit && positioned.length) {
        cy.fit(undefined, 30);
        // vis-network's fit never zoomed past 1 (one node, or a few close
        // together, would otherwise fill the canvas).
        if (cy.zoom() > fitCapRef.current) {
          cy.zoom(fitCapRef.current);
          cy.center();
        }
        needsFitRef.current = false;
        fitCapRef.current = 1;
      }
      callbacksRef.current.onViewDrawn?.(true);
    };

    // Positions are reused unless the layout settings changed (the whole
    // view is then laid out again, as production re-applies its layout) or
    // some visible node has none yet.
    if (chart) {
      stopPhysics();
      // What has no line (a note, a shape never placed) goes under the chart.
      const under = { x: chart.axis.x0, y: (chart.rows.length + 1) * TIMELINE_CHART.ROW };
      const refit = timelineFittedRef.current !== chart.signature
        && (!view.keepPositionsOnUpdate || !timelineFittedRef.current);
      timelineFittedRef.current = chart.signature;
      if (refit) fitCapRef.current = 1;
      apply(nodes.map((node) => ({ ...node, position: chart.positions[node.data.id] || chart.framePlaces[node.data.id] || node.position || under })), { fit: refit || needsFitRef.current });
      return () => {
        cancelled = true;
      };
    }
    // Back from the chart: the next one is fitted afresh, and the view shows
    // the entities where they were.
    if (timelineFittedRef.current) {
      timelineFittedRef.current = '';
      needsFitRef.current = true;
    }
    // A chart with nothing to draw it from (no plan given): the default layout.
    const type = settings.layout.type === 'timeline' ? 'concentric' : settings.layout.type;
    const signature = layoutSignatureOf(settings.layout);
    const relayout = store.getLayoutSignature() !== signature;
    const unplaced = (relayout ? nodes : nodes.filter((node) => !node.position)).filter((node) => !node.data.area || !node.position);
    // Nodes joining a drawn view (expand, double-click) are placed beside
    // their neighbours; nothing already drawn moves and the view is not refit.
    if ((view.edited || view.keepPositionsOnUpdate) && !relayout && unplaced.length && unplaced.length < nodes.length) {
      const placed = {};
      nodes.forEach((node) => {
        if (node.position) placed[node.data.id] = node.position;
      });
      const added = placeNear(unplaced.map((node) => node.data.id), placed, neighbourIndex(edgePairs));
      store.setPositions(Object.entries(added));
      apply(nodes.map((node) => (node.position ? node : { ...node, position: added[node.data.id] })), { fit: false });
      runPhysics();
      return () => {
        cancelled = true;
        stopPhysics();
      };
    }
    if (unplaced.length === 0) {
      apply(nodes, { fit: needsFitRef.current });
      runPhysics();
      return () => {
        cancelled = true;
        stopPhysics();
      };
    }
    callbacksRef.current.onLayoutState?.(true);
    const info = type === 'layered' || type === 'hierarchical' || type === 'grouped'
      ? Object.fromEntries(nodes.map(({ data }) => [data.id, layoutInfo(store.getNode(data.id), data, type, settings.layout)]))
      : {};
    requestLayout(windowId, type, placedIds, edgePairs, { ...settings.layout, info })
      .then((positions) => {
        if (cancelled || !positions || cyRef.current !== cy) return;
        fixed.forEach((id) => {
          const position = store.getPosition(id);
          if (position && Object.hasOwn(positions, id)) positions[id] = position;
        });
        const entries = Object.entries(positions);
        setPhysicsSettled(false);
        store.setPositions(entries);
        store.setLayoutSignature(signature);
        apply(nodes.map((node) => ({ ...node, position: positions[node.data.id] || node.position || { x: 0, y: 0 } })), { fit: !view.keepPositionsOnUpdate || needsFitRef.current || relayout });
        runPhysics();
      })
      .catch(() => {
        // Worker unavailable: fall back to Cytoscape's grid so the graph shows.
        if (cancelled || cyRef.current !== cy) return;
        apply(nodes, { fit: false });
        cy.layout({ name: 'grid', fit: !view.keepPositionsOnUpdate || needsFitRef.current || relayout, padding: 30 }).run();
      })
      .finally(() => {
        if (!cancelled) callbacksRef.current.onLayoutState?.(false);
      });
    return () => {
      cancelled = true;
      stopPhysics();
    };
  }, [store, view, settings.showLabels, settings.labels, settings.edgeWeight, settings.showTitles, settings.edgeBundling, settings.edgeBundleMin, settings.edgeSubText, settings.geo?.show, settings.linkAggregation, expandedLinks, settings.formatting, settings.physics, settings.layout, timelineChart, showGlyphs, isCdr, windowId, renderer, fast, hideEdgesWhileMoving, themeVersion, setPhysicsSettled]);

  return (
    <>
      {showGrid ? <GraphGrid cy={cyInstance} unit={gridUnit} /> : null}
      {/* The shapes and images, behind the graph and over it. */}
      <GraphAreaLayer cy={cyInstance} themeRef={themeRef} layer="back" />
      {/* The geo location halos (of the selected entities, or of the one under
          the pointer), behind the graph. */}
      {settings.geo?.show !== 'off' ? <GraphGeoLayer cy={cyInstance} themeRef={themeRef} show={settings.geo?.show} spanKm={settings.geo?.span} /> : null}
      {/* The event frames' ties to the entities they involve, behind the graph
          (on the timeline chart their markers say it). */}
      {settings.layout.type === 'timeline' && timelineChart ? null : <GraphEventLayer cy={cyInstance} themeRef={themeRef} />}
      {/* The timeline chart's lines and the marks of its scale, behind the graph. */}
      {settings.layout.type === 'timeline' && timelineChart ? <GraphTimelineLayer cy={cyInstance} themeRef={themeRef} plan={timelineChart} layer="back" /> : null}
      <div ref={containerRef} className="graph_canvas" role="img" aria-label="Graph" />
      {/* Over the graph: the chart's scale, the names kept at the left edge
          and the date of the link under the pointer. */}
      {settings.layout.type === 'timeline' && timelineChart ? <GraphTimelineLayer cy={cyInstance} themeRef={themeRef} plan={timelineChart} layer="front" /> : null}
      <GraphAreaLayer cy={cyInstance} themeRef={themeRef} layer="front" />
      <GraphCanvasOverlay ref={overlayRef} cy={cyInstance} themeRef={themeRef} />
      {onAreaResize ? <GraphAreaHandles cy={cyInstance} onResize={onAreaResize} /> : null}
      <div ref={tooltipRef} className="graph_canvas_tooltip" role="tooltip" hidden />
      {showMinimap ? <GraphMinimap cy={cyInstance} /> : null}
    </>
  );
});

export default GraphCanvas;
