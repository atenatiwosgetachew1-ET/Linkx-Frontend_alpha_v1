// Evidence versions (B-53, owner's decisions 2026-11-27): Service evidence
// is changed the way STR results are. An evidence Graph window (opened from
// Reports ▸ Service evidence, or from the parent) is tied to its evidence:
// what is changed in it counts only once saved ("Save to evidence", the icon
// beside Redo), as a new version; the original and every version stay on the
// Service. Reset graph ▸ Back to the original evidence draws version 0, saved
// the same way. Closing or leaving unsaved asks first.
// "Changed" is the STR rule: the graph's data, or the window's view settings
// (formatting, filters, search), since it loaded or was last saved.
import { useSyncExternalStore } from 'react';

import {
  ARCHIVED_ORIGINAL_MESSAGE, DEFAULT_LIMITS, EVIDENCE_EDIT_PERMISSION, buildEvidenceVersionPayload, fetchEvidenceVersions,
  isGraphArchived, isOriginalArchived, isVersionsRouteMissing, readVersionDrawing, runSettingsBody, saveEvidenceVersion, versionConflictOf, versionTooLargeMessage,
} from '../../../services/evidenceVersionsApi.js';
import { fetchGraph } from '../../../services/graphApi.js';
import { getServiceRefusalMessage } from '../../../services/apiErrors.js';
import { buildGraphExport } from '../../graph/lib/graphFile.js';
import { keepGraphForRestore } from '../../graph/lib/graphRestore.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import { cacheEvidenceGraph } from './evidenceGraphs.js';
import { analystWorkSignature, collectAnalystWork, hasAnalystWork } from '../../graph/lib/analystWork.js';

export { EVIDENCE_EDIT_PERMISSION };

// What of the Graph window's view counts as a change and is saved with a
// version. Not the search (owner, 2026-12-01): looking something up changes
// nothing; an older version that kept one still opens with it.
const VIEW_KEYS = ['graphSettings', 'graphElementFilters'];

// records: { [evidenceId]: { state: loading | ready | missing | error, currentVersion, versions } }
// windows: { [windowId]: { evidenceId, baseVersion, baseline, reverted, saving, conflict } }
let state = { records: {}, windows: {} };
const listeners = new Set();
const emit = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};
const setRecord = (id, patch) => emit({ records: { ...state.records, [String(id)]: { ...(state.records[String(id)] || {}), ...patch } } });
const setWindow = (windowId, patch) => {
  const windows = { ...state.windows };
  if (patch === null) delete windows[windowId];
  else windows[windowId] = { ...(windows[windowId] || {}), ...patch };
  emit({ windows });
};

export const getEvidenceVersionsSnapshot = () => state;
export const subscribeEvidenceVersions = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useEvidenceVersions = () => useSyncExternalStore(subscribeEvidenceVersions, getEvidenceVersionsSnapshot, getEvidenceVersionsSnapshot);

/* ── Which windows ─────────────────────────────────────────────────── */

// The Service evidence a Graph window is tied to, or '' (System reports and
// STR alerts' graphs are not versioned here: an alert's has its own save).
export const versionedEvidenceId = (windowItem) => {
  const evidence = windowItem?.metadata?.evidence;
  if (!evidence?.versioned || windowItem.metadata?.alert || !evidence.traceId) return '';
  return String(evidence.reportId ?? '');
};

// What the window shows now, to tell a change.
export const evidenceSignature = (windowItem) => {
  if (!hasGraphStore(windowItem.id)) return '';
  const store = getGraphStore(windowItem.id);
  const { dataVersion } = store.getSnapshot();
  // A pin or a saved view on this graph is a change too (B-66).
  return JSON.stringify([dataVersion, ...VIEW_KEYS.map((key) => windowItem.metadata?.[key] ?? null), analystWorkSignature(store.graph())]);
};

/* ── The versions of one evidence ──────────────────────────────────── */

export const loadEvidenceVersions = async (apiFetch, evidenceId, { force = false } = {}) => {
  const id = String(evidenceId || '');
  if (!id || !apiFetch) return null;
  const current = state.records[id];
  if (!force && current && current.state !== 'error') return current;
  setRecord(id, { state: current?.state === 'ready' ? 'ready' : 'loading' });
  try {
    const { currentVersion, versions, limits } = await fetchEvidenceVersions(apiFetch, id);
    setRecord(id, { state: 'ready', currentVersion, versions, limits });
  } catch (error) {
    setRecord(id, { state: isVersionsRouteMissing(error) ? 'missing' : 'error', message: getServiceRefusalMessage(error) || '' });
  }
  return state.records[id];
};

