import { useCallback, useRef } from 'react';
import { requestMeasure } from '../lib/layoutClient.js';
import {
  ALL_PATHS_LIMITS, PATH_MODES, detectCommunities, scoreEncoding, findAllSimplePaths, findCutPoints, findShortestPath, nodeColor,
  paletteColor, pathModeOf, separateCommunities,
} from '../lib/graphAnalysis.js';
import { readPathOptions, writePathOptions } from '../lib/analysisPrefs.js';
import { MEASURES, topScores } from '../lib/networkMeasures.js';

// The analysis tools (G2.3; production graphs_adjuster.js): paths, cut
// points, communities and measures. Moved whole out of GraphWindowBody
// (2026-12-07), behaviour unchanged.
export function useGraphAnalysis(context) {
  const {
    store, viewKey, view, cap, notifyDrawingLimit, setDialog, report, record,
    canvasRef,
  } = context;
  // Shows found paths: their nodes become visible, then they are highlighted
  // (production highlightPath / PATH_HIGHLIGHT_STATE). Stays until cleared.
  const showPaths = useCallback((found) => {
    const nodeIds = new Set();
    const edgeIds = new Set();
    found.forEach((item) => {
      item.path.forEach((id) => nodeIds.add(id));
      item.edgeIds.forEach((id) => edgeIds.add(id));
    });
    const { skipped } = store.revealNodes([...nodeIds], { viewKey, visibleIds: view.nodeIds, cap });
    if (skipped) notifyDrawingLimit(skipped);
    store.setMarkers('path', { nodes: nodeIds, edges: edgeIds });
  }, [cap, notifyDrawingLimit, store, view.nodeIds, viewKey]);

  const runShortestPath = useCallback((ids) => {
    const current = readPathOptions();
    setDialog({
      title: 'Find Shortest Path',
      okText: 'Find path',
      fields: [
        { name: 'mode', label: 'Path mode', type: 'select', value: pathModeOf(current), options: PATH_MODES.map((mode) => ({ value: mode.id, label: mode.label })) },
        { name: 'includeThemeLines', label: 'Include theme lines', type: 'checkbox', value: current.includeThemeLines },
      ],
      onSubmit: ({ mode, includeThemeLines }) => {
        const chosen = PATH_MODES.find((item) => item.id === mode) || PATH_MODES[0];
        const options = { directed: chosen.directed, weighted: chosen.weighted, includeThemeLines: Boolean(includeThemeLines) };
        writePathOptions(options);
        const result = findShortestPath(store.graph(), ids[0], ids[1], options);
        if (!result.path.length) {
          report('No path found between the selected nodes.', 'warning');
          return;
        }
        record();
        showPaths([result]);
        const distance = result.weighted ? `Total cost: ${Number(result.totalCost).toFixed(3)}` : `Hops: ${Math.max(0, result.path.length - 1)}`;
        report(`Path found. Nodes: ${result.path.length}. ${distance}.`);
      },
    });
  }, [record, report, setDialog, showPaths, store]);

  const runAllPaths = useCallback((ids) => {
    setDialog({
      title: 'Find All Paths',
      description: 'Uses the edge direction and theme-line choices of Find Shortest Path.',
      okText: 'Find paths',
      fields: [{ name: 'maxDepth', label: `Max depth (1–${ALL_PATHS_LIMITS.maxDepth}, recommended 4–8)`, type: 'number', min: 1, max: ALL_PATHS_LIMITS.maxDepth, value: ALL_PATHS_LIMITS.defaultDepth }],
      onSubmit: ({ maxDepth }) => {
        const current = readPathOptions();
        const depth = Math.max(1, Math.min(ALL_PATHS_LIMITS.maxDepth, Number(maxDepth) || ALL_PATHS_LIMITS.defaultDepth));
        const { paths, truncated } = findAllSimplePaths(store.graph(), ids[0], ids[1], {
          directed: current.directed, includeThemeLines: current.includeThemeLines, maxDepth: depth, maxPaths: ALL_PATHS_LIMITS.defaultPaths,
        });
        if (!paths.length) {
          report(truncated ? 'No paths found before the search limit was reached. Try a smaller depth.' : 'No paths found between the selected nodes.', 'warning');
          return;
        }
        record();
        showPaths(paths);
        report(`Found ${paths.length} path(s) within depth ${depth}.${truncated ? ' The search stopped at its limit, so there may be more.' : ''}`);
      },
    });
  }, [record, report, setDialog, showPaths, store]);

  const runCutPoints = useCallback(() => {
    const points = findCutPoints(store.graph(), view.nodeIds);
    record();
    store.setMarkers('path', { nodes: points, edges: [] });
    if (!points.length) {
      report('No cut points found in the current visible graph.');
      return;
    }
    canvasRef.current?.select(points);
    report(`Found ${points.length} cut point(s).`);
  }, [canvasRef, record, report, store, view.nodeIds]);

  const runCommunities = useCallback(() => {
    const graph = store.graph();
    const communities = detectCommunities(graph, view.nodeIds, view.edgeIds);
    if (!communities.length) {
      report('No communities detected in the current visible graph.');
      return;
    }
    record();
    // Production separateCommunityLayout: each community moved onto a ring.
    const moved = separateCommunities(communities, (id) => store.getPosition(id));
    store.setPositions(Object.entries(moved));
    store.patchNodes(communities.flatMap((members, index) => {
      const color = nodeColor(paletteColor(index, communities.length));
      return members.map((id) => [id, { community_id: index + 1, color }]);
    }));
    requestAnimationFrame(() => canvasRef.current?.fit(communities.flat()));
    report(`${communities.length} communit${communities.length === 1 ? 'y' : 'ies'} detected; the largest has ${communities[0].length} node(s).`);
  }, [canvasRef, record, report, store, view.edgeIds, view.nodeIds]);

  // Network measures (G3.5 i2 #3; not in production): computed in the
  // layout worker over the drawn nodes and links, then shown like Visualize
  // by Degree (one undo step; Reset Node Styles restores), the top nodes
  // reported.
  const measuring = useRef(false);
  const runMeasure = useCallback(async (measure) => {
    if (measuring.current) return;
    const graph = store.graph();
    const nodeIds = view.nodeIds.filter((id) => graph.hasNode(id));
    const edgePairs = view.edgeIds
      .filter((key) => graph.hasEdge(key) && String(store.getEdge(key)?.edge_kind || '').toLowerCase() !== 'theme_line')
      .map((key) => [graph.source(key), graph.target(key)]);
    const { label } = MEASURES[measure];
    measuring.current = true;
    try {
      const scores = await requestMeasure(measure, nodeIds, edgePairs);
      if (!nodeIds.every((id) => store.getNode(id))) return; // the graph changed meanwhile
      record();
      store.patchNodes(scoreEncoding(scores));
      const top = topScores(scores, 3).filter(([, value]) => value > 0);
      const nameOf = (id) => String(store.getNode(id)?.label ?? id);
      report(top.length
        ? `${label}: highest ${top.map(([id, value]) => `${nameOf(id)} (${value.toFixed(3)})`).join(', ')}.`
        : `${label}: every drawn node scores 0.`);
    } catch (error) {
      report(`${label} could not be computed: ${error.message}`, 'warning');
    } finally {
      measuring.current = false;
    }
  }, [record, report, store, view.edgeIds, view.nodeIds]);
  return { runShortestPath, runAllPaths, runCutPoints, runCommunities, runMeasure };
}
