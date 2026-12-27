import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { rebaseEvidenceWindow } from '../../reports/lib/evidenceVersions.js';
import { buildEvidencePayload, buildRelationshipPayload, buildTaskGraphPayload } from '../../../services/graphApi.js';
import { getCachedEvidenceGraph, cacheEvidenceGraph } from '../../reports/lib/evidenceGraphs.js';
import { getGraphForRestore } from '../lib/graphRestore.js';
import { getLatestTaskForWindow } from '../../tasks/lib/taskRegistry.js';
import { disposeGraphStore } from '../lib/graphStore.js';
import { forgetLayoutOwner } from '../lib/layoutClient.js';
import { runGraphFetch } from '../lib/graphFetchRunner.js';
import { UNKNOWN_RUN, runRemark } from '../../../shared/runSettings.js';
import { isSessionStreaming, linkGraphToSession, linkableSources, resolveSourceWindow, unlinkGraph } from '../lib/graphLinkFlow.js';
import { layoutSignatureOf } from '../lib/graphSettings.js';
import { getGraphDefaults } from '../lib/graphDefaults.js';
import { WORKSPACE_WINDOW_TYPES, findWindowLimitGroup } from '../../../workspace/state/workspaceTypes.js';
import { applyAnalystWork } from '../lib/analystWork.js';

function hasUntrackedGraphChanges(snapshot) {
  const version = snapshot.status.loadedDataVersion;
  if (version !== undefined) return version !== snapshot.dataVersion;
  return snapshot.nodes + snapshot.edges > 0 || snapshot.history.canUndo;
}

