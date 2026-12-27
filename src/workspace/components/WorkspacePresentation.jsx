import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import ChartWindowBody from '../../features/chart/components/ChartWindowBody.jsx';
import GraphCanvas from '../../features/graph/components/GraphCanvas.jsx';
import TableWindowBody from '../../features/table/components/TableWindowBody.jsx';
import GraphProfileCards from '../../features/graph/components/GraphProfileCards.jsx';
import GraphLayoutMenu from '../../features/graph/components/GraphLayoutMenu.jsx';
import GraphAlertRow from '../../features/graph/components/GraphAlertRow.jsx';
import GraphCardNode from '../../features/graph/components/GraphCardNode.jsx';
import { alertFocusNode, alertNodeIds, graphAlertMetric } from '../../features/graph/lib/graphAlerts.js';
import { SCHEMA_NAMES } from '../../features/chart/lib/chartColors.js';
import { getChartDefaults, subscribeChartDefaults } from '../../features/chart/lib/chartDefaults.js';
import { normalizeChartState } from '../../features/chart/lib/chartState.js';
import { getTableDefaults, subscribeTableDefaults } from '../../features/table/lib/tableDefaults.js';
import { normalizeTableState } from '../../features/table/lib/tableRows.js';
import { resolveProfileSettings, getProfileSettings } from '../../features/graph/lib/nodeProfile.js';
import { getActiveDomainKey } from '../../features/configuration/lib/configModel.js';
import { isPresentationLoaded } from '../../features/graph/lib/domainPresentation.js';
import { useSession } from '../../shared/session/useSession.js';
import WindowLoadScreen from '../../shared/components/WindowLoadScreen.jsx';
import PresentationWindowPicker from './PresentationWindowPicker.jsx';
import { getGraphState, subscribeGraphState } from '../../features/graph/lib/graphLinkBus.js';
import { GRAPH_LIMITS } from '../../features/graph/lib/graphSettings.js';
import { getGraphStore, hasGraphStore } from '../../features/graph/lib/graphStore.js';
import { forgetLayoutOwner } from '../../features/graph/lib/layoutClient.js';
import { RENDERERS } from '../../features/graph/lib/rendererPreference.js';
import { WORKSPACE_WINDOW_TYPES, canPresentWindow } from '../state/workspaceTypes.js';
import { capturePresentationWindows, PRESENTATION_GRID_SIZES, readPresentationBoard, savePresentationBoard } from '../lib/presentationBoards.js';
import { gridSizeLabel } from '../lib/presentationPanes.js';
import './workspacePresentation.css';

const { GRAPH, CHART, TABLE } = WORKSPACE_WINDOW_TYPES;
const GRID_SIZES = PRESENTATION_GRID_SIZES;
const EQUAL_TRACKS = GRID_SIZES.map(([columns, rows]) => ({
  widths: Array(columns).fill(1 / columns),
  heights: Array(rows).fill(1 / rows),
}));
const KEYBOARD_STEP = 16;
const PREVIEW_DELAY = 180;
const PREVIEW_LOADING_LABELS = {
  [GRAPH]: 'Loading graph preview…',
  [CHART]: 'Loading chart preview…',
  [TABLE]: 'Loading table preview…',
};
const CORNER_GRIPS = [
  { x: -1, y: -1, label: 'top left', className: 'is-bottom-left is-top-corner' },
  { x: 1, y: -1, label: 'top right', className: 'is-bottom-right is-top-corner' },
  { x: -1, y: 1, label: 'bottom left', className: 'is-bottom-left' },
  { x: 1, y: 1, label: 'bottom right', className: 'is-bottom-right' },
];
const noopSubscribe = () => () => {};
const noGraphStatus = () => null;
const loadTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'short', timeStyle: 'medium' });
const refreshTime = new Intl.DateTimeFormat(undefined, { timeStyle: 'medium' });
const REFRESH_INTERVALS = [30, 60, 120, 300];
const SCOPE_LABELS = { all: 'All loaded data', drawn: 'Drawn items', selected: 'Selected items' };

const subscribeVisibility = (listener) => {
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
};
const isDocumentVisible = () => document.visibilityState !== 'hidden';

