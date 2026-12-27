import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AuthContext } from '../../../auth/authContext.js';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { useSession } from '../../../shared/session/useSession.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import AlertResultsSaveButton from '../../alerts/components/AlertResultsSaveButton.jsx';
import EvidenceSaveButton from '../../reports/components/EvidenceSaveButton.jsx';
import MyGraphSaveButton from '../../reports/components/MyGraphSaveButton.jsx';
import MyGraphOpenButton from '../../reports/components/MyGraphOpenButton.jsx';
import { EVIDENCE_EDIT_PERMISSION, evidenceWindowState, revertEvidenceToOriginal } from '../../reports/lib/evidenceVersions.js';
import { isPresentationLoaded } from '../lib/domainPresentation.js';
import { formatDomainPillarLabel, getActiveDomainKey } from '../../configuration/lib/configModel.js';
import { markGpuFailed } from '../../../shared/device/gpuCapability.js';
import { getTasksSnapshot, isTaskActive, subscribeTasks } from '../../tasks/lib/taskRegistry.js';
import { HISTORY_ELEMENT_LIMIT, getGraphStore } from '../lib/graphStore.js';
import { handleGraphActions, publishGraphState } from '../lib/graphLinkBus.js';
import { CHART_ICON, TABLE_ICON, TIMELINE_ICON } from '../../../shared/icons/windowIcons.js';
import { GRAPH_FILE_ACCEPT } from '../lib/graphFile.js';
import RunLivePulse from './RunLivePulse.jsx';
import GraphFileMenu from './GraphFileMenu.jsx';
import RunRemarkFlag from '../../../shared/components/RunRemarkFlag.jsx';
import { getGraphSession, subscribeGraphSession } from '../lib/graphStatus.js';
import { GRAPH_LIMITS, applyPerformancePolicy, identityOf, layoutSignatureOf, normalizeGraphSettings, viewKeyOf, visibleCapFor, warnAtFor } from '../lib/graphSettings.js';
import { getGraphDefaults, subscribeGraphDefaults } from '../lib/graphDefaults.js';
import { getGpuLimits, shouldPromptBenchmark, subscribeGpuBenchmark } from '../lib/gpuBenchmark.js';
import { RENDERERS, markGpuSuggested, resolveRenderer, shouldSuggestGpu, subscribeRenderer } from '../lib/rendererPreference.js';
import { WORKSPACE_WINDOW_TYPES, getWindowLimitBlock } from '../../../workspace/state/workspaceTypes.js';
import { LINK_DIRECTIONS, MENU_HINTS, READ_ONLY_BLOCKED, READ_ONLY_HINT, allPairsLinked, contextMenuItems } from '../lib/graphContextMenu.js';
import {
  ELEMENT_TYPES, applyElementFilters, applyRelationshipFilter, isThemeLineEdge, linkRelationship, relationshipNodes, relationshipsOf, degreeEncoding,
  inferNodeKeys, propertyEncoding,
} from '../lib/graphAnalysis.js';
import { readElementFilters, writeElementFilters } from '../lib/analysisPrefs.js';
import { alertNodeIds, alertNodeName, alertSummary } from '../lib/graphAlerts.js';
import { requestContextTab } from '../../../workspace/state/contextTabRequests.js';
import {
  clearPinnedEvidence, edgeKeyForPinned, evidenceItems, getPinnedEvidence, pinEvidence, pinnedEdgeId, pinnedFitNodes, pinnedInGraph,
  subscribePinnedEvidence, unpinEvidence,
} from '../lib/pinnedEvidence.js';
import { graphScope, savedViewsFor } from '../lib/savedViews.js';
import GraphAlertsPanel from './GraphAlertsPanel.jsx';
import { GraphOverlayDock } from './GraphOverlayPanel.jsx';
import GraphPinnedPanel from './GraphPinnedPanel.jsx';
import GraphCombinedPanel from './GraphCombinedPanel.jsx';
import GraphSemanticLegend from './GraphSemanticLegend.jsx';
import GraphOverlayMenu from './GraphOverlayMenu.jsx';
import GraphLayoutMenu from './GraphLayoutMenu.jsx';
import GraphToolbarCounts from './GraphToolbarCounts.jsx';
import GraphZoomBox from './GraphZoomBox.jsx';
import GraphAdjustBox from './GraphAdjustBox.jsx';
import GraphCustomizeBox from './GraphCustomizeBox.jsx';
import GraphProfileCards from './GraphProfileCards.jsx';
import GraphFormattingBox from './GraphFormattingBox.jsx';
import { formattingContext } from '../lib/graphElements.js';
import { getDomainFormatting, resolveDomainFormatting, subscribeDomainFormatting } from '../lib/conditionalFormatting.js';
import { aggregateLinks, linkTotalText } from '../lib/linkAggregation.js';
import { getProfileSettings, resolveProfileSettings, subscribeProfileSettings } from '../lib/nodeProfile.js';
import { VIEW_ONLY_HINT, useViewOnly } from '../../../auth/useViewOnly.js';
import GraphSnapDialog from './GraphSnapDialog.jsx';
import { MAX_CARDS } from '../lib/graphSnap.js';
import GraphReportDialog from './GraphReportDialog.jsx';
import GraphTimeline from './GraphTimeline.jsx';
import GraphRelationshipTabs from './GraphRelationshipTabs.jsx';
import { applyTimeFilter } from '../lib/graphTimeline.js';
import { timelineChartPlan, timelineKeyOf } from '../lib/graphTimelineChart.js';
import {
  edgeBoxValues, edgeColorPatch, edgeStylePatch, edgeWidthPatch, labelPlatePatch, nodeBoxValues, nodeColorPatches, nodeBorderPatch, nodeFillClearPatch,
  nodeIconClearPatch, nodeIconPatch, nodeShapePatch,
} from '../lib/graphEditing.js';
import {
  ANNOTATION_ACTIONS, ANNOTATION_PROMPTS, annotationBoxKind, annotationBoxValues, annotationNode, hasAttachment, oleIconRepair,
  openAttachment, themeLineEdge, themeLineOrder,
} from '../lib/graphAnnotations.js';
import { getOverlayPrefs, setOverlayPref, subscribeOverlayPrefs } from '../lib/overlayPrefs.js';
import { getGridPrefs, setGridPref, subscribeGridPrefs } from '../lib/gridPrefs.js';
import { arrangeNodes, isArrangeAction } from '../lib/graphArrange.js';
import { getClipboard, setClipboard, subscribeClipboard } from '../lib/graphClipboard.js';
import { nodeTypeOf } from '../lib/graphAnalysis.js';
import { HAND_MADE_MARK, getNodeValue, isHandMade } from '../lib/graphModel.js';
import { AREA_ACTIONS, AREA_MENU_ACTIONS, areaColors, areaEditPatch, areaLook, areaTypeOf, imageNode, isArea, layerPatch, readImageFile, resizePatch, shapeNode } from '../lib/graphAreas.js';
import { isVisualGroup, visualGroupBounds, visualGroupIds, visualGroupName, visualGroupNode, withVisualGroupFrames } from '../lib/graphVisualGroups.js';
import GraphAddEntityBox from './GraphAddEntityBox.jsx';
import GraphEventPopup from './GraphEventPopup.jsx';
import GraphPropertyPopup from './GraphPropertyPopup.jsx';
import GraphAreaBox from './GraphAreaBox.jsx';
import GraphDialog from './GraphDialog.jsx';
import GraphInlineEdit from './GraphInlineEdit.jsx';
import GraphCanvas from './GraphCanvas.jsx';
import GraphContextMenu from './GraphContextMenu.jsx';
import { readAddedNodeColor } from '../lib/graphTheme.js';
import { THEMES } from '../../../shared/theme/themeRegistry.js';
import { ALERTS_AUTO_OPENED, COMBINED_AUTO_OPENED, PINNED_AUTO_OPENED, describePartial, formatCount, useWindowUiState } from './graphWindowShared.js';
import { useGraphAlerts } from './useGraphAlerts.js';
import { useGraphFiles } from './useGraphFiles.js';
import { useGraphLoading } from './useGraphLoading.js';
import { useGraphReport } from './useGraphReport.js';
import { useGraphSavedViews } from './useGraphSavedViews.js';
import { useGraphAnalysis } from './useGraphAnalysis.js';

// The window limit as a menu item's reason, or '' while more may open.
const windowLimitText = (windows) => {
  const block = getWindowLimitBlock(windows, WORKSPACE_WINDOW_TYPES.TABLE);
  return block ? `Window limit reached: at most ${block.limit} ${block.label} windows (${block.count} open). Close one to open another.` : '';
};

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {(Array.isArray(d) ? d : [d]).map((path) => <path key={path} d={path} />)}
  </svg>
);
const ICONS = {
  zoomArea: ['M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm21 21-5.5-5.5', 'M7 8h1', 'M12 8h1', 'M7 12h1', 'M12 12h1'],
  fit: ['M4 9V5a1 1 0 0 1 1-1h4', 'M15 4h4a1 1 0 0 1 1 1v4', 'M20 15v4a1 1 0 0 1-1 1h-4', 'M9 20H5a1 1 0 0 1-1-1v-4'],
  zoomIn: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-4-4', 'M11 8v6', 'M8 11h6'],
  zoomOut: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-4-4', 'M8 11h6'],
  link: ['M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7', 'M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'],
  plus: ['M12 5v14', 'M5 12h14'],
  undo: ['M9 14 4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
  redo: ['m15 14 5-5-5-5', 'M20 9H9.5a5.5 5.5 0 0 0 0 11H13'],
  // Two arrangements with arrows between them: switch the layout.
  layout: ['M4 4h6v6H4z', 'M14 14h6v6h-6z', 'M14 7h4a2 2 0 0 1 2 2v2', 'M10 17H6a2 2 0 0 1-2-2v-2', 'm18 9 2 2 2-2', 'm2 15 2-2 2 2'],
  // A circular arrow: Reset graph.
  reset: ['M3 12a9 9 0 1 0 2.64-6.36', 'M3 4v5h5'],
  timeline: TIMELINE_ICON,
  // Rules: conditional formatting.
  formatting: ['M4 6h12', 'M4 12h8', 'M4 18h6', 'm14 16.5 2.5 2.5L21 14.5'],
  table: TABLE_ICON,
  chart: CHART_ICON,
  importFile: ['M12 15V3', 'm7 8 5-5 5 5', 'M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4'],
  exportFile: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4'],
  // A palette: customize nodes and links.
  customize: ['M12 3a9 9 0 1 0 0 18c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2Z', 'M7.5 11h.01', 'M10.5 7h.01', 'M15.5 7.5h.01'],
};


// Production getDefaultGraphNodeColor (GA:3068): an added node's colour,
// from the theme's --graph-added-node-border tokens.
const defaultNodeColor = () => readAddedNodeColor();

// Graph editing actions (G3.1), run by runEditAction.
const EDIT_ACTIONS = new Set(['group', 'ungroup', 'merge_nodes', 'add_node', 'delete', 'link', 'link_back', 'link_both', 'unlink', 'unlinks', 'copy', 'paste', 'bring_to_front', 'add_theme_line',
  'add_group_frame', 'rename_group_frame', 'select_group_members', 'remove_group_frame', ...ANNOTATION_ACTIONS, ...AREA_ACTIONS, ...AREA_MENU_ACTIONS]);
// Selection tools (G3.6, after i2 Analyst's Notebook), run by runSelectAction.
const SELECT_ACTIONS = new Set(['select_all', 'invert_selection', 'select_by_type', 'select_by_property', 'select_link_ends', 'show_hidden', 'select_linked', 'select_same_type', 'hide_selected']);
// Every dark theme, not only "dark" (themeRegistry's colorScheme).
const isDarkTheme = () => {
  const id = document.documentElement.getAttribute('data-theme');
  return THEMES.find((theme) => theme.id === id)?.colorScheme === 'dark';
};


const formatPinnedAt = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : `Pinned ${date.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`;
};
const EMPTY_SESSION = getGraphSession('');
const noopSubscribe = () => () => {};

// What this window shows: an evidence graph (Reports), a session linked to a
// Source stream (its relationship chips load the graph), or nothing yet.
const sourceOf = (metadata = {}) => {
  if (metadata.evidence?.traceId) return { kind: 'evidence', traceId: String(metadata.evidence.traceId), evidence: metadata.evidence };
  if (metadata.graphTaskId) return { kind: 'run', serverId: String(metadata.graphTaskId) };
  if (metadata.graphLinkSource) return { kind: 'session', sessionId: String(metadata.graphLinkSource) };
  return { kind: 'none' };
};