// The current version of Service evidence (B-53): the Service's list, or
// what was saved here since. -> { version, modified }
export const evidenceVersionOf = (record, snapshot) => {
  const kept = snapshot?.records?.[String(record?.id ?? '')];
  if (kept?.state === 'ready') {
    const latest = kept.versions?.find((item) => item.version === kept.currentVersion);
    return { version: kept.currentVersion, modified: kept.currentVersion > 0 && latest?.kind !== 'reverted' };
  }
  return { version: record?.currentVersion || 0, modified: Boolean(record?.modified) };
};

// Opening an evidence graph (Reports, or from the parent): a saved version
// comes back as it was saved, the way an STR alert's saved results do: its
// positions (drawn again through graphRestore) and the window's view
// settings. graph: what fetchGraph returned (or the cache). -> metadata
export const evidenceOpenMetadata = (traceId, graph) => {
  const drawing = readVersionDrawing(graph?.data);
  if (!drawing || !traceId) return {};
  const key = drawing.positions ? `evidence:${traceId}:${drawing.version}` : '';
  if (key) keepGraphForRestore(key, { nodes: graph.nodes, edges: graph.edges, positions: drawing.positions, runSettings: drawing.runSettings || graph.runSettings || null });
  // The version's pins and saved views wait in the window's metadata until
  // its graph is drawn (GraphWindowBody applies them once).
  const { analyst, ...view } = drawing.view;
  return { ...view, ...(analyst ? { graphAnalystWork: analyst } : {}), ...(key ? { graphRestore: key } : {}) };
};

/* ── A window tied to evidence ─────────────────────────────────────── */

// Its graph has loaded (or was drawn again): what it is now counts as saved.
export const settleEvidenceWindow = (windowItem) => {
  const evidenceId = versionedEvidenceId(windowItem);
  const record = state.records[evidenceId];
  if (!evidenceId || record?.state !== 'ready' || state.windows[windowItem.id]?.baseline) return;
  setWindow(windowItem.id, { evidenceId, baseVersion: record.currentVersion, baseline: evidenceSignature(windowItem), reverted: null, saving: false, conflict: null });
};

// -> null (not tied, or versions not offered) | { evidenceId, record, dirty, saving, conflict, reverted, baseVersion }
export const evidenceWindowState = (windowItem, snapshot = state) => {
  const evidenceId = versionedEvidenceId(windowItem);
  const record = evidenceId ? snapshot.records[evidenceId] : null;
  if (!record || record.state !== 'ready') return null;
  const tied = snapshot.windows[windowItem.id];
  const signature = tied?.baseline ? evidenceSignature(windowItem) : '';
  return {
    evidenceId,
    record,
    baseVersion: tied?.baseVersion ?? record.currentVersion,
    dirty: Boolean(tied?.baseline) && (signature !== tied.baseline || Boolean(tied.reverted)),
    revertedOnly: Boolean(tied?.reverted) && signature === tied.reverted,
    saving: Boolean(tied?.saving),
    conflict: tied?.conflict || null,
  };
};

// What the window shows now counts as saved (after a version's pins and
// saved views were put on the device, which is no change by the analyst).
export const rebaseEvidenceWindow = (windowItem) => {
  if (state.windows[windowItem.id]?.baseline) setWindow(windowItem.id, { baseline: evidenceSignature(windowItem) });
};

// Closing it unsaved: asked first. -> { reference } | null
export const evidenceCloseWarning = (windowItem) => {
  const current = evidenceWindowState(windowItem);
  if (!current?.dirty) return null;
  return { reference: windowItem.metadata?.evidence?.externalReferenceId || current.evidenceId };
};
export const unsavedEvidenceCount = (windows = []) => windows.filter((item) => evidenceWindowState(item)?.dirty).length;

export const forgetEvidenceWindow = (windowId) => {
  if (state.windows[windowId]) setWindow(windowId, null);
};

// Sign-out: nothing is kept.
export const resetEvidenceVersions = () => emit({ records: {}, windows: {} });