// How a Graph window gets its graph: one kept to be drawn again, Reports
// evidence, a finished run, a linked session's relationships; and the link /
// unlink form. Moved whole out of GraphWindowBody (2026-12-07), behaviour
// unchanged.
export function useGraphLoading(context) {
  const {
    settingsRef, updateWindowMetadata, windowId, notify, windowItem, closeWindow, metadata, store,
    snapshot, workspace, openWindow, source, apiFetch, tasks, sessionId, metadataRef,
    session, linkTarget, setLinkTarget, presentationSource,
  } = context;
  // Production: the first draw of each fetched graph shows nodes 0–25 (or
  // the count chosen in Libraries ▸ Graph defaults) and drops any search.
  const resetRange = useCallback(() => {
    const current = settingsRef.current;
    updateWindowMetadata(windowId, {
      metadata: { graphSettings: { ...current, limit: { ...current.limit, min: 0, max: getGraphDefaults().limit.max } }, graphSearch: null },
    });
  }, [settingsRef, updateWindowMetadata, windowId]);

  // Production (src/App.jsx ~13876): an evidence request with no nodes and no
  // edges closes the window with "Graph Empty". Service requests often skip
  // the graph, so this is a normal outcome.
  const closeAsEmpty = useCallback(() => {
    notify({ title: 'Graph Empty', message: 'No graph data found for this evidence.', level: 'info', source: windowItem.title });
    disposeGraphStore(windowId);
    forgetLayoutOwner(windowId);
    closeWindow(windowId);
  }, [closeWindow, notify, windowId, windowItem.title]);

  /* ── A graph kept to be drawn again (graphRestore) ─────────────────── */
  // An STR alert's graph as the analyst saved it to the alert's results:
  // drawn instead of loading the Service's original (before the loaders
  // below, which then find the window filled).
  useEffect(() => {
    if (!metadata.graphRestore || store.getStatus().state !== 'idle' || store.getSnapshot().nodes > 0) return;
    const saved = getGraphForRestore(metadata.graphRestore);
    if (!saved?.nodes?.length) return;
    store.replace({ nodes: saved.nodes, edges: saved.edges });
    store.setRunSettings(saved.runSettings || UNKNOWN_RUN);
    if (saved.positions) {
      store.setPositions(saved.positions);
      store.setLayoutSignature(layoutSignatureOf(settingsRef.current.layout));
    }
    store.setStatus({ state: 'ready', source: 'restored' });
  }, [metadata.graphRestore, settingsRef, store]);

  /* ── What the analyst made, saved with an evidence version (B-66) ──── */
  // Opening a version puts its pins and saved views in the window's
  // metadata (evidenceOpenMetadata); once the graph is drawn they are added
  // to this device's, and what the window shows then counts as saved.
  useEffect(() => {
    if (!metadata.graphAnalystWork || snapshot.nodes === 0 || snapshot.status?.state !== 'ready') return;
    const made = runRemark(snapshot.runSettings);
    applyAnalystWork(store.graph(), metadata.graphAnalystWork, made?.marked ? made.text : '');
    updateWindowMetadata(windowId, { metadata: { graphAnalystWork: null } });
    rebaseEvidenceWindow({ ...windowItem, metadata: { ...metadata, graphAnalystWork: null } });
    // Once per opening (the metadata key is cleared).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metadata.graphAnalystWork, snapshot.nodes, snapshot.status?.state]);

  /* ── A graph from My graphs: its Table and Chart windows ──────────── */
  // Opened as they were set up when it was saved (owner, 2026-12-03), once
  // the graph is drawn, within the window limit; the graph stays in front.
  useEffect(() => {
    const companions = metadata.myGraphCompanions;
    if (presentationSource || !Array.isArray(companions) || !companions.length || snapshot.nodes === 0 || snapshot.status?.state !== 'ready') return;
    updateWindowMetadata(windowId, { metadata: { myGraphCompanions: null } });
    const group = findWindowLimitGroup(WORKSPACE_WINDOW_TYPES.GRAPH);
    const room = group ? Math.max(0, group.limit - workspace.windows.filter((item) => group.types.includes(item.type)).length) : companions.length;
    const opened = companions.slice(0, room);
    // A Table window comes back with its own title and typed filter when it
    // had them (table-A gap 9, 2026-12-25).
    opened.forEach(({ type, state, title }) => openWindow(type, type === WORKSPACE_WINDOW_TYPES.TABLE
      ? { title: 'Table', ...(title ? { customTitle: title } : {}), metadata: { tableGraph: windowId, tableState: state } }
      : { title: 'Chart', metadata: { chartGraph: windowId, chartState: state } }));
    if (opened.length) workspace.focusWindow(windowId);
    if (opened.length < companions.length) {
      const left = companions.length - opened.length;
      notify({
        title: 'Not every window opened',
        message: `${left} of the Table and Chart windows saved with this graph did not open: ${group?.label || 'Graph, Chart and Table'} windows together are limited to ${group?.limit ?? 5} at a time. Close one and use Open as table or Open as chart.`,
        level: 'warning',
        source: windowItem.title,
      });
    }
    // Once per opening (the metadata key is cleared).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metadata.myGraphCompanions, presentationSource, snapshot.nodes, snapshot.status?.state]);

  /* ── Evidence (Reports) ─────────────────────────────────────────────── */
  const loadEvidence = useCallback(() => {
    if (source.kind !== 'evidence') return;
    const cached = getCachedEvidenceGraph(source.traceId);
    if (cached) {
      if (!cached.nodes.length && !cached.edges.length) {
        closeAsEmpty();
        return;
      }
      store.replace({ nodes: cached.nodes, edges: cached.edges });
      store.setRunSettings(cached.runSettings || UNKNOWN_RUN);
      store.setStatus({ state: 'ready', source: 'evidence' });
      return;
    }
    runGraphFetch({
      store,
      apiFetch,
      source: 'evidence',
      label: 'the evidence graph',
      payload: buildEvidencePayload(source.traceId, { id: source.evidence.reportId, externalReferenceId: source.evidence.externalReferenceId }),
      onEmpty: () => {
        cacheEvidenceGraph(source.traceId, { data: null, nodes: [], edges: [] });
        closeAsEmpty();
      },
      // What the Service sent, whole: never this window's edits, nor a part.
      onLoaded: (result) => { if (!result.partial) cacheEvidenceGraph(source.traceId, { data: null, ...result.raw(), runSettings: result.runSettings }); },
    });
  }, [apiFetch, closeAsEmpty, source, store]);

  useEffect(() => {
    if (source.kind === 'evidence' && store.getStatus().state === 'idle' && store.getSnapshot().nodes === 0) loadEvidence();
  }, [loadEvidence, source.kind, store]);

  /* ── A finished run's kept graph (B-37) ─────────────────────────────── */
  const [emptyRun, setEmptyRun] = useState(false);
  const loadRun = useCallback(() => {
    if (source.kind !== 'run') return;
    setEmptyRun(false);
    runGraphFetch({
      store,
      apiFetch,
      source: 'run',
      label: 'the run\u2019s graph',
      payload: buildTaskGraphPayload(source.serverId),
      onFirstChunk: resetRange,
      onEmpty: () => setEmptyRun(true),
    });
  }, [apiFetch, resetRange, source, store]);
  useEffect(() => {
    if (source.kind === 'run' && store.getStatus().state === 'idle' && store.getSnapshot().nodes === 0 && !emptyRun) loadRun();
  }, [emptyRun, loadRun, source.kind, store]);

  // What the runs behind the graph were made with (B-42).
  const remark = useMemo(() => runRemark(snapshot.runSettings), [snapshot.runSettings]);

  /* ── Linked session: relationships load the graph ───────────────────── */
  // The run this window shows (opened from Tasks, else the session's latest).
  const runTask = useMemo(() => {
    const byId = metadata.taskId ? tasks.find((task) => task.id === metadata.taskId) : null;
    return byId || tasks.find((task) => sessionId && String(task.sourceSessionId || '') === sessionId) || null;
  }, [metadata.taskId, sessionId, tasks]);
  const replacedRun = Boolean(metadata.taskId && runTask?.id === metadata.taskId && runTask.windowId && !runTask.remote
    && (getLatestTaskForWindow(runTask.windowId)?.id ?? runTask.id) !== runTask.id);
  // A session whose fetch came back with nothing (no nodes, no relationships).
  const [emptySession, setEmptySession] = useState('');
  const fetchRelationship = useCallback((relationship) => {
    if (!sessionId) return;
    // Opened for a run whose Source window has run again: the session's graph
    // is the newer run's.
    if (replacedRun) {
      notify({ title: 'Graph not loaded', message: 'This window shows an earlier run. Its Source window has run again since, so the session now holds the newer run\u2019s graph. Open that run\u2019s graph from Tasks.', level: 'warning', source: windowItem.title });
      return;
    }
    setEmptySession('');
    const previous = metadataRef.current.graphRelationship ?? null;
    updateWindowMetadata(windowId, { metadata: { graphRelationship: relationship } });
    runGraphFetch({
      store,
      apiFetch,
      source: 'relationship',
      label: relationship === '*' ? 'all relationships' : `“${relationship}”`,
      payload: buildRelationshipPayload(sessionId, relationship),
      onFirstChunk: resetRange,
      extra: isSessionStreaming(sessionId) ? { midRun: true } : {},
      // Nothing came: the graph that was there stays, under its own tab.
      onFailed: (error) => {
        if (!previous) return false;
        updateWindowMetadata(windowId, { metadata: { graphRelationship: previous } });
        notify({ title: 'Graph not loaded', message: `${error?.message || 'The graph could not be loaded.'} The graph shown before is kept.`, level: 'error', source: windowItem.title });
        return true;
      },
      // Production closes the window here too, with the evidence message; a
      // linked window is kept (closing it would drop the link).
      onEmpty: () => {
        setEmptySession(sessionId);
        notify({
          title: 'Graph Empty',
          message: `No graph data found for ${relationship === '*' ? 'this session' : `relationship ${relationship}`}.`,
          level: 'info',
          source: windowItem.title,
        });
      },
    });
  }, [apiFetch, metadataRef, notify, replacedRun, resetRange, sessionId, store, updateWindowMetadata, windowId, windowItem.title]);

  const canRefreshSource = source.kind === 'run'
    || (source.kind === 'session' && !session.terminated && !replacedRun);
  const refreshBlock = canRefreshSource && hasUntrackedGraphChanges(snapshot)
    && !['loading', 'queued'].includes(snapshot.status.state)
    ? 'Refresh is unavailable for a graph with local edits or no recorded load baseline.'
    : '';
  const refreshPresentationGraph = useCallback(() => {
    if (!canRefreshSource) return;
    const current = store.getSnapshot();
    if (['loading', 'queued'].includes(current.status.state)) return;
    if (hasUntrackedGraphChanges(current)) return;
    const isRun = source.kind === 'run';
    const relationship = metadataRef.current.graphRelationship || '*';
    return runGraphFetch({
      store,
      apiFetch,
      source: isRun ? 'run' : 'relationship',
      label: isRun ? 'the run’s graph' : relationship === '*' ? 'all relationships' : `“${relationship}”`,
      payload: isRun ? buildTaskGraphPayload(source.serverId) : buildRelationshipPayload(sessionId, relationship),
      preserveView: true,
      canCommit: () => {
        const metadata = metadataRef.current;
        if (isRun) return String(metadata.graphTaskId || '') === source.serverId;
        return String(metadata.graphLinkSource || '') === sessionId
          && (metadata.graphRelationship || '*') === relationship;
      },
      onEmpty: () => { if (isRun) setEmptyRun(true); else setEmptySession(sessionId); },
      onLoaded: () => { if (isRun) setEmptyRun(false); else setEmptySession(''); },
      extra: !isRun && isSessionStreaming(sessionId) ? { midRun: true } : {},
    });
  }, [apiFetch, canRefreshSource, metadataRef, sessionId, source, store]);

  // A linked session starts on All once its relationships arrive (analyst
  // decision 2026-11-16; production waited for a pick). Only when nothing
  // was picked or drawn yet, once per session.
  const autoAllRef = useRef(null);
  const hasRelationships = Boolean(session.relationships?.length);
  // A finished run (opened from Tasks or an STR alert: graphFinishedRun)
  // loads All at once: its relationship tabs may never come (a run that made
  // nodes but no relationships), and its graph is already complete.
  const finishedRun = Boolean(sessionId) && metadata.graphFinishedRun === true;
  useEffect(() => {
    if (!sessionId || (!hasRelationships && !finishedRun) || session.terminated || metadata.graphRelationship) return;
    const linkKey = `${sessionId}:${metadata.graphLinkedAt || ''}`;
    if (autoAllRef.current === linkKey) return;
    if (store.getStatus().state !== 'idle' || store.getSnapshot().nodes > 0) return;
    autoAllRef.current = linkKey;
    fetchRelationship('*');
  }, [fetchRelationship, finishedRun, hasRelationships, metadata.graphLinkedAt, metadata.graphRelationship, session.terminated, sessionId, store]);

  // Source terminated: production unlinks the windows and clears the
  // relationships, keeping what is drawn. Source closed: the window resets.
  useEffect(() => {
    if (!sessionId || !session.terminated) return;
    if (session.closed) {
      store.abortFetch();
      store.clear();
      store.setStatus({ state: 'idle' });
    }
    updateWindowMetadata(windowId, { metadata: { graphLinkSource: null, graphLinkAction: null, graphRelationship: null } });
    notify({
      title: 'Graph unlinked',
      message: session.closed ? `Source session ${sessionId} was closed.` : `Source session ${sessionId} was terminated; the graph is kept.`,
      level: 'info',
      source: windowItem.title,
    });
  }, [notify, session.closed, session.terminated, sessionId, store, updateWindowMetadata, windowId, windowItem.title]);

  /* ── Link / unlink ──────────────────────────────────────────────────── */
  const candidates = useMemo(() => linkableSources(workspace.windows, tasks), [workspace.windows, tasks]);
  const linking = Boolean(metadata.graphLinking);
  const handleLink = async (event) => {
    event.preventDefault();
    if (!linkTarget.trim()) return;
    const target = resolveSourceWindow(linkTarget, workspace.windows);
    if (!target) {
      notify({ title: 'Graph link blocked', message: 'The selected source window could not be found.', level: 'warning', source: windowItem.title });
      return;
    }
    // Blocked (production message) unless that source is streaming.
    const linked = await linkGraphToSession({ apiFetch, updateWindowMetadata, notify, graphWindowId: windowId, sourceSessionId: target.sourceSessionId });
    if (linked) setLinkTarget('');
  };
  const handleUnlink = () => unlinkGraph({ apiFetch, updateWindowMetadata, graphWindowId: windowId, sourceSessionId: sessionId });

  const retry = () => {
    if (snapshot.status.source === 'relationship' && metadata.graphRelationship) fetchRelationship(metadata.graphRelationship);
    else if (source.kind === 'run') loadRun();
    else loadEvidence();
  };

  // An unlinked empty window is a new graph as soon as something is added to
  // it (right-click ▸ Add, or Paste; analyst decision 2026-11-17, replacing
  // the "Create new graph" button): it is then kept as a blank graph.
  const startedHere = source.kind === 'none' && snapshot.nodes > 0 && !metadata.graphBlank;
  useEffect(() => {
    if (startedHere) updateWindowMetadata(windowId, { metadata: { graphBlank: true } });
  }, [startedHere, updateWindowMetadata, windowId]);
  return {
    remark, runTask, handleUnlink, retry, linking, emptySession, fetchRelationship,
    handleLink, candidates, canRefreshSource, refreshBlock, refreshPresentationGraph,
  };
}
