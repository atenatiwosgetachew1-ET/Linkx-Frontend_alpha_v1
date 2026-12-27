// Drives the STR alert workflow (analysis-results-plan Phase 4; analyst
// decision 2026-11-19), whichever windows are open: the service's events
// become alerts and notices; Analyse starts a task and opens the alert's
// graph; Extract results gathers the graph, tables, charts and findings
// into a draft; Report back sends it and follows its delivery.
//
// The environment (notify, the workspace) is set by the workspace frame
// (useParentAlerts); the service is the mock or the Service's (alertService).

import { formatDomainPillarLabel } from '../../configuration/lib/configModel.js';
import {
  INTAKE, RESPONSE, alertNotice, analyseBlocker, canSendFeedback, feedbackPayload, feedbackSizeProblem, noticeTypesFor,
} from './alertModel.js';
import {
  getAlert, getAlertsSnapshot, logAlertEvent, patchAlert, setAlertBusy, setAlertDraft, setAlertPdfBusy, setAlertsLoad, setAlertsMode, upsertAlert,
} from './alertStore.js';
import {
  TASK_ORIGINS, TASK_STATUSES, createTask, finishTask, getTask, getTaskByServerId, linkServerTask, markTaskRunning, onTaskEnded, updateTask,
} from '../../tasks/lib/taskRegistry.js';
import { cacheEvidenceGraph, forgetEvidenceGraph, getCachedEvidenceGraph } from '../../reports/lib/evidenceGraphs.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import { forgetGraphForRestore, keepGraphForRestore } from '../../graph/lib/graphRestore.js';
import { buildGraphExport } from '../../graph/lib/graphFile.js';
import { getGraphState } from '../../graph/lib/graphLinkBus.js';
import { SNAPSHOT_DEFAULTS } from '../../graph/lib/snapshotOptions.js';
import { evidenceReportExtras, graphReportExtras } from '../../graph/report/reportExtras.js';
import { draftFindings, reportFacts, reportTimeline, reportDateTime, reportRangeOf, DEFAULT_MARKING, REPORT_RANGE_PRESETS } from '../../graph/report/graphReportModel.js';
import { downloadGraphReport, evidenceReportContext } from '../../graph/report/graphReportExport.js';
import { buildEvidencePayload, buildRelationshipPayload, fetchGraph } from '../../../services/graphApi.js';
import { getServiceRefusalCode, getServiceRefusalMessage } from '../../../services/apiErrors.js';

let env = {
  notify: () => {},
  openWindow: () => null,
  focusWindow: () => {},
  getWindows: () => [],
  onArrival: () => {},
  openReports: () => {},
  username: '',
  apiFetch: null,
  // alerts:read_all: may list all alerts and analyse any (H-4, H-9).
  supervisor: false,
};
let service = null;
let stopService = null;
let stopTaskWatch = null;
let alertScope = 'me'; // the list's assignee filter: 'me' | 'all'
const taskByAlert = new Map(); // alertId -> local task id

// What the list answered: the rows received and the Service's own count
// (alertService puts it on the rows as `total`; the samples have none).
const listedOf = (list) => (Array.isArray(list) && Number.isInteger(list.total) ? { listed: list.length, total: list.total } : { listed: null, total: null });

export const setAlertEnvironment = (next) => {
  env = { ...env, ...next };
};
export const getAlertService = () => service;

const announce = (type, alert, extra) => {
  const notice = alertNotice(type, alert, extra);
  logAlertEvent(alert.id, type, notice.title);
  env.notify({
    ...notice,
    source: alert.mock ? 'STR alerts (mock)' : 'STR alerts',
    action: { label: 'Open in Reports', onClick: () => env.openReports(alert.id) },
  });
  if (type === 'received' || type === 'assigned') env.onArrival(alert);
};

// The alert's Graph window (bound to it), if open.
export const alertGraphWindow = (alertId) => env.getWindows()
  .find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.metadata?.alert?.id ?? '') === String(alertId)) || null;

// The alert's graph (H-4, H-6): its analysis session's graph (read by the
// session id, as an analyst's own run), or once the run is saved as
// evidence the stored graph by trace id. The mock gives its graph with the
// run (cached by trace id).
const sessionGraphKey = (alert) => (alert?.sessionId ? `alert-session:${alert.sessionId}` : '');
const analysedStates = [RESPONSE.ANALYSED, RESPONSE.SENDING, RESPONSE.SENT, RESPONSE.ACKNOWLEDGED, RESPONSE.FAILED];
export const alertGraphData = (alert) => getCachedEvidenceGraph(alert?.traceId) || getCachedEvidenceGraph(sessionGraphKey(alert));
export const alertHasGraph = (alert) => Boolean(alert) && (Boolean(alertGraphData(alert))
  || (!alert.mock && ((alert.traceId && alert.hasGraph) || (alert.sessionId && analysedStates.includes(alert.response)))));

// The graph's data, from the cache or the Service. -> graph | null
export const ensureAlertGraph = async (alert) => {
  const cached = alertGraphData(alert);
  if (cached) return cached;
  if (!env.apiFetch || !alert || alert.mock) return null;
  const byTrace = Boolean(alert.traceId && alert.hasGraph);
  if (!byTrace && !alert.sessionId) return null;
  const graph = await fetchGraph(env.apiFetch, byTrace
    ? buildEvidencePayload(alert.traceId, { id: alert.reportId || alert.id, externalReferenceId: alert.reference })
    : buildRelationshipPayload(alert.sessionId, '*'));
  if (graph?.partial) throw new Error('The Service delivered only part of this alert\u2019s graph. Try again.');
  if (!graph?.nodes?.length && !graph?.edges?.length) return null;
  cacheEvidenceGraph(byTrace ? alert.traceId : sessionGraphKey(alert), graph);
  return graph;
};