function usePresentationRefresh({ active, refreshSources, refreshing, hasRefreshFailure }) {
  const [interval, setIntervalSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [next, setNext] = useState(null);
  const [cycle, setCycle] = useState(0);
  const visible = useSyncExternalStore(subscribeVisibility, isDocumentVisible);
  const sourcesRef = useRef(refreshSources);
  sourcesRef.current = refreshSources;
  const eligible = refreshSources.length > 0;

  const refresh = useCallback(() => {
    const sources = sourcesRef.current;
    if (!sources.length) return;
    setNext(null);
    setCycle((current) => current + 1);
    sources.forEach((request) => request());
  }, []);

  useEffect(() => {
    if (!active || !visible || !interval || paused || refreshing || !eligible) {
      setNext(null);
      return undefined;
    }
    // A failed request gets more time to recover. Manual refresh stays available.
    const delay = interval * 1_000 * (hasRefreshFailure ? 2 : 1);
    setNext(Date.now() + delay);
    const timer = setTimeout(() => {
      if (isDocumentVisible()) refresh();
    }, delay);
    return () => clearTimeout(timer);
  }, [active, visible, interval, paused, refreshing, eligible, hasRefreshFailure, cycle, refresh]);

  const changeInterval = (seconds) => {
    setIntervalSeconds(seconds);
    setPaused(false);
  };
  return { interval, changeInterval, paused, setPaused, next, refresh };
}

function graphSourceId(item) {
  if (item?.type === GRAPH) return String(item.id);
  const linked = item?.type === CHART ? item.metadata?.chartGraph : item?.metadata?.tableGraph;
  return linked ? String(linked) : '';
}

function useMonitoringSources(ids) {
  const source = useMemo(() => {
    let snapshot = new Map();
    return {
      subscribe(listener) {
        const cleanups = ids.map((id) => subscribeGraphState(id, listener));
        return () => cleanups.forEach((cleanup) => cleanup());
      },
      getSnapshot() {
        const next = new Map(ids.map((id) => [id, getGraphState(id).monitoring]));
        if (next.size !== snapshot.size || ids.some((id) => next.get(id) !== snapshot.get(id))) snapshot = next;
        return snapshot;
      },
    };
  }, [ids]);
  return useSyncExternalStore(source.subscribe, source.getSnapshot);
}

function paneFreshness(source, monitoring) {
  if (!source) return { label: 'Source unavailable', tone: 'error' };
  if (!monitoring) return { label: 'Waiting for source', tone: 'pending' };
  const { status, runStale, runLive, nodes } = monitoring;
  if (status.refreshError) return { label: 'Refresh failed', tone: 'error', detail: status.refreshError };
  if (status.state === 'error') return { label: 'Load failed', tone: 'error', detail: status.message };
  if (status.state === 'queued' || status.state === 'loading') return { label: status.state === 'queued' ? 'Queued' : 'Updating', tone: 'pending' };
  if (status.partial) return { label: 'Partial data', tone: 'warning' };
  if (runStale) return { label: runLive ? 'Updates may be pending' : 'Reload needed', tone: 'warning' };
  if ((status.source && !['relationship', 'run'].includes(status.source)) || (nodes > 0 && !status.loadedAt)) return { label: 'Snapshot' };
  if (status.state === 'ready') return { label: 'Loaded' };
  if (status.loadedAt) return { label: 'No data' };
  return { label: 'Waiting for data', tone: 'pending' };
}

function collectMonitoringAlerts(paneItems, paneStatuses, missingSlots) {
  const issues = new Map();
  const findings = new Map();
  paneItems.forEach((item, slot) => {
    const pane = paneStatuses[slot];
    const missing = !item && missingSlots?.[slot];
    if (!item && !missing) return;
    const sourceId = graphSourceId(item);
    const key = sourceId ? `graph:${sourceId}` : `pane:${slot}`;
    const entry = {
      slot,
      sourceId,
      title: pane?.source?.customTitle || pane?.source?.title || item?.customTitle || item?.title || missing?.title,
    };
    const saveEntry = (list, value) => {
      const existing = list.get(key);
      if (!existing) {
        list.set(key, { ...entry, ...value, slots: [slot] });
        return;
      }
      // Count the source once and prefer its first Graph pane as the jump target.
      existing.slots.push(slot);
      if (item?.type === GRAPH && paneItems[existing.slot]?.type !== GRAPH) existing.slot = slot;
    };
    if (missing) {
      saveEntry(issues, { label: 'Saved window unavailable', tone: 'error' });
    } else if (['warning', 'error'].includes(pane.freshness.tone)) {
      saveEntry(issues, pane.freshness);
    }
    const report = pane?.monitoring?.alertReport;
    if (report?.total > 0) {
      saveEntry(findings, {
        label: report.summary,
        tone: report.high > 0 ? 'error' : 'warning',
        total: report.total,
        high: report.high,
        findings: report.findings,
      });
    }
  });
  return { issues: [...issues.values()], findings: [...findings.values()] };
}

function paneRangeLabel(slots) {
  const ranges = [];
  for (const slot of slots) {
    const pane = slot + 1;
    const previous = ranges.at(-1);
    if (previous && pane === previous.end + 1) previous.end = pane;
    else ranges.push({ start: pane, end: pane });
  }
  const numbers = ranges.map(({ start, end }) => start === end ? String(start) : `${start}–${end}`).join(', ');
  return `${slots.length === 1 ? 'Pane' : 'Panes'} ${numbers}`;
}

function PresentationAlertSource({ entry, severity, locked, onJump, onFocusAlert, canFocusAlert, expanded, onExpand }) {
  const listId = useId();
  const { slot, slots, sourceId, title, label, detail, findings = [] } = entry;
  const paneLabel = paneRangeLabel(slots);
  const canFocus = !locked && Boolean(canFocusAlert?.(sourceId));
  return (
    <li>
      <GraphAlertRow
        severity={severity}
        name={title}
        category={paneLabel}
        summary={label}
        title={[title, paneLabel, label, detail].filter(Boolean).join('\n')}
        disabled={locked}
        onClick={() => {
          if (findings.length > 0) onExpand(true);
          onJump(slot);
        }}
        action={findings.length > 0 ? (
          <button
            type="button"
            className={`graph_card_row_toggle${expanded ? ' is-open' : ''}`}
            aria-label={`${expanded ? 'Hide' : 'Show'} alerts for ${title}`}
            aria-expanded={expanded}
            aria-controls={expanded ? listId : undefined}
            onClick={() => onExpand(!expanded)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        ) : null}
      />
      {expanded && findings.length > 0 ? (
        <ul id={listId} className="graph_card_members presentation_alert_members" aria-label={`Alerts for ${title}`}>
          {findings.map((finding) => (
            <li key={finding.key}>
              <GraphAlertRow
                severity={finding.severity}
                edge={finding.alert.type === 'heavy_edge'}
                name={finding.name}
                category={finding.category}
                summary={finding.short}
                title={finding.detail}
                metric={graphAlertMetric(finding.alert)}
                disabled={!canFocus}
                onClick={() => onFocusAlert(sourceId, finding.alert)}
              />
            </li>
          ))}
          {!locked && !canFocus ? <li className="presentation_alert_members_hint">Show this source in an interactive Graph pane to zoom to a finding.</li> : null}
        </ul>
      ) : null}
    </li>
  );
}

function PresentationAlertMenu({ menuRef, title, entries, note, locked, onJump, analysis = false, onFocusAlert, canFocusAlert, expandedSources, setExpandedSources }) {
  const popoverRef = useRef(null);
  const movedPosition = useRef(null);
  const cardDrag = useRef(null);
  const placeCard = useCallback(() => {
    const menu = menuRef.current;
    const card = popoverRef.current;
    const pill = menu?.querySelector('summary');
    if (!menu?.open || !card || !pill) return;
    const anchor = pill.getBoundingClientRect();
    const { width, height } = card.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    const edge = 6;
    const centeredLeft = anchor.left + (anchor.width - width) / 2;
    const left = Math.max(edge, Math.min(clientWidth - width - edge, movedPosition.current?.left ?? centeredLeft));
    const top = Math.max(edge, Math.min(clientHeight - height - edge, movedPosition.current?.top ?? anchor.bottom + 4));
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    card.dataset.positioned = 'true';
  }, [menuRef]);

  useEffect(() => {
    const menu = menuRef.current;
    const card = popoverRef.current;
    if (!menu || !card) return undefined;
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(placeCard) : null;
    observer?.observe(card);
    if (menu.parentElement) observer?.observe(menu.parentElement);
    window.addEventListener('resize', placeCard);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', placeCard);
    };
  }, [menuRef, placeCard]);

  const onToggle = (event) => {
    if (event.currentTarget.open) {
      placeCard();
    } else {
      movedPosition.current = null;
      cardDrag.current = null;
      const card = popoverRef.current;
      if (card) {
        delete card.dataset.positioned;
        card.style.removeProperty('left');
        card.style.removeProperty('top');
      }
    }
  };

  const startCardDrag = (event) => {
    if (event.button !== 0 || cardDrag.current || event.target.closest('button') || !popoverRef.current) return;
    const { left, top } = popoverRef.current.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    cardDrag.current = { id: event.pointerId, left, top, x: event.clientX, y: event.clientY };
    event.preventDefault();
  };

  const moveCard = (event) => {
    const drag = cardDrag.current;
    if (drag?.id !== event.pointerId) return;
    movedPosition.current = { left: drag.left + event.clientX - drag.x, top: drag.top + event.clientY - drag.y };
    placeCard();
  };

  const endCardDrag = (event) => {
    if (cardDrag.current?.id === event.pointerId) cardDrag.current = null;
  };

  const expandSource = (sourceId, expanded) => {
    setExpandedSources?.((current) => {
      if (current.has(sourceId) === expanded) return current;
      const next = new Set(current);
      if (expanded) next.add(sourceId);
      else next.delete(sourceId);
      return next;
    });
  };
  const count = entries.length;
  const total = analysis ? entries.reduce((sum, entry) => sum + entry.total, 0) : count;
  const high = entries.reduce((sum, entry) => sum + (analysis ? (entry.high ?? 0) : Number(entry.tone === 'error')), 0);
  const groups = [
    { severity: 'high', heading: analysis ? 'Sources with high alerts' : 'Errors', entries: entries.filter((entry) => entry.tone === 'error') },
    { severity: 'medium', heading: analysis ? 'Sources with medium alerts' : 'Warnings', entries: entries.filter((entry) => entry.tone !== 'error') },
  ];
  return (
    <details className="presentation_alert_menu graph_alert_palette" ref={menuRef} onToggle={onToggle}>
      <summary
        className={`graph_card_chip is-${analysis || high ? 'high' : count ? 'medium' : 'muted'}`}
        title={analysis ? `${count} ${count === 1 ? 'source' : 'sources'} with reported analysis alerts` : undefined}
      >
        {title} <span>{count.toLocaleString()}</span>
      </summary>
      <div ref={popoverRef} className="presentation_alert_popover graph_alert_surface" aria-label={title}>
        <header
          className="presentation_alert_heading"
          onPointerDown={startCardDrag}
          onPointerMove={moveCard}
          onLostPointerCapture={endCardDrag}
        >
          <GraphCardNode tone="alert" count={count} small />
          <strong>{title}</strong>
          {count > 0 ? (
            <span className="graph_card_counts">
              {high > 0 ? <span className="graph_card_chip is-high">{high} {analysis ? 'high' : high === 1 ? 'error' : 'errors'}</span> : null}
              {total > high ? <span className="graph_card_chip is-medium">{total - high} {analysis ? 'medium' : total - high === 1 ? 'warning' : 'warnings'}</span> : null}
            </span>
          ) : null}
          {analysis ? (
            <button
              type="button"
              className="graph_overlay_close presentation_alert_close"
              aria-label="Close analysis alerts"
              onClick={() => {
                const menu = menuRef.current;
                if (!menu) return;
                menu.open = false;
                menu.querySelector('summary')?.focus();
              }}
            >×</button>
          ) : null}
        </header>
        {entries.length > 0 ? (
          <div className="graph_overlay_list graph_card_list">
            {groups.map((group) => group.entries.length > 0 ? (
              <section key={group.severity} className={`graph_card_group is-${group.severity}`} aria-label={group.heading}>
                <h5 className="graph_card_group_head">
                  <span>{group.heading}</span>
                  <span className="graph_card_group_count">{group.entries.length}</span>
                </h5>
                <ul className="presentation_alert_list">
                  {group.entries.map((entry) => (
                    <PresentationAlertSource
                      key={entry.sourceId || entry.slot}
                      entry={entry}
                      severity={group.severity}
                      locked={locked}
                      onJump={onJump}
                      expanded={expandedSources?.has(entry.sourceId) ?? false}
                      onExpand={(expanded) => expandSource(entry.sourceId, expanded)}
                      canFocusAlert={canFocusAlert}
                      onFocusAlert={onFocusAlert}
                    />
                  ))}
                </ul>
              </section>
            ) : null)}
          </div>
        ) : null}
        <footer className="graph_card_footer">
          <div>{note}</div>
          {locked && entries.length > 0 ? <div>Unlock the display to jump to a pane.</div> : null}
        </footer>
      </div>
    </details>
  );
}

function PaneFooterDetails({ item, paneStatus }) {
  const { source, monitoring, freshness } = paneStatus ?? {};
  const { loadedAt } = monitoring?.status ?? {};
  const subscribeDefaults = item?.type === CHART ? subscribeChartDefaults : item?.type === TABLE ? subscribeTableDefaults : noopSubscribe;
  const getDefaults = item?.type === CHART ? getChartDefaults : item?.type === TABLE ? getTableDefaults : noGraphStatus;
  const defaults = useSyncExternalStore(subscribeDefaults, getDefaults);
  const scopeState = item?.type === CHART ? normalizeChartState(item.metadata?.chartState, defaults)
    : item?.type === TABLE ? normalizeTableState(item.metadata?.tableState, defaults) : null;
  const sourceDetails = [
    source && item?.type !== GRAPH ? source.title : '',
    SCOPE_LABELS[scopeState?.scope],
    scopeState?.filter?.trim() ? `Filter: ${scopeState.filter.trim()}` : '',
  ].filter(Boolean).join(' · ');
  const lastLoaded = loadedAt ? loadTime.format(loadedAt) : '';
  const description = [freshness?.label, lastLoaded && `Last loaded ${lastLoaded}`, sourceDetails, freshness?.detail, monitoring?.refreshBlock].filter(Boolean).join(' · ');
  return (
    <span className="presentation_footer_details" title={description}>
      <span className="presentation_status_label" data-tone={freshness?.tone}>{freshness?.label}</span>
      {lastLoaded ? <span className="presentation_footer_time">Last loaded <time dateTime={new Date(loadedAt).toISOString()}>{lastLoaded}</time></span> : null}
      {sourceDetails ? <span className="presentation_footer_metadata">{sourceDetails}</span> : null}
    </span>
  );
}

const RESIZE_KEYS = {
  ArrowLeft: [-KEYBOARD_STEP, 0],
  ArrowRight: [KEYBOARD_STEP, 0],
  ArrowUp: [0, -KEYBOARD_STEP],
  ArrowDown: [0, KEYBOARD_STEP],
};

function resizeTracks(tracks, index, delta, available, minPixels) {
  if (index === tracks.length - 1 || !delta || !available) return tracks;
  const combined = tracks[index] + tracks[index + 1];
  const min = Math.min(minPixels / available, combined / 2);
  const next = [...tracks];
  next[index] = Math.max(min, Math.min(combined - min, tracks[index] + delta / available));
  next[index + 1] = combined - next[index];
  return next;
}

function paneGrips(column, row, columns, rows) {
  if (rows === 1) {
    return column === 0 ? [{ x: 1, y: 0, label: 'shared divider', className: 'is-column-divider' }] : [];
  }
  return CORNER_GRIPS.filter(({ x, y }) =>
    column + x >= 0 && column + x < columns && row + y >= 0 && row + y < rows);
}

const trackTemplate = (tracks) => tracks.map((size) => `minmax(0, ${size}fr)`).join(' ');
const allowLocalGroupMove = () => true;
const copyPositions = (positions) => Object.fromEntries(Object.entries(positions).map(([id, position]) => [id, { ...position }]));

function paneResizeMarkerPoints(columns, rows) {
  const markerRows = rows === 1 ? 1 : rows - 1;
  return Array.from({ length: (columns - 1) * markerRows }, (_, index) => ({
    columnLine: (index % (columns - 1)) + 2,
    rowLine: rows === 1 ? 1 : Math.floor(index / (columns - 1)) + 2,
  }));
}

function createPreviewStore(source, onSelectionChange) {
  const positions = new Map();
  const ui = new Map();
  let signature;
  return {
    graph: source.graph,
    getNode: source.getNode,
    getEdge: source.getEdge,
    getMarkers: source.getMarkers,
    getPosition: (id) => {
      const position = positions.get(id) ?? source.getPosition(id);
      // Cytoscape can move the position object it receives.
      return position ? { ...position } : null;
    },
    getLayoutSignature: () => signature ?? source.getLayoutSignature(),
    setLayoutSignature: (next) => { signature = next; },
    setPositions: (entries) => { for (const [id, position] of entries) positions.set(id, position); },
    getUi: (key, fallback) => ui.get(key) ?? fallback,
    setUi: (key, value) => ui.set(key, value),
    getViewport: () => null,
    setViewport: () => {},
    setSelection: onSelectionChange,
  };
}

function GraphPreview({ id, previewId, onLoadingChange, options, graphApiRefs, onSelectionChange, footerDetails, alertFocus, focused, interactive }) {
  const subscribe = useCallback((listener) => subscribeGraphState(id, listener), [id]);
  const snapshot = useSyncExternalStore(subscribe, () => getGraphState(id));
  const { view, settings, isCdr, timelineChart, expandedLinks, overlays } = snapshot.presentation ?? {};
  const source = hasGraphStore(id) ? getGraphStore(id) : null;
  const status = useSyncExternalStore(source?.subscribe ?? noopSubscribe, source?.getStatus ?? noGraphStatus);
  const [canvasReady, setCanvasReady] = useState(null);
  const [profileCards, setProfileCards] = useState([]);
  const [selection, setSelection] = useState([]);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const sourceDetailsApplied = useRef(false);
  const appliedAlertFocus = useRef(null);
  const alertFocusFrame = useRef(0);
  const focusFitChecked = useRef(false);
  const gridCamera = useRef(null);
  const { configuration } = useSession();
  const domainKey = getActiveDomainKey(configuration);
  const profileSettings = useMemo(
    () => (configuration?.actor_profile && !isPresentationLoaded(domainKey) ? resolveProfileSettings(configuration, domainKey) : getProfileSettings(domainKey)),
    [configuration, domainKey],
  );
  const store = useMemo(() => source && createPreviewStore(source, setSelection), [source]);
  useEffect(() => onSelectionChange(previewId, selection), [onSelectionChange, previewId, selection]);
  const previewSettings = useMemo(() => settings && { ...settings, physics: false }, [settings]);
  const previewGraphSettings = useMemo(() => previewSettings && ({
    ...previewSettings,
    layout: { ...previewSettings.layout, type: options.layout || previewSettings.layout.type, fixedIds: options.fixedIds ?? previewSettings.layout.fixedIds },
  }), [options.fixedIds, options.layout, previewSettings]);
  graphApiRefs.current.set(previewId, { canvasRef, selection, canvasReady });
  const previewTimeline = useMemo(() => timelineChart && {
    ...timelineChart,
    positions: copyPositions(timelineChart.positions),
    framePlaces: copyPositions(timelineChart.framePlaces),
  }, [timelineChart]);
  const requiredAlertNodes = view?.nodeIds.length > GRAPH_LIMITS.CANVAS_HARD_CAP ? alertFocus?.nodeIds : undefined;
  const previewView = useMemo(() => {
    if (!view || !source) return view;
    if (view.nodeIds.length <= GRAPH_LIMITS.CANVAS_HARD_CAP) return { ...view, keepPositionsOnUpdate: true };
    const limit = GRAPH_LIMITS.CANVAS_HARD_CAP;
    const initial = view.nodeIds.slice(0, limit);
    const required = requiredAlertNodes?.filter((nodeId) => view.nodeIds.includes(nodeId)) ?? [];
    const nodeIds = required.some((nodeId) => !initial.includes(nodeId))
      ? [...initial.filter((nodeId) => !required.includes(nodeId)).slice(0, limit - required.length), ...required]
      : initial;
    const shown = new Set(nodeIds);
    const graph = source.graph();
    const edgeIds = view.edgeIds.filter((key) => graph.hasEdge(key) && shown.has(graph.source(key)) && shown.has(graph.target(key)));
    return { ...view, nodeIds, edgeIds, keepPositionsOnUpdate: true };
  }, [source, view, requiredAlertNodes]);

  const scheduleAlertFocus = useCallback(() => {
    if (!alertFocus || appliedAlertFocus.current === alertFocus) return;
    cancelAnimationFrame(alertFocusFrame.current);
    // Let the focused pane resize before the canvas computes the new centre.
    alertFocusFrame.current = requestAnimationFrame(() => {
      alertFocusFrame.current = requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        if (!canvas?.renderedPositionOf(alertFocus.nodeId)) return;
        appliedAlertFocus.current = alertFocus;
        canvas.select(alertFocus.edgeId == null ? [alertFocus.nodeId] : [alertFocus.edgeId, alertFocus.nodeId]);
        canvas.focus(alertFocus.nodeId);
      });
    });
  }, [alertFocus]);
  useEffect(() => {
    scheduleAlertFocus();
    return () => cancelAnimationFrame(alertFocusFrame.current);
  }, [scheduleAlertFocus]);

  useEffect(() => {
    if (!focused) focusFitChecked.current = false;
    else if (alertFocus) focusFitChecked.current = true;
    if (!canvasReady || (focused ? focusFitChecked.current || !interactive : !gridCamera.current)) return undefined;

    // Canvas resize keeps the current centre. Fit or restore after it settles.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        if (!focused) {
          if (gridCamera.current) canvas.moveTo({ ...gridCamera.current, duration: 0 });
          gridCamera.current = null;
          return;
        }
        focusFitChecked.current = true;
        const camera = canvas.fitIfZoomedOut();
        if (camera) gridCamera.current = camera;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [focused, interactive, alertFocus, canvasReady]);
  useEffect(() => {
    if (canvasReady !== true || sourceDetailsApplied.current) return;
    const selectedNodes = snapshot.selection?.nodes || [];
    const selectedEdges = snapshot.selection?.edges || [];
    const visibleNodes = new Set(previewView?.nodeIds || []);
    const visibleEdges = new Set(previewView?.edgeIds || []);
    const selected = [...selectedNodes.filter((id) => visibleNodes.has(id)), ...selectedEdges.filter((id) => visibleEdges.has(id))];
    canvasRef.current?.select(selected);
    const cards = (snapshot.presentation?.profiles || []).flatMap(({ id }) => {
      if (!visibleNodes.has(id)) return [];
      const at = canvasRef.current?.renderedPositionOf(id);
      return at ? [{ id, ...at }] : [];
    });
    setProfileCards(cards);
    sourceDetailsApplied.current = true;
  }, [canvasReady, previewView, snapshot.presentation?.profiles, snapshot.selection]);
  useEffect(() => () => {
    graphApiRefs.current.delete(previewId);
    forgetLayoutOwner(previewId);
  }, [graphApiRefs, previewId]);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const fit = () => canvasRef.current?.fit();
    stage.addEventListener('presentation-fit', fit);
    return () => stage.removeEventListener('presentation-fit', fit);
  }, [previewId]);

  const canDraw = Boolean(store && previewView?.nodeIds.length);
  const fetching = status?.state === 'loading' || status?.state === 'queued';
  useLayoutEffect(() => {
    if (!canDraw) setCanvasReady(null);
    onLoadingChange(canDraw ? canvasReady === null : fetching);
  }, [canDraw, canvasReady, fetching, onLoadingChange]);

  const graph = source?.graph();
  const nodeCount = canvasReady === false ? 0 : (previewView?.nodeIds.length ?? 0);
  const linkCount = canvasReady === false ? 0 : (previewView?.edgeIds.length ?? 0);
  const countText = (shown, total) => total > shown ? `${shown.toLocaleString()} / ${total.toLocaleString()}` : shown.toLocaleString();
  // "1 node", "2 nodes", "1 / 5 nodes" (2026-12-26).
  const countNoun = (shown, total, one, many) => (shown === 1 && !(total > shown) ? one : many);
  const footer = (
    <footer className="chart_footer presentation_graph_footer" aria-label="Graph counts and source status">
      {footerDetails}
      <span className="presentation_footer_counts">
        <span>{countText(nodeCount, graph?.order)}</span> {countNoun(nodeCount, graph?.order, 'node', 'nodes')} · <span>{countText(linkCount, graph?.size)}</span> {countNoun(linkCount, graph?.size, 'link', 'links')}
        {canvasReady && selection.length > 0 ? <> · <span>{selection.length.toLocaleString()}</span> selected</> : null}
      </span>
    </footer>
  );
  if (canvasReady === false || (!canDraw && status?.state === 'error')) {
    return <><p className="presentation_empty" role="status">The graph preview could not be loaded.</p>{footer}</>;
  }
  if (!canDraw) {
    if (fetching) return null;
    return <><p className={snapshot.live ? 'presentation_empty is-placeholder' : 'presentation_empty'} role="status">{snapshot.live ? 'No graph data is visible.' : 'Waiting for the Graph window…'}</p>{footer}</>;
  }

  const stage = (
    <div ref={stageRef} data-preview-id={previewId} className="graph_window_stage presentation_graph">
      <GraphCanvas
        ref={canvasRef}
        windowId={previewId}
        store={store}
        view={previewView}
        settings={previewGraphSettings}
        renderer={RENDERERS.CANVAS}
        isCdr={isCdr}
        timelineChart={previewTimeline}
        expandedLinks={expandedLinks}
        showMinimap={false}
        showGlyphs={overlays.glyphs}
        onRecordVisualGroupMove={allowLocalGroupMove}
        nodeDragging={options.interactivity}
        onElementTap={(target) => {
          if (!options.interactivity || target?.kind !== 'node') {
            setProfileCards([]);
            return;
          }
          const node = source.getNode(target.id);
          if (node && !node.annotationType && String(node.shape || '').toLowerCase() !== 'text') {
            const card = { id: target.id, x: target.x, y: target.y };
            setProfileCards((current) => {
              if (!target.adding) return [card];
              return current.some((entry) => entry.id === card.id)
                ? current.filter((entry) => entry.id !== card.id)
                : [...current, card].slice(-4);
            });
          } else setProfileCards([]);
        }}
        onViewDrawn={(ready) => {
          setCanvasReady(ready);
          if (ready) scheduleAlertFocus();
        }}
        preserveNativePixelRatio
      />
      {profileCards.length && options.interactivity ? (
        <GraphProfileCards
          cards={profileCards.filter((card) => source.getNode(card.id))}
          nodeOf={(nodeId) => source.getNode(nodeId)}
          settings={profileSettings}
          isCdr={isCdr}
          onClose={(nodeId) => setProfileCards((current) => current.filter((card) => card.id !== nodeId))}
        />
      ) : null}
    </div>
  );
  return <>{stage}{footer}</>;
}