export default function GraphWindowBody({ windowItem, presentationSource = false }) {
  const windowId = windowItem.id;
  // View only (useViewOnly: no graph:create, the Viewer role): the graph is
  // seen and looked around, nothing is changed or taken out
  // (READ_ONLY_BLOCKED; the toolbar's edit, import, export, link, history
  // and layout tools).
  const readOnly = useViewOnly();
  // Back to the original evidence is saved as Save to evidence is: only with
  // evidence:edit (B-53); without it the choice is not offered (2026-12-25).
  const canEditEvidence = Boolean(useContext(AuthContext)?.hasPermission?.(EVIDENCE_EDIT_PERMISSION));
  const metadata = useMemo(() => windowItem.metadata || {}, [windowItem.metadata]);
  // The latest metadata, for handlers that must not be remade by it.
  const metadataRef = useRef(metadata);
  metadataRef.current = metadata;
  const store = useMemo(() => getGraphStore(windowId), [windowId]);
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const workspace = useWorkspace();
  const { closeWindow, updateWindowMetadata } = workspace;
  const { tasks } = useSyncExternalStore(subscribeTasks, getTasksSnapshot);
  const { apiFetch, configuration } = useSession();
  const { notify, requestConfirmation } = useNotifications();
  const domainKey = getActiveDomainKey(configuration);
  const isCdr = domainKey === 'cdr';
  // Actor profile settings: the domain's (Configuration ▸ Rules ▸ Profile
  // mapping fields), else the device copy kept by the last save.
  const deviceProfile = useSyncExternalStore(subscribeProfileSettings, () => getProfileSettings(domainKey));
  const profileSettings = useMemo(
    () => (configuration?.actor_profile && !isPresentationLoaded(domainKey) ? resolveProfileSettings(configuration, domainKey) : deviceProfile),
    [configuration, deviceProfile, domainKey],
  );
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [isLayingOut, setIsLayingOut] = useState(false);
  const [isLayingOutSelection, setIsLayingOutSelection] = useState(false);
  const [linkTarget, setLinkTarget] = useState('');

  const source = useMemo(() => sourceOf(metadata), [metadata]);
  const sessionId = source.kind === 'session' ? source.sessionId : '';
  const subscribeSession = useCallback((listener) => subscribeGraphSession(sessionId, listener), [sessionId]);
  const session = useSyncExternalStore(
    sessionId ? subscribeSession : noopSubscribe,
    () => (sessionId ? getGraphSession(sessionId) : EMPTY_SESSION),
  );

  // Settings live in the window's metadata (edited from the right panel).
  // A window without settings of its own starts from Libraries ▸ Graph
  // defaults (lib/graphDefaults.js).
  const graphDefaults = useSyncExternalStore(subscribeGraphDefaults, getGraphDefaults);
  const settings = useMemo(
    () => normalizeGraphSettings(metadata.graphSettings || graphDefaults),
    [metadata.graphSettings, graphDefaults],
  );

  // Renderer: canvas unless GPU is allowed, chosen on this device and usable
  // now. Follows the choice, the GPU check and the configuration at once.
  const renderer = useSyncExternalStore(subscribeRenderer, () => resolveRenderer(configuration));
  const handleRendererFailed = useCallback((error) => {
    markGpuFailed(error?.message || 'A graph could not be drawn with the GPU.');
    notify({
      title: 'Switched to standard rendering',
      message: 'GPU drawing stopped working, so graphs in this tab are drawn without it for now. Your view was kept. To try again: Libraries → Graph rendering → Check again.',
      level: 'warning',
      source: windowItem.title,
    });
  }, [notify, windowItem.title]);

  // The visible view, capped for the renderer (plan §5.3). An active search
  // (right panel → Filter) replaces it, as in production.
  // With the GPU, the cap is this computer's (its benchmark).
  const gpuLimits = useSyncExternalStore(subscribeGpuBenchmark, getGpuLimits);
  const cap = visibleCapFor(renderer, gpuLimits);
  const requested = settings.limit.max - settings.limit.min;
  const capped = requested > cap;
  const search = metadata.graphSearch;
  // Expand / collapse edits belong to the view they were made on; a new
  // limit or search starts from the plain view again (production applyLimit
  // rebuilds VISIBLE_STATE). A new cap does not: while there are edits, the
  // plain view keeps the size they were made on.
  // A window no live stream feeds (evidence, a finished or terminated run,
  // an imported or restored graph) takes its relationship tabs from the
  // links it holds, and a tab narrows the view here, without the Service
  // (owner's request 2026-11-30). A linked window asks the Service instead.
  const liveTabs = source.kind === 'session';
  const localRelationships = useMemo(
    () => (liveTabs ? [] : relationshipsOf(store.graph())),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [liveTabs, store, snapshot.version],
  );
  const localRelationship = !liveTabs && localRelationships.some((item) => item.type === metadata.graphLocalRelationship)
    ? metadata.graphLocalRelationship
    : '*';
  // Under a tab the view is drawn from that relationship's entities, so the
  // drawing limit counts among them (owner's report 2026-11-30: a type
  // beyond the first 25 nodes drew nothing).
  const frameIds = useMemo(
    () => store.graph().filterNodes((id, node) => isVisualGroup(node)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, snapshot.version],
  );
  const relationshipScope = useMemo(() => {
    const graph = store.graph();
    const scope = relationshipNodes(graph, localRelationship);
    if (!frameIds.length) return scope;
    const frames = new Set(frameIds);
    // Frames follow their members outside the entity limit.
    return (scope ?? graph.nodes()).filter((id) => !frames.has(id));
  },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, snapshot.version, localRelationship, frameIds],
  );
  const pickLocalRelationship = useCallback((type) => {
    updateWindowMetadata(windowId, { metadata: { graphLocalRelationship: type === '*' ? null : type } });
  }, [updateWindowMetadata, windowId]);
  // The relationships an entity's links belong to (Merged & Grouped and
  // Pinned Evidence rows say them, owner's request 2026-11-30).
  const nodeRelationships = useCallback((id) => {
    const graph = store.graph();
    if (!graph.hasNode(id)) return [];
    const found = new Set();
    graph.forEachEdge(id, (key, attributes) => { if (!isThemeLineEdge(attributes)) found.add(linkRelationship(attributes)); });
    return [...found].sort();
  }, [store]);
  // Outside the drawn tab: the tab cannot show it.
  const outsideTab = useCallback((relationships) => localRelationship !== '*' && !relationships.includes(localRelationship), [localRelationship]);
  // Each tab is a view of its own: its expand / collapse edits stay with it.
  const viewKey = useMemo(
    () => `${viewKeyOf(settings.limit, search)}${localRelationship === '*' ? '' : `|relationship:${localRelationship}`}`,
    [settings.limit, search, localRelationship],
  );
  const plainCap = Math.min(cap, store.editedCap(viewKey) ?? cap);
  const heldBack = !capped && plainCap < Math.min(requested, cap);
  useLayoutEffect(() => store.setDrawingCap(plainCap), [store, plainCap]);
  // Element types hidden with Filter Elements (production keeps the choice
  // on the device; each window starts from it).
  const elementFilters = useMemo(() => metadata.graphElementFilters || readElementFilters(), [metadata.graphElementFilters]);
  // Timeline filter (i2 benchmark #1): open, date key, period, undated.
  // Window state kept in the store, applied after the other filters.
  // The toolbar folds away to give the graph its room (owner, 2026-12-25);
  // a small tab (three-line icon) on its lower edge brings it back.
  const [toolbarFolded, setToolbarFolded] = useWindowUiState(store, 'toolbarFolded', false);
  const [timeline, setTimeline] = useWindowUiState(store, 'timeline', { collapsed: true, key: '', from: null, to: null, hideUndated: false, speed: 0.5, slice: 'auto', autoReset: true, autoplay: false, playing: false });
  const baseView = useMemo(
    () => applyRelationshipFilter(store.graph(), applyElementFilters(store.graph(), store.applyVisibility(store.searchView({
      ...settings.limit,
      max: settings.limit.min + Math.min(requested, plainCap),
      keyword: search?.keyword || '',
      includeLinked: Boolean(search?.includeLinked),
      keys: Array.isArray(search?.keys) ? search.keys : [],
      only: relationshipScope,
    }), viewKey, cap), elementFilters), localRelationship),
    // `snapshot.version` changes whenever the data (or an edit) changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, snapshot.version, settings.limit, cap, plainCap, requested, search, viewKey, elementFilters, localRelationship, relationshipScope],
  );
  // The timeline's applied period, shown as a title top-left of the canvas.
  const [timelinePeriod, setTimelinePeriod] = useState('');
  const showGroupFrames = settings.layout.type !== 'timeline' && elementFilters.shapes !== false && elementFilters.shapes !== 'false';
  const view = useMemo(
    () => withVisualGroupFrames(store.graph(), applyTimeFilter(store.graph(), baseView, timeline), frameIds, { show: showGroupFrames }),
    [baseView, frameIds, showGroupFrames, store, timeline],
  );
  // While the timeline plays, each step focuses the nodes and links of its
  // period once drawn (two frames: the canvas redraws after the render).
  const focusPlayed = useCallback((ids, options) => {
    requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.focusOn?.(ids, options)));
  }, []);
  useEffect(() => {
    store.setViewStats({
      nodes: view.nodeIds.length,
      edges: view.edgeIds.length,
      searched: view.searched,
      matches: view.matches ?? 0,
      viewKey,
      hiddenTypes: ELEMENT_TYPES.filter((type) => !elementFilters[type.id]).map((type) => type.label).join(', '),
      hiddenNodes: store.hiddenCount(viewKey),
      timeFiltered: Boolean(view.timeFiltered),
    });
  }, [elementFilters, store, view, viewKey]);
  const effective = useMemo(() => applyPerformancePolicy(settings, view.nodeIds.length), [settings, view.nodeIds.length]);

  // Once per device: a graph shown above the standard-drawing comfort limit
  // on a capable device suggests GPU rendering (Libraries → Graph rendering).
  const { openWindow } = workspace;
  useEffect(() => {
    if (presentationSource || renderer !== RENDERERS.CANVAS || view.nodeIds.length <= GRAPH_LIMITS.WARNING) return;
    if (!shouldSuggestGpu(configuration)) return;
    markGpuSuggested();
    notify({
      title: 'Faster drawing available',
      message: 'This device can draw large graphs faster with its GPU. You can turn it on in Libraries → Graph rendering, after a short benchmark.',
      level: 'info',
      source: windowItem.title,
      durationMs: 12000,
      action: {
        label: 'Open Libraries',
        onClick: () => openWindow(WORKSPACE_WINDOW_TYPES.LIBRARIES, {
          metadata: { librariesUi: { activeTab: 'graph_rendering' }, librariesRequest: { tab: 'graph_rendering', seq: Date.now() } },
        }),
      },
    });
  }, [configuration, notify, openWindow, presentationSource, renderer, view.nodeIds.length, windowItem.title]);

  // Once per device: GPU drawing was on before benchmarks existed, so its
  // limit is a temporary one.
  useEffect(() => {
    if (presentationSource || renderer !== RENDERERS.WEBGL || gpuLimits.measured || !shouldPromptBenchmark()) return;
    notify({
      title: 'GPU benchmark needed',
      message: `GPU graphs show at most ${formatCount(gpuLimits.cap)} nodes until a short benchmark sets this computer’s own limit.`,
      level: 'info',
      source: windowItem.title,
      durationMs: 12000,
      action: {
        label: 'Open Libraries',
        onClick: () => openWindow(WORKSPACE_WINDOW_TYPES.LIBRARIES, {
          metadata: { librariesUi: { activeTab: 'graph_rendering' }, librariesRequest: { tab: 'graph_rendering', seq: Date.now() } },
        }),
      },
    });
  }, [gpuLimits, notify, openWindow, presentationSource, renderer, windowItem.title]);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  // How the window gets its graph, and the link / unlink form (useGraphLoading.js).
  const {
    remark, runTask, handleUnlink, retry, linking, emptySession, fetchRelationship,
    handleLink, candidates, canRefreshSource, refreshBlock, refreshPresentationGraph,
  } = useGraphLoading({
    settingsRef, updateWindowMetadata, windowId, notify, windowItem, closeWindow, metadata, store,
    snapshot, workspace, openWindow, source, apiFetch, tasks, sessionId, metadataRef,
    session, linkTarget, setLinkTarget, presentationSource,
  });

  /* ── Pinned evidence (G2.4b; production GA:5017-5195) ────────────────── */
  // One device-wide list; this window outlines the pinned items it holds.
  const pinned = useSyncExternalStore(subscribePinnedEvidence, getPinnedEvidence);
  // On-graph components shown (device-wide; toolbar ▸ On-graph components).
  const overlays = useSyncExternalStore(subscribeOverlayPrefs, getOverlayPrefs);
  // The grid lines' own choices (the ruler's unit, snapping).
  const gridPrefs = useSyncExternalStore(subscribeGridPrefs, getGridPrefs);
  // The device-wide graph clipboard (Copy / Paste across Graph windows).
  const clipboard = useSyncExternalStore(subscribeClipboard, getClipboard);
  const pinnedMarkerKey = useRef('');
  useEffect(() => {
    const sets = pinnedInGraph(store.graph(), pinned);
    const key = JSON.stringify(sets);
    // Writing markers bumps the store version: only when the set changes.
    if (key === pinnedMarkerKey.current) return;
    pinnedMarkerKey.current = key;
    if (sets.nodes.length || sets.edges.length) store.setMarkers('pinned', sets);
    else store.clearMarkers('pinned');
  }, [pinned, snapshot.version, store]);

  // The Pinned Evidence card: opens (folded) once the graph has loaded, even
  // with nothing pinned, and comes to the front whenever something is pinned here.
  const [pinnedPanel, setPinnedPanel] = useWindowUiState(store, 'pinnedPanel', { open: false, collapsed: true });
  // Which overlay card is drawn on top: the one last clicked / focused, or
  // the one an action just opened ('alerts' | 'pinned' | 'combined').
  const [frontCard, setFrontCard] = useWindowUiState(store, 'overlayFront', 'alerts');
  // A dead (empty) folded card's recheck: reads the graph again (analyst
  // decision 2026-11-17).
  const [recheckTick, setRecheckTick] = useState(0);
  const recheckCards = useCallback(() => setRecheckTick((tick) => tick + 1), []);
  const pinnedHere = useMemo(() => {
    const graph = store.graph();
    return pinned.filter((item) => (item.type === 'node' ? graph.hasNode(item.id) : Boolean(edgeKeyForPinned(graph, item.id))));
    // The graph changes with the store version.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinned, store, snapshot.version, recheckTick]);
  useEffect(() => {
    const status = snapshot.status;
    if (status.state !== 'ready' || !snapshot.nodes || PINNED_AUTO_OPENED.has(status)) return;
    PINNED_AUTO_OPENED.add(status);
    // Shown empty too (folded and grey, analyst decision 2026-11-17).
    setPinnedPanel((current) => ({ ...current, open: true }));
  }, [setPinnedPanel, snapshot.nodes, snapshot.status]);

  // The Merged & Grouped card (analyst decision 2026-11-15): the graph's
  // group and merged nodes. Opens (folded) once the graph has loaded, even
  // with none, and comes to the front whenever nodes are grouped or merged here.
  const [combinedPanel, setCombinedPanel] = useWindowUiState(store, 'combinedPanel', { open: false, collapsed: true });
  const combinedCards = useMemo(() => {
    const graph = store.graph();
    const visible = new Set(view.nodeIds);
    const cards = [];
    graph.forEachNode((id, node) => {
      const merged = Array.isArray(node.merged_from) && node.merged_from.length > 0;
      if (!node.isGroup && !merged) return;
      const name = node.label != null && String(node.label).trim() ? String(node.label) : id;
      if (node.isGroup) {
        const members = Array.isArray(node.members) ? node.members : [];
        const names = members.map((member) => (member.label != null && String(member.label).trim() ? String(member.label) : String(member.id)));
        const relationships = nodeRelationships(id);
        cards.push({
          key: `group:${id}`, id, kind: 'group', name, count: `${members.length} members`, detail: names.join(', '), hidden: !visible.has(id),
          relationships, outside: outsideTab(relationships),
          // Its inside, listed under it in the open card.
          members: members.map((member, index) => ({ id: String(member.id ?? index), name: names[index], type: nodeTypeOf(member) })),
        });
      } else {
        const count = Number(node.merge_count) || node.merged_from.length + 1;
        const relationships = nodeRelationships(id);
        cards.push({ key: `merged:${id}`, id, kind: 'merged', name, count: `${count} nodes merged`, detail: `Merged from ${node.merged_from.join(', ')}`, hidden: !visible.has(id), relationships, outside: outsideTab(relationships) });
      }
    });
    return cards;
    // The graph changes with the store version.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, snapshot.version, view.nodeIds, recheckTick, nodeRelationships, outsideTab]);
  useEffect(() => {
    const status = snapshot.status;
    if (status.state !== 'ready' || !snapshot.nodes || COMBINED_AUTO_OPENED.has(status)) return;
    COMBINED_AUTO_OPENED.add(status);
    // Shown empty too (folded and grey, analyst decision 2026-11-17).
    setCombinedPanel((current) => ({ ...current, open: true }));
  }, [setCombinedPanel, snapshot.nodes, snapshot.status]);
  // Grouping or merging here shows the card in front.
  const showCombined = useCallback(() => {
    setCombinedPanel((current) => ({ ...current, open: true }));
    setOverlayPref('combined', true);
    setFrontCard('combined');
  }, [setCombinedPanel, setFrontCard]);

  // What Pin / Unpin act on (production pinEvidenceByContext /
  // pinSelectedEvidence): the right-clicked node, or the selected nodes and
  // edges when several are selected.
  const evidenceTargets = (request) => (
    request.kind === 'node' && request.selection.length <= 1
      ? { nodeIds: [request.id], edgeKeys: [] }
      : { nodeIds: request.selection, edgeKeys: request.edgeSelection || [] }
  );

  /* ── Right-click menu and double-click (GB:2096, GB:2536) ──────────── */
  const [menu, setMenu] = useState(null); // { x, y, kind, id, selection, content }
  // Zoom to area tool on (toolbar; one use).
  const [zoomingArea, setZoomingArea] = useState(false);
  const endZoomArea = useCallback(() => setZoomingArea(false), []);
  const zoomToArea = useCallback((box) => canvasRef.current?.zoomToRect(box), []);
  const closeMenu = useCallback(() => setMenu(null), []);
  // Link aggregation (G3.5 i2 #2): the pairs drawn as one, and those opened
  // back into their links (kept with the window).
  const [expandedLinks, setExpandedLinks] = useWindowUiState(store, 'linkExpanded', []);
  const linkGroups = useMemo(() => (settings.linkAggregation.on
    ? aggregateLinks(view.edgeIds.map((key) => [key, store.getEdge(key)]), { ...settings.linkAggregation, expanded: expandedLinks })
    : null), [expandedLinks, settings.linkAggregation, snapshot.version, store, view.edgeIds]); // eslint-disable-line react-hooks/exhaustive-deps
  const aggregateOf = useCallback((key) => {
    const group = linkGroups?.memberOf.get(String(key));
    if (!group) return null;
    const entry = linkGroups.groups.get(group);
    return {
      ...entry,
      group,
      mode: settings.linkAggregation.mode,
      totalKey: settings.linkAggregation.totalKey,
      totalText: linkTotalText(entry),
      expanded: expandedLinks.includes(group),
    };
  }, [expandedLinks, linkGroups, settings.linkAggregation.mode, settings.linkAggregation.totalKey]);
  const toggleLinks = useCallback((key, open) => {
    const aggregate = aggregateOf(key);
    if (!aggregate) return;
    setExpandedLinks((current) => {
      const has = current.includes(aggregate.group);
      const next = open ?? !has;
      if (next === has) return current;
      return next ? [...current, aggregate.group] : current.filter((group) => group !== aggregate.group);
    });
  }, [aggregateOf, setExpandedLinks]);

  const handleContextMenu = useCallback((request) => {
    if (!request) {
      setMenu(null);
      return;
    }
    // Chunks still to come would overwrite or undo what is edited now.
    if (['loading', 'queued'].includes(store.getStatus().state)) {
      notify({ title: 'Graph loading', message: 'The graph can be edited once it has loaded.', level: 'info', source: windowItem.title });
      return;
    }
    const graph = store.graph();
    const visible = new Set(view.nodeIds);
    const targets = evidenceTargets(request);
    const pinnedKeys = new Set(pinned.map((item) => `${item.type}:${item.id}`));
    const targetKeys = [
      ...targets.nodeIds.map((id) => `node:${id}`),
      ...targets.edgeKeys.map((key) => `edge:${pinnedEdgeId(key)}`),
    ];
    const nodeHasEdges = request.kind === 'node' && graph.hasNode(request.id)
      && graph.someEdge(request.id, (key, attributes, source, target) => visible.has(source === request.id ? target : source));
    const content = contextMenuItems({
      kind: request.kind,
      nodeId: request.id,
      area: request.kind === 'node' ? areaTypeOf(store.getNode(request.id)) : null,
      visualGroup: request.kind === 'node' && isVisualGroup(store.getNode(request.id)),
      canCreateGroupFrame: effective.layout.type !== 'timeline'
        && request.selection.filter((id) => visible.has(id) && !isVisualGroup(store.getNode(id))).length >= 2,
      groupFrameHint: effective.layout.type === 'timeline' ? MENU_HINTS.frameTimeline : '',
      selection: request.selection,
      edge: request.kind === 'edge' ? store.getEdge(request.id) : null,
      isCdr,
      nodeHasEdges,
      selectionFullyLinked: request.selection.length > 1 && allPairsLinked(graph, request.selection),
      selectionAreaCount: request.selection.length > 1 ? request.selection.filter((id) => isArea(store.getNode(id))).length : 0,
      hasClipboard: clipboard.nodes.length > 0,
      pathHighlighted: store.hasMarkers('path') || store.hasMarkers('traversal', viewKey),
      nodeStylesChanged: store.hasNodePatches(),
      alertRules: settings.alertRules,
      edgeBundling: settings.edgeBundling,
      edgeSelectionCount: (request.edgeSelection || []).length,
      hiddenCount: store.hiddenCount(viewKey),
      drawnCount: view.nodeIds.length,
      savedViewCount: request.kind === 'canvas' && graph.order ? savedViewsFor(graphScope(graph)).length : 0,
      pinnedCount: pinned.length,
      canPin: targetKeys.some((key) => !pinnedKeys.has(key)),
      canUnpin: targetKeys.some((key) => pinnedKeys.has(key)),
      aggregate: request.kind === 'edge' ? aggregateOf(request.id) : null,
      tableOpen: workspace.windows.some((item) => item.type === WORKSPACE_WINDOW_TYPES.TABLE && item.metadata?.tableGraph === windowId),
      chartOpen: workspace.windows.some((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART && item.metadata?.chartGraph === windowId),
      windowLimit: windowLimitText(workspace.windows),
      readOnly,
    });
    if (!content.header && !content.items.length) return;
    setMenu({ ...request, content });
  }, [aggregateOf, clipboard.nodes.length, effective.layout.type, isCdr, notify, windowItem.title, pinned, readOnly, settings.alertRules, settings.edgeBundling, store, view.nodeIds, viewKey, windowId, workspace.windows]);

  const notifyDrawingLimit = useCallback((skipped) => notify({
    title: 'Drawing limit reached',
    message: `${formatCount(skipped)} more node${skipped === 1 ? '' : 's'} could not be shown: this renderer draws at most ${formatCount(cap)} at once.`,
    level: 'warning',
    source: windowItem.title,
  }), [cap, notify, windowItem.title]);

  /* ── Analysis tools (G2.3; production graphs_adjuster.js) ────────────── */
  const [dialog, setDialog] = useState(null); // { ...GraphDialog props, onSubmit }
  const closeDialog = useCallback(() => setDialog(null), []);
  // Add Node's popup: where the node goes, in graph coordinates.
  const [addEntity, setAddEntity] = useState(null); // { position }
  const closeAddEntity = useCallback(() => setAddEntity(null), []);
  // Add Shape / Customize a shape or image (GraphAreaBox):
  // { mode: 'add', position } | { mode: 'edit', ids, type, … }
  const [areaBox, setAreaBox] = useState(null);
  const closeAreaBox = useCallback(() => setAreaBox(null), []);
  // Customize for shapes or images: those of `ids` of the first one's kind,
  // the popup showing the first.
  const openAreaEdit = useCallback((ids) => {
    const first = store.getNode(ids[0]);
    const type = areaTypeOf(first);
    if (!type) return;
    const same = ids.filter((id) => areaTypeOf(store.getNode(id)) === type);
    setAreaBox({ mode: 'edit', ids: same, count: same.length, type, look: areaLook(first), shape: first.shape, label: first.label, image: first.image, name: first.imageName, ...areaColors(first) });
  }, [store]);
  const report = useCallback((message, level = 'info') => notify({ title: 'Graph analysis', message, level, source: windowItem.title }), [notify, windowItem.title]);

  /* ── Undo / redo (G2.4d; production GA:1336-1556) ──────────────────── */
  // The window's own state goes into each step too (production's snapshot
  // held currentSettings), so undo also brings back the limit / search the
  // step was made on.
  const historyContext = useCallback(() => ({
    graphSettings: settingsRef.current,
    graphSearch: metadataRef.current.graphSearch ?? null,
    graphElementFilters: metadataRef.current.graphElementFilters ?? null,
  }), []);
  const warnedLargeHistory = useRef(false);
  // Called before each recorded action (production queueGraphHistoryCapture).
  const record = useCallback(() => {
    if (store.recordHistory(historyContext()) || warnedLargeHistory.current) return;
    warnedLargeHistory.current = true;
    notify({ title: 'History', message: `Undo and Redo are off for this graph: it holds more than ${HISTORY_ELEMENT_LIMIT.toLocaleString('en-US')} entities and links together.`, level: 'warning', source: windowItem.title });
  }, [historyContext, notify, store, windowItem.title]);
  const selectedForLayout = useMemo(() => {
    if (!snapshot.selection.length) return [];
    const shown = new Set(view.nodeIds);
    const selected = new Set();
    for (const id of snapshot.selection) {
      if (!shown.has(id)) continue;
      const node = store.getNode(id);
      const candidates = isVisualGroup(node) ? visualGroupIds(node) : [id];
      for (const member of candidates) {
        if (shown.has(member) && !isArea(store.getNode(member))) selected.add(member);
      }
    }
    return [...selected];
  }, [snapshot.selection, store, view.nodeIds]);
  const fixedForLayout = new Set(settings.layout.fixedIds);
  const fixedSelectionCount = selectedForLayout.filter((id) => fixedForLayout.has(id)).length;
  const setSelectedPositionsFixed = (fixed) => {
    if (readOnly || !selectedForLayout.length) return;
    record();
    const positions = canvasRef.current?.positionsOf(selectedForLayout) || [];
    store.setPositions(positions);
    for (const id of selectedForLayout) {
      if (fixed) fixedForLayout.add(id);
      else fixedForLayout.delete(id);
    }
    updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settings, layout: { ...settings.layout, fixedIds: [...fixedForLayout] } } } });
  };
  const applyToolbarLayout = async (type, selectionOnly, { cycle = false } = {}) => {
    if (readOnly || isLayingOut || isLayingOutSelection) return;
    if (!selectionOnly) {
      record();
      store.setLayoutSignature('');
      const layout = { ...settings.layout, type };
      if (cycle && type === 'hierarchical') {
        layout.direction = 'UD';
        layout.sortMethod = 'directed';
      }
      updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settings, layout } } });
      return;
    }
    setIsLayingOutSelection(true);
    try {
      const moved = await canvasRef.current?.layoutSelection(selectedForLayout, type);
      if (!moved?.length) return;
      record();
      canvasRef.current?.placeNodes(moved);
      if (effective.physics && settingsRef.current.physics) {
        updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settingsRef.current, physics: false } } });
      }
    } catch {
      report('The selected entities could not be arranged.', 'error');
    } finally {
      setIsLayingOutSelection(false);
    }
  };
  // A view step (Bring to Front, a card's "Show only these"; owner
  // 2026-12-04): what is drawn and the camera only, kept at any graph size,
  // so one focus after another can be stepped back through.
  const recordView = useCallback(() => store.recordViewHistory(historyContext()), [historyContext, store]);
  const stepHistory = useCallback((direction) => {
    const restored = direction === 'undo' ? store.undo(historyContext()) : store.redo(historyContext());
    if (!restored) return;
    if (restored.context) updateWindowMetadata(windowId, { metadata: restored.context });
    // Production re-selected the step's selection once redrawn; the camera
    // goes back to where it stood too (owner, 2026-12-04).
    requestAnimationFrame(() => requestAnimationFrame(() => {
      canvasRef.current?.select(restored.selection);
      if (restored.viewport) canvasRef.current?.setViewport?.(restored.viewport);
    }));
  }, [historyContext, store, updateWindowMetadata, windowId]);

  // Reset graph (production Reset Graph, graphs_adjuster resetGraph): how
  // the graph looks goes back to the defaults, in one undo step: the
  // window's settings (Libraries ▸ Graph defaults: formatting, labels,
  // layout, alert rules, edge bundling, the first entities shown), no
  // search, the device's element filters, node styles as they came, the
  // expand / collapse edits and the path highlights dropped. What the graph
  // holds (entities added, edited, merged or deleted) stays.
  // Service evidence (B-53): a choice, the view only or back to the
  // original evidence (drawn, not saved: Save to evidence keeps it).
  const resetGraph = useCallback(async () => {
    if (canEditEvidence && evidenceWindowState(windowItem)) {
      setDialog({
        title: 'Reset graph',
        description: 'View only: settings, formatting, filters, search, node styles and what is shown go back to the defaults; its entities and links stay. Back to the original evidence: the evidence as it first came, entities and links included. Either can be undone, and neither is saved until you save to evidence.',
        okText: 'Reset',
        fields: [{ name: 'what', label: 'Reset', type: 'select', value: 'view', options: [{ value: 'view', label: 'View only' }, { value: 'original', label: 'Back to the original evidence' }] }],
        onSubmit: async ({ what }) => {
          if (what !== 'original' || !canEditEvidence) {
            resetView();
            return;
          }
          const result = await revertEvidenceToOriginal(apiFetch, windowItem, { beforeDraw: record });
          notify({ title: 'Reset graph', message: result.message, level: result.ok ? 'info' : 'error', source: windowItem.title });
        },
      });
      return;
    }
    const ok = await requestConfirmation({
      title: 'Reset graph',
      icon: 'warning',
      message: 'Put this graph’s view back to the defaults: settings, formatting, filters, search, node styles and what is shown. Its entities and links stay as they are. You can undo it.',
      confirmText: 'Reset',
      cancelText: 'Cancel',
    });
    if (ok) resetView();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiFetch, canEditEvidence, notify, record, requestConfirmation, windowItem]);
  function resetView() {
    record();
    store.restoreNodePatches();
    store.clearVisibility();
    store.clearMarkers('path', 'traversal');
    updateWindowMetadata(windowId, {
      metadata: { graphSettings: normalizeGraphSettings(getGraphDefaults()), graphSearch: null, graphElementFilters: null },
    });
  }

  // Analysis tools: paths, cut points, communities, measures (useGraphAnalysis.js).
  const { runShortestPath, runAllPaths, runCutPoints, runCommunities, runMeasure } = useGraphAnalysis({
    store, viewKey, view, cap, notifyDrawingLimit, setDialog, report, record,
    canvasRef,
  });

  // Conditional formatting: this graph's rules, then the domain's
  // (Configuration ▸ Rules ▸ Formatting rules, else the device copy kept by
  // its last save; B-24) unless this graph turns them off.
  const deviceDomainRules = useSyncExternalStore(subscribeDomainFormatting, () => getDomainFormatting(domainKey));
  const domainRules = useMemo(
    () => (Array.isArray(configuration?.formatting_rules) && !isPresentationLoaded(domainKey) ? resolveDomainFormatting(configuration, domainKey) : deviceDomainRules),
    [configuration, deviceDomainRules, domainKey],
  );
  const activeRules = useMemo(
    () => [...settings.formatting.rules, ...(settings.useDomainRules ? domainRules : [])],
    [domainRules, settings.formatting.rules, settings.useDomainRules],
  );
  const canvasSettings = useMemo(() => ({ ...effective, formatting: { rules: activeRules } }), [activeRules, effective]);
  // The timeline chart (lib/graphTimelineChart.js) while that layout is on:
  // drawn by the timeline bar's date property and stretched over the period
  // chosen on it. While the bar plays, the scale stays that of every period,
  // so the chart holds still and the periods pass over it.
  const timelineOn = effective.layout.type === 'timeline';
  const { spacing, rowOrder: order, hideIdle, everyDate } = effective.layout;
  const timelineChart = useMemo(() => {
    if (!timelineOn) return null;
    const graph = store.graph();
    const key = timelineKeyOf(graph, baseView, timeline.key);
    const isEntity = (id) => identityOf(store.getNode(id)) !== null;
    if (timeline.playing) {
      const whole = timelineChartPlan(graph, baseView, { key, isEntity });
      return timelineChartPlan(graph, view, { key, from: whole.axis.min, to: whole.axis.max, orderView: baseView, isEntity, spacing, order, hideIdle, everyDate });
    }
    return timelineChartPlan(graph, view, { key, from: timeline.from, to: timeline.to, orderView: baseView, isEntity, spacing, order, hideIdle, everyDate });
  }, [timelineOn, store, baseView, view, timeline.key, timeline.from, timeline.to, timeline.playing, spacing, order, hideIdle, everyDate]);
  // Dragging an entity between the chart's lines orders them (kept with the
  // window's settings).
  const handleTimelineReorder = useCallback((ids) => {
    updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settingsRef.current, layout: { ...settingsRef.current.layout, rowOrder: ids.map(String) } } } });
  }, [updateWindowMetadata, windowId, settingsRef]);
  const rulesOn = activeRules.filter((rule) => rule.on).length;

  // Conditional formatting (G3.5 i2 #4): the editor works on the drawn
  // nodes and links (counts, Select them, suggestions); Apply saves the
  // rules in the window settings, one undo step.
  const [formattingOpen, setFormattingOpen] = useState(false);
  const closeFormatting = useCallback(() => setFormattingOpen(false), []);
  const formattingData = useMemo(() => {
    if (!formattingOpen) return null;
    const node = view.nodeIds.map((id) => [id, store.getNode(id)]).filter(([, item]) => item);
    const edge = view.edgeIds.map((key) => [key, store.getEdge(key)]).filter(([, item]) => item);
    const edgeKeys = new Set();
    edge.forEach(([, item]) => Object.keys(item).forEach((name) => {
      if (!name.startsWith('__') && !['from', 'to', 'smooth', 'arrows', 'dashes'].includes(name)) edgeKeys.add(name);
    }));
    return {
      items: { node, edge },
      ctx: formattingContext(store, view, store.getMarkers(viewKey)),
      keys: { node: [...store.propertyKeys()].sort(), edge: [...edgeKeys].sort() },
    };
  }, [formattingOpen, snapshot.version, store, view, viewKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // The most used values of a property among the drawn nodes / links.
  const formattingValues = useCallback((target, key) => {
    const counts = new Map();
    (formattingData?.items[target] || []).forEach(([, item]) => {
      const value = target === 'node' ? getNodeValue(item, key) : item[key];
      if (value === null || value === undefined || typeof value === 'object' || String(value).trim() === '') return;
      counts.set(String(value), (counts.get(String(value)) || 0) + 1);
    });
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([value]) => value);
  }, [formattingData]);
  const applyFormatting = useCallback((rules, useDomainRules) => {
    record();
    updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settingsRef.current, formatting: { rules }, useDomainRules } } });
  }, [record, updateWindowMetadata, windowId]);
  const selectFormatted = useCallback((target, ids) => canvasRef.current?.select(ids), []);

  const runVisualProperty = useCallback(() => {
    const graph = store.graph();
    const { numeric, categorical } = inferNodeKeys(view.nodeIds.map((id) => graph.getNodeAttributes(id)));
    const keys = [...numeric, ...categorical];
    if (!keys.length) {
      report('The visible nodes have no properties to visualize.', 'warning');
      return;
    }
    setDialog({
      title: 'Visualize by Property',
      description: 'Numbers scale size and colour; text values get one colour each.',
      okText: 'Apply',
      fields: [{ name: 'key', label: 'Property', type: 'select', value: keys[0], options: keys.map((key) => ({ value: key, label: key })) }],
      onSubmit: ({ key }) => {
        record();
        store.patchNodes(propertyEncoding(store.graph(), view.nodeIds, key));
      },
    });
  }, [record, report, store, view.nodeIds]);

  const runElementFilter = useCallback(() => {
    setDialog({
      title: 'Filter Graph Elements',
      okText: 'Apply',
      fields: [{
        name: 'types',
        label: 'Visible graph elements',
        type: 'checkboxes',
        value: ELEMENT_TYPES.filter((type) => elementFilters[type.id]).map((type) => type.id),
        options: ELEMENT_TYPES.map((type) => ({ value: type.id, label: type.label, description: type.description })),
      }],
      onSubmit: ({ types }) => {
        const chosen = new Set(types);
        const next = Object.fromEntries(ELEMENT_TYPES.map((type) => [type.id, chosen.has(type.id)]));
        writeElementFilters(next);
        updateWindowMetadata(windowId, { metadata: { graphElementFilters: next } });
        requestAnimationFrame(() => canvasRef.current?.fit());
      },
    });
  }, [elementFilters, updateWindowMetadata, windowId]);

  // Graph alerts: rules, scan, results; edge bundling (useGraphAlerts.js).
  const {
    setAlertsPanel, alerts, describedAlerts, activeNameKey, alertRules, alertsEnabled, toggleAlertRules, configureAlertRules,
    toggleEdgeBundling, configureEdgeBundling, runAlertScan, alertsScanned, alertsPanel, alertNameKeys, setAlertNameKey, alertsCollapsed,
    setAlertsCollapsed, focusAlert,
  } = useGraphAlerts({
    store, settings, view, snapshot, setFrontCard, updateWindowMetadata, windowId, settingsRef,
    setDialog, report, canvasRef,
  });

  // Shows nodes the limit hides (past it, up to the drawing cap), then runs
  // `then` once they are drawn.
  const revealThen = useCallback((ids, then) => {
    const visible = new Set(view.nodeIds);
    if (ids.some((id) => !visible.has(id))) {
      const { skipped } = store.revealNodes(ids, { viewKey, visibleIds: view.nodeIds, cap });
      if (skipped) notifyDrawingLimit(skipped);
    }
    requestAnimationFrame(then);
  }, [cap, notifyDrawingLimit, store, view.nodeIds, viewKey]);

  // Production showPinnedEvidenceSummary fitted the pinned items it showed and
  // listed their ids in an alert. Here every pinned item of this graph is
  // shown, past the limit (analyst decision 2026-11-15), fitted, and listed
  // in the Pinned Evidence card.
  const showPinnedEvidence = useCallback(() => {
    const fit = pinnedFitNodes(store.graph(), pinned);
    if (fit.length) revealThen(fit, () => canvasRef.current?.fit(fit));
    setPinnedPanel((current) => ({ ...current, open: true, collapsed: false }));
    setOverlayPref('pinned', true); // asked for: shown even if hidden
    setFrontCard('pinned');
  }, [pinned, revealThen, setFrontCard, setPinnedPanel, store]);

  // Toolbar ▸ On-graph components. Turning a card on also opens it (so the
  // check shows something); turning it off hides it in every Graph window.
  const toggleOverlay = useCallback((key, on) => {
    setOverlayPref(key, on);
    if (!on) return;
    if (key === 'alerts') {
      setAlertsPanel((current) => ({ ...current, open: true }));
      setFrontCard('alerts');
    } else if (key === 'pinned') {
      setPinnedPanel((current) => ({ ...current, open: true }));
      setFrontCard('pinned');
    } else if (key === 'combined') {
      setCombinedPanel((current) => ({ ...current, open: true }));
      setFrontCard('combined');
    }
  }, [setAlertsPanel, setCombinedPanel, setFrontCard, setPinnedPanel]);

  // A Merged & Grouped item: show it if hidden, then select, centre, Info.
  const focusNode = useCallback((id) => {
    revealThen([id], () => {
      canvasRef.current?.select([id]);
      canvasRef.current?.focus(id);
      requestContextTab('info');
    });
  }, [revealThen]);

  // A card click: show it if hidden, then select, centre and open Info (as
  // an alert card does).
  const focusPinned = useCallback((item) => {
    const graph = store.graph();
    const edgeKey = item.type === 'edge' ? edgeKeyForPinned(graph, item.id) : null;
    const nodeId = item.type === 'node' ? item.id : (edgeKey ? graph.source(edgeKey) : null);
    if (nodeId == null) return;
    const ids = edgeKey ? [graph.source(edgeKey), graph.target(edgeKey)] : [nodeId];
    revealThen(ids, () => {
      canvasRef.current?.select(edgeKey ? [edgeKey, nodeId] : [nodeId]);
      canvasRef.current?.focus(nodeId);
      requestContextTab('info');
    });
  }, [revealThen, store]);

  const pinnedCards = useMemo(() => {
    const graph = store.graph();
    const visible = new Set(view.nodeIds);
    return pinnedHere.map((item) => {
      if (item.type === 'node') {
        const relationships = nodeRelationships(item.id);
        return { key: `node:${item.id}`, item, kind: 'node', name: alertNodeName(graph, item.id), detail: `${formatPinnedAt(item.pinnedAt)}${item.runRemark ? ` · ${item.runRemark.split('.')[0]}` : ''}`, hidden: !visible.has(item.id), relationships, outside: outsideTab(relationships) };
      }
      const key = edgeKeyForPinned(graph, item.id);
      const [from, to] = [graph.source(key), graph.target(key)];
      const relationships = [linkRelationship(graph.getEdgeAttributes(key))];
      return {
        key: `edge:${item.id}`,
        item,
        kind: 'edge',
        name: alertNodeName(graph, from),
        detail: `→ ${alertNodeName(graph, to)}`,
        hidden: !visible.has(from) || !visible.has(to),
        relationships,
        outside: outsideTab(relationships),
      };
    });
  }, [pinnedHere, store, view.nodeIds, nodeRelationships, outsideTab]);

  // A row outside the drawn relationship tab: the window goes to All, where
  // every entity is, and shows it there once All is drawn (owner's request
  // 2026-11-30). { kind: 'node', id } | { kind: 'pinned', item } | { kind: 'pinnedAll' }
  const [pendingFocus, setPendingFocus] = useState(null);
  const viaAll = useCallback((outside, request) => {
    if (!outside) return false;
    setPendingFocus(request);
    pickLocalRelationship('*');
    return true;
  }, [pickLocalRelationship]);
  const focusCombined = useCallback((id) => {
    if (!viaAll(outsideTab(nodeRelationships(id)), { kind: 'node', id })) focusNode(id);
  }, [focusNode, nodeRelationships, outsideTab, viaAll]);
  const focusPinnedCard = useCallback((item) => {
    const card = pinnedCards.find((entry) => entry.item === item);
    if (!viaAll(Boolean(card?.outside), { kind: 'pinned', item })) focusPinned(item);
  }, [focusPinned, pinnedCards, viaAll]);
  const showPinnedCards = useCallback(() => {
    if (!viaAll(pinnedCards.some((entry) => entry.outside), { kind: 'pinnedAll' })) showPinnedEvidence();
  }, [pinnedCards, showPinnedEvidence, viaAll]);
  useEffect(() => {
    if (!pendingFocus || localRelationship !== '*') return;
    setPendingFocus(null);
    if (pendingFocus.kind === 'node') focusNode(pendingFocus.id);
    else if (pendingFocus.kind === 'pinned') focusPinned(pendingFocus.item);
    else showPinnedEvidence();
  }, [focusNode, focusPinned, localRelationship, pendingFocus, showPinnedEvidence]);

  // Production cleared at once; the list is shared by every graph on the
  // device, so this asks first.
  const confirmClearPinned = useCallback(() => {
    setDialog({
      title: 'Clear Pinned Evidence',
      description: `Remove all ${pinned.length} pinned item(s)? Pinned evidence is shared by every graph on this device.`,
      okText: 'Clear all',
      onSubmit: () => {
        const removed = clearPinnedEvidence();
        report(`Cleared ${removed} pinned item(s).`);
      },
    });
  }, [pinned.length, report]);

  // Saved views: save, load, remove (useGraphSavedViews.js).
  const { saveView, loadView, removeViews } = useGraphSavedViews({
    setDialog, store, canvasRef, view, settings, elementFilters, report, cap,
    updateWindowMetadata, windowId,
  });

  // The view without this window's visibility edits (what restoreVisibility
  // records edits against).
  const plainNodeIds = useCallback(() => store.searchView({
    ...settings.limit,
    max: settings.limit.min + Math.min(requested, plainCap),
    keyword: search?.keyword || '',
    includeLinked: Boolean(search?.includeLinked),
    keys: Array.isArray(search?.keys) ? search.keys : [],
  }).nodeIds, [plainCap, requested, search, settings.limit, store]);

  // Graph editing (G3.1; production graphs_basic.html GB:2240 cases, GA
  // handleAddNode, handleDeleteNode, handleLinkNodes, handleUnlinkNode(s),
  // copyNodes, pasteNodes, bringNodeToFront). Each is recorded for undo.
  const runEditAction = useCallback((action, request) => {
    const selection = request?.selection || [];
    const nodeId = request?.id ?? null;
    const graph = store.graph();
    // Where the menu was opened, in graph coordinates.
    const at = () => request?.position ?? canvasRef.current?.toGraphPosition?.({ x: request?.x ?? 0, y: request?.y ?? 0 }) ?? { x: 0, y: 0 };
    // Placed nodes on a graph never laid out (a new graph) must not trigger
    // the layout of the whole view.
    const keepLayout = () => {
      if (!store.getLayoutSignature()) store.setLayoutSignature(layoutSignatureOf(effective.layout));
    };
    if (action === 'add_shape') {
      // A shape to mark out an area, where the menu was opened, behind the
      // entities (lib/graphAreas.js).
      setAreaBox({ mode: 'add', position: at() });
    } else if (action === 'add_image') {
      // An image from a file, where the menu was opened, behind the entities.
      const position = at();
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        readImageFile(file).then((picture) => {
          record();
          keepLayout();
          const id = store.addNode(imageNode(picture), { position, viewKey, visibleIds: view.nodeIds, prefix: 'anno' });
          if (id) requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.select([id])));
        }).catch((error) => report(error?.message || 'The image could not be read.', 'error'));
      };
      input.click();
    } else if (AREA_MENU_ACTIONS.includes(action)) {
      const id = String(nodeId ?? selection[0] ?? '');
      if (action === 'area_resize') {
        if (areaTypeOf(store.getNode(id))) openAreaEdit([id]);
        return;
      }
      // Over or behind the entities and links, and past the other shapes
      // and images of that layer: the one right-clicked, or every shape and
      // image of a selection (owner, 2026-12-08), keeping their order among
      // themselves; one undo step.
      const ids = (selection.length > 1 && selection.includes(id) ? selection : [id]).filter((each) => isArea(store.getNode(each)));
      if (!ids.length) return;
      const moving = new Set(ids);
      const others = [];
      graph.forEachNode((other, attributes) => {
        if (!moving.has(other) && isArea(attributes)) others.push(attributes);
      });
      const front = action === 'area_front';
      // The furthest first going to the front (so the nearest ends nearest);
      // the nearest first going to the back.
      const ordered = ids
        .map((each) => ({ id: each, look: areaLook(store.getNode(each)) }))
        .sort((a, b) => (a.look.layer === b.look.layer ? a.look.zOrder - b.look.zOrder : a.look.layer === 'back' ? -1 : 1));
      if (!front) ordered.reverse();
      const patches = [];
      ordered.forEach(({ id: each }) => {
        const patch = layerPatch(front ? 'front' : 'back', others);
        patches.push([each, patch]);
        others.push({ ...store.getNode(each), ...patch });
      });
      record();
      store.updateNodes(patches);
    } else if (ANNOTATION_ACTIONS.has(action)) {
      // Production handleAddLabelNode … handleAddOleObject: a prompt, then
      // the annotation where the menu was opened.
      const prompt = ANNOTATION_PROMPTS[action];
      const position = at();
      setDialog({
        title: prompt.title,
        okText: 'Add',
        fields: [{ name: 'text', label: prompt.label, type: 'text', value: prompt.value }],
        onSubmit: ({ text }) => {
          record();
          keepLayout();
          store.addNode(annotationNode(action, text ?? '', { dark: isDarkTheme() }), { position, viewKey, visibleIds: view.nodeIds, prefix: 'anno' });
        },
      });
    } else if (action === 'add_theme_line') {
      // Production handleAddThemeLine: dashed grey lines joining the
      // selected nodes left to right.
      const ids = selection.map(String).filter((id) => graph.hasNode(id));
      if (ids.length < 2) {
        report('Select at least two nodes to create a Theme Line.');
        return;
      }
      record();
      const ordered = themeLineOrder(ids, (id) => store.getPosition(id));
      for (let i = 0; i < ordered.length - 1; i += 1) store.addEdge(ordered[i], ordered[i + 1], themeLineEdge());
    } else if (action === 'group') {
      if (selection.length < 2) return;
      record();
      if (store.groupNodes(selection, { color: defaultNodeColor(), viewKey, visibleIds: view.nodeIds })) showCombined();
    } else if (action === 'add_group_frame') {
      const ids = [...new Set(selection.map(String))].filter((id) => graph.hasNode(id) && !isVisualGroup(store.getNode(id)));
      if (ids.length < 2 || effective.layout.type === 'timeline') return;
      setDialog({
        title: 'Create Group Frame',
        okText: 'Create',
        fields: [{ name: 'name', label: 'Group name', type: 'text', value: 'Group frame' }],
        onSubmit: ({ name }) => {
          const members = ids.filter((id) => store.graph().hasNode(id));
          if (members.length < 2) return;
          const points = (canvasRef.current?.positionsOf?.(members) || []).map(([, point]) => point);
          const bounds = visualGroupBounds(points.map(({ x, y }) => ({ x1: x, x2: x, y1: y, y2: y })));
          const node = visualGroupNode(name, members);
          if (bounds) Object.assign(node, { areaWidth: bounds.width, areaHeight: bounds.height });
          record();
          keepLayout();
          const id = store.addNode(node, { position: bounds?.position ?? at(), prefix: 'frame' });
          requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.select?.([id])));
        },
      });
    } else if (action === 'rename_group_frame' || action === 'select_group_members' || action === 'remove_group_frame') {
      const id = String(nodeId ?? selection[0] ?? '');
      const frame = store.getNode(id);
      if (!isVisualGroup(frame)) return;
      if (action === 'select_group_members') {
        const drawn = new Set(view.nodeIds);
        canvasRef.current?.select?.(visualGroupIds(frame).filter((member) => drawn.has(member)));
      } else if (action === 'remove_group_frame') {
        record();
        store.removeNodes([id]);
      } else {
        setDialog({
          title: 'Rename Group Frame',
          okText: 'Save',
          fields: [{ name: 'name', label: 'Group name', type: 'text', value: frame.label }],
          onSubmit: ({ name }) => {
            if (!isVisualGroup(store.getNode(id))) return;
            record();
            store.updateNodes([[id, { label: visualGroupName(name) }]]);
          },
        });
      }
    } else if (action === 'ungroup') {
      const id = String(nodeId ?? selection[0] ?? '');
      if (!store.getNode(id)?.isGroup) return;
      record();
      const restored = store.ungroupNode(id, { viewKey, visibleIds: view.nodeIds });
      if (restored.length) requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.select(restored)));
    } else if (action === 'merge_nodes') {
      // Production mergeSelectedNodes: which properties of the others to
      // carry (prompt 1) and under which prefix (prompt 2), in one form.
      const ids = selection.map(String).filter((id) => graph.hasNode(id));
      if (ids.length < 2) return;
      const available = store.mergeKeys(ids.slice(1));
      const preview = available.slice(0, 28).join(', ');
      const extra = Math.max(0, available.length - 28);
      setDialog({
        title: 'Merge Nodes',
        description: available.length
          ? `“${store.getNode(ids[0])?.label ?? ids[0]}” is kept. Properties of the others: ${preview}${extra ? ` … (+${extra} more)` : ''}.`
          : 'No transferable custom keys found in the selected source nodes.',
        okText: 'Merge',
        fields: [
          { name: 'keys', label: 'Property keys to carry (comma-separated, or all)', type: 'text', value: 'all' },
          { name: 'prefix', label: 'Derived property variable (result: variable_propertyKey)', type: 'text', value: 'merged' },
        ],
        onSubmit: ({ keys, prefix }) => {
          const variable = String(prefix || '').trim();
          if (!variable) {
            report('Variable name is required (the result is variable_propertyKey).', 'error');
            return;
          }
          const raw = String(keys || '').trim();
          let chosen = null;
          if (raw && raw.toLowerCase() !== 'all' && raw !== '*') {
            const valid = raw.split(',').map((key) => key.trim()).filter((key) => available.includes(key));
            if (valid.length) chosen = valid;
            else if (available.length) report('No valid property keys matched. Using all keys.', 'warning');
          }
          record();
          const kept = store.mergeNodes(ids, { keys: chosen, prefix: variable, viewKey, visibleIds: view.nodeIds });
          if (kept) {
            showCombined();
            requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.select([kept])));
          }
        },
      });
    } else if (action === 'add_node') {
      // The entity is chosen first (GraphAddEntityBox), then placed where
      // the menu was opened.
      setAddEntity({ position: at() });
    } else if (action === 'delete') {
      record();
      store.removeNodes([nodeId ?? selection[0]].filter((id) => id != null));
    } else if (action === 'unlink') {
      record();
      store.unlinkNode(nodeId ?? selection[0]);
    } else if (LINK_DIRECTIONS[action]) {
      // In the order the entities were selected: from the first selected.
      record();
      store.linkNodes(selection, { direction: LINK_DIRECTIONS[action] });
    } else if (action === 'unlinks') {
      record();
      store.unlinkNodes(selection);
    } else if (action === 'copy') {
      const ids = selection.length ? selection : [nodeId].filter((id) => id != null);
      const edgeIds = request?.copyEdgeIds || [];
      if (ids.length || edgeIds.length) setClipboard(store.copyNodes(ids, { visibleIds: view.nodeIds, edgeIds }));
    } else if (action === 'paste') {
      const clip = getClipboard();
      if (!clip.nodes.length) return;
      record();
      keepLayout();
      const pasted = store.pasteNodes(clip, {
        position: at(), viewKey, visibleIds: view.nodeIds,
        obstacles: canvasRef.current?.pasteObstacles?.(),
        labels: { showLabels: effective.showLabels, labels: effective.labels },
      });
      if (pasted.length) requestAnimationFrame(() => requestAnimationFrame(() => {
        canvasRef.current?.select?.(pasted);
        canvasRef.current?.revealPasted?.(pasted);
      }));
    } else if (action === 'bring_to_front') {
      // Production bringNodeToFront: only the node and its neighbours stay
      // shown, highlighted as a path, and fitted. For a selection (owner,
      // 2026-12-08): every selected entity and their neighbours.
      const clicked = String(nodeId ?? selection[0] ?? '');
      const focus = (selection.length > 1 && selection.includes(clicked) ? selection : [clicked]).map(String).filter((id) => graph.hasNode(id));
      if (!focus.length) return;
      recordView();
      const wanted = new Set(focus);
      focus.forEach((id) => graph.forEachNeighbor(id, (other) => wanted.add(other)));
      const shown = [...wanted].slice(0, cap);
      const set = new Set(shown);
      const edges = [];
      graph.forEachEdge((key, attributes, source, target) => {
        if (set.has(source) && set.has(target)) edges.push(key);
      });
      if (wanted.size > cap) notifyDrawingLimit(wanted.size - cap);
      store.restoreVisibility(viewKey, plainNodeIds(), shown);
      store.setMarkers('path', { nodes: focus.filter((id) => set.has(id)), edges });
      requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.fit(shown)));
    }
  }, [cap, effective.labels, effective.layout, effective.showLabels, notifyDrawingLimit, openAreaEdit, plainNodeIds, record, recordView, report, showCombined, store, view.nodeIds, viewKey]);

  // Add Node's popup answered: the entity where the menu was opened, with
  // the chosen icon and type (none: a plain entity, drawn with a dot). One
  // undo step.
  const addEntityNode = useCallback(({ label, type, icon }) => {
    const position = addEntity?.position;
    setAddEntity(null);
    if (!position || readOnly) return;
    record();
    // A node placed on a graph never laid out must not lay the view out.
    if (!store.getLayoutSignature()) store.setLayoutSignature(layoutSignatureOf(effective.layout));
    const id = store.addNode(
      (newId) => ({
        label: label || (effective.showLabels ? `Node ${newId}` : ''),
        color: defaultNodeColor(),
        ...(icon ? nodeIconPatch(icon) : {}),
        // Made by hand: its properties are written in Info ▸ Node properties.
        __customized: { [HAND_MADE_MARK]: true, ...(icon ? { icon: true } : {}) },
        ...(type ? { node_identity: type } : {}),
      }),
      { position, viewKey, visibleIds: view.nodeIds },
    );
    if (id) requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.select([id])));
    // On a timeline chart that leaves out entities with no link, the new one
    // is not drawn yet: said, so it is not looked for.
    if (id && timelineOn && hideIdle) {
      notify({
        title: 'Entity added, not shown yet',
        message: 'The timeline is set to hide entities with no link on the chart, and the new entity has none yet. It appears once it is linked, or when "Hide entities with no link on the chart" is turned off in Settings ▸ Layout.',
        level: 'info',
        source: windowItem.title,
      });
    }
  }, [addEntity, effective.layout, effective.showLabels, hideIdle, notify, readOnly, record, store, timelineOn, view.nodeIds, viewKey, windowItem.title]);

  // GraphAreaBox answered: a new shape where the menu was opened, or the
  // size and opacity of a shape or image. One undo step.
  const submitAreaBox = useCallback((values) => {
    const box = areaBox;
    setAreaBox(null);
    if (!box || readOnly) return;
    if (box.mode === 'add') {
      record();
      if (!store.getLayoutSignature()) store.setLayoutSignature(layoutSignatureOf(effective.layout));
      const id = store.addNode(shapeNode(values), { position: box.position, viewKey, visibleIds: view.nodeIds, prefix: 'anno' });
      if (id) requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.select([id])));
      return;
    }
    // Customize: what was changed, to every one it was opened for.
    const patches = box.ids.map((id) => [id, store.getNode(id)]).filter(([, node]) => areaTypeOf(node) === box.type)
      .map(([id, node]) => [id, areaEditPatch(node, values)]).filter(([, patch]) => Object.keys(patch).length);
    if (!patches.length) return;
    record();
    store.updateNodes(patches);
  }, [areaBox, effective.layout, readOnly, record, store, view.nodeIds, viewKey]);

  // A corner handle was dragged and let go (GraphAreaHandles): the new size,
  // and the place that keeps the opposite corner where it was. One undo step.
  const handleAreaResize = useCallback((id, { width, height, position }) => {
    const node = store.getNode(String(id));
    if (!isArea(node) || isVisualGroup(node) || readOnly) return;
    record();
    store.setPositions([[String(id), { ...position }]]);
    store.updateNodes([[String(id), resizePatch(node, { width, height })]]);
  }, [readOnly, record, store]);

  // "Show only these" on the overlay cards (owner, 2026-12-04): only the
  // entities a card lists stay drawn (an alerted node, a heavy link's two
  // ends, a pinned node or link, a group or merged node) with their directly
  // connected neighbours, fitted (the listed ones first under the cap); pressed
  // again, the view as it was comes back, camera included. Each is one undo
  // step. A view only: nothing in the graph changes, so viewers have it too.
  const cardEntityIds = useCallback((card) => {
    const graph = store.graph();
    let ids = [];
    if (card === 'alerts') ids = alerts.flatMap((alert) => alertNodeIds(graph, alert));
    else if (card === 'combined') ids = combinedCards.map((entry) => String(entry.id));
    else if (card === 'pinned') {
      ids = pinnedHere.flatMap((item) => {
        if (item.type === 'node') return [String(item.id)];
        const key = edgeKeyForPinned(graph, item.id);
        return key ? [graph.source(key), graph.target(key)] : [];
      });
    }
    return [...new Set(ids)].filter((id) => graph.hasNode(id));
  }, [alerts, combinedCards, pinnedHere, store]);
  // { card, shown, before, camera } of the last "Show only these".
  const [cardOnly, setCardOnly] = useState(null);
  const cardOnlyActive = useCallback((card) => {
    if (cardOnly?.card !== card || cardOnly.shown.length !== view.nodeIds.length) return false;
    const drawn = new Set(view.nodeIds);
    return cardOnly.shown.every((id) => drawn.has(id));
  }, [cardOnly, view.nodeIds]);
  const toggleCardOnly = useCallback((card) => {
    if (cardOnlyActive(card)) {
      recordView();
      store.restoreVisibility(viewKey, plainNodeIds(), cardOnly.before);
      const { camera } = cardOnly;
      setCardOnly(null);
      if (camera) requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.setViewport?.(camera)));
      return;
    }
    const listed = cardEntityIds(card);
    if (!listed.length) return;
    const graph = store.graph();
    const ids = [...new Set([...listed, ...listed.flatMap((id) => graph.neighbors(id))])];
    const shown = ids.slice(0, cap);
    if (ids.length > cap) notifyDrawingLimit(ids.length - cap);
    recordView();
    setCardOnly({ card, shown, before: [...view.nodeIds], camera: store.getViewport() });
    store.restoreVisibility(viewKey, plainNodeIds(), shown);
    requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.fit(shown)));
  }, [cap, cardEntityIds, cardOnly, cardOnlyActive, notifyDrawingLimit, plainNodeIds, recordView, store, view.nodeIds, viewKey]);
  const showOnlyFor = (card) => {
    const count = cardEntityIds(card).length;
    return count ? { active: cardOnlyActive(card), count, disabled: busy, onToggle: () => toggleCardOnly(card) } : null;
  };

  // Annotation box (G3.3; production click GB:2374): which annotation it
  // belongs to and where it opened. Clicking a plain node or a link no longer
  // opens production's adjust box: they are customized from the toolbar
  // (Customize popup, analyst decision 2026-11-16).
  const [adjust, setAdjust] = useState(null); // { kind, id, x, y }
  const closeAdjust = useCallback(() => setAdjust(null), []);
  // Clicked from far out, only an annotation is zoomed in to (its box opens).
  const tapZoomsTo = useCallback((target) => target?.kind === 'node' && Boolean(annotationBoxKind(store.getNode(target.id))), [store]);
  // Actor profile (analyst decisions 2026-11-16, 2026-11-18): a plain click
  // on a plain node shows its card beside it (alone); a Ctrl / Cmd / Shift
  // click (adding to the selection) adds its card, up to MAX_CARDS (then the
  // oldest makes way), or takes it away when shown; links and the background close them all. The cards
  // follow their nodes as the view moves (they used to close).
  const [profiles, setProfiles] = useState([]); // [{ id, x, y }], in the order opened
  const closeProfile = useCallback((id) => setProfiles((now) => now.filter((card) => card.id !== id)), []);
  const closeProfiles = useCallback(() => setProfiles((now) => (now.length ? [] : now)), []);
  // The cards last shown, and when they closed (the snap offers them: the
  // click on Export can be what closed them).
  const lastProfileRef = useRef({ profiles: [], closedAt: 0 });
  useEffect(() => {
    if (profiles.length) lastProfileRef.current = { profiles, closedAt: Number.POSITIVE_INFINITY };
    else if (lastProfileRef.current.profiles.length && lastProfileRef.current.closedAt === Number.POSITIVE_INFINITY) lastProfileRef.current = { ...lastProfileRef.current, closedAt: Date.now() };
  }, [profiles]);
  // The view moved: each card to where its node is now (once a frame).
  const followFrame = useRef(0);
  const followProfiles = useCallback(() => {
    if (followFrame.current) return;
    followFrame.current = requestAnimationFrame(() => {
      followFrame.current = 0;
      setProfiles((now) => {
        if (!now.length) return now;
        let changed = false;
        const next = now.map((card) => {
          const place = canvasRef.current?.renderedPositionOf?.(card.id);
          if (!place) return card;
          if (place.x === card.x && place.y === card.y) return card;
          changed = true;
          return { ...card, x: place.x, y: place.y };
        });
        return changed ? next : now;
      });
    });
  }, []);
  useEffect(() => () => cancelAnimationFrame(followFrame.current), []);
  // The Event Frame's popup (GraphEventPopup.jsx): whom the event involves
  // and its details. Opened from the frame's click box ("More") or by a
  // double-click on the frame; it chooses among the entities shown.
  const [eventBox, setEventBox] = useState(null);
  // Add property (GraphPropertyPopup.jsx): asked for by Info ▸ Node
  // properties, for an entity made by hand; { id }.
  const [propertyBox, setPropertyBox] = useState(null);
  useEffect(() => store.onUiRequest((request) => {
    // Info ▸ Overview: a neighbour clicked is selected here (on the canvas
    // when it is drawn now, and in the store either way).
    if (request?.kind === 'select_node') {
      const id = String(request.id);
      if (!store.getNode(id)) return false;
      if (view.nodeIds.includes(id)) canvasRef.current?.select([id]);
      store.setSelection([id]);
      return true;
    }
    if (request?.kind !== 'add_property' || readOnly) return false;
    if (!isHandMade(store.getNode(request.id))) return false;
    setPropertyBox({ id: String(request.id), seq: Date.now() });
    return true;
  }), [readOnly, store, view.nodeIds]);
  const closePropertyBox = useCallback(() => setPropertyBox(null), []);
  const addProperty = useCallback((patch) => {
    if (!propertyBox || readOnly || !Object.keys(patch).length) return;
    record();
    store.updateNodes([[propertyBox.id, patch]]);
  }, [propertyBox, readOnly, record, store]);
  const propertyNode = propertyBox ? store.getNode(propertyBox.id) : null;
  const closeEventBox = useCallback(() => setEventBox(null), []);
  const eventTarget = eventBox && store.getNode(eventBox.id);
  const submitEventBox = useCallback((changes) => {
    const id = eventBox?.id;
    setEventBox(null);
    if (!id || readOnly || !Object.keys(changes).length || !store.getNode(id)) return;
    record();
    store.updateNodes([[id, changes]]);
  }, [eventBox, readOnly, record, store]);
  const choosingEntities = Boolean(eventBox);
  // "Pick on the graph": the popup steps aside with its fields as they are
  // (`draft`), each click on an entity adds it to those involved or takes
  // it away, and Done brings the popup back with them. The entities picked
  // are shown selected meanwhile.
  const pickingEntities = Boolean(eventBox?.picking);
  const startEventPick = useCallback((draft) => setEventBox((current) => (current ? { ...current, draft, picking: true } : current)), []);
  const endEventPick = useCallback(() => setEventBox((current) => (current ? { ...current, picking: false, round: (current.round || 0) + 1 } : current)), []);
  const pickEventEntity = useCallback((id) => {
    setEventBox((current) => {
      if (!current?.picking) return current;
      const node = id == null ? null : store.getNode(id);
      // A click on anything else changes nothing (the picked stay selected).
      if (!node || identityOf(node) === null) return { ...current, tick: (current.tick || 0) + 1 };
      const key = String(id);
      const entities = current.draft.entities.includes(key) ? current.draft.entities.filter((entry) => entry !== key) : [...current.draft.entities, key];
      return { ...current, draft: { ...current.draft, entities } };
    });
  }, [store]);
  const pickedEntities = pickingEntities ? eventBox.draft.entities : null;
  const pickTick = eventBox?.tick;
  useEffect(() => {
    if (!pickedEntities) return undefined;
    const frame = requestAnimationFrame(() => canvasRef.current?.select(pickedEntities.filter((id) => store.getNode(id))));
    return () => cancelAnimationFrame(frame);
  }, [pickedEntities, pickTick, store]);
  useEffect(() => {
    if (!pickingEntities) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' || event.key === 'Enter') endEventPick();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pickingEntities, endEventPick]);
  const eventEntities = useMemo(
    () => (choosingEntities
      ? baseView.nodeIds.filter((id) => identityOf(store.getNode(id)) !== null).map((id) => ({ id, label: String(store.getNode(id)?.label || id) }))
      : []),
    [choosingEntities, baseView, store],
  );
  const handleElementTap = useCallback((target) => {
    // Picking whom an event involves: a click only picks.
    if (pickingEntities) {
      pickEventEntity(target?.kind === 'node' ? target.id : null);
      return;
    }
    if (target?.kind !== 'node') {
      setAdjust(null);
      closeProfiles();
      return;
    }
    const node = store.getNode(target.id);
    // A shape or an image is not an entity: no box, no profile card.
    if (isArea(node)) {
      setAdjust(null);
      closeProfiles();
      return;
    }
    const boxKind = annotationBoxKind(node);
    if (!boxKind) {
      setAdjust(null);
      if (!profileSettings.enabled || !settings.actorProfile) {
        closeProfiles();
        return;
      }
      const card = { id: target.id, x: target.x, y: target.y };
      if (!target.adding) {
        setProfiles([card]);
        return;
      }
      setProfiles((now) => {
        if (now.some((entry) => entry.id === card.id)) return now.filter((entry) => entry.id !== card.id);
        // Full: the oldest card makes way (first in, first out; analyst
        // decision 2026-11-18).
        return [...now, card].slice(-MAX_CARDS);
      });
      return;
    }
    closeProfiles();
    // View only: an annotation's box (its text and colours) is not opened.
    if (readOnly) return;
    // Production's OLE click gives an object that lost its icon the
    // document icon back (a recorded change).
    const repair = boxKind === 'object' ? oleIconRepair(node, { dark: isDarkTheme() }) : null;
    if (repair) {
      record();
      store.updateNodes([[target.id, repair]]);
    }
    setAdjust({ ...target, kind: boxKind });
  }, [closeProfiles, pickEventEntity, pickingEntities, profileSettings.enabled, readOnly, record, settings.actorProfile, store]);
  const adjustTarget = adjust && store.getNode(adjust.id);
  const lastEdit = useRef({ field: '', at: 0 });
  // One undo step per field while it is being changed (the colour picker
  // sends many values; production queued one history capture).
  const recordEdit = useCallback((field) => {
    const now = Date.now();
    if (lastEdit.current.field !== field || now - lastEdit.current.at > 800) record();
    lastEdit.current = { field, at: now };
  }, [record]);
  const applyAdjust = useCallback((field, value) => {
    if (!adjust) return;
    {
      // Annotation boxes change the clicked annotation only (production
      // currentEntityId).
      const node = store.getNode(adjust.id);
      if (!node) return;
      if (field === 'openFile') {
        openAttachment(node, { link: false });
        return;
      }
      if (field === 'openEvent') {
        setAdjust(null);
        setEventBox({ id: adjust.id });
        return;
      }
      if (field === 'openLink') {
        openAttachment(node, { file: false });
        return;
      }
      let patch = null;
      if (field === 'label' || field === 'note' || field === 'eventTypes') patch = { [field]: value };
      else if (field === 'font') patch = { font: { ...(node.font || {}), ...value } };
      else if (field === 'attachmentLink') {
        const link = String(value || '').trim();
        const linkedName = link ? link.split('/').pop() : '';
        patch = { attachmentLink: link, attachmentName: node.attachmentName || linkedName || '' };
      } else if (field === 'attachmentFile') patch = { attachmentDataUrl: value.dataUrl, attachmentName: value.name, attachmentMime: value.mime };
      else if (field === 'clearAttachment') patch = { attachmentLink: '', attachmentName: '', attachmentDataUrl: '', attachmentMime: '' };
      if (!patch) return;
      recordEdit(`annotation:${field}`);
      store.updateNodes([[adjust.id, patch]]);
      return;
    }
  }, [adjust, recordEdit, store]);
  // Customize popup (analyst decision 2026-11-16): one changed option on
  // the given nodes or links (production's adjust-box edits, GA:1854-2474).
  // The icon goes to every selected node (production's box gave it to the
  // clicked node only; the popup has no clicked node).
  const editElements = useCallback((kind, ids, field, value) => {
    if (kind === 'node') {
      if (field === 'colorBehavior') {
        store.updateNodes(ids.map((id) => [id, { colorBehavior: value }]));
        return;
      }
      // Styles set by hand win over conditional formatting rules: marked
      // per style ('' / theme clears the mark).
      let marked = ids;
      if (field === 'label' || field === 'note') store.updateNodes(ids.map((id) => [id, { [field]: value }]));
      else if (field === 'size') store.updateNodes(ids.map((id) => [id, { size: value }]));
      else if (field === 'shape') store.updateNodes(ids.map((id) => [id, nodeShapePatch(store.getNode(id), value)]));
      else if (field === 'icon') store.updateNodes(ids.map((id) => [id, value ? nodeIconPatch(value) : nodeIconClearPatch(store.getNode(id))]));
      else if (field === 'border') store.updateNodes(ids.map((id) => [id, nodeBorderPatch(store.getNode(id), value)]));
      else if (field === 'fill' && !value) store.updateNodes(ids.map((id) => [id, nodeFillClearPatch(store.getNode(id))]));
      else if (field === 'fill' || field === 'color') {
        const graph = store.graph();
        const drawn = new Set(view.edgeIds);
        const patches = nodeColorPatches(ids, value, {
          behaviorOf: (id) => store.getNode(id)?.colorBehavior,
          // A border set on its own stays.
          borderOf: (id) => store.getNode(id)?.borderColor,
          neighbours: (id) => {
            const found = new Set();
            graph.forEachEdge(id, (key, attributes, source, target) => {
              if (drawn.has(key)) found.add(source === id ? target : source);
            });
            return [...found];
          },
          edges: view.edgeIds.map((key) => [key, graph.source(key), graph.target(key)]),
        });
        marked = patches.nodes.map(([id]) => id);
        store.updateNodes(patches.nodes);
        store.updateEdges(patches.edges.map(([key, patch]) => [key, { ...patch, __edits: { ...(store.getEdge(key)?.__edits || {}), ...patch.__edits } }]));
      }
      const mark = { fill: 'fill', color: 'fill', border: 'border', size: 'size', shape: 'shape', icon: 'icon' }[field];
      if (mark) {
        store.updateNodes(marked.map((id) => [id, { __customized: { ...(store.getNode(id)?.__customized || {}), [mark]: Boolean(value) } }]));
      }
    } else {
      const keys = ids;
      const patchFor = (key) => {
        const edge = store.getEdge(key);
        if (field === 'label') return { label: value };
        if (field === 'subLabel') return { subLabel: value };
        if (field === 'color') return edgeColorPatch(edge, value);
        if (field === 'style') return edgeStylePatch(edge, value);
        if (field === 'width') return edgeWidthPatch(edge, value);
        return labelPlatePatch(field, value);
      };
      store.updateEdges(keys.map((key) => [key, patchFor(key)]));
    }
  }, [store, view.edgeIds]);
  const [customize, setCustomize] = useState(null); // { nodes, edges }
  const [edgeSelection, setEdgeSelection] = useState([]);
  const closeCustomize = useCallback(() => setCustomize(null), []);
  // Edit the exact link just drawn, even if the canvas displays it as
  // part of an aggregated pair.
  const handleLinkDrag = useCallback((from, to) => {
    if (readOnly || ['loading', 'queued'].includes(store.getStatus().state)) return;
    record();
    const key = store.addEdge(from, to, { label: '', width: 1, arrows: 'to', dashes: false });
    if (!key) return;
    setAdjust(null);
    setCustomize({ nodes: [], edges: [key] });
  }, [readOnly, record, store]);
  const selectedLinkKeys = useCallback((keys) => [...new Set(keys.filter((key) => store.getEdge(key)).flatMap((key) => {
    const aggregate = aggregateOf(key);
    return aggregate && !aggregate.expanded && aggregate.key === key ? aggregate.members : [key];
  }))], [aggregateOf, store]);
  // The selected plain nodes (annotations have their own boxes) and links.
  const customizable = useMemo(() => ({
    nodes: snapshot.selection.filter((id) => { const node = store.getNode(id); return node && !annotationBoxKind(node) && !isArea(node); }),
    // Shapes and images are not entities: they have a Customize of their own.
    areas: snapshot.selection.filter((id) => isArea(store.getNode(id))),
    // A link drawn for an aggregated pair stands for all of its links.
    edges: selectedLinkKeys(edgeSelection),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [selectedLinkKeys, snapshot.selection, snapshot.version, edgeSelection, store]);
  // Graph report: form, counts, download (useGraphReport.js).
  const { reportForm, reportDraft, reportCompanions, reportCounts, generateReport, setReportForm, dataCaveat, openReport } = useGraphReport({
    store, viewKey, settings, view, snapshot, describedAlerts, pinnedCards, activeRules,
    combinedCards, profileSettings, isCdr, source, runTask, sessionId, metadata, timelinePeriod,
    elementFilters, activeNameKey, windowItem, alertRules, alertsEnabled, alerts, workspace, windowId,
    canvasRef, notify,
  });
  // Files: import, export, snap, print (useGraphFiles.js).
  const { fileInputRef, importGraphFile, runFileAction, snapPopup, cardsEnabled, composeSnap, submitSnap, closeSnap } = useGraphFiles({
    canvasRef, notify, view, windowItem, lastProfileRef, profiles, snapshot, store,
    setProfiles, profileSettings, settings, isCdr, remark, dataCaveat, requestConfirmation, openReport,
    settingsRef, elementFilters, source, handleUnlink, updateWindowMetadata, windowId,
  });
  /* ── Table / Chart window link (G3.5 i2 #5, G5; analyst decisions
     2026-11-17, 2026-11-18) ── */
  const runStale = snapshot.status.state === 'ready' && Boolean(snapshot.status.midRun) && Boolean(sessionId);
  const runLive = runStale && Boolean(runTask) && isTaskActive(runTask);
  const monitoring = useMemo(() => ({
    status: snapshot.status,
    runStale,
    runLive,
    nodes: snapshot.nodes,
    alertReport: snapshot.alertReport,
    refresh: canRefreshSource ? refreshPresentationGraph : null,
    refreshBlock,
  }), [snapshot.status, snapshot.nodes, snapshot.alertReport, runStale, runLive, canRefreshSource, refreshPresentationGraph, refreshBlock]);

  // What this window draws and what is selected, for its Table and Chart
  // windows (lib/graphLinkBus.js); their row / bar clicks select / focus here.
  useEffect(() => {
    // The link property the window totals (link aggregation's), for the
    // Chart window's amounts. The edge weight setting is not one: it names
    // a property of the entities.
    const weightKey = settings.linkAggregation?.totalKey || '';
    publishGraphState(windowId, {
      nodeIds: view.nodeIds, edgeIds: view.edgeIds, selection: { nodes: snapshot.selection, edges: edgeSelection }, title: windowItem.title, weightKey,
      // The timeline's date field and slicing, for the Chart window's
      // Temporal Metrics.
      timeKey: timeline.key || '', timeSlice: timeline.slice || 'auto',
      // Which data this is (a docked-away window publishes nothing new).
      dataVersion: snapshot.dataVersion,
      monitoring,
      presentation: { view, settings: canvasSettings, isCdr, timelineChart, expandedLinks, overlays, profiles },
    });
  }, [edgeSelection, profiles, snapshot.dataVersion, snapshot.selection, view, windowId, windowItem.title, settings.linkAggregation?.totalKey, timeline.key, timeline.slice, canvasSettings, isCdr, timelineChart, expandedLinks, overlays, monitoring]);
  const tableActionRef = useRef(null);
  tableActionRef.current = (action) => {
    const graph = store.graph();
    const nodes = (action.nodes || []).filter((id) => graph.hasNode(id));
    const edges = (action.edges || []).filter((key) => graph.hasEdge(key));
    // A link needs both ends drawn; items the limit hides are shown first.
    const ends = [...new Set([...nodes, ...edges.flatMap((key) => [graph.source(key), graph.target(key)])])];
    revealThen(ends, () => {
      canvasRef.current?.select([...nodes, ...edges]);
      if (action.type === 'focus' && ends.length) canvasRef.current?.focusOn?.(ends, { maxZoom: 1.5 });
    });
  };
  useEffect(() => (
    presentationSource ? undefined : handleGraphActions(windowId, (action) => tableActionRef.current(action))
  ), [presentationSource, windowId]);
  // Toolbar ▸ Open as table, right-click ▸ Open as ▸ Table: this graph's
  // Table window (focused when one is open), else a new one.
  const openTable = useCallback(() => {
    const existing = workspace.windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.TABLE && item.metadata?.tableGraph === windowId);
    if (existing) workspace.focusWindow(existing.id);
    else openWindow(WORKSPACE_WINDOW_TYPES.TABLE, { title: 'Table', metadata: { tableGraph: windowId } });
  }, [openWindow, windowId, workspace]);
  // Toolbar ▸ Open as chart, right-click ▸ Open as ▸ Chart (analyst decision
  // 2026-11-18): this graph's Chart window (focused when one is open), else a
  // new one linked to it.
  const openChart = useCallback(() => {
    const existing = workspace.windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART && item.metadata?.chartGraph === windowId);
    if (existing) workspace.focusWindow(existing.id);
    else openWindow(WORKSPACE_WINDOW_TYPES.CHART, { title: 'Chart', metadata: { chartGraph: windowId } });
  }, [openWindow, windowId, workspace]);
  // Right-click ▸ Open as ▸ New Table / New Chart (analyst decision
  // 2026-11-19): another window linked to this graph, beside those open,
  // only within the window limit.
  const openNewCompanion = useCallback((type) => {
    if (getWindowLimitBlock(workspace.windows, type)) return;
    openWindow(type, type === WORKSPACE_WINDOW_TYPES.TABLE
      ? { title: 'Table', metadata: { tableGraph: windowId } }
      : { title: 'Chart', metadata: { chartGraph: windowId } });
  }, [openWindow, windowId, workspace]);

  const openCustomize = useCallback(() => {
    if (!customizable.nodes.length && !customizable.edges.length) {
      // Only shapes or images selected: their own popup.
      if (customizable.areas.length) {
        setAdjust(null);
        openAreaEdit(customizable.areas);
      }
      return;
    }
    setAdjust(null);
    setCustomize({ nodes: customizable.nodes, edges: customizable.edges });
  }, [customizable, openAreaEdit]);
  // Applied as one undo step: the colour effect first (production stored it
  // before colouring), then the rest, the colour last.
  const applyCustomize = useCallback((changes) => {
    if (!customize) return;
    const nodeFields = Object.entries(changes.node || {});
    const edgeFields = Object.entries(changes.edge || {});
    if (!nodeFields.length && !edgeFields.length) return;
    record();
    const nodes = customize.nodes.filter((id) => store.getNode(id));
    const edges = customize.edges.filter((key) => store.getEdge(key));
    if (nodes.length) nodeFields.forEach(([field, value]) => editElements('node', nodes, field, value));
    if (edges.length) edgeFields.forEach(([field, value]) => editElements('edge', edges, field, value));
  }, [customize, editElements, record, store]);

  // Selection tools (G3.6, after i2; not in production). They work on the
  // drawn nodes; hiding is a visibility edit of this view, recorded.
  const runSelectAction = useCallback((action, request) => {
    const graph = store.graph();
    const drawn = view.nodeIds;
    const drawnSet = new Set(drawn);
    const selection = (request?.selection || []).map(String).filter((id) => drawnSet.has(id));
    const select = (ids) => canvasRef.current?.select([...new Set(ids)]);
    const typesOf = (ids) => new Set(ids.map((id) => nodeTypeOf(store.getNode(id))));
    if (action === 'select_all') select(drawn);
    else if (action === 'invert_selection') {
      const current = new Set(canvasRef.current?.selectedIds?.().nodes ?? selection);
      select(drawn.filter((id) => !current.has(id)));
    } else if (action === 'select_linked') {
      const linked = new Set(selection);
      selection.forEach((id) => graph.forEachNeighbor(id, (other) => {
        if (drawnSet.has(other)) linked.add(other);
      }));
      select([...linked]);
    } else if (action === 'select_same_type') {
      const types = typesOf(selection);
      select(drawn.filter((id) => types.has(nodeTypeOf(store.getNode(id)))));
    } else if (action === 'select_link_ends') {
      const ends = [];
      (request?.edgeSelection || []).forEach((key) => {
        if (!graph.hasEdge(key)) return;
        ends.push(graph.source(key), graph.target(key));
      });
      select(ends.filter((id) => drawnSet.has(id)));
    } else if (action === 'hide_selected') {
      if (!selection.length) return;
      record();
      store.hideNodes(selection, { viewKey, visibleIds: drawn });
    } else if (action === 'show_hidden') {
      record();
      const shown = store.showHidden(viewKey);
      if (shown) report(`${shown} hidden node(s) shown again.`);
    } else if (action === 'select_by_type') {
      const counts = new Map();
      drawn.forEach((id) => {
        const type = nodeTypeOf(store.getNode(id));
        counts.set(type, (counts.get(type) || 0) + 1);
      });
      const options = [...counts].map(([type, count]) => ({ value: type, label: `${type} (${count})` }));
      setDialog({
        title: 'Select by Type',
        description: 'Selects the drawn nodes of the chosen types.',
        okText: 'Select',
        fields: [{ name: 'types', label: 'Types', type: 'checkboxes', options, value: options.length === 1 ? [options[0].value] : [] }],
        onSubmit: ({ types }) => {
          const wanted = new Set(types || []);
          select(drawn.filter((id) => wanted.has(nodeTypeOf(store.getNode(id)))));
        },
      });
    } else if (action === 'select_by_property') {
      const keys = store.propertyKeys();
      setDialog({
        title: 'Select by Property',
        description: 'Selects the drawn nodes whose property contains the value (any case). Leave the value empty to select every node that has the property.',
        okText: 'Select',
        fields: [
          { name: 'key', label: 'Property', type: 'select', options: keys.map((key) => ({ value: key, label: key })), value: keys[0] || '' },
          { name: 'value', label: 'Value contains', type: 'text', value: '' },
        ],
        onSubmit: ({ key, value }) => {
          const needle = String(value || '').trim().toLowerCase();
          const matches = drawn.filter((id) => {
            const found = getNodeValue(store.getNode(id), key);
            if (found == null || found === '') return false;
            if (!needle) return true;
            const text = typeof found === 'object' ? JSON.stringify(found) : String(found);
            return text.toLowerCase().includes(needle);
          });
          select(matches);
          report(matches.length ? `${matches.length} node(s) selected.` : 'No drawn node matches.');
        },
      });
    }
  }, [record, report, store, view.nodeIds, viewKey]);

  const runMenuAction = useCallback((action) => {
    if (readOnly && READ_ONLY_BLOCKED.has(action)) return;
    const selection = menu?.selection || [];
    const visibleIds = view.nodeIds;
    if (EDIT_ACTIONS.has(action)) {
      runEditAction(action, menu);
      return;
    }
    // Alignment / Spacing of the selected entities: one undo step.
    if (isArrangeAction(action)) {
      const moved = arrangeNodes(action, canvasRef.current?.positionsOf(selection) || [], { unit: gridPrefs.unit });
      if (!moved.length) return;
      record();
      canvasRef.current?.placeNodes(moved);
      return;
    }
    if (SELECT_ACTIONS.has(action)) {
      runSelectAction(action, menu);
      return;
    }
    if (action === 'expand_links' || action === 'collapse_links') {
      toggleLinks(menu?.id, action === 'expand_links');
      return;
    }
    if (action === 'expand_neighborhood') {
      record();
      const { skipped } = store.expandNeighbourhood(selection, { viewKey, visibleIds, depth: 1, cap });
      if (skipped) notifyDrawingLimit(skipped);
    } else if (action === 'collapse_neighborhood') {
      record();
      store.collapseNeighbourhood(selection, { viewKey, visibleIds, depth: 1 });
    } else if (action === 'path_finder') {
      runShortestPath(selection);
    } else if (action === 'find_all_paths') {
      runAllPaths(selection);
    } else if (action === 'link_traversal') {
      // Production runLinkTraversal: expand up to 5 degrees, highlight kept.
      record();
      const { skipped } = store.expandNeighbourhood(selection, { viewKey, visibleIds, depth: 5, cap, persist: true });
      if (skipped) notifyDrawingLimit(skipped);
      report('Expanded traversal up to 5 degree(s).');
    } else if (action === 'cut_points') {
      runCutPoints();
    } else if (action === 'clear_path') {
      store.clearMarkers('path', 'traversal');
    } else if (action === 'apply_community_detection') {
      runCommunities();
    } else if (action === 'visual_degree') {
      record();
      store.patchNodes(degreeEncoding(store.graph(), visibleIds));
    } else if (action === 'conditional_formatting') {
      setFormattingOpen(true);
    } else if (action === 'show_in_table') {
      openTable();
    } else if (action === 'show_in_chart') {
      openChart();
    } else if (action === 'new_table') {
      openNewCompanion(WORKSPACE_WINDOW_TYPES.TABLE);
    } else if (action === 'new_chart') {
      openNewCompanion(WORKSPACE_WINDOW_TYPES.CHART);
    } else if (action.startsWith('measure_')) {
      runMeasure(action.slice('measure_'.length));
    } else if (action === 'visual_property') {
      runVisualProperty();
    } else if (action === 'filter_elements') {
      runElementFilter();
    } else if (action === 'reset_node_styles') {
      record();
      store.restoreNodePatches();
    } else if (action === 'toggle_alert_rules') {
      toggleAlertRules();
    } else if (action === 'configure_alert_rules') {
      configureAlertRules();
    } else if (action === 'toggle_edge_bundling') {
      toggleEdgeBundling();
    } else if (action === 'configure_edge_bundling') {
      configureEdgeBundling();
    } else if (action === 'run_alert_scan') {
      runAlertScan();
    } else if (action === 'pin_evidence') {
      if (menu && pinEvidence(evidenceItems(store.graph(), evidenceTargets(menu)), remark?.marked ? remark.text : '')) {
        setPinnedPanel((current) => ({ ...current, open: true }));
        setOverlayPref('pinned', true);
        setFrontCard('pinned');
      }
    } else if (action === 'unpin_evidence') {
      if (menu) unpinEvidence(evidenceItems(store.graph(), evidenceTargets(menu)));
    } else if (action === 'save_view') {
      saveView();
    } else if (action === 'load_view') {
      loadView();
    } else if (action === 'remove_saved_views') {
      removeViews();
    } else if (action === 'show_pinned_evidence') {
      showPinnedEvidence();
    } else if (action === 'clear_pinned_evidence') {
      confirmClearPinned();
    }
  }, [
    gridPrefs.unit, cap, readOnly, remark, configureAlertRules, configureEdgeBundling, confirmClearPinned, toggleEdgeBundling, runSelectAction, loadView, menu, removeViews, runEditAction, saveView, notifyDrawingLimit, record, report, runAlertScan, runAllPaths, runCommunities,
    runCutPoints, runElementFilter, runShortestPath, runVisualProperty, setFrontCard, setPinnedPanel, showPinnedEvidence, store, toggleAlertRules, toggleLinks, runMeasure, setFormattingOpen, openTable, openChart, openNewCompanion,
    view.nodeIds, viewKey,
  ]);

  // Double-clicks that edit (owner, 2026-12-07). Not for an account that
  // may only view, nor while the graph is still loading.
  const canEditNow = useCallback(() => !readOnly && !['loading', 'queued'].includes(store.getStatus().state), [readOnly, store]);
  // Text edited where it is drawn (GraphInlineEdit): { x, y, title, fields, kind, id }.
  const [inlineEdit, setInlineEdit] = useState(null);
  const closeInlineEdit = useCallback(() => setInlineEdit(null), []);
  const saveInlineEdit = useCallback((values) => {
    if (!inlineEdit) return;
    const { kind, id } = inlineEdit;
    if (kind === 'edge' ? !store.getEdge(id) : !store.getNode(id)) return;
    record();
    if (kind === 'edge') store.updateEdges([[id, { label: values.label, subLabel: values.subLabel }]]);
    else store.updateNodes([[id, { label: values.label }]]);
  }, [inlineEdit, record, store]);

  // A link double-clicked: an aggregated pair expands or collapses; any
  // other link has its label and sub text edited on it.
  const handleEdgeDoubleClick = useCallback((key, at) => {
    if (aggregateOf(key)) {
      toggleLinks(key);
      return;
    }
    const edge = store.getEdge(key);
    if (!edge || !at || !canEditNow()) return;
    const values = edgeBoxValues(edge);
    setMenu(null);
    setInlineEdit({
      kind: 'edge', id: key, x: at.x, y: at.y, title: 'Link text', compact: true,
      fields: [
        { name: 'label', label: 'Label', value: values.label },
        { name: 'subLabel', label: 'Sub text', value: values.subLabel, maxLength: 40 },
      ],
    });
  }, [aggregateOf, canEditNow, store, toggleLinks]);

  // The empty canvas double-clicked: Add Node's popup, for that point.
  const handleCanvasDoubleClick = useCallback(({ position }) => {
    if (!position || !canEditNow()) return;
    setMenu(null);
    setAddEntity({ position: { x: position.x, y: position.y } });
  }, [canEditNow]);

  // Production expandNode: one hidden neighbour, past the limit if need be.
  const handleNodeDoubleClick = useCallback((nodeId, at) => {
    // Production doubleClick: an OLE object with an attachment opens it.
    const clicked = store.getNode(String(nodeId));
    // A shape or an image stands for the canvas under it: a node is added there.
    if (isArea(clicked)) {
      if (at?.position) handleCanvasDoubleClick(at);
      return;
    }
    if (annotationBoxKind(clicked) === 'object' && hasAttachment(clicked)) {
      openAttachment(clicked);
      return;
    }
    // Picking whom an event involves: the clicks have done it.
    if (pickingEntities) return;
    // An event frame: its popup (whom it involves, its details).
    if (annotationBoxKind(clicked) === 'event') {
      if (!canEditNow()) return;
      setAdjust(null);
      setEventBox({ id: String(nodeId) });
      return;
    }
    // A label, comment box or text block: its text is edited on it (its
    // adjust box, which the first click opened, makes way).
    const textKind = annotationBoxKind(clicked);
    if (textKind === 'label' || textKind === 'note') {
      const at = canvasRef.current?.renderedPositionOf?.(String(nodeId));
      if (!at || !canEditNow()) return;
      setAdjust(null);
      setInlineEdit({
        kind: 'node', id: String(nodeId), x: at.x, y: at.y, title: textKind === 'label' ? 'Label text' : 'Text',
        fields: [{ name: 'label', label: 'Text', value: clicked.label == null ? '' : String(clicked.label), multiline: textKind === 'note', maxLength: textKind === 'note' ? 2000 : 120 }],
      });
      return;
    }
    if (view.nodeIds.length >= cap) {
      notifyDrawingLimit(1);
      return;
    }
    // Recorded here too (production's expandNode was not).
    record();
    store.expandNode(nodeId, { viewKey, visibleIds: view.nodeIds });
  }, [canEditNow, cap, handleCanvasDoubleClick, notifyDrawingLimit, pickingEntities, record, store, view.nodeIds, viewKey]);

  // Escape folds every open node card of the active window (analyst decision
  // 2026-11-16), unless a menu, dialog, adjust box or the zoom tool is open:
  // Escape is theirs first.
  const escapeFolds = workspace.activeWindowId === windowId && !menu && !dialog && !addEntity && !inlineEdit && !adjust && !customize && !formattingOpen && !profiles.length && !zoomingArea;

  const deletePending = useRef(false);
  const confirmDeleteSelection = useCallback(async (nodes, edges) => {
    if (deletePending.current || !canEditNow()) return;
    const graph = store.graph();
    const linked = new Set(edges.filter((id) => graph.hasEdge(id)));
    nodes.forEach((id) => { if (graph.hasNode(id)) graph.forEachEdge(id, (key) => linked.add(key)); });
    const items = nodes.length ? `${formatCount(nodes.length)} ${nodes.length === 1 ? 'item' : 'items'}` : '';
    const links = linked.size ? `${formatCount(linked.size)} ${linked.size === 1 ? 'link' : 'links'}` : '';
    if (!items && !links) return;
    deletePending.current = true;
    try {
      const ok = await requestConfirmation({
        title: 'Delete selected components?',
        icon: 'warning',
        message: `This will delete ${[items, links].filter(Boolean).join(' and ')} from the graph.${items ? ' Deleting an item also removes its attached links.' : ''}`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
      });
      if (!ok || store.graph() !== graph || !canEditNow()) return;
      record();
      store.removeComponents(nodes, edges);
    } finally {
      deletePending.current = false;
    }
  }, [canEditNow, record, requestConfirmation, store]);

  const graphKeys = workspace.activeWindowId === windowId && snapshot.status.state !== 'loading'
    && snapshot.status.state !== 'queued' && !dialog && !menu && !addEntity && !inlineEdit && !customize;
  useEffect(() => {
    if (!graphKeys) return undefined;
    const onKey = (event) => {
      if (event.defaultPrevented || event.repeat || event.altKey || event.isComposing) return;
      if (event.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="dialog"], [role="menu"]')
        || document.querySelector('[aria-modal="true"]')) return;
      const key = String(event.key).toLowerCase();
      const modified = event.ctrlKey || event.metaKey;
      const canvas = canvasRef.current;
      const selected = () => canvas?.selectedIds?.({ visibleOnly: true }) ?? { nodes: store.getSnapshot().selection, edges: edgeSelection };

      if (!event.shiftKey && key === 'end') {
        if (modified) {
          const { nodes, edges } = selected();
          if (nodes.length || edges.length) canvas?.fit?.([...nodes, ...edges]);
        } else canvas?.fit?.();
        event.preventDefault();
      } else if (modified && !event.shiftKey && (key === 'a' || event.code === 'KeyA')) {
        canvas?.selectAll?.();
        event.preventDefault();
      } else if (!readOnly && modified && (key === 'z' || event.code === 'KeyZ')) {
        const { canUndo, canRedo } = store.getSnapshot().history || {};
        if (!(event.shiftKey ? canRedo : canUndo)) return;
        event.preventDefault();
        stepHistory(event.shiftKey ? 'redo' : 'undo');
      } else if (!readOnly && !event.shiftKey && modified && (key === 'c' || event.code === 'KeyC')) {
        if (window.getSelection()?.isCollapsed === false) return;
        const { nodes, edges } = selected();
        if (!nodes.length && !edges.length) return;
        event.preventDefault();
        runEditAction('copy', { selection: nodes, copyEdgeIds: selectedLinkKeys(edges) });
      } else if (!readOnly && !event.shiftKey && modified && (key === 'v' || event.code === 'KeyV')) {
        if (!getClipboard().nodes.length) return;
        event.preventDefault();
        runEditAction('paste', { position: canvas?.getCamera?.()?.position });
      } else if (!readOnly && !event.shiftKey && !modified && key === 'delete') {
        const { nodes, edges } = selected();
        if (!nodes.length && !edges.length) return;
        event.preventDefault();
        void confirmDeleteSelection(nodes, selectedLinkKeys(edges));
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirmDeleteSelection, edgeSelection, graphKeys, readOnly, runEditAction, selectedLinkKeys, stepHistory, store]);

  /* ── Render ─────────────────────────────────────────────────────────── */
  const status = snapshot.status;
  const hasData = snapshot.nodes > 0;
  // The folded cards show on any drawable graph, a new blank one too
  // (analyst decision 2026-11-17), empty ones grey.
  const cardsLive = (hasData || (source.kind === 'none' && Boolean(metadata.graphBlank)))
    && !(status.state === 'loading' || status.state === 'queued' || status.state === 'error');
  // Graph Alerts follows the same rule, except that right after a load it
  // waits for that load's first scan, so it does not flash grey before
  // its count arrives.
  const alertsAwaitScan = hasData && status.state === 'ready' && !ALERTS_AUTO_OPENED.has(status);
  // The right panel (Overview) says the same as the Graph Alerts card.
  const alertText = alertsEnabled ? alertSummary(alerts, { drawn: view.nodeIds.length, total: snapshot.nodes, scanned: alertsScanned, rules: alertRules }) : 'Alert rules are off.';
  const alertsKnown = hasData && status.state !== 'loading' && status.state !== 'queued' && (!alertsAwaitScan || !alertsScanned || !alertsEnabled);
  useEffect(() => {
    if (status.refreshing) return;
    store.setAlertReport(alertsKnown ? {
      summary: alertText,
      total: describedAlerts.length,
      high: describedAlerts.filter((item) => item.severity === 'high').length,
      findings: describedAlerts,
    } : null);
  }, [alertText, alertsKnown, describedAlerts, status.refreshing, store]);
  const shown = view.nodeIds.length;
  const warnAt = warnAtFor(renderer, gpuLimits);
  const busy = status.state === 'loading' || status.state === 'queued';
  const relationships = session.relationships || [];

  let overlay = null;
  if (busy && !(hasData && status.progressive)) {
    overlay = <div className="graph_window_state is-loading"><WindowLoadScreen label={status.message} /></div>;
  } else if (status.state === 'error') {
    overlay = (
      <div className="graph_window_state is-error" role="alert">
        <h4>Could not load the graph</h4>
        <p>{status.message}</p>
        <button type="button" className="graph_window_button" onClick={retry}>Retry</button>
      </div>
    );
  } else if (linking) {
    overlay = <div className="graph_window_state is-loading"><WindowLoadScreen label={`Linking to session ${metadata.graphLinking}…`} /></div>;
  } else if (!hasData && !(source.kind === 'none' && metadata.graphBlank)) {
    let title = 'No graph to render';
    let text = 'Open a graph from a report or a task, or link this window to a streaming Source session.';
    // Or start one here: adding anything makes this a new graph.
    let start = 'To create an instant graph, start by adding components from the canvas context menu.';
    let again = false;
    // A window of the last workspace whose graph could not come back.
    if (source.kind === 'none' && metadata.restoredNote) {
      title = 'This graph could not be restored';
      text = String(metadata.restoredNote);
    }
    if (source.kind === 'run') {
      title = 'No graph data';
      text = 'This run has no relationships to draw. A run whose rows match no rule makes no network.';
      start = '';
    } else if (source.kind === 'session' && emptySession === sessionId) {
      title = 'No graph data';
      text = `Session ${sessionId} has no relationships to draw. A run whose rows match no rule makes no network.`;
      start = '';
      again = true;
    } else if (source.kind === 'session') {
      title = relationships.length ? 'Choose a relationship' : 'Waiting for the linked session';
      text = relationships.length
        ? 'Pick a relationship tab above the canvas (or All) to load the graph.'
        : `Linked to session ${sessionId}. Its relationships appear as tabs above the canvas once the session reports them.`;
      start = '';
    }
    overlay = (
      <div className="graph_window_state" role="status">
        <h4>{title}</h4>
        <p>{text}</p>
        {start ? <p className="graph_window_state_start"><strong>Tip:</strong> {start}</p> : null}
        {again ? <button type="button" className="graph_window_button" onClick={() => fetchRelationship(metadata.graphRelationship || '*')}>Load again</button> : null}
      </div>
    );
  }


  const shownText = formatCount(shown);
  const totalText = formatCount(snapshot.nodes);
  const countPrefix = view.searched ? 'Search: ' : 'Showing ';
  const matchesText = view.searched && view.matches !== undefined
    ? ` (${formatCount(view.matches)} ${view.matches === 1 ? 'match' : 'matches'})` : '';
  const nodeCountSuffix = ` of ${totalText} nodes`;
  const detailCounts = `${matchesText} · ${formatCount(view.edgeIds.length)} of ${formatCount(snapshot.edges)} edges`;
  const emptyCountText = source.kind === 'none' && metadata.graphBlank ? 'New graph · 0 nodes' : 'No data';
  const countStatus = [
    busy && hasData ? status.message : '',
    isLayingOut || isLayingOutSelection ? 'arranging…' : '',
  ].filter(Boolean).map((message) => ` · ${message}`).join('');
  const countSummary = (hasData ? `${countPrefix}${shownText}${nodeCountSuffix}${detailCounts}` : emptyCountText) + countStatus;

  if (presentationSource) return null;

  return (
    <div className="workspace_window_body graph_window_body">
      {/* One inner container: the workspace makes every direct child of a
          window body fill its full height (main.css .workspace_window_body > *). */}
      <div className="graph_window">
        <div className={'graph_window_toolbar' + (runLive ? ' is-run-live' : '') + (toolbarFolded ? ' is-folded' : '')} inert={toolbarFolded || undefined} aria-hidden={toolbarFolded || undefined}>
          {/* Loaded mid-run (owner, 2026-12-04): a dot at the head of the
              toolbar, no words. While the run goes it ripples and a streak
              runs along the edge; once it has finished the dot holds still.
              Its note shows by itself now and then; a click loads the latest
              graph, and then the dot is gone. */}
          {runStale ? <RunLivePulse finished={!runLive} onReload={() => fetchRelationship(metadata.graphRelationship || '*')} /> : null}
          <GraphToolbarCounts summary={countSummary} short={hasData ? `${shownText}/${totalText}` : null}
            primary={hasData ? <>{countPrefix}<strong>{shownText}</strong>{nodeCountSuffix}</> : emptyCountText}>
            {hasData ? detailCounts : null}
            {countStatus ? <span className="graph_window_hint">{countStatus}</span> : null}
          </GraphToolbarCounts>
          <RunRemarkFlag remark={remark} iconOnly={remark?.kind === 'unknown'}
            announce={workspace.activeWindowId === windowId} announcementOffset={runStale ? 5_000 : 0} />
          {status.state === 'ready' && status.partial ? (
            <span className="graph_window_flag is-warning linkx_tooltip_anchor" role="status" data-tooltip-placement="bottom" data-tooltip={`The Service finished with part of the graph missing: ${describePartial(status)}. Load it again before relying on it.`}>
              Incomplete
            </span>
          ) : null}
          {!busy && snapshot.danglingEdges ? (
            <span className="graph_window_flag is-warning linkx_tooltip_anchor" data-tooltip-placement="bottom" data-tooltip="Links whose entities were not in the data: they are not drawn nor counted.">
              {formatCount(snapshot.danglingEdges)} links without ends
            </span>
          ) : null}
          {capped ? (
            <span className="graph_window_flag is-warning linkx_tooltip_anchor" data-tooltip-placement="bottom" data-tooltip={renderer !== RENDERERS.WEBGL ? `This renderer shows at most ${formatCount(cap)} nodes at once.` : gpuLimits.measured ? `This computer’s GPU benchmark allows ${formatCount(cap)} nodes at once (Libraries → Graph rendering).` : `A temporary limit of ${formatCount(cap)} nodes, until the GPU benchmark is run (Libraries → Graph rendering).`}>
              Limited to {formatCount(cap)}
            </span>
          ) : heldBack ? (
            <span className="graph_window_flag is-warning linkx_tooltip_anchor" data-tooltip-placement="bottom" data-tooltip={`Your changes (expanded, hidden or added nodes) were made on a view limited to ${formatCount(plainCap)} nodes, and are kept on it. Change the limit to start again with up to ${formatCount(cap)}.`}>
              Kept at {formatCount(plainCap)}
            </span>
          ) : shown > warnAt ? (
            <span className="graph_window_flag is-warning">Large view: may be slow</span>
          ) : null}
          <span
            className={`graph_window_flag${renderer === RENDERERS.WEBGL ? ' is-gpu' : ''} linkx_tooltip_anchor`}
            data-tooltip-placement="bottom"
              data-tooltip={renderer === RENDERERS.WEBGL ? 'Drawn with the GPU (Libraries → Graph rendering).' : 'Standard rendering. GPU rendering can be turned on in Libraries → Graph rendering.'}
          >
            {renderer === RENDERERS.WEBGL ? 'GPU' : 'Standard'}
          </span>
          {readOnly ? (
            <span className="graph_window_flag is-view-only linkx_tooltip_anchor" data-tooltip-placement="bottom" data-tooltip={READ_ONLY_HINT}>View only</span>
          ) : null}
          {readOnly ? null : source.kind === 'session' ? (
            <button type="button" className="graph_window_button is-compact linkx_tooltip_anchor" onClick={handleUnlink} data-tooltip-placement="bottom" data-tooltip={`Unlink from session ${sessionId}`}>
              <Icon d={ICONS.link} /> Unlink
            </button>
          ) : source.kind === 'none' ? (
            <form className="graph_window_link" aria-label="Link to a source" onSubmit={handleLink}>
              {/* Production said "Enter window ID". Streaming sources are suggested.
                  Same field as the Reports search, in the graph's theme tokens. */}
              <label className="graph_window_field">
                <Icon d={ICONS.link} />
                <input
                  type="text"
                  aria-label="Source ID"
                  placeholder="Enter source ID"
                  list={`${windowId}-link-sources`}
                  value={linkTarget}
                  maxLength={128}
                  disabled={linking}
                  onChange={(event) => setLinkTarget(event.target.value)}
                />
              </label>
              <datalist id={`${windowId}-link-sources`}>
                {candidates.map((item) => <option key={item.sessionId} value={item.sessionId}>{item.title}</option>)}
              </datalist>
              <button
                type="submit"
                className="graph_window_button is-compact linkx_tooltip_anchor"
                disabled={!linkTarget.trim() || linking}
                data-tooltip-placement="bottom"
              data-tooltip="Link this graph to a streaming Source window (its window ID or session ID)."
              >
                Link
              </button>
            </form>
          ) : null}
          <div className="graph_window_tools" role="group" aria-label="History">
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Undo" data-tooltip-placement="bottom" data-tooltip={readOnly ? READ_ONLY_HINT : 'Undo (Ctrl+Z)'} disabled={readOnly || busy || !snapshot.history?.canUndo} onClick={() => stepHistory('undo')}><Icon d={ICONS.undo} /></button>
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Redo" data-tooltip-placement="bottom" data-tooltip={readOnly ? READ_ONLY_HINT : 'Redo (Ctrl+Shift+Z)'} disabled={readOnly || busy || !snapshot.history?.canRedo} onClick={() => stepHistory('redo')}><Icon d={ICONS.redo} /></button>
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Reset graph" data-tooltip-placement="bottom" data-tooltip={readOnly ? READ_ONLY_HINT : 'Reset graph: its view back to the defaults'} disabled={readOnly || busy || !snapshot.nodes} onClick={resetGraph}><Icon d={ICONS.reset} /></button>
            {/* An STR alert's Graph window: its results saved from here. */}
            <AlertResultsSaveButton windowItem={windowItem} />
            {/* Service evidence: saved as its next version from here (B-53). */}
            <EvidenceSaveButton windowItem={windowItem} />
            {/* The analyst's own copy, in Reports ▸ My graphs (B-67): a
                different icon and menu, and never in a window that has
                one of the two saves above. */}
            <MyGraphSaveButton windowItem={windowItem} stageRef={stageRef} sourceAnalysisActive={Boolean(sessionId) && isTaskActive(runTask)} />
            <MyGraphOpenButton windowItem={windowItem} />
          </div>
          <div className="graph_window_tools" role="group" aria-label="Edit">
            <button
              type="button"
              className={`graph_window_icon_button${formattingOpen ? ' is-active' : ''}${rulesOn ? ' is-filtering' : ''} linkx_tooltip_anchor`}
              aria-label="Conditional formatting"
              aria-haspopup="dialog"
              data-tooltip-placement="bottom"
              data-tooltip={readOnly ? READ_ONLY_HINT : rulesOn
                ? `Conditional formatting (${rulesOn} on)`
                : 'Conditional formatting: style nodes and links by rules'}
              disabled={readOnly || !hasData}
              onClick={() => setFormattingOpen(true)}
            >
              <Icon d={ICONS.formatting} />
            </button>
            <button
              type="button"
              className={`graph_window_icon_button is-customize${customize ? ' is-active' : ''} linkx_tooltip_anchor`}
              aria-label="Customize"
              aria-haspopup="dialog"
              data-tooltip-placement="bottom"
              data-tooltip={readOnly ? READ_ONLY_HINT : customizable.nodes.length || customizable.edges.length
                ? `Customize the selected ${[customizable.nodes.length && `${customizable.nodes.length} ${customizable.nodes.length === 1 ? 'node' : 'nodes'}`, customizable.edges.length && `${customizable.edges.length} ${customizable.edges.length === 1 ? 'link' : 'links'}`].filter(Boolean).join(' and ')}`
                : customizable.areas.length ? 'Customize the selected shape or image' : 'Customize: select a node, a link, a shape or an image first'}
              disabled={readOnly || !hasData || (!customizable.nodes.length && !customizable.edges.length && !customizable.areas.length)}
              onClick={openCustomize}
            >
              {/* In colour, so it reads as the place to restyle (analyst decision 2026-11-17). */}
              {/* The paint dots are cut out of the palette (a mask), so a
                  theme that fills the palette shows its background through
                  them; elsewhere the coloured dots sit on top. */}
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <defs>
                  <mask id={`graph-customize-holes-${windowId}`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
                    <rect x="0" y="0" width="24" height="24" fill="#fff" />
                    <circle cx="7.5" cy="11" r="2.2" fill="#000" />
                    <circle cx="10.5" cy="7" r="2.2" fill="#000" />
                    <circle cx="15.5" cy="7.5" r="2.2" fill="#000" />
                  </mask>
                </defs>
                <path className="graph_customize_palette" d={ICONS.customize[0]} mask={`url(#graph-customize-holes-${windowId})`} />
                <circle className="graph_customize_dot is-red" cx="7.5" cy="11" r="2.2" />
                <circle className="graph_customize_dot is-amber" cx="10.5" cy="7" r="2.2" />
                <circle className="graph_customize_dot is-blue" cx="15.5" cy="7.5" r="2.2" />
              </svg>
            </button>
          </div>
          <div className="graph_window_tools" role="group" aria-label="File">
            <button
              type="button"
              className="graph_window_icon_button linkx_tooltip_anchor"
              aria-label="Import graph"
              data-tooltip-placement="bottom"
              data-tooltip={readOnly ? READ_ONLY_HINT : 'Import graph: a JSON graph file (replaces what is shown)'}
              disabled={readOnly || busy || linking}
              onClick={() => fileInputRef.current?.click()}
            >
              <Icon d={ICONS.importFile} />
            </button>
            <input ref={fileInputRef} type="file" accept={GRAPH_FILE_ACCEPT} hidden aria-label="Graph file" onChange={importGraphFile} />
            {/* Hidden for a view-only account (owner, 2026-12-03: hide what
                cannot be used), as in the Table window. */}
            {readOnly ? null : <GraphFileMenu
              label="Export"
              icon={<Icon d={ICONS.exportFile} />}
              disabled={!hasData}
              onPick={runFileAction}
              items={[
                { id: 'snapshot', label: 'Take a snap…', hint: 'The current view on an A4 page (PNG), in the NBE frame' },
                { id: 'print', label: 'Print graph…', hint: 'The current view on an A4 page, in the NBE frame' },
                { id: 'json', label: 'Export JSON', hint: 'Download what is drawn as a graph file (production format)' },
                { id: 'report', label: 'Generate report…', hint: 'A PDF report of this graph (LinkX Graph Report template)' },
              ]}
            />}
          </div>
          <div className="graph_window_tools" role="group" aria-label="View">
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Zoom in" data-tooltip-placement="bottom" data-tooltip="Zoom in" disabled={!hasData} onClick={() => canvasRef.current?.zoomBy(1.25)}><Icon d={ICONS.zoomIn} /></button>
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Zoom out" data-tooltip-placement="bottom" data-tooltip="Zoom out" disabled={!hasData} onClick={() => canvasRef.current?.zoomBy(0.8)}><Icon d={ICONS.zoomOut} /></button>
            <button
              type="button"
              className={`graph_window_icon_button${zoomingArea ? ' is-active' : ''} linkx_tooltip_anchor`}
              aria-label="Zoom to area"
              aria-pressed={zoomingArea}
              data-tooltip-placement="bottom"
              data-tooltip="Zoom to area: drag a box over the graph"
              disabled={!hasData}
              onClick={() => setZoomingArea((value) => !value)}
            >
              <Icon d={ICONS.zoomArea} />
            </button>
            <button type="button" className="graph_window_icon_button linkx_tooltip_anchor" aria-label="Fit graph" data-tooltip-placement="bottom" data-tooltip="Fit graph" disabled={!hasData} onClick={() => canvasRef.current?.fit()}><Icon d={ICONS.fit} /></button>
            <GraphLayoutMenu icon={<Icon d={ICONS.layout} />} current={effective.layout.type} shownCount={view.nodeIds.length}
              selectionCount={selectedForLayout.length} hasActiveSelection={snapshot.selection.length > 0}
              fixedCount={fixedSelectionCount} disabled={readOnly || !hasData || busy || isLayingOut || isLayingOutSelection}
              disabledHint={readOnly ? READ_ONLY_HINT : ''}
              onApply={applyToolbarLayout} onFix={setSelectedPositionsFixed} />
            <button
              type="button"
              className={`graph_window_icon_button${!timeline.collapsed ? ' is-active' : ''}${timeline.from != null || timeline.to != null || timeline.hideUndated ? ' is-filtering' : ''} linkx_tooltip_anchor`}
              aria-label="Timeline"
              aria-pressed={!timeline.collapsed}
              data-tooltip-placement="bottom"
              data-tooltip={timeline.from != null || timeline.to != null || timeline.hideUndated ? 'Timeline (a period is applied)' : 'Timeline: expand or collapse the date filter'}
              disabled={!hasData}
              onClick={() => setTimeline((current) => ({ ...current, collapsed: !current.collapsed }))}
            >
              <Icon d={ICONS.timeline} />
            </button>
            <button
              type="button"
              className="graph_window_icon_button linkx_tooltip_anchor"
              aria-label="Open as table"
              data-tooltip-placement="bottom"
              data-tooltip={hasData ? "Open as table: this graph's nodes and links as rows, in their own window" : 'Open as table: the graph has no data yet'}
              disabled={!hasData}
              onClick={openTable}
            >
              <Icon d={ICONS.table} />
            </button>
            <button
              type="button"
              className="graph_window_icon_button linkx_tooltip_anchor"
              aria-label="Open as chart"
              data-tooltip-placement="bottom"
              data-tooltip={hasData ? "Open as chart: this graph's network metrics as charts, in their own window" : 'Open as chart: the graph has no data yet'}
              disabled={!hasData}
              onClick={openChart}
            >
              <Icon d={ICONS.chart} />
            </button>
            <GraphOverlayMenu prefs={overlays} onToggle={toggleOverlay} grid={gridPrefs} onGrid={setGridPref} />
          </div>
        </div>
        {/* The fold tab hangs from the toolbar's lower edge; folded, it keeps
            the counts in view (owner, 2026-12-25). */}
        <div className={'graph_toolbar_fold_rail' + (toolbarFolded ? ' is-folded' : '')}>
          <button
            type="button"
            className="graph_toolbar_fold linkx_tooltip_anchor"
            aria-expanded={!toolbarFolded}
            aria-label={toolbarFolded ? 'Show the toolbar' : 'Hide the toolbar'}
            data-tooltip-placement="bottom"
            data-tooltip={toolbarFolded ? 'Show the toolbar' : 'Hide the toolbar: more room for the graph'}
            onClick={() => setToolbarFolded((folded) => !folded)}
          >
            {toolbarFolded && hasData ? <span className="graph_toolbar_fold_counts">{`${shownText}/${totalText}`}</span> : null}
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 7h14M5 12h14M5 17h14" /></svg>
          </button>
        </div>
        {source.kind === 'session' ? (
          <GraphRelationshipTabs
            sessionId={sessionId}
            relationships={relationships}
            active={metadata.graphRelationship}
            busy={busy}
            onPick={fetchRelationship}
          />
        ) : hasData && localRelationships.length ? (
          <GraphRelationshipTabs
            relationships={localRelationships}
            active={localRelationship}
            onPick={pickLocalRelationship}
          />
        ) : null}
        <div className="graph_window_stage" ref={stageRef}>
          <GraphCanvas
            ref={canvasRef}
            fitKey={localRelationship}
            windowId={windowId}
            store={store}
            view={view}
            settings={canvasSettings}
            renderer={renderer}
            isCdr={isCdr}
            onRendererFailed={handleRendererFailed}
            onLayoutState={setIsLayingOut}
            onContextMenu={handleContextMenu}
            onNodeDoubleClick={handleNodeDoubleClick}
            linkByDrag={!readOnly}
            onAreaResize={readOnly ? undefined : handleAreaResize}
            onRecordVisualGroupMove={readOnly ? undefined : () => {
              if (!canEditNow()) return false;
              record();
              return true;
            }}
            timelineChart={timelineChart}
            onTimelineReorder={readOnly ? undefined : handleTimelineReorder}
            onLinkDrag={handleLinkDrag}
            showMinimap={overlays.minimap}
            showGrid={overlays.grid}
            gridUnit={gridPrefs.unit}
            snapToGrid={overlays.grid && gridPrefs.snap}
            showGlyphs={overlays.glyphs}
            onElementTap={handleElementTap}
            tapZoomsTo={tapZoomsTo}
            onViewportChange={followProfiles}
            onEdgeDoubleClick={handleEdgeDoubleClick}
            onCanvasDoubleClick={handleCanvasDoubleClick}
            expandedLinks={expandedLinks}
            onEdgeSelection={setEdgeSelection}
          />
          {hasData && overlays.legend ? <GraphSemanticLegend isCdr={isCdr} rules={activeRules.filter((rule) => rule.on)} /> : null}
          {zoomingArea && hasData ? <GraphZoomBox onZoom={zoomToArea} onDone={endZoomArea} /> : null}
          {adjust && adjustTarget ? (
            <GraphAdjustBox
              key={`${adjust.kind}:${adjust.id}`}
              kind={adjust.kind}
              values={annotationBoxValues(adjustTarget)}
              at={adjust}
              onChange={applyAdjust}
              onClose={closeAdjust}
            />
          ) : null}
          {profiles.length && settings.actorProfile && profileSettings.enabled && !customize && !formattingOpen && !menu ? (
            <GraphProfileCards cards={profiles.filter((card) => store.getNode(card.id))} nodeOf={(id) => store.getNode(id)} settings={profileSettings} isCdr={isCdr} onClose={closeProfile} />
          ) : null}
          {formattingOpen && formattingData ? (
            <GraphFormattingBox
              rules={settings.formatting.rules}
              domain={{ label: formatDomainPillarLabel(domainKey), rules: domainRules, use: settings.useDomainRules }}
              keys={formattingData.keys}
              items={formattingData.items}
              ctx={formattingData.ctx}
              valuesOf={formattingValues}
              onApply={applyFormatting}
              onSelect={selectFormatted}
              onClose={closeFormatting}
            />
          ) : null}
          {customize ? (
            <GraphCustomizeBox
              nodes={customize.nodes}
              edges={customize.edges}
              nodeValues={customize.nodes.length ? nodeBoxValues(store.getNode(customize.nodes[0])) : null}
              edgeValues={customize.edges.length ? edgeBoxValues(store.getEdge(customize.edges[0])) : null}
              nodeLook={customize.nodes.length ? canvasRef.current?.lookOf?.('node', customize.nodes[0]) || null : null}
              edgeLook={customize.edges.length ? canvasRef.current?.lookOf?.('edge', customize.edges[0]) || null : null}
              onApply={applyCustomize}
              onClose={closeCustomize}
            />
          ) : null}
          <GraphOverlayDock>
            {/* The folded stack, top to bottom: Merged & Grouped, Pinned Evidence,
                Graph Alerts (analyst decision 2026-11-16). */}
            {overlays.combined && (combinedPanel.open || cardsLive) ? (
              <GraphCombinedPanel
                items={combinedCards}
                summary={combinedCards.length
                  ? [
                    combinedCards.filter((card) => card.kind === 'group').length && `${combinedCards.filter((card) => card.kind === 'group').length} grouped`,
                    combinedCards.filter((card) => card.kind === 'merged').length && `${combinedCards.filter((card) => card.kind === 'merged').length} merged`,
                  ].filter(Boolean).join(' · ')
                  : 'None in this graph'}
                size={store.getUi('combinedSize', null)}
                onResized={(size) => store.setUi('combinedSize', size)}
                collapsed={combinedPanel.collapsed}
                onToggleCollapsed={() => setCombinedPanel((current) => ({ ...current, collapsed: !current.collapsed }))}
                onFocus={focusCombined}
                // View-only: no Ungroup (owner, 2026-12-24: hide what cannot be used).
                onUngroup={readOnly ? undefined : (id) => runEditAction('ungroup', { id, selection: [id] })}
                showOnly={showOnlyFor('combined')}
                onRefresh={recheckCards}
                front={frontCard === 'combined'}
                onActivate={() => setFrontCard('combined')}
                escapeFolds={escapeFolds}
                onClose={() => setCombinedPanel((current) => ({ ...current, open: false }))}
              />
            ) : null}
            {overlays.pinned && (pinnedPanel.open || cardsLive) ? (
              <GraphPinnedPanel
                items={pinnedCards}
                elsewhere={pinned.length - pinnedHere.length}
                summary={pinnedHere.length ? `${pinnedHere.length} pinned in this graph` : 'None in this graph'}
                size={store.getUi('pinnedSize', null)}
                onResized={(size) => store.setUi('pinnedSize', size)}
                collapsed={pinnedPanel.collapsed}
                onToggleCollapsed={() => setPinnedPanel((current) => ({ ...current, collapsed: !current.collapsed }))}
                onFocus={focusPinnedCard}
                onUnpin={readOnly ? undefined : (item) => unpinEvidence([item])}
                onShowAll={showPinnedCards}
                showOnly={showOnlyFor('pinned')}
                onRefresh={recheckCards}
                front={frontCard === 'pinned'}
                onActivate={() => setFrontCard('pinned')}
                escapeFolds={escapeFolds}
                onClose={() => setPinnedPanel((current) => ({ ...current, open: false }))}
              />
            ) : null}
            {overlays.alerts && (alertsPanel.open || cardsLive) && !alertsAwaitScan ? (
              <GraphAlertsPanel
                alerts={describedAlerts}
                summary={alertText}
                showOnly={alertsPanel.scanning ? null : showOnlyFor('alerts')}
                emptyText={alertsEnabled ? undefined : 'Alert rules are turned off. Turn them on from the right-click menu: Alert Rules ▸ Enable Alert Rules.'}
                scanning={alertsPanel.scanning}
                nameKey={activeNameKey}
                nameKeys={alertNameKeys}
                onNameKey={setAlertNameKey}
                size={store.getUi('alertsSize', null)}
                onResized={(size) => store.setUi('alertsSize', size)}
                collapsed={alertsCollapsed}
                onToggleCollapsed={() => setAlertsCollapsed((value) => !value)}
                onFocus={focusAlert}
                onRescan={runAlertScan}
                canRescan={alertsEnabled}
                front={frontCard === 'alerts'}
                onActivate={() => setFrontCard('alerts')}
                escapeFolds={escapeFolds}
                onClose={() => setAlertsPanel({ open: false, scanning: false })}
              />
            ) : null}
          </GraphOverlayDock>
          {menu ? <GraphContextMenu menu={menu} onAction={runMenuAction} onClose={closeMenu} /> : null}
          {addEntity ? <GraphAddEntityBox onAdd={addEntityNode} onCancel={closeAddEntity} /> : null}
          {eventBox && eventTarget && !pickingEntities ? <GraphEventPopup key={`${eventBox.id}:${eventBox.round || 0}`} values={annotationBoxValues(eventTarget)} entities={eventEntities} startDraft={eventBox.draft || null} onPick={startEventPick} onOpen={() => openAttachment(eventTarget)} onSubmit={submitEventBox} onCancel={closeEventBox} /> : null}
          {propertyBox && propertyNode ? <GraphPropertyPopup key={propertyBox.seq} node={propertyNode} onAdd={addProperty} onClose={closePropertyBox} /> : null}
          {pickingEntities ? (
            <div className="graph_event_pick" role="status">
              <span>Click the entities this event involves: <strong>{pickedEntities.length} chosen</strong></span>
              <button type="button" className="graph_window_button is-compact" onClick={endEventPick}>Done</button>
            </div>
          ) : null}
          {areaBox ? <GraphAreaBox key={`${areaBox.mode}:${areaBox.ids?.[0] || ''}`} box={areaBox} onSubmit={submitAreaBox} onCancel={closeAreaBox} /> : null}
          {inlineEdit ? <GraphInlineEdit key={`${inlineEdit.kind}:${inlineEdit.id}`} edit={inlineEdit} onSave={saveInlineEdit} onClose={closeInlineEdit} /> : null}
          {snapPopup ? (
            <GraphSnapDialog
              purpose={snapPopup.purpose}
              candidates={snapPopup.candidates}
              initialCards={snapPopup.initialCards}
              maxCards={MAX_CARDS}
              cardsEnabled={cardsEnabled}
              compose={composeSnap}
              onSubmit={submitSnap}
              onCancel={closeSnap}
            />
          ) : null}
          {reportForm ? (
            <GraphReportDialog
              initial={reportForm}
              nameKeys={store.propertyKeys()}
              draftFor={reportDraft}
              kind="graph"
              companions={{ charts: reportCompanions().chartWindows.map((item) => item.title), tables: reportCompanions().tableWindows.map((item) => item.title) }}
              rangeCounts={reportCounts}
              onGenerate={generateReport}
              onCancel={() => setReportForm(null)}
            />
          ) : null}
          {dialog ? (
            <GraphDialog
              dialog={dialog}
              onCancel={closeDialog}
              onSubmit={(values) => {
                closeDialog();
                dialog.onSubmit(values);
              }}
            />
          ) : null}
          {timelinePeriod && hasData ? (
            <div className="graph_period_title" role="status" aria-label="Timeline period">{timelinePeriod}</div>
          ) : null}
          {overlay}
        </div>
        {hasData ? (
          <GraphTimeline
            graph={store.graph()}
            view={baseView}
            version={snapshot.version}
            filter={timeline}
            onChange={(next) => setTimeline((current) => ({ ...current, ...next }))}
            onPlayStep={focusPlayed}
            onPeriod={setTimelinePeriod}
          />
        ) : null}
      </div>
    </div>
  );
}