// The alert's windows as the analyst left them, kept with the results when
// they are saved from them: the graph itself (its data edits, new nodes and
// positions), the Graph window's view settings, and each linked Table and
// Chart window with its own state.
// Not the search (owner, 2026-12-01): looking something up is no change.
const GRAPH_VIEW_KEYS = ['graphSettings', 'graphElementFilters'];
const keptWorkspace = (store, graphWindow, windows) => {
  const graph = store.graph();
  // Without the hand-style marks until the Service confirms the key (B-66).
  const file = buildGraphExport(store, { nodeIds: graph.nodes(), edgeIds: graph.edges() }, null, null, { handMarks: false });
  // Positions apart (setPositions); the nodes without them.
  const nodes = file.graphData.nodes.map((node) => {
    const rest = { ...node };
    delete rest.x;
    delete rest.y;
    return rest;
  });
  const placed = file.graphData.nodes.every((node) => Number.isFinite(node.x) && Number.isFinite(node.y));
  return {
    graph: {
      nodes,
      edges: file.graphData.edges,
      positions: placed ? file.graphData.nodes.map((node) => [node.id, { x: node.x, y: node.y }]) : null,
      runSettings: store.getRunSettings?.() || null,
    },
    view: Object.fromEntries(GRAPH_VIEW_KEYS.filter((key) => graphWindow.metadata?.[key] !== undefined).map((key) => [key, graphWindow.metadata[key]])),
    companions: windows
      .filter((item) => COMPANION_KEY[item.type] && String(item.metadata?.[COMPANION_KEY[item.type]] ?? '') === String(graphWindow.id))
      .map((item) => ({
        type: item.type,
        title: item.title,
        customTitle: item.customTitle || '',
        state: item.type === WORKSPACE_WINDOW_TYPES.TABLE ? { tableState: item.metadata?.tableState } : { chartState: item.metadata?.chartState },
      })),
  };
};

// Reopening the alert's graph: its kept linked windows follow once its
// Graph window exists. Meanwhile the results are not compared (the windows
// are still coming back as they were saved).
const restoring = new Set(); // alertIds
const restoreCompanions = async (alertId, companions) => {
  restoring.add(String(alertId));
  try {
    let graphWindow = null;
    for (let tries = 0; tries < 40 && !graphWindow; tries += 1) {
      await nextTick(50);
      graphWindow = alertGraphWindow(alertId);
    }
    if (!graphWindow) return;
    companions.forEach((item) => {
      env.openWindow(item.type, {
        title: item.title,
        ...(item.customTitle ? { customTitle: item.customTitle } : {}),
        metadata: { [COMPANION_KEY[item.type]]: graphWindow.id, ...item.state },
      });
    });
    await nextTick(300);
  } finally {
    restoring.delete(String(alertId));
  }
};

export const openAlertGraph = (alertId) => {
  const alert = getAlert(alertId);
  if (!alertHasGraph(alert)) return null;
  const existing = alertGraphWindow(alertId);
  if (existing) {
    env.focusWindow(existing.id);
    return existing.id;
  }
  const bound = { id: alert.id, reference: alert.reference };
  const title = `STR ${alert.reference || alert.id}`;
  // Saved to the results from its windows: the graph as it was saved, its
  // view settings and its linked windows come back with it.
  const kept = getAlertsSnapshot().drafts[String(alert.id)]?.workspace || null;
  const restore = kept?.graph?.nodes?.length ? `alert:${alert.id}` : '';
  if (restore) keepGraphForRestore(restore, kept.graph);
  const keptMetadata = kept ? { ...kept.view, ...(restore ? { graphRestore: restore } : {}) } : {};
  if (kept?.companions?.length) restoreCompanions(alert.id, kept.companions);
  // A new Graph window for the assignee, while the feedback is not sent:
  // a reminder that the windows' adjustments reach the results only when
  // saved.
  if (alert.mine && ![RESPONSE.SENDING, RESPONSE.SENT, RESPONSE.ACKNOWLEDGED].includes(alert.response)) {
    env.notify({
      title: 'Remember to save to the STR results',
      message: `What you adjust in ${alert.reference || 'the alert'}’s graph, and in the tables and charts linked to it, goes into the results only when saved: use the save icon beside Redo (or in the Table / Chart window) before reporting back.`,
      level: 'info',
      source: alert.mock ? 'STR alerts (mock)' : 'STR alerts',
    });
  }
  // Saved as evidence (or the mock's graph): the evidence graph by trace id.
  if (alert.traceId && (getCachedEvidenceGraph(alert.traceId) || alert.hasGraph)) {
    return env.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, {
      title: 'Graph',
      customTitle: title,
      metadata: {
        evidence: { traceId: alert.traceId, reportId: alert.reportId || alert.id, externalReferenceId: alert.reference, systemRules: Object.keys(alert.flags).filter((rule) => alert.flags[rule] > 0) },
        alert: bound,
        ...keptMetadata,
      },
    });
  }
  // The run's session, as the Tasks window opens a finished run's graph.
  return env.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, {
    title: 'Graph',
    customTitle: title,
    metadata: { graphLinkSource: alert.sessionId, graphLinkAction: 'Link Analysis', graphFinishedRun: true, alert: bound, ...keptMetadata },
  });
};

