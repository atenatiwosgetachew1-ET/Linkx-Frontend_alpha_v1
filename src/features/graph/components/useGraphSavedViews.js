import { useCallback } from 'react';
import { layoutSignatureOf, viewKeyOf } from '../lib/graphSettings.js';
import { pinnedEdgeId } from '../lib/pinnedEvidence.js';
import { MAX_SAVED_VIEWS, defaultViewName, fromSavedView, graphScope, removeSavedViews, savedElementFilters, savedViewsFor, storeSavedView, toSavedSettings } from '../lib/savedViews.js';
import { formatCount } from './graphWindowShared.js';

// Saved views (G2.4c; production GA:3812-3935): save, load and remove.
// Moved whole out of GraphWindowBody (2026-12-07), behaviour unchanged.
export function useGraphSavedViews(context) {
  const {
    setDialog, store, canvasRef, view, settings, elementFilters, report, cap,
    updateWindowMetadata, windowId,
  } = context;
  /* ── Saved views (G2.4c; production GA:3812-3935) ───────────────────── */
  const viewStamp = (item) => {
    const date = new Date(item?.createdAt);
    return Number.isNaN(date.getTime()) ? '' : `saved ${date.toLocaleString()}`;
  };

  // Production saveCurrentView: camera, visible nodes / edges, selection and
  // settings; here also the visible nodes' positions.
  const saveView = useCallback(() => {
    setDialog({
      title: 'Save View',
      description: `Saved on this device for this graph (up to ${MAX_SAVED_VIEWS}). A view with the same name is replaced.`,
      okText: 'Save view',
      fields: [{ name: 'name', label: 'View name', type: 'text', value: defaultViewName() }],
      onSubmit: ({ name }) => {
        const trimmed = String(name || '').trim();
        if (!trimmed) return;
        const graph = store.graph();
        const camera = canvasRef.current?.getCamera() || { position: { x: 0, y: 0 }, scale: 1, selectedNodes: [], selectedEdges: [] };
        const positions = {};
        view.nodeIds.forEach((id) => {
          const position = store.getPosition(id);
          if (position) positions[id] = [Math.round(position.x * 10) / 10, Math.round(position.y * 10) / 10];
        });
        const scopeId = graphScope(graph);
        const stored = storeSavedView(scopeId, {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          name: trimmed,
          createdAt: new Date().toISOString(),
          position: camera.position,
          scale: camera.scale,
          visibleNodes: view.nodeIds,
          visibleEdges: view.edgeIds.map(pinnedEdgeId),
          selectedNodes: camera.selectedNodes,
          selectedEdges: camera.selectedEdges.map(pinnedEdgeId),
          settings: toSavedSettings(settings, elementFilters),
          graphSettings: settings,
          positions,
        });
        if (stored) report(`View “${trimmed}” saved.`);
        else report('The view could not be saved: this browser’s storage is full or unavailable. Remove some saved views and try again.', 'warning');
      },
    });
  }, [canvasRef, elementFilters, report, setDialog, settings, store, view.edgeIds, view.nodeIds]);

  // Production loadSavedView: its settings, exactly its visible nodes, its
  // camera and its selection. A view saved by production has no positions:
  // the layout runs and the view is fitted instead of moving the camera.
  const applySavedView = useCallback((saved) => {
    const graph = store.graph();
    const next = fromSavedView(saved, settings);
    const savedNodes = (saved.visibleNodes || []).map(String).filter((id) => graph.hasNode(id));
    const nodes = savedNodes.slice(0, cap);
    const positions = Object.entries(saved.positions || {}).filter(([id, at]) => graph.hasNode(id) && Array.isArray(at));
    const placed = nodes.length > 0 && nodes.every((id) => saved.positions?.[id]);
    if (positions.length) {
      store.setPositions(positions.map(([id, [x, y]]) => [id, { x, y }]));
      if (placed) store.setLayoutSignature(layoutSignatureOf(next.layout));
    }
    if (nodes.length) {
      const targetKey = viewKeyOf(next.limit, null);
      const base = store.searchView({ ...next.limit, max: next.limit.min + Math.min(next.limit.max - next.limit.min, cap) });
      store.restoreVisibility(targetKey, base.nodeIds, nodes, { cap });
    }
    const filters = savedElementFilters(saved);
    updateWindowMetadata(windowId, {
      // A saved view is of the whole graph: back to All.
      metadata: { graphSettings: next, graphSearch: null, graphLocalRelationship: null, ...(filters ? { graphElementFilters: filters } : {}) },
    });
    // Once the view is drawn: camera and selection.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (placed) canvas.moveTo({ position: saved.position, scale: Number.isFinite(saved.scale) ? saved.scale : 1 });
      else canvas.fit();
      const selected = [
        ...(saved.selectedNodes || []).map(String).filter((id) => nodes.includes(id)),
        ...(saved.selectedEdges || []).map((id) => (graph.hasEdge(`id:${id}`) ? `id:${id}` : String(id))).filter((key) => graph.hasEdge(key)),
      ];
      canvas.select(selected);
    }));
    if (savedNodes.length > nodes.length) {
      report(`View “${saved.name}” loaded with ${formatCount(nodes.length)} of its ${formatCount(savedNodes.length)} nodes: at most ${formatCount(cap)} can be drawn at once here. The saved view itself is unchanged.`, 'warning');
    } else {
      report(`View “${saved.name}” loaded.`);
    }
  }, [canvasRef, cap, report, settings, store, updateWindowMetadata, windowId]);

  const loadView = useCallback(() => {
    const views = savedViewsFor(graphScope(store.graph()));
    if (!views.length) {
      report('No saved views available for this graph.');
      return;
    }
    setDialog({
      title: 'Load Saved View',
      okText: 'Load view',
      fields: [{
        name: 'name',
        label: 'Saved view',
        type: 'select',
        value: String(views[0].name || ''),
        options: views.map((item, index) => {
          const name = String(item.name || `View ${index + 1}`);
          const stamp = viewStamp(item);
          return { value: String(item.name || ''), label: stamp ? `${name} (${stamp})` : name };
        }),
      }],
      onSubmit: ({ name }) => applySavedView(views.find((item) => String(item.name || '') === name) || views[0]),
    });
  }, [applySavedView, report, setDialog, store]);

  const removeViews = useCallback(() => {
    const scopeId = graphScope(store.graph());
    const views = savedViewsFor(scopeId);
    setDialog({
      title: 'Remove Saved Views',
      description: 'Removes them for this graph only.',
      okText: 'Remove',
      fields: [{
        name: 'names',
        label: 'Saved views',
        type: 'checkboxes',
        value: [],
        options: views.map((item, index) => ({
          value: String(item.name || ''),
          label: String(item.name || `View ${index + 1}`),
          description: viewStamp(item),
        })),
      }],
      onSubmit: ({ names }) => {
        if (!names?.length) return;
        const removed = removeSavedViews(scopeId, names);
        report(`Removed ${removed} saved view(s).`);
      },
    });
  }, [report, setDialog, store]);
  return { saveView, loadView, removeViews };
}