/* ── Saving ────────────────────────────────────────────────────────── */

// Also what a graph saved to My graphs carries (B-67): the same body.
export const versionGraphOf = (windowItem) => {
  const store = getGraphStore(windowItem.id);
  const graph = store.graph();
  // With the hand-style marks (`__customized`): the Service keeps a node as
  // sent (B-66, answered 2026-12-03).
  const file = buildGraphExport(store, { nodeIds: graph.nodes(), edgeIds: graph.edges() });
  const work = collectAnalystWork(graph);
  const placed = file.graphData.nodes.every((node) => Number.isFinite(node.x) && Number.isFinite(node.y));
  const nodes = file.graphData.nodes.map((node) => {
    const rest = { ...node };
    delete rest.x;
    delete rest.y;
    return rest;
  });
  return {
    nodes,
    edges: file.graphData.edges,
    positions: placed ? file.graphData.nodes.map((node) => [node.id, { x: node.x, y: node.y }]) : null,
    runSettings: store.getRunSettings?.() || null,
    view: {
      ...Object.fromEntries(VIEW_KEYS.filter((key) => windowItem.metadata?.[key] !== undefined).map((key) => [key, windowItem.metadata[key]])),
      // The analyst's pins on this graph and its saved views (B-66: `view`
      // is kept as sent; the 300-pin cap is ours to keep).
      ...(hasAnalystWork(work) ? { analyst: work } : {}),
    },
  };
};

// Save to evidence. baseVersion: the version it started from (or, for Keep
// mine, the one saved in between). -> { ok, message, conflict? }
export const saveEvidenceWindow = async (apiFetch, windowItem, { baseVersion, note = '' } = {}) => {
  const current = evidenceWindowState(windowItem);
  if (!current || !hasGraphStore(windowItem.id)) return { ok: false, message: 'This window is not tied to Service evidence.' };
  const status = getGraphStore(windowItem.id).getStatus();
  if (status.state !== 'ready' || status.partial) return { ok: false, message: 'The graph has not loaded in full: it cannot be saved.' };
  const base = baseVersion ?? current.baseVersion;
  const reference = windowItem.metadata?.evidence?.externalReferenceId || current.evidenceId;
  const graph = current.revertedOnly ? null : versionGraphOf(windowItem);
  // Within the Service's limits (its versions answer), told before sending.
  const limits = current.record.limits || DEFAULT_LIMITS;
  if (graph) {
    const over = versionTooLarge(graph, limits);
    if (over) return { ok: false, message: `${reference} cannot be saved: ${over}. Remove some of it, or save it as a file instead (Export).` };
  }
  const signature = evidenceSignature(windowItem);
  setWindow(windowItem.id, { saving: true, conflict: null });
  try {
    const saved = await saveEvidenceVersion(apiFetch, current.evidenceId, current.revertedOnly
      ? { baseVersion: base, fromVersion: 0, note }
      : { baseVersion: base, graph, note });
    const record = state.records[current.evidenceId] || {};
    setRecord(current.evidenceId, { currentVersion: saved.version, versions: [saved, ...(record.versions || []).filter((item) => item.version !== saved.version)] });
    setWindow(windowItem.id, { baseVersion: saved.version, baseline: signature, reverted: null, saving: false, conflict: null });
    // Opened again (Reports, Download report): the version just saved, as
    // the Service's get_graph would answer it.
    if (graph) {
      cacheEvidenceGraph(windowItem.metadata.evidence.traceId, {
        data: { results: { version: saved.version, kind: saved.kind, positions: graph.positions, run_settings: runSettingsBody(graph.runSettings), view: graph.view } },
        nodes: graph.nodes, edges: graph.edges, runSettings: graph.runSettings,
      });
    }
    loadEvidenceVersions(apiFetch, current.evidenceId, { force: true });
    return { ok: true, message: `${reference}: saved as version ${saved.version}${saved.kind === 'reverted' ? ', back to the original' : ''}.` };
  } catch (error) {
    const conflict = versionConflictOf(error);
    setWindow(windowItem.id, { saving: false, conflict });
    if (conflict) return { ok: false, conflict, message: `${reference} was saved by ${conflict.savedBy || 'someone else'} in the meantime.` };
    if (isGraphArchived(error)) return { ok: false, message: ARCHIVED_ORIGINAL_MESSAGE };
    const tooBig = versionTooLargeMessage(error);
    if (tooBig) return { ok: false, message: `${reference} cannot be saved. ${tooBig}` };
    return { ok: false, message: getServiceRefusalMessage(error) || error?.message || 'The evidence could not be saved.' };
  }
};