// After an alert record arrives (event, list, catch-up):
// - a run that is no longer Analysing at the Service ends "Analysing…" here
//   too, even when its end event was missed (alerts-B gap 4, 2026-12-25);
// - once the parent acknowledged the feedback, the heavy parts of its
//   results are let go (alerts-B gap 9, owner 2026-12-25).
const afterUpsert = (alert, previous) => {
  if (!alert) return;
  if (previous?.response === RESPONSE.ANALYSING && alert.response !== RESPONSE.ANALYSING
    && getAlertsSnapshot().busy[alert.id] === 'analysing') setAlertBusy(alert.id, null);
  if (alert.response === RESPONSE.ACKNOWLEDGED) releaseAlertResults(alert.id);
};

// The pictures, table rows and the kept copy of the graph of an alert whose
// feedback the parent acknowledged: dropped. What the screen shows of the
// sent results stays (the counts, the table and chart titles, the verdict
// and the texts). Its Download PDF is then no longer offered.
// Alerts of yours with results extracted in this page and not sent: lost on
// reload or sign-out (alerts-B, 2026-12-25; WorkspaceFrame warns).
export const countUnsentAlertResults = () => Object.entries(getAlertsSnapshot().drafts || {})
  .filter(([alertId, draft]) => draft?.extractedAt && !draft.released && canSendFeedback(getAlert(alertId))).length;

export const releaseAlertResults = (alertId) => {
  const draft = getAlertsSnapshot().drafts[String(alertId)];
  if (!draft || draft.released) return;
  if (draft.workspace) forgetGraphForRestore(`alert:${alertId}`);
  // The graph copy kept for the session's graph (not an evidence graph,
  // which Reports may still show).
  const alert = getAlert(alertId);
  if (alert && !alert.traceId) forgetEvidenceGraph(sessionGraphKey(alert));
  setAlertDraft(alertId, {
    released: true,
    graphImage: null,
    workspace: null,
    nameKeys: [],
    tables: (draft.tables || []).map((table) => ({ title: table.title, source: table.source, columns: [], rows: [], total: table.total })),
    charts: (draft.charts || []).map((chart) => ({ title: chart.title, level: chart.level, image: null })),
  });
};

const onEvent = (event) => {
  if (event?.type === 'upsert' && event.alert) {
    const { alert, previous } = upsertAlert(event.alert);
    afterUpsert(alert, previous);
    if (event.reason === 'seed') return;
    noticeTypesFor(previous, alert).forEach((type) => announce(type, alert));
    return;
  }
  // The socket came back (alerts-B gap 5, owner 2026-12-25): what changed
  // meanwhile is read again (the list for the current scope).
  if (event?.type === 'reconnected') {
    reloadAlerts(alertScope);
    return;
  }
  if (event?.type === 'analysis') {
    const alert = getAlert(event.alertId);
    const taskId = taskByAlert.get(String(event.alertId)) || getTaskByServerId(event.taskId)?.id || '';
    if (event.phase === 'progress') {
      if (taskId) updateTask(taskId, { log: [...(getTask(taskId)?.log || []), event.line] });
      return;
    }
    if (event.phase === 'completed') {
      // The mock hands its graph over; the Service's is read from the run's
      // session when the Graph window opens (H-4).
      if (event.graph && event.traceId) cacheEvidenceGraph(event.traceId, { data: {}, ...event.graph });
      if (taskId) {
        updateTask(taskId, { flags: event.flags || {}, ...(event.verdict ? { verdict: event.verdict } : {}) });
        finishTask(taskId, TASK_STATUSES.COMPLETED, { message: 'Link analysis finished.' });
      }
      setAlertBusy(event.alertId, null);
      // The graph opens only from Open graph (user decision 2026-11-26).
      if (alert) announce('analysis_completed', alert, { flags: event.flags });
      return;
    }
    if (event.phase === 'failed') {
      if (taskId) finishTask(taskId, TASK_STATUSES.FAILED, { message: event.message || 'The analysis failed.' });
      setAlertBusy(event.alertId, null);
      if (alert) announce('analysis_failed', alert, { message: event.message });
    }
  }
};