function PresentationPaneContent({ item, previewId, hasWindows, options, graphApiRefs, onSelectionChange, paneStatus, missingTitle, displayLocked, alertFocus, focused }) {
  const [loading, setLoading] = useState(Boolean(item));
  const [showLoader, setShowLoader] = useState(false);
  useEffect(() => {
    if (!loading) {
      setShowLoader(false);
      return undefined;
    }
    const timer = setTimeout(() => setShowLoader(true), PREVIEW_DELAY);
    return () => clearTimeout(timer);
  }, [loading]);

  const footerDetails = item ? <PaneFooterDetails item={item} paneStatus={paneStatus} /> : null;
  const interactive = options.interactivity && !displayLocked;
  return (
    <div className="presentation_content" data-interactive={item ? interactive : undefined} inert={Boolean(item && !interactive)}>
      {item?.type === GRAPH ? <GraphPreview id={item.id} previewId={previewId} onLoadingChange={setLoading} options={options} graphApiRefs={graphApiRefs} onSelectionChange={onSelectionChange} footerDetails={footerDetails} alertFocus={interactive ? alertFocus : null} focused={focused} interactive={interactive} /> : null}
      {item?.type === CHART ? <ChartWindowBody windowItem={item} previewId={previewId} previewColorSchema={options.colorSchema} onPreviewLoadingChange={setLoading} previewFooterDetails={footerDetails} /> : null}
      {item?.type === TABLE ? <TableWindowBody windowItem={item} preview onPreviewLoadingChange={setLoading} previewFooterDetails={footerDetails} /> : null}
      {!item ? (
        <p className="presentation_empty is-placeholder">
          {missingTitle ? 'Saved window unavailable. Choose a replacement above.' : hasWindows ? 'Choose a window above to fill this pane.' : 'Open a Graph, Chart, or Table window to present it here.'}
        </p>
      ) : null}
      {loading && showLoader ? <WindowLoadScreen className="presentation_loadscreen" label={PREVIEW_LOADING_LABELS[item.type]} /> : null}
    </div>
  );
}