// Changed elsewhere: mine saved over theirs, as the next version.
export const keepMyEvidence = (apiFetch, windowItem) => {
  const conflict = state.windows[windowItem.id]?.conflict;
  return conflict ? saveEvidenceWindow(apiFetch, windowItem, { baseVersion: conflict.currentVersion }) : Promise.resolve({ ok: false, message: '' });
};

const count = (value) => Number(value).toLocaleString('en-GB');
export const versionTooLarge = (graph, limits) => {
  if (graph.nodes.length > limits.nodes) return `${count(graph.nodes.length)} entities, more than the ${count(limits.nodes)} a version may hold`;
  if (graph.edges.length > limits.edges) return `${count(graph.edges.length)} links, more than the ${count(limits.edges)} a version may hold`;
  const bytes = new TextEncoder().encode(JSON.stringify(graph)).length;
  if (bytes > limits.bytes) return `${Math.ceil(bytes / 1048576)} MB, more than the ${Math.floor(limits.bytes / 1048576)} MB a version may hold`;
  return '';
};

const fetchVersionGraph = async (apiFetch, windowItem, version) => {
  const evidence = windowItem.metadata.evidence;
  const graph = await fetchGraph(apiFetch, buildEvidenceVersionPayload(evidence.traceId, { id: evidence.reportId, externalReferenceId: evidence.externalReferenceId }, version));
  if (graph.partial) throw new Error('The Service delivered only part of the graph. Try again.');
  return graph;
};
const drawGraph = (windowItem, graph) => {
  const store = getGraphStore(windowItem.id);
  store.replace({ nodes: graph.nodes, edges: graph.edges });
  if (graph.runSettings) store.setRunSettings(graph.runSettings);
  store.setStatus({ state: 'ready', source: 'evidence' });
};

// Changed elsewhere: theirs drawn (the current version); mine is dropped.
export const takeTheirEvidence = async (apiFetch, windowItem) => {
  const conflict = state.windows[windowItem.id]?.conflict;
  if (!conflict) return { ok: false, message: '' };
  try {
    const graph = await fetchVersionGraph(apiFetch, windowItem);
    drawGraph(windowItem, graph);
    cacheEvidenceGraph(windowItem.metadata.evidence.traceId, { data: null, nodes: graph.nodes, edges: graph.edges, runSettings: graph.runSettings });
    setWindow(windowItem.id, { baseVersion: conflict.currentVersion, baseline: evidenceSignature(windowItem), reverted: null, conflict: null });
    loadEvidenceVersions(apiFetch, state.windows[windowItem.id]?.evidenceId, { force: true });
    return { ok: true, message: `Version ${conflict.currentVersion} is drawn.` };
  } catch (error) {
    return { ok: false, message: getServiceRefusalMessage(error) || error?.message || 'The current version could not be loaded.' };
  }
};

// Reset graph ▸ Back to the original evidence: version 0 drawn, not saved.
// beforeDraw: the window's own undo step. Saved untouched, the Service copies
// the original itself.
export const revertEvidenceToOriginal = async (apiFetch, windowItem, { beforeDraw = () => {} } = {}) => {
  const current = evidenceWindowState(windowItem);
  if (!current) return { ok: false, message: 'This window is not tied to Service evidence.' };
  if (isOriginalArchived(current.record.versions)) return { ok: false, message: ARCHIVED_ORIGINAL_MESSAGE };
  try {
    const graph = await fetchVersionGraph(apiFetch, windowItem, 0);
    beforeDraw();
    drawGraph(windowItem, graph);
    setWindow(windowItem.id, { reverted: evidenceSignature(windowItem) });
    return { ok: true, message: 'The original evidence is drawn. Save to evidence to make it the current version.' };
  } catch (error) {
    if (isGraphArchived(error)) return { ok: false, message: ARCHIVED_ORIGINAL_MESSAGE };
    return { ok: false, message: getServiceRefusalMessage(error) || error?.message || 'The original evidence could not be loaded.' };
  }
};