// Starts (or switches) the service; mode: 'off' | 'mock' | 'live'.
export const startAlertService = (nextService, { mode, userId = '', username = '', sub = '' } = {}) => {
  stopAlertService();
  setAlertsMode(mode || nextService?.kind || 'off', { userId, username, sub });
  if (!nextService) return;
  service = nextService;
  stopService = service.start(onEvent);
  // "Analysing…" ends with the run's task too, whichever way it ended (the
  // run's own event may be missed: alerts-B gap 4, owner 2026-12-25).
  stopTaskWatch = onTaskEnded((task) => {
    const alertId = [...taskByAlert.entries()].find(([, id]) => id === task.id)?.[0] || (task.alertId ? String(task.alertId) : '');
    if (alertId && getAlertsSnapshot().busy[alertId] === 'analysing') setAlertBusy(alertId, null);
  });
  // A summary of what is waiting, once (the seeded or listed alerts).
  if (service.list) setAlertsLoad({ loading: true, loadError: '' });
  Promise.resolve(service.list?.({ assignee: alertScope })).then((list) => {
    if (service !== nextService) return;
    if (nextService.list) setAlertsLoad({ loading: false, ...listedOf(list) });
    if (!Array.isArray(list)) return;
    list.forEach((raw) => { const { alert, previous } = upsertAlert(raw); afterUpsert(alert, previous); });
    // Awaiting analysis by the analyst (data complete; one still arriving is
    // announced when it completes). Analysed and Feedback failed alerts are
    // not counted: they need no analysis (alerts-A gap 6, 2026-12-25).
    const waiting = getAlertsSnapshot().alerts.filter((alert) => alert.mine && alert.intake === INTAKE.COMPLETE && alert.response === RESPONSE.AWAITING);
    if (waiting.length) {
      env.notify({
        title: `${waiting.length} STR ${waiting.length === 1 ? 'alert needs' : 'alerts need'} your analysis`,
        message: waiting.map((alert) => alert.reference || alert.title).join(', '),
        level: 'info',
        source: nextService.kind === 'mock' ? 'STR alerts (mock)' : 'STR alerts',
        action: { label: 'Open in Reports', onClick: () => env.openReports(waiting[0].id) },
      });
    }
  }).catch((error) => {
    // Shown on the Alert reports tab (with Retry), not as a notice.
    if (service === nextService) setAlertsLoad({ loading: false, loadError: getServiceRefusalMessage(error) || 'The alerts could not be loaded from the Service.' });
  });
};

// The list again, for 'me' or 'all' (alerts:read_all). -> { ok, message? }
export const reloadAlerts = async (assignee = alertScope) => {
  // Kept only once it loads: a refused 'all' is not remembered (2026-12-25).
  const previous = alertScope;
  alertScope = assignee === 'all' ? 'all' : 'me';
  if (!service?.list) return { ok: false };
  const asked = service;
  setAlertsLoad({ loading: true, loadError: '' });
  try {
    const list = await asked.list({ assignee: alertScope });
    if (service !== asked) return { ok: false };
    if (Array.isArray(list)) list.forEach((raw) => { const { alert, previous } = upsertAlert(raw); afterUpsert(alert, previous); });
    setAlertsLoad({ loading: false, ...listedOf(list) });
    return { ok: true };
  } catch (error) {
    const message = getServiceRefusalMessage(error) || 'The alerts could not be loaded from the Service.';
    if (service === asked) alertScope = previous;
    if (service === asked) setAlertsLoad({ loading: false, loadError: message });
    return { ok: false, message };
  }
};
export const getAlertScope = () => alertScope;

export const stopAlertService = () => {
  stopService?.();
  stopService = null;
  stopTaskWatch?.();
  stopTaskWatch = null;
  service = null;
  taskByAlert.clear();
};

/* ── 1 Analyse ───────────────────────────────────────────────────────── */
export const runAlertAnalysis = async (alertId) => {
  const alert = getAlert(alertId);
  const blocker = analyseBlocker(alert, { supervisor: env.supervisor });
  if (!service || blocker) return { ok: false, message: blocker || 'The alert service is not running.' };
  setAlertBusy(alertId, 'analysing');
  try {
    const result = await service.startAnalysis(alertId);
    const sessionId = String(result?.source_session_id || '');
    const taskId = createTask({
      origin: TASK_ORIGINS.PARENT,
      title: 'STR link analysis',
      action: 'Link Analysis',
      input: `${alert.reference || alert.id} · ${alert.subject || alert.title}`,
      mode: 'alert',
      windowTitle: alert.reference || `Alert ${alert.id}`,
      sourceSessionId: sessionId,
      alertId: alert.id,
      externalReferenceId: alert.reference,
    });
    markTaskRunning(taskId);
    taskByAlert.set(String(alertId), taskId);
    // The run's task on the Service (H-2): its verdict and lifecycle.
    if (result?.task?.task_id) linkServerTask(taskId, result.task.task_id);
    if (result?.alert) upsertAlert(result.alert);
    if (sessionId && !getAlert(alertId)?.sessionId) patchAlert(alertId, { session_id: sessionId });
    announce('analysis_started', getAlert(alertId) || alert);
    return { ok: true, taskId };
  } catch (error) {
    setAlertBusy(alertId, null);
    const message = getServiceRefusalMessage(error) || error?.message || 'The analysis could not start.';
    announce('analysis_refused', alert, { message });
    return { ok: false, message };
  }
};
// The alert's run in Tasks: started here, or known from the Service.
export const alertTaskId = (alertId) => taskByAlert.get(String(alertId)) || getTaskByServerId(getAlert(alertId)?.taskId)?.id || '';

/* ── 2 Extract results ───────────────────────────────────────────────── */
export const ASSIGNEE_ONLY = 'Only the analyst the alert is assigned to can work on it.';
// The STR alert a Graph, Table or Chart window works for: the Graph window
// bound to the alert, or a Table / Chart window linked to it ('' if none).
const COMPANION_KEY = { [WORKSPACE_WINDOW_TYPES.TABLE]: 'tableGraph', [WORKSPACE_WINDOW_TYPES.CHART]: 'chartGraph' };
export const alertIdForWindow = (windowItem, windows = env.getWindows()) => {
  if (!windowItem) return '';
  if (windowItem.type === WORKSPACE_WINDOW_TYPES.GRAPH) return String(windowItem.metadata?.alert?.id ?? '');
  const key = COMPANION_KEY[windowItem.type];
  const graphId = key ? windowItem.metadata?.[key] : null;
  if (!graphId) return '';
  const graphWindow = windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.id) === String(graphId));
  return String(graphWindow?.metadata?.alert?.id ?? '');
};

