import { VIEW_ONLY_HINT, useViewOnly } from '../../../auth/useViewOnly.js';
import { recordExport } from '../../../services/exportAudit.js';
import React, { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { WORKSPACE_WINDOW_TYPES, getWindowLimitBlock } from '../../../workspace/state/workspaceTypes.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { getGraphState, requestGraphAction, subscribeGraphState } from '../../graph/lib/graphLinkBus.js';
import { requestChartMetric } from '../../graph/lib/layoutClient.js';
import { downloadBlob, downloadDataUrl, printImage } from '../../graph/lib/graphFile.js';
import { TABLE_SCOPES } from '../../table/lib/tableRows.js';
import { COLOR_SCHEMAS, DEFAULT_SCHEMA, SCHEMA_NAMES, nodeOwnColor } from '../lib/chartColors.js';
import { ADVANCED_HINT, CHART_METRICS, METRIC_GROUPS, isMetricAvailable, metricById } from '../lib/chartMetrics.js';
import { graphDataNotice } from '../../graph/lib/graphDataNotice.js';
import RunRemarkFlag from '../../../shared/components/RunRemarkFlag.jsx';
import { runRemark } from '../../../shared/runSettings.js';
import { resultCache } from '../lib/chartResultCache.js';
import { normalizeChartState, scopeInput, toneStep } from '../lib/chartState.js';
import { getChartDefaults, subscribeChartDefaults } from '../lib/chartDefaults.js';
import { histogramKeys, histogramValues } from '../lib/chartHistogram.js';
import { chartErrorText } from '../lib/chartErrors.js';
import ChartCard from './ChartCard.jsx';
import ChartSnapDialog from './ChartSnapDialog.jsx';
import { CELLS, SNAP_THEME, chartCell, chartsPdfFileName, figuresCell, framePages, pagesToPdf, snapFileName } from '../lib/chartSnaps.js';
import { buildChartOption } from '../lib/chartOption.js';
import { entityName } from '../../graph/report/graphReportModel.js';
import nbeLogoSvg from '../../graph/report/nbe_logo.svg?raw';
import StrokeIcon from '../../../shared/icons/StrokeIcon.jsx';
import { CHART_ICON, TOOL_ICONS } from '../../../shared/icons/windowIcons.js';
import { LinkedGraphMenu, ScopeMenu } from '../../graph/components/GraphCompanionTools.jsx';
import AlertResultsSaveButton from '../../alerts/components/AlertResultsSaveButton.jsx';
import GraphToolbarPopover from '../../graph/components/GraphToolbarPopover.jsx';
import GraphFileMenu from '../../graph/components/GraphFileMenu.jsx';

// Chart window (G5; production's Chart window, A:10519, inventoried in
// graph-chart-plan §2.4; analyst decisions 2026-11-18): linked to a Graph
// window, it charts network metrics of that graph's entities as cards.
// Scope: what the graph draws (production), what is selected, or all of it.
// Each card: production's colour toggle and schemas, full screen, close; the
// global control sets every card. Selection both ways: the graph's selected
// entities show in their own colour; a click on a bar selects on the graph.
// Take snaps (a PNG per card), Print, Reset.
//
// Window metadata: chartGraph (the Graph window id), chartState (scope,
// cards, global; normalizeChartState).

const EMPTY = Object.freeze([]);
const noopSubscribe = () => () => {};
const NO_SNAPSHOT = { version: 0, dataVersion: 0, nodes: 0, edges: 0 };
// No selection colours (shared, so it never looks changed).
const NO_COLORS = Object.freeze({});
// A chart's level, short (the snap list).
const LEVEL_LABEL = { global: 'Global', node: 'Node', edge: 'Link' };
// The NBE logo for the snaps' header (the report's, as a data URL).
const NBE_LOGO_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(nbeLogoSvg)}`;
// Why New chart is greyed, by the board's state message.
const NEW_CHART_BLOCKED = {
  'Loading the graph…': 'New chart: the graph is still loading. Charts can be added once it has loaded.',
  'The linked graph could not be loaded.': 'New chart: the linked graph could not be loaded, so there is nothing to chart.',
  'The linked graph has no data yet.': 'New chart: the linked graph has no data yet, so there is nothing to chart.',
  'Waiting for the Graph window…': 'New chart: waiting for the Graph window. Charts can be added once it is shown.',
};
const NO_CHARTS_YET = 'no charts yet. Add one with New chart.';

// Theme colours for the charts, read from the window (ECharts cannot read
// CSS variables).
const readTheme = (element) => {
  if (!element) return {};
  const style = getComputedStyle(element);
  const read = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
  return { text: read('--graph-text', '#222222'), muted: read('--graph-muted-text', '#777777'), line: read('--graph-text', '#333333'), background: read('--graph-canvas-bg', '#ffffff'), selected: read('--graph-selected', '#2563eb'), surface: read('--graph-toolbar-bg', ''), border: read('--graph-border', ''), pinText: read('--chart-pin-callout-text', ''), pinBackground: read('--chart-pin-callout-bg', ''), pinBorder: read('--chart-pin-border', ''), pinShadow: read('--chart-pin-shadow', '') };
};


// A value that stays as it was while `frozen` (read during render: no
// effect, so the frozen value is never one render late).
const useFrozenWhile = (frozen, value) => {
  const kept = useRef(value);
  if (!frozen) kept.current = value;
  return frozen ? kept.current : value;
};

// Generation (analyst decision 2026-11-18).
const CHART_MODE_OPTIONS = Object.freeze([
  { id: 'auto', label: 'Automatic', hint: 'The starting charts (Libraries ▸ Chart defaults) come up by themselves once linked' },
  { id: 'manual', label: 'Manual', hint: 'You choose: a whole category, or one chart at a time (New chart)' },
]);

// hidden: docked and not shown (kept mounted, WindowDock): dormant. It
// follows neither the graph nor its selection until shown again, then
// catches up once (analyst report 2026-11-18: a hidden Chart window
// redrawing on every graph selection made the Graph window slow).
export default function ChartWindowBody({ windowItem, hidden = false, previewId, onPreviewLoadingChange, previewColorSchema = '', previewFooterDetails }) {
  const { windows, focusWindow, openWindow, nextWindowId, updateWindowMetadata } = useWorkspace();
  // View only (the Viewer role): the charts are seen, full screen and
  // selecting on them included; none is added, changed or removed, and
  // none is exported.
  const viewOnly = useViewOnly();
  const { notify, requestConfirmation } = useNotifications();
  const windowId = windowItem.id;
  const metadata = useMemo(() => windowItem.metadata || {}, [windowItem.metadata]);
  // A window without a state of its own starts from Libraries ▸ Chart
  // defaults.
  const defaults = useSyncExternalStore(subscribeChartDefaults, getChartDefaults);
  const state = useMemo(() => {
    const normalized = normalizeChartState(metadata.chartState, defaults);
    if (!previewId || !previewColorSchema) return normalized;
    return {
      ...normalized,
      global: { ...normalized.global, colorful: true, schema: previewColorSchema },
      cards: normalized.cards.map((card) => ({ ...card, colorful: true, schema: previewColorSchema })),
    };
  }, [metadata.chartState, defaults, previewId, previewColorSchema]);
  const setState = useCallback((patch) => {
    if (previewId) return;
    updateWindowMetadata(windowId, { metadata: { chartState: { ...state, ...patch } } });
  }, [previewId, state, updateWindowMetadata, windowId]);

  const graphs = useMemo(() => windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH), [windows]);
  const graphId = metadata.chartGraph ? String(metadata.chartGraph) : '';
  const graphWindow = graphs.find((item) => item.id === graphId) || null;
  const linkTo = (id) => updateWindowMetadata(windowId, { metadata: { chartGraph: id } });

  // Unlinked only, as the Table window: right-click ▸ New Graph window opens
  // one and links this chart window to it; unavailable once the Graph /
  // Chart / Table limit is reached.
  const [menu, setMenu] = useState(null); // { x, y } in the window
  useEffect(() => {
    if (!menu) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !event.target.closest?.('.chart_context_menu')) setMenu(null);
    };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('keydown', close);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('keydown', close);
      window.removeEventListener('blur', close);
    };
  }, [menu]);
  const limitBlock = getWindowLimitBlock(windows, WORKSPACE_WINDOW_TYPES.GRAPH);
  const newGraph = () => {
    if (limitBlock || viewOnly) return;
    setMenu(null);
    const id = nextWindowId(WORKSPACE_WINDOW_TYPES.GRAPH);
    if (openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, {})) linkTo(id);
  };

  const store = graphWindow && hasGraphStore(graphId) ? getGraphStore(graphId) : null;
  const liveSnapshot = useSyncExternalStore(store && !hidden ? store.subscribe : noopSubscribe, store ? store.getSnapshot : () => NO_SNAPSHOT);
  const subscribeLink = useCallback((listener) => (graphId && !hidden ? subscribeGraphState(graphId, listener) : () => {}), [graphId, hidden]);
  const liveLink = useSyncExternalStore(subscribeLink, () => getGraphState(graphId));
  // While hidden, what was seen last (a render the workspace causes reads
  // nothing new).
  const snapshot = useFrozenWhile(hidden, liveSnapshot);
  const link = useFrozenWhile(hidden, liveLink);
  const dataNotice = graphDataNotice(snapshot, link, state.scope);
  const remark = runRemark(snapshot?.runSettings);
  const [previewSelection, setPreviewSelection] = useState(null);
  const selectedNodes = previewSelection?.nodes ?? link.selection.nodes;

  // The scope's entities and the links among them (theme lines left out,
  // as the Graph window's measures).
  const withCommunities = state.cards.some((card) => ['cohesion', 'temporal', 'communitySizes'].includes(card.metric));
  const withTimes = state.cards.some((card) => card.metric === 'temporal' || card.metric === 'heatMatrix');
  // The scope, by its content: only what the scope reads, and the graph's
  // data version (not a highlight's). A selection on the graph recomputes
  // the charts in the Selected scope alone (elsewhere it only recolours
  // them, keeping each chart and its zoom); the Graph window publishing
  // the same view again (its tab shown again) computes nothing.
  const scopeKey = useMemo(() => [
    graphId, snapshot.dataVersion ?? snapshot.version, state.scope, withCommunities, withTimes, link.weightKey, link.timeKey, link.timeSlice,
    state.scope === 'drawn' ? link.nodeIds.join('\u0001') : '',
    state.scope === 'drawn' ? link.edgeIds.join('\u0001') : '',
    state.scope === 'selected' ? link.selection.nodes.join('\u0001') : '',
  ].join('\u0002'),
  // link.selection only counts in the Selected scope (inside the key).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [graphId, snapshot.dataVersion, snapshot.version, state.scope, withCommunities, withTimes, link.weightKey, link.timeKey, link.timeSlice, link.nodeIds, link.edgeIds, state.scope === 'selected' ? link.selection.nodes : EMPTY]);
  const input = useMemo(() => (store ? scopeInput(store, link, state.scope, { communities: withCommunities, times: withTimes }) : { nodeIds: EMPTY, edges: EMPTY }),
    // Everything it reads is in scopeKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, scopeKey]);
  // The Histogram's properties over the scope (only with a Histogram card).
  const hasHistogram = state.cards.some((card) => card.metric === 'histogram');
  const histogramOptions = useMemo(
    () => (hasHistogram && store ? histogramKeys(store.graph(), input.nodeIds, input.edges.map((edge) => edge.key)) : EMPTY),
    [hasHistogram, input, store],
  );
  // Names: entities by their label (else id); links as "From → To" (with
  // their label). Kept apart, as a node id may equal a link key.
  const names = useMemo(() => {
    if (!store) return { node: {}, edge: {} };
    const graph = store.graph();
    const nodeName = (id) => {
      const label = graph.hasNode(id) ? graph.getNodeAttribute(id, 'label') : null;
      return label != null && String(label).trim() ? String(label).trim() : String(id);
    };
    const node = Object.fromEntries(input.nodeIds.map((id) => [id, nodeName(id)]));
    const edge = Object.fromEntries(input.edges.map(({ key, source, target }) => {
      const label = store.getEdge(key)?.label;
      return [key, `${nodeName(source)} → ${nodeName(target)}${label != null && String(label).trim() ? ` (${String(label).trim()})` : ''}`];
    }));
    return { node, edge };
  }, [input, store]);

  // The names by a chosen column (snaps and prints: "Identify entities
  // by"); entities without a value keep their label.
  const namesBy = (nameKey) => {
    if (!store) return { node: {}, edge: {} };
    const graph = store.graph();
    const nodeName = (id) => entityName(graph, id, nameKey);
    const node = Object.fromEntries(input.nodeIds.map((id) => [id, nodeName(id)]));
    const edge = Object.fromEntries(input.edges.map(({ key, source, target }) => {
      const label = store.getEdge(key)?.label;
      return [key, `${nodeName(source)} \u2192 ${nodeName(target)}${label != null && String(label).trim() ? ` (${String(label).trim()})` : ''}`];
    }));
    return { node, edge };
  };

  const rootRef = useRef(null);
  // The theme's colours (kept per window, so a remount draws in them at
  // once; replaced only when they differ).
  const [theme, setTheme] = useState(() => resultCache.get(windowId)?.theme || {});
  useEffect(() => {
    const next = readTheme(rootRef.current);
    setTheme((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    if (!previewId) resultCache.set(windowId, { ...resultCache.get(windowId), theme: next });
  }, [graphWindow, previewId, windowId]);
  // The graph's selection in its own colours (a link: its colour, else the
  // selection colour).
  // Kept apart per kind and by content (analyst report 2026-11-18: every
  // chart rebuilt for any selection): a node selection leaves the link
  // charts as they are and the other way round, and the same selection
  // published again changes nothing.
  const selectedEdges = previewSelection?.edges ?? link.selection.edges;
  const nodeSelectionKey = selectedNodes.join('\u0001');
  const edgeSelectionKey = selectedEdges.join('\u0001');
  const fallbackColour = theme.selected || '#2563eb';
  const nodeColors = useMemo(
    () => (store ? Object.fromEntries(selectedNodes.map((id) => [id, nodeOwnColor(store.getNode(id), fallbackColour)])) : NO_COLORS),
    // By content (nodeSelectionKey).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nodeSelectionKey, store, fallbackColour],
  );
  const edgeColors = useMemo(
    () => (store ? Object.fromEntries(selectedEdges.map((key) => [key, nodeOwnColor(store.getEdge(key), fallbackColour)])) : NO_COLORS),
    // By content (edgeSelectionKey).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [edgeSelectionKey, store, fallbackColour],
  );
  // Link charts: the selected links, and the links of the selected entities
  // in the entity's colour (analyst decision 2026-11-18: an entity selected
  // shows its pin on link charts too, e.g. Assortativity, the Heat Matrix).
  const linkColors = useMemo(() => {
    if (!nodeSelectionKey) return edgeColors;
    const out = {};
    input.edges.forEach(({ key, source, target }) => {
      const colour = nodeColors[source] || nodeColors[target];
      if (colour) out[key] = colour;
    });
    return Object.keys(out).length ? { ...out, ...edgeColors } : edgeColors;
  }, [edgeColors, input, nodeColors, nodeSelectionKey]);
  // The charts follow the selection at a lower priority than the graph:
  // a click on the graph is never held up by the charts redrawing.
  const shownNodeColors = useDeferredValue(nodeColors);
  const shownEdgeColors = useDeferredValue(linkColors);
  // A card's colours: those of the kind it measures; none for the cards
  // that show no selection (figures, Temporal), so a click passes them by.
  const coloursFor = (entry) => {
    const result = entry?.status === 'ready' ? entry.result : null;
    if (!result || result.form === 'figures' || result.form === 'time') return NO_COLORS;
    return result.kind === 'edge' ? shownEdgeColors : shownNodeColors;
  };

  // Each card's metric, computed in the worker for the current scope; a
  // newer scope supersedes an older one. Results are kept per window across
  // remounts (docked tab switches unmount the window): coming back with the
  // same scope data shows them at once, without computing again; a new card
  // computes only its own metric.
  const inputKey = scopeKey;
  const [results, setResults] = useState(() => resultCache.get(windowId)?.results || {}); // metric -> { status, result, error }
  const resultsRef = useRef(results);
  resultsRef.current = results;
  const resultsKeyRef = useRef(resultCache.get(windowId)?.key || '');
  const runRef = useRef(0);
  // A card's parameter (the Histogram's property) is part of its request.
  const paramKeyOf = (card) => (card?.param ? `${card.param.subject}:${card.param.key}` : '');
  const metricsKey = state.cards.map((card) => `${card.metric}${card.param ? `:${paramKeyOf(card)}` : ''}`).join('|');
  const requestedRef = useRef({}); // metric -> param key last asked for
  // What a metric is asked with: the scope; the Histogram, the chosen
  // property's values over the scope instead.
  const requestInput = (card) => {
    // The scope goes along: a refusal (the 5,000-entity limit) names only
    // the scopes not chosen already.
    if (card.metric !== 'histogram' || !store) return { ...input, scope: state.scope };
    const graph = store.graph();
    return {
      nodeIds: [],
      edges: [],
      values: histogramValues(graph, input.nodeIds, input.edges.map((edge) => edge.key), card.param),
      subject: card.param.subject,
      paramLabel: card.param.key === '@type' ? 'Type' : card.param.key,
    };
  };
  useEffect(() => {
    if (!store) return undefined;
    const sameInput = resultsKeyRef.current === inputKey;
    if (!sameInput) {
      runRef.current += 1;
      resultsKeyRef.current = inputKey;
    }
    const run = runRef.current;
    const current = sameInput ? resultsRef.current : {};
    const cardOf = new Map(state.cards.map((card) => [card.metric, card]));
    const metrics = [...cardOf.keys()];
    // Missing, or asked with another parameter.
    const todo = metrics.filter((metric) => !current[metric] || (current[metric].param || '') !== paramKeyOf(cardOf.get(metric)));
    setResults(Object.fromEntries(metrics.map((metric) => [metric, todo.includes(metric) ? { status: 'loading' } : current[metric]])));
    todo.forEach((metric) => {
      const card = cardOf.get(metric);
      const param = paramKeyOf(card);
      requestedRef.current[metric] = param;
      // Only the latest request for a metric lands (a parameter changed
      // while an older one ran).
      const latest = () => runRef.current === run && requestedRef.current[metric] === param;
      requestChartMetric(metric, requestInput(card))
        .then((result) => { if (latest()) setResults((now) => ({ ...now, [metric]: { status: 'ready', result, param } })); })
        .catch((error) => { if (latest()) setResults((now) => ({ ...now, [metric]: { status: 'error', error: chartErrorText(error), param } })); });
    });
    return undefined;
    // When the scope's data or the set of metrics changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputKey, metricsKey, store]);
  // Kept for the next mount: the finished results only (a request still
  // running when the window unmounts is asked again).
  useEffect(() => {
    if (previewId) return;
    const ready = Object.fromEntries(Object.entries(results).filter(([, entry]) => entry.status === 'ready'));
    resultCache.set(windowId, { ...resultCache.get(windowId), key: resultsKeyRef.current, results: ready });
  }, [previewId, results, windowId]);
  // Closed Chart windows: their kept results go.
  useEffect(() => {
    if (previewId) return;
    const open = new Set(windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART).map((item) => item.id));
    [...resultCache.keys()].forEach((id) => { if (!open.has(id)) resultCache.delete(id); });
  }, [previewId, windows]);

  // The board comes back where it was scrolled to.
  const gridRef = useRef(null);
  const boardShown = Boolean(store && snapshot.nodes && state.cards.length);
  useLayoutEffect(() => {
    const top = resultCache.get(windowId)?.scrollTop;
    if (boardShown && gridRef.current && top) gridRef.current.scrollTop = top;
    // On showing the board (a mount, or the first cards).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardShown]);

  /* ── Cards ── */
  // offset: its place among cards created together (a category).
  const newCard = (metricId, offset = 0) => ({
    id: `${metricId}-${Date.now().toString(36)}`, metric: metricId, colorful: state.global.colorful, schema: state.global.schema, tone: toneStep(state.toneCount + offset),
  });
  // New cards first, and the tone count moved past them.
  const withNewCards = (metricIds) => ({ cards: [...metricIds.map(newCard), ...state.cards], toneCount: state.toneCount + metricIds.length });
  // The metrics not yet on the board (available ones only), in menu order.
  const missing = (metricIds) => metricIds.filter((id) => isMetricAvailable(metricById(id)) && !state.cards.some((card) => card.metric === id));
  const addCard = (metricId) => {
    if (!missing([metricId]).length) return;
    // A new chart comes first, at the top of the board (analyst decision
    // 2026-11-18).
    setState(withNewCards([metricId]));
    setMenuOpen(false);
  };
  // Manual, a whole category at once: checked, all its charts come up (the
  // ones missing); unchecked, they all go. The menu stays open.
  const groupMetrics = (groupId) => CHART_METRICS.filter((metric) => metric.group === groupId && isMetricAvailable(metric)).map((metric) => metric.id);
  const groupState = (groupId) => {
    const ids = groupMetrics(groupId);
    const shown = ids.filter((id) => state.cards.some((card) => card.metric === id)).length;
    return shown === 0 ? 'false' : shown === ids.length ? 'true' : 'mixed';
  };
  // Unticking removes charts: asked first (owner, 2026-12-25).
  const toggleGroup = async (groupId) => {
    if (viewOnly) return;
    const ids = groupMetrics(groupId);
    if (groupState(groupId) === 'true') {
      const group = METRIC_GROUPS.find((entry) => entry.id === groupId);
      const level = (group?.label || '').replace(/ Charts$/, '').toLowerCase();
      const count = state.cards.filter((card) => ids.includes(card.metric)).length;
      const confirmed = await requestConfirmation({
        title: `Remove every ${level} chart?`,
        message: `The ${count.toLocaleString()} ${level} ${count === 1 ? 'chart on this board is' : 'charts on this board are'} removed. This cannot be undone.`,
        confirmText: 'Remove',
        cancelText: 'Keep',
        icon: 'warning',
      });
      if (!confirmed) return;
      // The board as it is now (it may have changed while asking).
      handlersRef.current.removeCards((card) => ids.includes(card.metric));
    } else {
      setState(withNewCards(missing(ids)));
    }
  };
  // Automatic: once linked to a graph, the starting charts (Libraries ▸
  // Chart defaults; the Global-level ones unless chosen otherwise) come up by
  // themselves (once per graph: charts closed afterwards stay closed).
  useEffect(() => {
    if (previewId || !graphWindow || state.mode !== 'auto' || state.seeded === graphId) return;
    setState({ seeded: graphId, ...withNewCards(missing(defaults.autoMetrics)) });
    // Only on linking, or on turning Automatic on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphWindow, graphId, previewId, state.mode, state.seeded]);
  // Switching to Automatic fills the board at once (the global charts
  // missing); to Manual, the board is left as it is.
  // Not for a view-only account (Automatic would add charts): hidden, and
  // refused here too.
  const setMode = (mode) => { if (!viewOnly) setState({ mode, seeded: mode === 'auto' ? '' : state.seeded }); };
  const changeCard = (cardId, patch) => setState({ cards: state.cards.map((card) => (card.id === cardId ? { ...card, ...patch } : card)) });
  // Removes the cards that match, from the board as it is now.
  const removeCards = (match) => {
    if (fullCard && state.cards.some((card) => card.id === fullCard && match(card))) setFullCard(null);
    setState({ cards: state.cards.filter((card) => !match(card)) });
  };
  const closeCard = (cardId) => {
    setState({ cards: state.cards.filter((card) => card.id !== cardId) });
    if (fullCard === cardId) setFullCard(null);
  };
  // The global control sets every card (production).
  const setGlobal = (patch) => {
    const global = { ...state.global, ...patch };
    setState({ global, cards: state.cards.map((card) => ({ ...card, ...patch })) });
  };
  const [fullCard, setFullCard] = useState(null);
  useEffect(() => {
    if (!fullCard) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setFullCard(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [fullCard]);

  /* ── New chart menu ── */
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (event) => {
      if (event.type === 'keydown') {
        // An Escape a confirmation answered already is not the menu's.
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      } else if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('keydown', close);
    };
  }, [menuOpen]);
  // Keyboard (as the Graph window's context menu): Up / Down move through
  // the headings and charts (round), Home / End to the first / last, Enter
  // or Space ticks (each is a button); Escape closes; Tab leaves it.
  const menuEntries = () => [...(menuListRef.current?.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"]') || [])];
  const onMenuKeyDown = (event) => {
    if (event.key === 'Tab') {
      setMenuOpen(false);
      return;
    }
    const list = menuEntries();
    if (!list.length) return;
    const index = list.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? (index + 1) % list.length
      : event.key === 'ArrowUp' ? (index <= 0 ? list.length - 1 : index - 1)
        : event.key === 'Home' ? 0
          : event.key === 'End' ? list.length - 1
            : null;
    if (next === null) return;
    event.preventDefault();
    list[next].focus();
  };
  // The menu is placed in the Chart window itself, kept inside it (it was
  // cropped by the window's edge when it hung off its button): under the
  // button, moved left to fit, as wide as the window allows (its columns
  // reflow), scrolling when the window is short.
  const menuButtonRef = useRef(null);
  const menuListRef = useRef(null);
  const [menuBox, setMenuBox] = useState(null);
  useLayoutEffect(() => {
    if (!menuOpen) {
      setMenuBox(null);
      return undefined;
    }
    const place = () => {
      const frame = rootRef.current?.getBoundingClientRect();
      const button = menuButtonRef.current?.getBoundingClientRect();
      if (!frame || !button) return;
      // Not laid out (no size): left as it is.
      if (!frame.width || !frame.height) {
        setMenuBox({});
        return;
      }
      const gutter = 8;
      const width = Math.min(600, Math.max(0, frame.width - gutter * 2));
      const listWidth = Math.min(width, menuListRef.current?.offsetWidth || width);
      const top = button.bottom - frame.top + 4;
      setMenuBox({
        top,
        left: Math.max(gutter, Math.min(button.left - frame.left, frame.width - listWidth - gutter)),
        width,
        maxHeight: Math.max(120, frame.height - top - gutter),
      });
    };
    place();
    // Once more after the first frame: the menu's own width is known then.
    const frame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(place) : null;
    window.addEventListener('resize', place);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener('resize', place);
    };
  }, [menuOpen]);
  // Opened: the first entry takes the focus once the menu is placed (shown).
  useEffect(() => {
    const list = menuListRef.current;
    if (!menuOpen || !menuBox || !list || list.contains(document.activeElement)) return;
    list.querySelector('[role="menuitem"], [role="menuitemcheckbox"]')?.focus();
  }, [menuOpen, menuBox]);

  /* ── Chart <-> graph ── */
  // kind: 'node' | 'edge' (the card's metric).
  // target: an id, or several (a bin's or a cell's members). Adding: they
  // join the selection, or leave it when all of them are in it already.
  const select = (target, adding, kind = 'node') => {
    const ids = Array.isArray(target) ? target : [target];
    const toggle = (list) => {
      const present = new Set(list);
      if (ids.every((id) => present.has(id))) {
        const gone = new Set(ids);
        return list.filter((entry) => !gone.has(entry));
      }
      return [...list, ...ids.filter((id) => !present.has(id))];
    };
    const nodes = kind === 'node' ? (adding ? toggle(selectedNodes) : ids) : (adding ? selectedNodes : []);
    const edges = kind === 'edge' ? (adding ? toggle(selectedEdges) : ids) : (adding ? selectedEdges : []);
    if (previewId) setPreviewSelection({ nodes, edges });
    else requestGraphAction(graphId, { type: 'select', nodes, edges });
  };
  const focus = (target, kind = 'node') => {
    const ids = Array.isArray(target) ? target : [target];
    const done = requestGraphAction(graphId, { type: 'focus', nodes: kind === 'node' ? ids : [], edges: kind === 'edge' ? ids : [] });
    if (!done) focusWindow(graphId);
  };

  // Stable handlers for the cards (memoized: a card re-renders only when
  // its own props change, not on every render of the window).
  const handlersRef = useRef({});
  handlersRef.current = { changeCard, closeCard, select, focus, removeCards };
  const onCardChange = useCallback((...args) => handlersRef.current.changeCard(...args), []);
  const onCardClose = useCallback((...args) => handlersRef.current.closeCard(...args), []);
  const onCardSelect = useCallback((...args) => handlersRef.current.select(...args), []);
  const onCardFocus = useCallback((...args) => handlersRef.current.focus(...args), []);

  /* ── Snaps, print, reset ── */
  const charts = useRef(new Map()); // card id -> ECharts instance
  const onReady = useCallback((cardId, chart) => {
    if (chart) charts.current.set(cardId, chart);
    else charts.current.delete(cardId);
  }, []);
  // Each chart as a picture, as drawn now: [{ id, title, url }] (cards not
  // drawn yet left out); ids: those cards only, else every card.
  // size: the cell size (CELLS.group: two across an A4 page; CELLS.single:
  // one at full width).
  // nameKey: the column naming the entities ('' = the label).
  const pictures = async (ids = null, size = CELLS.group, nameKey = '') => {
    const named = nameKey ? namesBy(nameKey) : names;
    // The ECharts module (loaded already: the cards draw with it).
    // Not loaded: said, not passed by as "nothing to capture".
    const engine = await import('../lib/echarts.js').then((module) => module.default).catch(() => {
      throw new Error('The chart drawing library could not be loaded.');
    });
    const list = await Promise.all(state.cards.filter((card) => !ids || ids.includes(card.id)).map(async (card) => {
      const entry = results[card.metric];
      if (entry?.status !== 'ready') return null;
      const metric = metricById(card.metric);
      const title = metric?.label || card.metric;
      const level = LEVEL_LABEL[metric?.group] || '';
      // Drawn for the white body (the snap's palette), with the card's own
      // colours, its selection pins and the zoom it shows now.
      const cellTheme = { ...SNAP_THEME, selected: theme.selected, tone: (COLOR_SCHEMAS[card.schema] || COLOR_SCHEMAS[DEFAULT_SCHEMA])(card.tone) };
      if (entry.result.form === 'figures') return { id: card.id, title, url: figuresCell({ title, level, items: entry.result.items, theme: cellTheme, size }) };
      const live = charts.current.get(card.id);
      if (!live) return null;
      const kind = entry.result.kind === 'edge' ? 'edge' : 'node';
      const { option } = buildChartOption(entry.result, { names: named[kind] || {}, colorful: card.colorful, schema: card.schema, selectedColors: coloursFor(entry), theme: cellTheme, paper: true });
      const zoom = typeof live.getModel === 'function' ? live.getModel()?.getComponent?.('dataZoom', 0)?.option : null;
      const zoomed = zoom && Number.isFinite(zoom.start) && Array.isArray(option.dataZoom)
        ? { ...option, dataZoom: option.dataZoom.map((entryZoom) => ({ ...entryZoom, start: zoom.start, end: zoom.end })) }
        : option;
      const url = await chartCell({ engine, live, option: zoomed, title, level, theme: cellTheme, size });
      return url ? { id: card.id, title, url } : null;
    }));
    return list.filter(Boolean);
  };

  /* ── Take snaps / Print charts (a popup: which charts, the layout, the
     naming) ── */
  const [exportPopup, setExportPopup] = useState(null); // 'snap' | 'print'
  // The charts' pictures for a naming (two across), made once per naming
  // while the popup is open.
  const cellCache = useRef(new Map()); // nameKey -> Promise<{ id: { id, title, url } }>
  const cellsFor = (nameKey) => {
    if (!cellCache.current.has(nameKey)) {
      cellCache.current.set(nameKey, pictures(null, CELLS.group, nameKey).then((list) => Object.fromEntries(list.map((picture) => [picture.id, picture]))));
    }
    return cellCache.current.get(nameKey);
  };
  const exportCharts = state.cards.map((card) => {
    const metric = metricById(card.metric);
    const entry = results[card.metric];
    return {
      id: card.id,
      title: metric?.label || card.metric,
      level: LEVEL_LABEL[metric?.group] || '',
      ready: entry?.status === 'ready' && (entry.result.form === 'figures' || charts.current.has(card.id)),
    };
  });
  const nameKeys = useMemo(() => (store && exportPopup ? store.propertyKeys() : []), [exportPopup, store]);
  const openExport = (purpose) => {
    cellCache.current = new Map();
    setExportPopup(purpose);
  };
  // The frame's right-hand lines: where the charts come from, and the snap.
  const snapFrame = (count) => ({
    remark: remark?.marked ? remark.short : '',
    logoUrl: NBE_LOGO_URL,
    source: `Source: ${graphWindow?.title || 'Graph'} \u00b7 ${TABLE_SCOPES.find((entry) => entry.id === state.scope)?.label || ''} scope`,
    details: `${windowItem.title} \u00b7 ${count} ${count === 1 ? 'chart' : 'charts'} \u00b7 ${new Date().toLocaleString('en-GB')}`,
  });
  // Group: the chosen charts two across A4 pages. -> [page data URL]
  // onMissing(cells): the charts whose picture did not load in time.
  const groupPages = async (ids, nameKey = '', onMissing = null) => {
    const byId = await cellsFor(nameKey);
    const chosen = ids.map((id) => byId[id]).filter(Boolean);
    return chosen.length ? framePages(chosen, { ...snapFrame(chosen.length), layout: 'group', onMissing }) : [];
  };
  // Individual: each chart on its own A4 page, at the page's full width.
  // -> [{ id, title, page }]; page null when it could not be framed: never
  // the bare chart, every page is marked (owner, 2026-12-25).
  const singlePages = async (ids, nameKey = '') => {
    const cells = await pictures(ids, CELLS.single, nameKey);
    return Promise.all(cells.map(async (cell) => ({ id: cell.id, title: cell.title, page: (await framePages([cell], { ...snapFrame(1), layout: 'single' }))[0] || null })));
  };
  const previewTiles = async (nameKey) => Object.fromEntries(Object.values(await cellsFor(nameKey)).map((picture) => [picture.id, picture.url]));
  const titleOf = (id) => exportCharts.find((chart) => chart.id === id)?.title || id;
  // Charts chosen that are not on the pages (their picture did not come in
  // time), named.
  const missingWarning = (titles, noun) => {
    if (!titles.length) return;
    const count = titles.length;
    exportWarning(`${count === 1 ? '1 chart' : `${count.toLocaleString()} charts`} could not be drawn in time and ${count === 1 ? 'is' : 'are'} not in the ${noun}: ${titles.join(', ')}.`);
  };
  const exportWarning = (message) => notify({ title: exportPopup === 'print' ? 'Print charts' : 'Take snaps', message, level: 'warning', source: windowItem.title });
  // Print ▸ Download PDF: the pages as one PDF.
  const downloadPagesPdf = async (pages, now) => {
    const doc = await pagesToPdf(pages, { title: `${windowItem.title} \u00b7 charts` });
    downloadBlob(chartsPdfFileName(windowItem.title, now), doc.output('blob'));
  };
  // A failure (the PDF library, a canvas step) is said, with its reason.
  const submitExport = async (request) => {
    const pdf = exportPopup === 'print' && request.action === 'download';
    const noun = pdf ? 'PDF' : exportPopup === 'print' ? 'print' : 'snap';
    try {
      await makeExport(request, noun);
    } catch (error) {
      const raw = String(error?.message || error || '').trim().replace(/\.$/, '');
      // "…could not be made: the chart drawing library…" (no capital after the colon).
      const reason = /^[A-Z][a-z]/.test(raw) ? raw[0].toLowerCase() + raw.slice(1) : raw;
      exportWarning(`The ${noun} could not be made${reason ? `: ${reason}` : ''}.`);
    }
  };
  const makeExport = async ({ ids, mode, nameKey, action = 'take' }, noun) => {
    const byId = await cellsFor(nameKey);
    if (!ids.some((id) => byId[id])) {
      exportWarning('No chart to capture yet.');
      return;
    }
    const now = new Date();
    if (mode === 'group') {
      const late = ids.filter((id) => !byId[id]);
      const pages = await groupPages(ids, nameKey, (cells) => late.push(...cells.map((cell) => cell.id)));
      if (!pages.length) {
        exportWarning('The charts could not be drawn on a page. Try Individual.');
        return;
      }
      missingWarning(late.map(titleOf), noun);
      recordExport({ kind: 'snap', rows: pages.length }); // B-64: snaps, a print or its PDF
      if (exportPopup === 'print' && action === 'download') await downloadPagesPdf(pages, now);
      else if (exportPopup === 'print') printImage(pages, { pages: true });
      else pages.forEach((url, index) => downloadDataUrl(snapFileName(windowItem.title, '', now, pages.length > 1 ? { number: index + 1, count: pages.length } : null), url));
    } else {
      const pages = (await singlePages(ids, nameKey)).filter((entry) => entry.page);
      if (!pages.length) {
        exportWarning('The charts could not be drawn on a page.');
        return;
      }
      missingWarning(ids.filter((id) => !pages.some((entry) => entry.id === id)).map(titleOf), noun);
      recordExport({ kind: 'snap', rows: pages.length }); // B-64
      if (exportPopup === 'print' && action === 'download') await downloadPagesPdf(pages.map((entry) => entry.page), now);
      else if (exportPopup === 'print') printImage(pages.map((entry) => entry.page), { pages: true });
      else pages.forEach((entry) => downloadDataUrl(snapFileName(windowItem.title, entry.title, now), entry.page));
    }
    setExportPopup(null);
  };
  // Asked first (owner, 2026-12-25): a hand-built board cannot be undone.
  const resetCharts = async () => {
    if (viewOnly || !state.cards.length) return;
    const count = state.cards.length;
    const confirmed = await requestConfirmation({
      title: 'Remove every chart?',
      message: `The ${count.toLocaleString()} ${count === 1 ? 'chart on this board is' : 'charts on this board are'} removed. This cannot be undone.`,
      confirmText: 'Remove',
      cancelText: 'Keep',
      icon: 'warning',
    });
    if (!confirmed) return;
    setFullCard(null);
    handlersRef.current.removeCards(() => true);
  };

  // Nothing drawn yet: the Graph window may still be fetching, or have failed.
  const graphStatus = (store && !snapshot.nodes && snapshot.status) || {};
  const graphLoading = (graphStatus.state === 'loading' || graphStatus.state === 'queued')
    && !(previewId && graphStatus.refreshing);
  const graphError = graphStatus.state === 'error' ? graphStatus.message || '' : '';
  let empty = '';
  if (graphLoading) empty = 'Loading the graph…';
  else if (graphStatus.state === 'error') empty = 'The linked graph could not be loaded.';
  else if (!store || !snapshot.nodes) empty = 'The linked graph has no data yet.';
  else if (!link.live && state.scope !== 'all') empty = 'Waiting for the Graph window…';
  // Selected with nothing selected: said once for the board (as the Table
  // window), not "Nothing to chart" on every card. New chart stays open.
  const nothingSelected = !empty && state.scope === 'selected' && !input.nodeIds.length;

  const [previewHasCard, setPreviewHasCard] = useState(false);
  const markPreviewCardReady = useCallback(() => setPreviewHasCard(true), []);
  const previewLoading = Boolean(graphWindow && (graphLoading || (!empty && !previewHasCard && state.cards.some((card) => metricById(card.metric)))));
  useLayoutEffect(() => {
    onPreviewLoadingChange?.(previewLoading);
  }, [onPreviewLoadingChange, previewLoading]);

  /* ── Not linked, or the graph went ── */
  if (previewId && !graphWindow) {
    return (
      <>
        <p className="presentation_empty" role="status">This chart has no linked Graph window.</p>
        {previewFooterDetails ? <footer className="chart_footer">{previewFooterDetails}</footer> : null}
      </>
    );
  }
  if (!graphWindow) {
    return (
      <div className="workspace_window_body chart_window_body">
        <div
          ref={rootRef}
          className="chart_window"
          onContextMenu={(event) => {
            event.preventDefault();
            // Hidden for a view-only account, as in the Table window (owner
            // rule: hide what cannot be used; the item stays disabled too).
            if (viewOnly) return;
            const box = rootRef.current?.getBoundingClientRect();
            setMenu({ x: event.clientX - (box?.left || 0), y: event.clientY - (box?.top || 0) });
          }}
        >
          <div className="chart_state" role="status">
            <h4>{graphId ? 'The linked Graph window was closed' : 'Link a Graph window'}</h4>
            <p>{graphs.length ? 'Choose the graph to chart.' : 'Open a Graph window first; its network metrics are charted here.'}</p>
            {graphs.length ? (
              <ul className="chart_pick" aria-label="Graph windows">
                {graphs.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="chart_button" onClick={() => linkTo(item.id)}>{item.title}</button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {viewOnly ? null : limitBlock
            ? <p className="chart_state_tip">{`You can have up to ${limitBlock.limit} ${limitBlock.label} windows open at a time. Close one to open another.`}</p>
            : <p className="chart_state_tip"><strong>Tip:</strong> To start a new graph from here, open the context menu.</p>}
          {menu ? (
            <div className="graph_context_menu chart_context_menu" role="menu" aria-label="Chart actions" style={{ left: menu.x, top: menu.y }} onContextMenu={(event) => event.preventDefault()}>
              <button
                type="button"
                role="menuitem"
                className="graph_context_menu_item"
                aria-disabled={viewOnly || Boolean(limitBlock)}
                title={viewOnly ? VIEW_ONLY_HINT : limitBlock ? `You can have up to ${limitBlock.limit} ${limitBlock.label} windows open at a time. Close one to open another.` : 'Open a new Graph window and chart it here'}
                onClick={newGraph}
                autoFocus
              >
                New Graph window
              </button>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="workspace_window_body chart_window_body">
      <div ref={rootRef} className="chart_window">
        {/* The Graph window's toolbar (analyst decision 2026-11-18): every
            top option in one bar, the global colour control included. */}
        {!previewId && <div className="graph_window_toolbar chart_toolbar">
          <p className="graph_window_counts" aria-live="polite">
            <strong>{input.nodeIds.length.toLocaleString()}</strong> {input.nodeIds.length === 1 ? 'entity' : 'entities'} · <strong>{input.edges.length.toLocaleString()}</strong> {input.edges.length === 1 ? 'link' : 'links'} in scope
          </p>
          <RunRemarkFlag remark={remark} />
          {dataNotice ? <span className="graph_window_flag is-warning linkx_tooltip_anchor" role="status" data-tooltip-placement="bottom" data-tooltip={dataNotice.detail}>{dataNotice.label}</span> : null}
          <LinkedGraphMenu icon={CHART_ICON} graphs={graphs} graphId={graphId} onLink={linkTo} onShow={() => focusWindow(graphId)} />
          <ScopeMenu scopes={TABLE_SCOPES} scope={state.scope} onScope={(scope) => setState({ scope })} />
          {/* Hidden for a view-only account (Automatic would add charts;
              owner, 2026-12-25), and disabled as well. */}
          {viewOnly ? null : (
            <GraphToolbarPopover label="Generation" tooltip={`Generation: ${CHART_MODE_OPTIONS.find((entry) => entry.id === state.mode).hint}`} icon={<StrokeIcon d={TOOL_ICONS.generation} />} text={CHART_MODE_OPTIONS.find((entry) => entry.id === state.mode).label} disabled={viewOnly}>
              {(close) => (
                <>
                  <strong>Generation</strong>
                  {CHART_MODE_OPTIONS.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={entry.id === state.mode}
                      className="graph_overlay_menu_item is-described"
                      onClick={() => { close(); if (entry.id !== state.mode) setMode(entry.id); }}
                    >
                      <span className="graph_overlay_menu_check" aria-hidden="true">{entry.id === state.mode ? '✓' : ''}</span>
                      <span>
                        {entry.label}
                        <small>{entry.hint}</small>
                      </span>
                    </button>
                  ))}
                </>
              )}
            </GraphToolbarPopover>
          )}
          <div ref={menuRef} className="chart_new">
            <button ref={menuButtonRef} type="button" className="graph_window_button is-compact chart_new_button" aria-haspopup="menu" aria-expanded={menuOpen} disabled={viewOnly || Boolean(empty)} title={viewOnly ? VIEW_ONLY_HINT : empty ? NEW_CHART_BLOCKED[empty] || `New chart: ${empty}` : undefined} onClick={() => setMenuOpen((open) => !open)}>
              <StrokeIcon d={TOOL_ICONS.plus} /> New chart
            </button>
            {menuOpen ? (
              <div
                ref={menuListRef}
                className="chart_menu"
                role="menu"
                aria-label="New chart"
                onKeyDown={onMenuKeyDown}
                style={menuBox ? { top: menuBox.top, left: menuBox.left, maxWidth: menuBox.width, maxHeight: menuBox.maxHeight } : { visibility: 'hidden' }}
              >
                {METRIC_GROUPS.map((group) => (
                  <div key={group.id} className="chart_menu_group" role="group" aria-label={group.label}>
                    {/* The whole category (Manual's first way): checked, all of its charts. */}
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={groupState(group.id)}
                      className="chart_menu_heading"
                      title={groupState(group.id) === 'true' ? `Remove every ${group.label.replace(/s$/, '').toLowerCase()}` : `Show every ${group.label.replace(/s$/, '').toLowerCase()} (${groupMetrics(group.id).length})`}
                      onClick={() => toggleGroup(group.id)}
                    >
                      <span className={`chart_menu_box is-${groupState(group.id)}`} aria-hidden="true" />
                      {group.label}
                      <span className="chart_menu_count">{groupMetrics(group.id).length}</span>
                    </button>
                    {CHART_METRICS.filter((metric) => metric.group === group.id).map((metric) => {
                      const available = isMetricAvailable(metric);
                      const created = state.cards.some((card) => card.metric === metric.id);
                      return (
                        <button
                          key={metric.id}
                          type="button"
                          role="menuitem"
                          className="chart_menu_item"
                          aria-disabled={!available || created}
                          title={!available ? `Arrives with ${metric.slice}` : created ? 'Already on the board' : metric.hint || ''}
                          aria-description={metric.advanced ? `Advanced. ${ADVANCED_HINT}` : undefined}
                          onClick={() => addCard(metric.id)}
                        >
                          <span>
                            {metric.label}
                            {metric.advanced ? <span className="chart_advanced_tag" aria-hidden="true">Advanced</span> : null}
                          </span>
                          {created ? <span className="chart_menu_note">✓</span> : !available ? <span className="chart_menu_note">{metric.slice}</span> : null}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className="graph_window_tools" role="group" aria-label="Charts">
            {/* An STR alert's linked window: its results saved from here. */}
            <AlertResultsSaveButton windowItem={windowItem} />
            {/* The global control (production's top bar), in a panel. */}
            <GraphToolbarPopover label="Colours" tooltip={viewOnly ? VIEW_ONLY_HINT : state.cards.length ? 'Colours: the global control, for every chart' : `Colours: ${NO_CHARTS_YET}`} role="dialog" icon={<StrokeIcon d={TOOL_ICONS.colours} />} active={state.global.colorful} disabled={viewOnly || !state.cards.length}>
              {() => (
                <div className="chart_colours">
                  <strong>Global control</strong>
                  <label className="chart_colours_row">
                    <span className="chart_switch">
                      <input type="checkbox" aria-label="Colour every chart" checked={state.global.colorful} onChange={(event) => setGlobal({ colorful: event.target.checked })} />
                      <span aria-hidden="true" />
                    </span>
                    Colour by the schema
                  </label>
                  <label className="chart_colours_row">
                    Schema
                    <select className="chart_select" aria-label="Colour schema of every chart" value={state.global.schema} onChange={(event) => setGlobal({ schema: event.target.value })}>
                      {SCHEMA_NAMES.map((name) => <option key={name} value={name}>{name}</option>)}
                    </select>
                  </label>
                  <small>Sets every chart; each card keeps its own controls.</small>
                </div>
              )}
            </GraphToolbarPopover>
            <button
              type="button"
              className={`graph_window_icon_button${state.follow ? ' is-active' : ''} linkx_tooltip_anchor`}
              aria-label="Follow selection"
              aria-pressed={state.follow}
              data-tooltip-placement="bottom"
              data-tooltip={state.follow ? 'Follow selection: on (each chart zooms to what is selected on the graph)' : 'Follow selection: off'}
              onClick={() => setState({ follow: !state.follow })}
            >
              <StrokeIcon d={TOOL_ICONS.follow} />
            </button>
            {/* Hidden for a view-only account (owner, 2026-12-03: hide what
                cannot be used), as in the Table window. */}
            {/* No charts: greyed, saying why (the menu's own tooltip is its
                name). */}
            {viewOnly ? null : !state.cards.length ? (
              <div className="graph_overlay_menu">
                <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Export" aria-haspopup="menu" data-tooltip-placement="bottom" data-tooltip={`Export: ${NO_CHARTS_YET}`} disabled>
                  <StrokeIcon d={TOOL_ICONS.export} />
                </button>
              </div>
            ) : <GraphFileMenu
              label="Export"
              icon={<StrokeIcon d={TOOL_ICONS.export} />}
              onPick={(id) => openExport(id === 'snaps' ? 'snap' : 'print')}
              items={[
                { id: 'snaps', label: 'Take snaps…', hint: 'A4 PNG pages: all or some charts, two across or one each' },
                { id: 'print', label: 'Print charts…', hint: 'A4 pages: all or some charts, two across or one each' },
              ]}
            />}
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Reset" data-tooltip-placement="bottom" data-tooltip={viewOnly ? VIEW_ONLY_HINT : state.cards.length ? 'Reset: remove every chart' : 'Reset: no charts to remove.'} disabled={viewOnly || !state.cards.length} onClick={resetCharts}>
              <StrokeIcon d={TOOL_ICONS.reset} />
            </button>
          </div>
        </div>}
        {graphLoading ? (
          previewId ? null : <WindowLoadScreen className="is-block" label="Loading the graph…" />
        ) : empty ? (
          <div className="chart_state" role="status"><p>{empty}</p>{graphError ? <p>{graphError}</p> : null}</div>
        ) : nothingSelected && state.cards.length ? (
          <div className="chart_state" role="status">
            <p>{previewId ? 'Nothing selected on the linked graph.' : 'Nothing selected on the graph. Select entities there, or switch the scope.'}</p>
          </div>
        ) : state.cards.length ? (
          <div
            ref={gridRef}
            className="chart_grid"
            onScroll={previewId ? undefined : (event) => { resultCache.set(windowId, { ...resultCache.get(windowId), scrollTop: event.currentTarget.scrollTop }); }}
          >
            {state.cards.map((card) => {
              const metric = metricById(card.metric);
              if (!metric) return null;
              // Each card its own colour along its schema, at the step it
              // was given when created (analyst decision 2026-11-18): kept
              // when cards are added or removed.
              const tone = (COLOR_SCHEMAS[card.schema] || COLOR_SCHEMAS[DEFAULT_SCHEMA])(card.tone);
              return (
                <ChartCard
                  key={card.id}
                  card={card}
                  preview={Boolean(previewId)}
                  workKey={previewId ? `${previewId}:${card.id}` : card.id}
                  metric={metric}
                  state={results[card.metric]}
                  names={names}
                  selectedColors={coloursFor(results[card.metric])}
                  theme={theme}
                  full={fullCard === card.id}
                  follow={state.follow}
                  histogramOptions={card.metric === 'histogram' ? histogramOptions : undefined}
                  tone={tone}
                  readOnly={viewOnly}
                  onChange={onCardChange}
                  onClose={onCardClose}
                  onFull={setFullCard}
                  onSelect={onCardSelect}
                  onFocus={previewId ? undefined : onCardFocus}
                  onReady={onReady}
                  onPreviewReady={previewId && !previewHasCard ? markPreviewCardReady : undefined}
                />
              );
            })}
          </div>
        ) : (
          <>
            <div className="chart_state" role="status">
              <h4>No charts yet</h4>
              {previewId ? null : <p>Each chart measures the linked graph in its scope; selecting on a chart selects on the graph.</p>}
            </div>
            {previewId ? null : <p className="chart_state_tip is-above-footer"><strong>Tip:</strong> To create a chart, choose <strong>New chart</strong> in the toolbar.</p>}
          </>
        )}
        {exportPopup ? (
          <ChartSnapDialog
            purpose={exportPopup}
            charts={exportCharts}
            nameKeys={nameKeys}
            load={previewTiles}
            compose={groupPages}
            onSubmit={submitExport}
            onCancel={() => setExportPopup(null)}
          />
        ) : null}
        <footer className="chart_footer">
          {previewId ? previewFooterDetails : null}
          {previewId ? (
            <span className="presentation_footer_counts">
              <span>{state.cards.length.toLocaleString()}</span> {state.cards.length === 1 ? 'chart' : 'charts'}
              {selectedNodes.length + selectedEdges.length ? <> · <span>{(selectedNodes.length + selectedEdges.length).toLocaleString()}</span> selected</> : null}
            </span>
          ) : (
            <span>{state.cards.length.toLocaleString()} {state.cards.length === 1 ? 'chart' : 'charts'}{selectedNodes.length + selectedEdges.length ? ` · ${(selectedNodes.length + selectedEdges.length).toLocaleString()} selected on the graph` : ''}</span>
          )}
          {previewId ? null : <span className="chart_footer_hint">Click a bar to select it on the graph · Ctrl / Shift + click adds · double-click focuses it · a pin marks what is selected: click it to zoom</span>}
        </footer>
      </div>
    </div>
  );
}