export default function WorkspacePresentation({ scope, surfaceRef, active, ...props }) {
  const dialogRef = useRef(null);
  const exitRef = useRef(null);

  useLayoutEffect(() => {
    if (!active) return undefined;
    const dialog = dialogRef.current;
    const surface = surfaceRef.current;
    dialog.showModal();
    exitRef.current?.focus();
    return () => {
      if (document.fullscreenElement === surface) {
        navigator.keyboard?.unlock?.();
        document.exitFullscreen().catch(() => {});
      }
      dialog.close();
    };
  }, [active, surfaceRef]);

  return (
    <dialog
      ref={dialogRef}
      className="workspace_presentation"
      aria-label="Presentation"
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className="presentation_fullscreen_host" ref={surfaceRef}>
        <PresentationBoard key={scope} active={active} surfaceRef={surfaceRef} dialogRef={dialogRef} exitRef={exitRef} {...props} />
      </div>
    </dialog>
  );
}

// Greyed controls say why (owner, 2026-12-26).
const LOCKED_HINT = 'Unlock the display to change this.';
const INTERACTIVITY_HINT = 'Turn Interactivity on to use this.';

function PresentationBoard({ surfaceRef, dialogRef, exitRef, active, logoSrc, windows, iconPaths, assignments, owner, domain, onAssign, onRestoreBoard, onGraphSourcesChange, onExit }) {
  const [pickedPreset, setPickedPreset] = useState(null);
  const [savedTracks, setSavedTracks] = useState({});
  const [paneOptions, setPaneOptions] = useState({});
  const [graphSelections, setGraphSelections] = useState({});
  const [displayLocked, setDisplayLocked] = useState(false);
  const [focusedPane, setFocusedPane] = useState(null);
  const [expandedAlertSources, setExpandedAlertSources] = useState(() => new Set());
  const [alertFocus, setAlertFocus] = useState(null);
  const [savedBoard, setSavedBoard] = useState(() => readPresentationBoard(owner, domain));
  const [activeBoard, setActiveBoard] = useState(null);
  const [boardName, setBoardName] = useState(() => savedBoard?.name || '');
  const [boardMessage, setBoardMessage] = useState('');
  // Replacing the one saved board asks first (owner, 2026-12-26).
  const [confirmReplace, setConfirmReplace] = useState(false);
  const confirmReplaceRef = useRef(false);
  confirmReplaceRef.current = confirmReplace;
  const boardMenuRef = useRef(null);
  const infoMenuRef = useRef(null);
  const sourceIssuesRef = useRef(null);
  const analysisAlertsRef = useRef(null);
  const graphApiRefs = useRef(new Map());
  const gridRef = useRef(null);
  const dragRef = useRef(null);
  const focusSlotRef = useRef(null);
  const ignoreNativeEscapeUntil = useRef(0);
  const highestSlot = Math.max(-1, ...Object.keys(assignments).map(Number));
  const fittingPreset = GRID_SIZES.findIndex(([cols, lines]) => cols * lines > highestSlot);
  const selectedPreset = pickedPreset ?? (fittingPreset < 0 ? GRID_SIZES.length - 1 : fittingPreset);
  const preset = selectedPreset;
  const [columns, rows] = GRID_SIZES[preset];
  const tracks = savedTracks[preset] ?? EQUAL_TRACKS[preset];
  const previews = useMemo(() => windows.filter(canPresentWindow), [windows]);
  const paneItems = useMemo(() => {
    const byId = new Map(previews.map((item) => [item.id, item]));
    return Array.from({ length: columns * rows }, (_, slot) => byId.get(assignments[slot]));
  }, [assignments, columns, previews, rows]);
  const focusSlot = focusedPane && paneItems[focusedPane.slot]?.id === focusedPane.windowId ? focusedPane.slot : null;
  focusSlotRef.current = focusSlot;
  const paneFocused = focusSlot !== null;
  const graphSources = useMemo(() => new Map(previews.filter((item) => item.type === GRAPH).map((item) => [String(item.id), item])), [previews]);
  const graphIds = useMemo(() => active ? [...new Set(paneItems.map(graphSourceId).filter(Boolean))] : [], [active, paneItems]);
  const monitoringSources = useMonitoringSources(graphIds);
  const paneStatuses = useMemo(() => paneItems.map((item) => {
    if (!item) return null;
    const sourceId = graphSourceId(item);
    const source = graphSources.get(sourceId);
    const monitoring = monitoringSources.get(sourceId);
    return { source, monitoring, freshness: paneFreshness(source, monitoring) };
  }), [graphSources, monitoringSources, paneItems]);
  const occupiedPanes = paneStatuses.filter(Boolean).length;
  const { issues, findings } = useMemo(() => collectMonitoringAlerts(paneItems, paneStatuses, activeBoard?.slots), [activeBoard, paneItems, paneStatuses]);
  const pendingPanes = paneStatuses.filter((pane) => pane?.freshness.tone === 'pending').length;
  const refreshSources = graphIds.flatMap((id) => {
    const monitoring = graphSources.has(id) ? monitoringSources.get(id) : null;
    if (!monitoring?.refresh || monitoring.refreshBlock || ['loading', 'queued'].includes(monitoring.status.state)) return [];
    return [monitoring.refresh];
  });
  const refreshing = graphIds.some((id) => monitoringSources.get(id)?.status.refreshing);
  const hasRefreshFailure = graphIds.some((id) => monitoringSources.get(id)?.status.refreshError);
  const automaticRefresh = usePresentationRefresh({ active, refreshSources, refreshing, hasRefreshFailure });
  const blockedSources = graphIds.filter((id) => monitoringSources.get(id)?.refreshBlock).length;
  // Why Refresh sources is greyed (owner, 2026-12-26).
  const refreshHint = refreshSources.length ? ''
    : refreshing ? 'Wait until the refresh ends.'
      : !graphIds.length ? 'No pane shows a graph.'
        : 'No pane shows a graph that can be refreshed now: snapshots, graphs changed here and graphs still loading are skipped.';
  const updateGraphSelection = useCallback((previewId, ids) => {
    setGraphSelections((current) => {
      const previous = current[previewId] || [];
      return previous.length === ids.length && previous.every((id, index) => id === ids[index])
        ? current
        : { ...current, [previewId]: ids };
    });
  }, []);

  const saveBoard = (event) => {
    event?.preventDefault();
    if (displayLocked) return;
    if (savedBoard && !confirmReplace) {
      setConfirmReplace(true);
      setBoardMessage('');
      return;
    }
    setConfirmReplace(false);
    const slots = Array.from({ length: 9 }, (_, slot) => {
      const item = previews.find(({ id }) => id === assignments[slot]);
      return item ? {
        windowId: item.id,
        title: item.customTitle || item.title,
        options: paneOptions[`presentation:${slot}:${item.id}`],
      } : activeBoard?.slots[slot] ?? null;
    });
    const captured = capturePresentationWindows(slots, previews);
    const capturedIds = new Set(captured.map((item) => item.id));
    const previous = activeBoard?.windows.filter((item) => !capturedIds.has(item.id)) ?? [];
    const board = savePresentationBoard(owner, domain, {
      id: globalThis.crypto?.randomUUID?.() ?? `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: boardName,
      preset,
      tracks: savedTracks,
      slots,
      windows: [...captured, ...previous],
    });
    if (board) {
      setSavedBoard(board);
      setActiveBoard(board);
      setBoardMessage(`Saved “${board.name}” in this browser.`);
    } else {
      setBoardMessage('The board could not be saved in this browser.');
    }
  };

  const openBoard = () => {
    if (!savedBoard || displayLocked) return;
    const next = onRestoreBoard(savedBoard);
    dragRef.current = null;
    setFocusedPane(null);
    setAlertFocus(null);
    setPickedPreset(savedBoard.preset);
    setSavedTracks(savedBoard.tracks);
    setGraphSelections({});
    graphApiRefs.current.clear();
    setPaneOptions(Object.fromEntries(savedBoard.slots.flatMap((slot, index) => (
      slot && next[index] ? [[`presentation:${index}:${next[index]}`, slot.options]] : []
    ))));
    setActiveBoard(savedBoard);
    setBoardName(savedBoard.name);
    setBoardMessage('');
    if (boardMenuRef.current) {
      boardMenuRef.current.open = false;
      boardMenuRef.current.querySelector('summary')?.focus();
    }
  };

  useLayoutEffect(() => {
    if (!active) return;
    onGraphSourcesChange((current) => (
      current.length === graphIds.length && current.every((id) => graphIds.includes(id)) ? current : graphIds
    ));
  }, [active, graphIds, onGraphSourcesChange]);

  useLayoutEffect(() => {
    if (!active) return undefined;
    return () => {
      dragRef.current = null;
    };
  }, [active]);

  useEffect(() => {
    if (!active) return undefined;
    const closeOnOutsideClick = (event) => {
      const path = event.composedPath();
      for (const menu of [boardMenuRef.current, infoMenuRef.current, sourceIssuesRef.current]) {
        if (menu?.open && !path.includes(menu)) menu.open = false;
      }
      // Pane controls leave the analysis card open. Another monitoring popover takes its place.
      const switchesMonitoringMenu = [infoMenuRef.current, sourceIssuesRef.current]
        .some((menu) => menu && path.includes(menu));
      if (switchesMonitoringMenu && analysisAlertsRef.current?.open) analysisAlertsRef.current.open = false;
    };
    document.addEventListener('click', closeOnOutsideClick, true);
    return () => document.removeEventListener('click', closeOnOutsideClick, true);
  }, [active]);

  const exit = useCallback(() => {
    setFocusedPane(null);
    setAlertFocus(null);
    setExpandedAlertSources(new Set());
    onExit();
  }, [onExit]);

  const returnToGrid = useCallback(() => {
    const alertRowHadFocus = Boolean(document.activeElement?.closest('.presentation_alert_members'));
    dragRef.current = null;
    setFocusedPane(null);
    setAlertFocus(null);
    setExpandedAlertSources(new Set());
    if (alertRowHadFocus) analysisAlertsRef.current?.querySelector('summary')?.focus();
  }, []);

  const exitOrRestore = useCallback(() => {
    const now = performance.now();
    if (now < ignoreNativeEscapeUntil.current) return;
    // One Escape can also trigger dialog cancel and fullscreenchange.
    ignoreNativeEscapeUntil.current = now + 500;
    const alertMenu = [analysisAlertsRef.current, sourceIssuesRef.current].find((menu) => menu?.open);
    if (confirmReplaceRef.current) {
      // Escape answers the replace question with "Keep it".
      setConfirmReplace(false);
    } else if (alertMenu) {
      alertMenu.open = false;
      alertMenu.querySelector('summary')?.focus({ preventScroll: true });
    } else if (focusSlotRef.current !== null) {
      returnToGrid();
    } else {
      exit();
    }
  }, [exit, returnToGrid]);

  useLayoutEffect(() => {
    if (!active) return undefined;
    const surface = surfaceRef.current;
    const dialog = dialogRef.current;
    ignoreNativeEscapeUntil.current = 0;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat) return;
      // Each new physical press can dismiss the next layer immediately.
      ignoreNativeEscapeUntil.current = 0;
      exitOrRestore();
    };
    let fullscreen = document.fullscreenElement === surface;
    const onCancel = (event) => {
      event.preventDefault();
      exitOrRestore();
    };
    const onFullscreenChange = () => {
      if (document.fullscreenElement === surface) fullscreen = true;
      else if (fullscreen) {
        fullscreen = false;
        exitOrRestore();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    dialog.addEventListener('cancel', onCancel);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      dialog.removeEventListener('cancel', onCancel);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [active, dialogRef, exitOrRestore, surfaceRef]);

  const resizePane = (start, column, row, dx, dy) => {
    if (paneFocused || displayLocked) return;
    const { clientWidth, clientHeight } = gridRef.current;
    const widths = resizeTracks(start.widths, column, dx, clientWidth, 96);
    const heights = resizeTracks(start.heights, row, dy, clientHeight, 84);
    setSavedTracks((current) => ({ ...current, [preset]: { widths, heights } }));
  };

  const startResize = (event) => {
    if (event.button !== 0 || dragRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, tracks };
  };

  const moveResize = (event, column, row) => {
    const drag = dragRef.current;
    if (drag?.id !== event.pointerId) return;
    resizePane(drag.tracks, column, row, event.clientX - drag.x, event.clientY - drag.y);
  };

  const endResize = (event) => {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
  };

  const jumpToPane = (slot, keepAlertsOpen = false) => {
    if (displayLocked) return;
    const item = paneItems[slot];
    dragRef.current = null;
    setFocusedPane(item ? { slot, windowId: item.id } : null);
    setAlertFocus(null);
    if (keepAlertsOpen) return;
    if (sourceIssuesRef.current) sourceIssuesRef.current.open = false;
    if (analysisAlertsRef.current) analysisAlertsRef.current.open = false;
    requestAnimationFrame(() => gridRef.current?.querySelector(`[data-pane-slot="${slot}"]`)?.focus({ preventScroll: true }));
  };

  const targetGraphPane = (sourceId) => {
    const isEligible = (item, slot) => item?.type === GRAPH && graphSourceId(item) === sourceId
      && paneOptions[`presentation:${slot}:${item.id}`]?.interactivity !== false;
    if (focusSlot !== null && isEligible(paneItems[focusSlot], focusSlot)) return focusSlot;
    return paneItems.findIndex(isEligible);
  };

  const focusFinding = (sourceId, alert) => {
    if (displayLocked || !hasGraphStore(sourceId)) return;
    const slot = targetGraphPane(sourceId);
    if (slot < 0) return;
    const graph = getGraphStore(sourceId).graph();
    const nodeId = alertFocusNode(graph, alert);
    if (nodeId == null || !graph.hasNode(nodeId)) return;
    dragRef.current = null;
    setFocusedPane({ slot, windowId: paneItems[slot].id });
    setAlertFocus({ slot, sourceId, nodeId, edgeId: alert.edgeId, nodeIds: alertNodeIds(graph, alert) });
  };

  return active ? (
        <div className="presentation_surface" data-display-locked={displayLocked || undefined}>
          <aside className="workspace_zone workspace_zone_left presentation_toolbar">
            <nav className="workspace_launcher" aria-label="Presentation controls">
              <div className="workspace_launcher_main">
                <div className="workspace_launcher_brand presentation_brand">
                  <img src={logoSrc} alt="Linkx logo" />
                </div>
                <div className="presentation_presets" role="group" aria-label="Grid layout">
                  {GRID_SIZES.map(([cols, lines], index) => (
                    <button
                      key={index}
                      type="button"
                      className="workspace_launcher_button presentation_preset linkx_tooltip_anchor"
                      data-tooltip={displayLocked ? `${gridSizeLabel(cols, lines)} (unlock the display to change this)` : gridSizeLabel(cols, lines)}
                      aria-label={`${cols} × ${lines}`}
                      aria-pressed={index === selectedPreset}
                      disabled={displayLocked}
                      onClick={() => {
                        dragRef.current = null;
                        setFocusedPane(null);
                        setAlertFocus(null);
                        setPickedPreset(index);
                      }}
                    >
                      <span
                        className="presentation_preset_grid"
                        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${lines}, minmax(0, 1fr))` }}
                        aria-hidden="true"
                      >
                        {Array.from({ length: cols * lines }, (_, cell) => <i key={cell} />)}
                      </span>
                      <span className="presentation_preset_label">{cols} × {lines}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="workspace_launcher_button linkx_tooltip_anchor"
                  data-tooltip={displayLocked ? 'Reset pane sizes (unlock the display first)' : paneFocused ? 'Reset pane sizes (return to the grid first)' : 'Reset pane sizes'}
                  aria-label="Reset pane sizes"
                  disabled={displayLocked || paneFocused}
                  onClick={() => {
                    dragRef.current = null;
                    setSavedTracks((current) => ({ ...current, [preset]: EQUAL_TRACKS[preset] }));
                  }}
                >
                  <svg className="workspace_launcher_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M3 8V4h18v4M3 16v4h18v-4M7 9l-3 3 3 3m10-6 3 3-3 3M4 12h16M12 4v4m0 8v4" />
                  </svg>
                </button>
              </div>
              <div className="workspace_launcher_bottom">
                <button
                  ref={exitRef}
                  type="button"
                  className="workspace_launcher_button linkx_tooltip_anchor"
                  data-tooltip="Exit presentation"
                  aria-label="Exit presentation"
                  onClick={exit}
                >
                  <svg className="workspace_launcher_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5" />
                  </svg>
                </button>
              </div>
            </nav>
          </aside>
          <main className="presentation_main">
            <section className="presentation_notice" aria-label="Presentation status">
              <div className="presentation_notice_board" title={displayLocked ? LOCKED_HINT : undefined}>
                <strong className="presentation_notice_title" title={activeBoard?.name}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M3 4.5h18v12H3v-12ZM12 16.5V20m-4 0h8M10 8l5 2.5-5 2.5V8Z" />
                  </svg>
                  {activeBoard?.name || 'Presentation'}
                </strong>
                <span>{occupiedPanes} / {paneItems.length} panes</span>
                <details
                  className="presentation_board_menu"
                  ref={boardMenuRef}
                  inert={displayLocked}
                  onToggle={(event) => { if (!event.currentTarget.open) setConfirmReplace(false); }}
                >
                  <summary>Boards</summary>
                  <div className="presentation_board_popover">
                    {confirmReplace && savedBoard ? (
                      <div className="presentation_board_confirm" role="alertdialog" aria-labelledby="presentation-board-replace-question">
                        <p id="presentation-board-replace-question">Replace the saved board “{savedBoard.name}”? Only one board is kept for this domain.</p>
                        <span className="presentation_board_confirm_actions">
                          <button type="button" className="graph_window_button" onClick={() => saveBoard()}>Replace</button>
                          <button type="button" className="graph_window_button" autoFocus onClick={() => setConfirmReplace(false)}>Keep it</button>
                        </span>
                      </div>
                    ) : null}
                    {savedBoard ? (
                      <button type="button" className="graph_window_button" onClick={openBoard}>
                        Open “{savedBoard.name}”
                      </button>
                    ) : null}
                    <form onSubmit={saveBoard}>
                      <label>
                        <span className="presentation_board_name_label">
                          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                            <rect x="3" y="4" width="18" height="16" rx="2" />
                            <path d="M3 9h18m-10 0v11" />
                          </svg>
                          Board name
                        </span>
                        <input value={boardName} onChange={(event) => { setBoardName(event.target.value); setConfirmReplace(false); }} required maxLength={80} />
                      </label>
                      <button type="submit" className="graph_window_button" disabled={!boardName.trim() || confirmReplace}>{savedBoard ? 'Replace saved board' : 'Save board'}</button>
                    </form>
                    {boardMessage ? <p role="status">{boardMessage}</p> : null}
                  </div>
                </details>
              </div>
              <div className="presentation_notice_monitoring">
              <div className="presentation_status_summary" role="status">
                {pendingPanes > 0 ? <span>{pendingPanes} queued, updating, or waiting</span> : null}
                {blockedSources > 0 ? <span>{blockedSources} {blockedSources === 1 ? 'source' : 'sources'} protected from refresh</span> : null}
              </div>
              <PresentationAlertMenu
                menuRef={sourceIssuesRef}
                title="Source issues"
                entries={issues}
                note={issues.length ? 'Shared graph sources are listed once.' : 'No source problems reported.'}
                locked={displayLocked}
                onJump={jumpToPane}
              />
              <PresentationAlertMenu
                menuRef={analysisAlertsRef}
                title="Analysis alerts"
                entries={findings}
                analysis
                note="Expand a source to see its findings. Select a finding to zoom to it in its Graph pane."
                locked={displayLocked}
                onJump={(slot) => jumpToPane(slot, true)}
                onFocusAlert={focusFinding}
                canFocusAlert={(sourceId) => targetGraphPane(sourceId) >= 0}
                expandedSources={expandedAlertSources}
                setExpandedSources={setExpandedAlertSources}
              />
              <button
                type="button"
                className="graph_window_button presentation_refresh_sources"
                disabled={!refreshSources.length}
                title={refreshHint || undefined}
                onClick={automaticRefresh.refresh}
              >
                {refreshing && !refreshSources.length ? 'Refreshing sources…' : 'Refresh sources'}
              </button>
              <div className="presentation_auto_refresh">
                <label>
                  Auto refresh
                  <select
                    className="graph_window_button"
                    aria-label="Auto refresh"
                    value={automaticRefresh.interval}
                    onChange={(event) => automaticRefresh.changeInterval(Number(event.target.value))}
                  >
                    <option value={0}>Off</option>
                    {REFRESH_INTERVALS.map((seconds) => (
                      <option key={seconds} value={seconds}>{seconds < 60 ? `${seconds} sec` : `${seconds / 60} min`}</option>
                    ))}
                  </select>
                </label>
                {automaticRefresh.interval > 0 ? (
                  <>
                    <button
                      className="graph_window_button"
                      type="button"
                      onClick={() => automaticRefresh.setPaused(!automaticRefresh.paused)}
                    >
                      {automaticRefresh.paused ? 'Resume' : 'Pause'}
                    </button>
                    {automaticRefresh.next ? (
                      <time dateTime={new Date(automaticRefresh.next).toISOString()}>
                        Next {refreshTime.format(automaticRefresh.next)}
                      </time>
                    ) : null}
                  </>
                ) : null}
              </div>
              <div className="presentation_notice_icons">
                <button
                  type="button"
                  className="presentation_display_lock"
                  aria-label="Display lock"
                  aria-pressed={displayLocked}
                  title={displayLocked ? 'Unlock display' : 'Lock display'}
                  onClick={() => {
                    dragRef.current = null;
                    if (boardMenuRef.current) boardMenuRef.current.open = false;
                    setConfirmReplace(false);
                    setDisplayLocked((current) => !current);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path fillRule="evenodd" d="M7 10h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 4.5a1 1 0 1 0-2 0c0 .37.2.69.5.87V17a.5.5 0 0 0 1 0v-1.63c.3-.18.5-.5.5-.87Z" />
                    <path className="presentation_lock_shackle" d={displayLocked ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V8a4 4 0 0 1 7.5-2'} />
                  </svg>
                </button>
                <details className="presentation_notice_info" ref={infoMenuRef}>
                  <summary aria-label="About preview mode" title="About preview mode">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 11v5m0-8h.01" />
                    </svg>
                  </summary>
                  <p>Panes show content from open windows. Graphs reuse saved entity positions and fit when opened. Preview controls apply within Presentation. Large graphs can show a limited set of nodes. “Last loaded” is the time Linkx last completed a data request for the source graph.</p>
                </details>
              </div>
              </div>
            </section>
            <div
              ref={gridRef}
              className="presentation_grid"
              data-pane-focused={paneFocused || undefined}
              style={{ gridTemplateColumns: trackTemplate(tracks.widths), gridTemplateRows: trackTemplate(tracks.heights) }}
            >
            {paneItems.map((item, slot) => {
              const column = slot % columns;
              const row = Math.floor(slot / columns);
              const hasColumnDivider = column < columns - 1;
              const hasRowDivider = row < rows - 1;
              const previewId = `presentation:${slot}:${item?.id}`;
              const missingTitle = !item ? activeBoard?.slots[slot]?.title : '';
              const options = {
                interactivity: true,
                layout: getGraphState(item?.id)?.presentation?.settings?.layout?.type || 'concentric',
                fixedIds: getGraphState(item?.id)?.presentation?.settings?.layout?.fixedIds || [],
                colorSchema: '',
                ...paneOptions[previewId],
              };
              const selection = graphSelections[previewId] || [];
              const isFocused = slot === focusSlot;
              const outsideFocus = paneFocused && !isFocused;
              const focusAction = isFocused ? 'Return to grid' : `Focus pane ${slot + 1}`;
              return (
                <section
                  key={slot}
                  className="presentation_pane"
                  aria-label={`Pane ${slot + 1}`}
                  data-pane-slot={slot}
                  tabIndex={-1}
                  inert={outsideFocus}
                  style={isFocused ? undefined : { gridColumnStart: column + 1, gridRowStart: row + 1 }}
                  data-focused={isFocused || undefined}
                  data-outside-focus={outsideFocus || undefined}
                  data-has-window={Boolean(item) || undefined}
                  data-column-divider={hasColumnDivider || undefined}
                  data-row-divider={hasRowDivider || undefined}
                >
                  <div className="presentation_pane_header" title={displayLocked ? LOCKED_HINT : undefined}>
                    {item?.type === GRAPH ? (
                      <div className="graph_window_tools presentation_options" role="group" aria-label={`Graph options for pane ${slot + 1}`} inert={displayLocked}>
                        <label className="presentation_interactivity" title={`Interactivity ${options.interactivity ? 'on' : 'off'} · node dragging and actor profile cards`}>
                          <span className="chart_switch">
                            <input
                              type="checkbox"
                              aria-label={`Interactivity for pane ${slot + 1}`}
                              checked={options.interactivity}
                              onChange={(event) => setPaneOptions((current) => ({ ...current, [previewId]: { ...options, interactivity: event.target.checked } }))}
                            />
                            <span aria-hidden="true" />
                          </span>
                          <span>Interactivity</span>
                        </label>
                        <GraphLayoutMenu
                          icon={<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4h6v6H4z" /><path d="M14 14h6v6h-6z" /><path d="M14 7h4a2 2 0 0 1 2 2v2" /><path d="M10 17H6a2 2 0 0 1-2-2v-2" /><path d="m18 9 2 2 2-2" /><path d="m2 15 2-2 2 2" /></svg>}
                          current={options.layout}
                          shownCount={item ? getGraphState(item.id)?.presentation?.view?.nodeIds?.length || 0 : 0}
                          selectionCount={selection.length}
                          hasActiveSelection={selection.length > 0}
                          fixedCount={selection.filter((id) => (options.fixedIds || []).includes(id)).length}
                          disabled={!item || !options.interactivity}
                          disabledHint={item && !options.interactivity ? INTERACTIVITY_HINT : ''}
                          onApply={async (type, selectedOnly) => {
                            const graphApi = graphApiRefs.current.get(previewId);
                            if (selectedOnly) {
                              const moved = await graphApi?.canvasRef.current?.layoutSelection(selection, type);
                              if (moved?.length) graphApi?.canvasRef.current?.placeNodes(moved);
                              return;
                            }
                            setPaneOptions((current) => ({ ...current, [previewId]: { ...options, layout: type } }));
                          }}
                          onFix={(fixed) => {
                            const fixedIds = new Set(options.fixedIds || []);
                            selection.forEach((id) => fixed ? fixedIds.add(id) : fixedIds.delete(id));
                            setPaneOptions((current) => ({ ...current, [previewId]: { ...options, fixedIds: [...fixedIds] } }));
                          }}
                        />
                        <button
                          type="button"
                          className="graph_window_icon_button linkx_tooltip_anchor"
                          aria-label={`Fit graph view in pane ${slot + 1}`}
                          disabled={!options.interactivity}
                          data-tooltip-placement="bottom"
                          data-tooltip={options.interactivity ? 'Fit graph' : 'Fit graph (turn Interactivity on to use this)'}
                          onClick={() => document.querySelector(`[data-preview-id="${previewId}"]`)?.dispatchEvent(new CustomEvent('presentation-fit'))}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9V5a1 1 0 0 1 1-1h4" /><path d="M15 4h4a1 1 0 0 1 1 1v4" /><path d="M20 15v4a1 1 0 0 1-1 1h-4" /><path d="M9 20H5a1 1 0 0 1-1-1v-4" /></svg>
                        </button>
                      </div>
                    ) : null}
                    {item?.type === CHART ? (
                      <div className="graph_window_tools presentation_options" role="group" aria-label={`Chart options for pane ${slot + 1}`} inert={displayLocked}>
                        <label className="presentation_interactivity" title={`Interactivity ${options.interactivity ? 'on' : 'off'}`}>
                          <span className="chart_switch">
                            <input type="checkbox" aria-label={`Interactivity for pane ${slot + 1}`} checked={options.interactivity} onChange={(event) => setPaneOptions((current) => ({ ...current, [previewId]: { ...options, interactivity: event.target.checked } }))} />
                            <span aria-hidden="true" />
                          </span>
                          <span>Interactivity</span>
                        </label>
                        <label className="presentation_option_select">Color schema <select className="graph_window_button is-compact" aria-label={`Chart color schema for pane ${slot + 1}`} disabled={!options.interactivity} title={options.interactivity ? undefined : INTERACTIVITY_HINT} value={options.colorSchema} onChange={(event) => setPaneOptions((current) => ({ ...current, [previewId]: { ...options, colorSchema: event.target.value } }))}><option value="">As saved</option>{SCHEMA_NAMES.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
                      </div>
                    ) : null}
                    {item?.type === TABLE ? (
                      <div className="graph_window_tools presentation_options" role="group" aria-label={`Table options for pane ${slot + 1}`} inert={displayLocked}>
                        <label className="presentation_interactivity" title={`Interactivity ${options.interactivity ? 'on' : 'off'}`}>
                          <span className="chart_switch">
                            <input type="checkbox" aria-label={`Interactivity for pane ${slot + 1}`} checked={options.interactivity} onChange={(event) => setPaneOptions((current) => ({ ...current, [previewId]: { ...options, interactivity: event.target.checked } }))} />
                            <span aria-hidden="true" />
                          </span>
                          <span>Interactivity</span>
                        </label>
                      </div>
                    ) : null}
                    {item ? (
                      <button
                        type="button"
                        className="graph_window_icon_button presentation_focus_button linkx_tooltip_anchor"
                        aria-label={focusAction}
                        data-tooltip={displayLocked ? LOCKED_HINT : focusAction}
                        data-tooltip-placement="bottom"
                        disabled={displayLocked}
                        onClick={() => {
                          if (isFocused) {
                            returnToGrid();
                            return;
                          }
                          dragRef.current = null;
                          setAlertFocus(null);
                          setFocusedPane({ slot, windowId: item.id });
                        }}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <rect x="3" y="4" width="18" height="16" rx="2" />
                          <path d={isFocused ? 'm16 8-8 8m5 0H8v-5' : 'm8 16 8-8m-5 0h5v5'} />
                        </svg>
                      </button>
                    ) : null}
                    <PresentationWindowPicker
                      paneNumber={slot + 1}
                      item={item}
                      missingTitle={missingTitle}
                      disabled={displayLocked}
                      disabledHint={displayLocked ? 'unlock the display to change this' : ''}
                      windows={previews}
                      iconPaths={iconPaths}
                      onPick={(id) => {
                        if (isFocused && id !== item?.id) {
                          setFocusedPane(null);
                          setAlertFocus(null);
                        }
                        setPaneOptions((current) => { const next = { ...current }; delete next[previewId]; return next; });
                        setActiveBoard((current) => {
                          if (!current) return current;
                          const selected = previews.find((windowItem) => windowItem.id === id);
                          const slots = [...current.slots];
                          slots[slot] = selected ? { windowId: id, title: selected.customTitle || selected.title } : null;
                          return { ...current, slots };
                        });
                        onAssign(slot, id);
                      }}
                    />
                  </div>
                  <PresentationPaneContent
                    key={previewId}
                    item={item}
                    missingTitle={missingTitle}
                    displayLocked={displayLocked}
                    paneStatus={paneStatuses[slot]}
                    focused={isFocused}
                    alertFocus={isFocused && alertFocus?.slot === slot && alertFocus.sourceId === graphSourceId(item) ? alertFocus : null}
                    previewId={previewId}
                    hasWindows={previews.length > 0}
                    options={options}
                    graphApiRefs={graphApiRefs}
                    onSelectionChange={updateGraphSelection}
                  />
                  {paneGrips(column, row, columns, rows).map(({ x, y, label, className }) => {
                    const columnDivider = x < 0 ? column - 1 : column;
                    const rowDivider = y < 0 ? row - 1 : row;
                    return (
                      <button
                        key={label}
                        type="button"
                        className={`workspace_window_resize_handle presentation_resize_handle ${className}`}
                        aria-label={`Resize pane ${slot + 1} · ${label}`}
                        aria-keyshortcuts={y ? 'ArrowLeft ArrowRight ArrowUp ArrowDown' : 'ArrowLeft ArrowRight'}
                        disabled={displayLocked}
                        onPointerDown={startResize}
                        onPointerMove={(event) => moveResize(event, columnDivider, rowDivider)}
                        onLostPointerCapture={endResize}
                        onKeyDown={(event) => {
                          const step = RESIZE_KEYS[event.key];
                          if (!step || (!y && step[1])) return;
                          event.preventDefault();
                          resizePane(tracks, columnDivider, rowDivider, ...step);
                        }}
                      />
                    );
                  })}
                </section>
              );
              })}
            {paneResizeMarkerPoints(columns, rows).map(({ columnLine, rowLine }) => (
              <i
                key={`resize-center-${columnLine}-${rowLine}`}
                className="presentation_resize_center"
                style={{
                  gridColumn: `${columnLine} / ${columnLine + 1}`,
                  gridRow: `${rowLine} / ${rowLine + 1}`,
                  // The corner strokes sit inside the 1px dividers, half a pixel from the grid lines.
                  left: rows === 1 ? 0 : '-0.5px',
                  top: rows === 1 ? '50%' : '-0.5px',
                }}
                aria-hidden="true"
              />
            ))}
            </div>
          </main>
        </div>
  ) : null;
}