// What the extraction reads, as one string, to tell when the results are
// out of date: the alert's graph data, what its Graph window draws, and
// each linked Table / Chart window's own state. The selection counts only
// when a linked window shows the selected items. Without the alert's
// Graph window: 'defaults' (the results came from the default tables and
// the automatic charts).
export const alertResultsSignature = (alertId, windows = env.getWindows()) => {
  const graphWindow = windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.metadata?.alert?.id ?? '') === String(alertId));
  if (!graphWindow || !hasGraphStore(graphWindow.id)) return 'defaults';
  const snapshot = getGraphStore(graphWindow.id).getSnapshot();
  const link = getGraphState(graphWindow.id);
  const companions = windows
    .filter((item) => COMPANION_KEY[item.type] && String(item.metadata?.[COMPANION_KEY[item.type]] ?? '') === String(graphWindow.id))
    .map((item) => [item.type, item.id, item.title, item.metadata?.tableState ?? item.metadata?.chartState ?? null]);
  const bySelection = companions.some(([, , , state]) => state?.scope === 'selected');
  return JSON.stringify([
    snapshot.dataVersion,
    link.nodeIds.length, link.edgeIds.length, link.weightKey || '', link.timeKey || '', link.timeSlice || '',
    bySelection ? [link.selection.nodes, link.selection.edges] : null,
    companions,
  ]);
};

// Closing an STR alert's Graph window, or a Table / Chart window linked to
// it, asks first while its results are not saved: for the assignee, once
// the analysis has run and until the feedback is sent, when the results
// were never extracted or the windows changed since. -> { reference, never }
// or null (close without asking).
export const alertCloseWarning = (windowItem, windows = env.getWindows()) => {
  const alertId = alertIdForWindow(windowItem, windows);
  const alert = alertId ? getAlert(alertId) : null;
  if (!alert || !alert.mine || ![RESPONSE.ANALYSED, RESPONSE.FAILED].includes(alert.response)) return null;
  const draft = getAlertsSnapshot().drafts[String(alertId)];
  if (!draft?.extractedAt) return { reference: alert.reference || alert.title || 'the alert', never: true };
  if (!alertResultsStale(alertId, windows)) return null;
  return { reference: alert.reference || alert.title || 'the alert', never: false };
};

// Out of date: the alert's open windows changed since the results were
// saved. With none of them open, the results stand as saved (closing a
// window changes nothing in them). A Graph window opened after the save is
// compared with how it first showed once loaded (its baseline), not with
// the window that was closed.
const baselines = new Map(); // alertId -> { graphId, signature }
export const alertResultsStale = (alertId, windows = env.getWindows()) => {
  const draft = getAlertsSnapshot().drafts[String(alertId)];
  if (!draft?.extractedAt || draft.signature === undefined) return false;
  const graphWindow = windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.metadata?.alert?.id ?? '') === String(alertId));
  if (!graphWindow || restoring.has(String(alertId))) return false;
  const current = alertResultsSignature(alertId, windows);
  if (draft.signatureWindow === graphWindow.id) return current !== draft.signature;
  if (!hasGraphStore(graphWindow.id) || getGraphStore(graphWindow.id).getStatus().state !== 'ready') return false;
  const base = baselines.get(String(alertId));
  if (!base || base.graphId !== graphWindow.id) {
    baselines.set(String(alertId), { graphId: graphWindow.id, signature: current });
    return false;
  }
  return current !== base.signature;
};

// Save to STR results (the windows' toolbars): the extraction again, from
// the windows as they are now; what the analyst chose and typed stays.
export const saveAlertResults = async (alertId) => {
  const alert = getAlert(alertId);
  const result = await extractAlertResults(alertId);
  if (!result.ok) return result;
  logAlertEvent(alertId, 'saved', 'Results saved from the alert’s windows (modified)');
  return { ok: true, message: `Saved to ${alert?.reference || 'the alert'}’s results.` };
};

// From the alert's Graph window and its linked Table and Chart windows when
// open (what the analyst built), else from the alert's graph with the
// default tables and the automatic charts. Keeps what the analyst typed.
// fresh (Extract again): always from the alert's graph and the defaults;
// results saved from the windows (Modified) and the windows kept with them
// are dropped.
export const extractAlertResults = async (alertId, { fresh = false } = {}) => {
  const alert = getAlert(alertId);
  if (!alert) return { ok: false, message: 'No alert.' };
  // Only the assignee works on the results (alerts-A gap 5, owner
  // 2026-12-25); the screen hides the action for anyone else.
  if (!alert.mine) return { ok: false, message: ASSIGNEE_ONLY };
  setAlertBusy(alertId, 'extracting');
  try {
    const windows = env.getWindows();
    // What was read (and from which Graph window), to tell later when the
    // results are out of date.
    const signature = alertResultsSignature(alertId, windows);
    const signatureWindow = fresh ? '' : alertGraphWindow(alertId)?.id || '';
    baselines.delete(String(alertId));
    const graphWindow = fresh ? null : alertGraphWindow(alertId);
    let store;
    let extras;
    let view;
    let source;
    let workspace = null;
    // What the alert's Graph window draws, for a picture that is its own.
    let drawn = null;
    if (graphWindow && hasGraphStore(graphWindow.id)) {
      store = getGraphStore(graphWindow.id);
      // Only a graph that loaded in full is extracted.
      const { state: loadState, partial } = store.getStatus();
      if (loadState === 'loading' || loadState === 'queued') return { ok: false, message: 'The alert’s graph is still loading. Extract the results when it has finished.' };
      if (loadState === 'error' || partial) return { ok: false, message: 'The alert’s graph did not load in full. Load it again in its Graph window first.' };
      if (!store.getSnapshot().nodes) return { ok: false, message: 'The alert’s Graph window holds no graph. Load it first.' };
      const published = getGraphState(graphWindow.id);
      const whole = { nodeIds: store.graph().nodes(), edgeIds: store.graph().edges() };
      extras = await graphReportExtras({
        store,
        link: published,
        // Without windows of the analyst's: the default tables and charts,
        // over the whole graph (never the window's first entities only).
        fallback: whole,
        chartWindows: windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART && item.metadata?.chartGraph === graphWindow.id),
        tableWindows: windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.TABLE && item.metadata?.tableGraph === graphWindow.id),
      });
      // The counts and findings describe the alert's graph, not how much of
      // it the window happens to draw.
      view = whole;
      source = `${graphWindow.customTitle || graphWindow.title} (the alert’s Graph window) and its linked windows`;
      workspace = keptWorkspace(store, graphWindow, windows);
      drawn = published.live && published.nodeIds.length ? { nodeIds: published.nodeIds, edgeIds: published.edgeIds } : null;
    } else {
      const graphData = await ensureAlertGraph(alert).catch((error) => ({ failed: error?.message || 'The alert\u2019s graph could not be loaded.' }));
      if (graphData?.failed) return { ok: false, message: graphData.failed };
      if (!graphData) return { ok: false, message: 'Run the analysis first: the alert has no graph yet.' };
      store = evidenceReportContext({ graphData, evidence: { traceId: alert.traceId || sessionGraphKey(alert), reportId: alert.reportId || alert.id, externalReferenceId: alert.reference } }).store;
      extras = await evidenceReportExtras({ store });
      view = { nodeIds: store.graph().nodes(), edgeIds: store.graph().edges() };
      source = 'the alert’s graph (no Graph window open): default tables and the automatic charts';
    }
    const graph = store.graph();
    const facts = reportFacts(graph, view, { markers: store.getMarkers() });
    const findings = draftFindings({ graph, facts, timeline: reportTimeline(graph, view) }).join('\n');
    // The drawing library is loaded when a picture is first wanted (F-018).
    const graphImage = await import('../../graph/lib/offscreenSnapshot.js').then(({ renderOffscreenSnapshot }) => renderOffscreenSnapshot(store, { ...SNAPSHOT_DEFAULTS, drawn })).catch(() => null);
    const current = getAlertsSnapshot().drafts[String(alertId)] || {};
    const flagged = Object.values(alert.flags).some((count) => count > 0);
    setAlertDraft(alertId, {
      extractedAt: Date.now(),
      signature,
      signatureWindow,
      // Saved from the alert's windows: the results hold the analyst's
      // adjustments (marked Modified), and the windows as they were are
      // kept to be opened again. From the defaults: what was kept stays.
      modified: fresh ? false : Boolean(workspace) || Boolean(current.modified),
      workspace: fresh ? null : workspace || current.workspace || null,
      source,
      // For the PDF's options (Identify entities by).
      nameKeys: store.propertyKeys().slice(0, 200),
      graphImage: graphImage || null,
      counts: { nodes: facts.nodeIds.length, links: facts.edgeIds.length },
      tables: extras.tables,
      charts: extras.measures.flatMap((set) => set.cells),
      chartsSkipped: extras.measures.flatMap((set) => set.skipped || []),
      flags: alert.flags,
      // What the analyst typed stays; the drafted findings follow the graph
      // until they are edited.
      findings: current.findingsEdited ? current.findings : findings,
      findingsEdited: Boolean(current.findingsEdited),
      comments: current.comments || '',
      // Flags, else the Service's own verdict; with neither, the analyst
      // chooses ("clean" is never assumed). What they chose stays.
      verdict: current.verdictEdited ? current.verdict : flagged ? 'suspicious' : alert.verdict || '',
      verdictEdited: Boolean(current.verdictEdited),
      // The verdict the system set (marked Auto; changing it asks first).
      systemVerdict: flagged ? 'suspicious' : alert.verdict || '',
      include: current.include || { graph: true, table: true, charts: true },
    });
    if (fresh && current.modified) {
      forgetGraphForRestore(`alert:${alertId}`);
      logAlertEvent(alertId, 'extracted', 'Results extracted again from the alert’s graph; the modified results were dropped');
    } else {
      logAlertEvent(alertId, 'extracted', 'Results extracted');
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error?.message || 'The results could not be extracted.' };
  } finally {
    setAlertBusy(alertId, null);
  }
};

// The extracted results' Table / Chart windows (Extracted results popup ▸
// Open): the alert's Graph window's linked one, focused when open, else a
// new one linked to it, as the Graph window's own Open as table / chart.
// Without the alert's Graph window open, it opens first and the companion
// follows once the window exists. kind: 'table' | 'chart'.
const COMPANION = {
  table: { type: WORKSPACE_WINDOW_TYPES.TABLE, key: 'tableGraph', title: 'Table' },
  chart: { type: WORKSPACE_WINDOW_TYPES.CHART, key: 'chartGraph', title: 'Chart' },
};
const nextTick = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

export const openAlertCompanion = async (alertId, kind) => {
  const spec = COMPANION[kind];
  const alert = getAlert(alertId);
  if (!spec || !alert) return { ok: false, message: 'No alert.' };
  if (!alertHasGraph(alert)) return { ok: false, message: 'Run the analysis first: the alert has no graph yet.' };
  let graphWindow = alertGraphWindow(alertId);
  if (!graphWindow) {
    openAlertGraph(alertId);
    for (let tries = 0; tries < 40 && !graphWindow; tries += 1) {
      await nextTick(50);
      graphWindow = alertGraphWindow(alertId);
    }
    if (!graphWindow) return { ok: false, message: 'The alert’s Graph window did not open.' };
  }
  const existing = env.getWindows().find((item) => item.type === spec.type && item.metadata?.[spec.key] === graphWindow.id);
  if (existing) env.focusWindow(existing.id);
  else env.openWindow(spec.type, { title: spec.title, metadata: { [spec.key]: graphWindow.id } });
  return { ok: true };
};

/* ── 3 Report back ───────────────────────────────────────────────────── */
export const feedbackBlocker = (alert, draft) => {
  // A report without an alert_id never shows the steps: one text for both.
  if (!alert?.isAlert) return 'No alert.';
  if (!alert.mine) return 'Only the assignee can send the feedback.';
  if (!canSendFeedback(alert)) return alert.response === RESPONSE.ANALYSING ? 'The analysis is still running.' : 'Run the analysis first.';
  if (!draft?.extractedAt) return 'Extract the results first.';
  if (!draft.verdict) return 'Choose a verdict.';
  if (!String(draft.findings || '').trim() && !String(draft.comments || '').trim()) return 'Write the findings or a comment.';
  return '';
};

export const sendAlertFeedback = async (alertId) => {
  const alert = getAlert(alertId);
  const draft = getAlertsSnapshot().drafts[String(alertId)];
  const blocker = feedbackBlocker(alert, draft);
  if (!service || blocker) return { ok: false, message: blocker || 'The alert service is not running.' };
  const payload = feedbackPayload(alert, draft);
  const tooLarge = feedbackSizeProblem(payload);
  if (tooLarge) return { ok: false, message: tooLarge };
  const before = alert.response;
  setAlertBusy(alertId, 'sending');
  patchAlert(alertId, { response_status: RESPONSE.SENDING });
  try {
    const result = await service.sendFeedback(alertId, payload);
    if (result?.alert) onEvent({ type: 'upsert', alert: result.alert, reason: 'feedback' });
    // The same feedback was delivered before: nothing was sent again.
    if (result?.outcome === 'already_sent') return { ok: true, message: 'This feedback was already delivered; nothing was sent again.' };
    // External access is off (B-61): the Service keeps the feedback and sends
    // it once access is back on (202 held); the alert carries its note.
    if (result?.outcome === 'held') return { ok: true, message: 'External access is turned off; the feedback is sent when it is turned back on.' };
    return { ok: true };
  } catch (error) {
    const code = getServiceRefusalCode(error);
    const retrying = error?.data?.retrying === true;
    // The Service's record of the failure (502 delivery_failed carries it).
    if (error?.data?.alert && typeof error.data.alert === 'object') {
      const message = `${getServiceRefusalMessage(error) || 'The feedback could not be sent.'}${retrying ? ' The Service keeps retrying automatically; Retry sends it now.' : ''}`;
      onEvent({ type: 'upsert', alert: error.data.alert, reason: 'feedback' });
      return { ok: false, message };
    }
    // An error the Service did not name (no code: the connection, 401, 404,
    // 413, 500…) says nothing of the delivery: the alert is not marked
    // Feedback failed and stays sendable (alerts-B gap 1, owner 2026-12-25).
    if (!code) {
      if (getAlert(alertId)?.response === RESPONSE.SENDING) patchAlert(alertId, { response_status: before });
      const message = unconfirmedFeedbackMessage(error);
      logAlertEvent(alertId, 'feedback_unconfirmed', 'Feedback not confirmed');
      env.notify({ title: 'STR feedback not confirmed', message: `${alert.reference || alert.title}: ${message}`, level: 'warning', source: alert.mock ? 'STR alerts (mock)' : 'STR alerts', action: { label: 'Open in Reports', onClick: () => env.openReports(alert.id) } });
      return { ok: false, message };
    }
    const message = `${getServiceRefusalMessage(error) || 'The feedback could not be sent.'}${retrying ? ' The Service keeps retrying automatically; Retry sends it now.' : ''}`;
    if (getAlert(alertId)?.response === RESPONSE.SENDING) {
      // A refusal the Service names: its delivery failing marks Feedback
      // failed with its text; any other (reassigned, stale_task,
      // task_expired…) leaves the alert as it was.
      const delivery = code === 'delivery_failed' || code === 'feedback_not_configured';
      if (delivery) {
        const failed = patchAlert(alertId, { response_status: RESPONSE.FAILED, response_note: message });
        if (failed) announce('feedback_failed', failed, { message });
      } else {
        patchAlert(alertId, { response_status: before });
      }
    }
    return { ok: false, message };
  } finally {
    setAlertBusy(alertId, null);
  }
};

// Why an unnamed error leaves the feedback unconfirmed: 413 and 429 say
// what to do; the rest say that it may not have arrived.
const unconfirmedFeedbackMessage = (error) => {
  const status = error?.status === undefined || error?.status === null ? null : Number(error.status);
  if (status === 413) return 'The feedback is too large for the Service to take (10 MB at most). Leave out the charts or the graph picture, then send it again.';
  if (status === 429) {
    const wait = Number(error?.data?.retry_after) || 0;
    return `The Service is taking too many requests. Wait ${wait ? `${wait} seconds` : 'a moment'}, then send it again.`;
  }
  const reason = status === 0 ? 'the Service could not be reached'
    : status === 401 ? 'the sign-in was not accepted'
      : status === 404 ? 'the Service did not find the alert'
        : status >= 500 ? `the Service answered with an error (${status})`
          : status ? `the Service answered ${status}` : 'no answer came';
  return `The feedback was not confirmed: ${reason}. It may not have reached the parent service. Try again.`;
};

// Why Download PDF is no longer offered once the results were let go.
export const RELEASED_NOTE = 'The parent service acknowledged the feedback; its pictures and tables are no longer kept in this page, so the PDF cannot be made here.';

// The feedback PDF's options as kept with the draft, with their defaults.
export const alertPdfOptions = (draft) => ({
  range: REPORT_RANGE_PRESETS[draft?.pdf?.range] ? draft.pdf.range : 'standard',
  nameKey: (draft?.nameKeys || []).includes(draft?.pdf?.nameKey) ? draft.pdf.nameKey : '',
});

// The feedback as a PDF (the NBE report frame, kind "STR Feedback Report").
// One PDF at a time per alert (alerts-A gap 2, 2026-12-25): a second click
// while one is drawn does nothing.
export const downloadAlertFeedbackPdf = async (alertId) => {
  const key = String(alertId);
  if (getAlertsSnapshot().pdf?.[key]) return { ok: false };
  setAlertPdfBusy(key, true);
  try {
    return await drawAlertFeedbackPdf(alertId);
  } catch (error) {
    const alert = getAlert(alertId);
    const message = `The PDF could not be made: ${String(error?.message || 'try again').replace(/\.$/, '')}.`;
    env.notify({ title: 'STR feedback PDF not made', message: `${alert?.reference || alert?.title || 'The alert'}: ${message}`, level: 'error', source: alert?.mock ? 'STR alerts (mock)' : 'STR alerts' });
    return { ok: false, message };
  } finally {
    setAlertPdfBusy(key, false);
  }
};
const drawAlertFeedbackPdf = async (alertId) => {
  const alert = getAlert(alertId);
  const draft = getAlertsSnapshot().drafts[String(alertId)];
  if (!alert || !draft?.extractedAt) return { ok: false, message: 'Extract the results first.' };
  if (draft.released) return { ok: false, message: RELEASED_NOTE };
  // Modified results: every section follows the graph as the analyst saved
  // it from the alert's windows (the same graph the picture, tables and
  // charts were drawn from), not the alert's graph as first analysed.
  const kept = draft?.modified && draft.workspace?.graph?.nodes?.length ? draft.workspace.graph : null;
  // A graph that cannot be read is said as such, not as results missing.
  const graphData = kept ? { nodes: kept.nodes, edges: kept.edges } : await ensureAlertGraph(alert).catch(() => null);
  if (!graphData) return { ok: false, message: 'The alert’s graph could not be loaded.' };
  const rules = Object.keys(alert.flags).filter((rule) => alert.flags[rule] > 0);
  const context = evidenceReportContext({ graphData, evidence: { traceId: alert.traceId || sessionGraphKey(alert), reportId: alert.reportId || alert.id, externalReferenceId: alert.reference, systemRules: rules } });
  const verdict = { suspicious: 'Suspicious', clean: 'Clean', undetermined: 'Undetermined' }[draft.verdict] || '—';
  // The PDF's options (Report back ▸ Options): how long, and what entities
  // are named by. The feedback sent to the parent is not changed by them.
  const { range, nameKey } = alertPdfOptions(draft);
  await downloadGraphReport({
    // The run's own settings, whichever way its graph was read.
    input: { ...context.input(nameKey), kind: 'alert', resultsModified: Boolean(draft.modified), ...(alert.settingsUsed ? { runSettings: [{ id: alert.taskId, settings: alert.settingsUsed }] } : {}) },
    domain: alert.settingsUsed?.domain ? formatDomainPillarLabel(alert.settingsUsed.domain) : '',
    values: {
      title: `STR Feedback · ${alert.reference || alert.id}`,
      caseId: alert.reference,
      reference: alert.reference || alert.id,
      dateTime: reportDateTime(),
      analyst: env.username,
      systemRule: rules.join(', '),
      graphAlert: 'Not applied (STR alert)',
      purpose: alert.reason || alert.subject,
      findings: draft.findings,
      assessment: `Verdict: ${verdict}.${draft.comments ? `\n${draft.comments}` : ''}`,
      actions: '',
      marking: DEFAULT_MARKING,
      nameKey,
      range: reportRangeOf(range),
    },
    snapshot: draft.include?.graph ? draft.graphImage : null,
    measures: draft.include?.charts && draft.charts?.length ? [{ title: 'Extracted charts', source: `The charts extracted from ${draft.source}.`, cells: draft.charts, skipped: draft.chartsSkipped || [] }] : null,
    tables: draft.include?.table ? draft.tables || [] : [],
  });
  return { ok: true };
};

// Development controls of the mock (Reports ▸ Alert reports).
export const simulateAlert = (kind, alertId) => {
  if (service?.kind !== 'mock') return null;
  if (kind === 'new') return service.simulate.newAlert();
  if (kind === 'reassign' && alertId) return service.simulate.reassign(alertId);
  return null;
};
