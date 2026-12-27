// My graphs (B-67; owner's decision 2026-12-03): where an analyst keeps the
// graphs they build or rework. A Graph window saved there is tied to its
// entry (metadata.myGraph: { id, name, version }); each later save is the
// entry's next version. Kept apart from evidence in name and place: a window
// tied to Service evidence or to an STR alert has its own save and does not
// offer this one, so one is never taken for the other.
import { DEFAULT_LIMITS } from '../../../services/evidenceVersionsApi.js';
import { getServiceRefusalMessage } from '../../../services/apiErrors.js';
import {
  MY_GRAPHS_PERMISSION, cleanMyGraphName, createMyGraph, fetchMyGraphVersion, myGraphConflictOf, myGraphRefusal, saveMyGraphVersion,
} from '../../../services/myGraphsApi.js';
import { sanitizeItem } from '../../graph/lib/graphFile.js';
import { clearGraphsForRestore, keepGraphForRestore } from '../../graph/lib/graphRestore.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import { companionStateOf } from '../../../workspace/lib/workspaceCopy.js';
import { WORKSPACE_WINDOW_TYPES, findWindowLimitGroup } from '../../../workspace/state/workspaceTypes.js';
import { evidenceSignature, versionGraphOf, versionTooLarge, versionedEvidenceId } from './evidenceVersions.js';

export { MY_GRAPHS_PERMISSION };
export const MY_GRAPHS_TAB = Object.freeze({ id: 'mine', label: 'My graphs' });

/* ── The Table and Chart windows linked to it ─────────────────────── */
// A saved graph keeps how its linked Table and Chart windows were set up
// (owner, 2026-12-03): columns, sorting, scope, the charts on the board and
// their colours. Not their data: that is the graph's own, worked out again
// when they open. Kept flat in the version's view (view.tables,
// view.charts), within the Service's 8 levels of nesting; at most what the
// window limit lets open beside the graph.
const { TABLE, CHART, GRAPH } = WORKSPACE_WINDOW_TYPES;
export const MAX_COMPANIONS = Math.max(0, (findWindowLimitGroup(GRAPH)?.limit ?? 5) - 1);

// A Table window as saved with the graph: its settings, and also its typed
// filter and its own title (table-A gap 9, 2026-12-25: kept by the Service
// with the version, not in this browser; the last workspace still keeps
// neither the filter nor more than companionStateOf allows).
// eslint-disable-next-line no-control-regex
const savedText = (value, max) => (typeof value === 'string' ? value.replace(/[\x00-\x1F\x7F]/g, ' ').slice(0, max) : '');
const savedTableOf = (state, title) => {
  const filter = savedText(state?.filter, 200);
  const own = savedText(title, 120).trim();
  return { ...companionStateOf(TABLE, state), ...(filter ? { filter } : {}), ...(own ? { title: own } : {}) };
};

// -> { tables: [state], charts: [state] }, the windows linked to graphId.
export const companionsOf = (windows = [], graphId) => {
  const linked = windows.filter((item) => (item.type === TABLE && item.metadata?.tableGraph === graphId)
    || (item.type === CHART && item.metadata?.chartGraph === graphId)).slice(0, MAX_COMPANIONS);
  return {
    tables: linked.filter((item) => item.type === TABLE).map((item) => savedTableOf(item.metadata?.tableState, item.customTitle)),
    charts: linked.filter((item) => item.type === CHART).map((item) => companionStateOf(CHART, item.metadata?.chartState)),
  };
};

// What a saved version brings back: cleaned again, and capped.
// -> [{ type, state, title? }] (title: a Table window's own title)
const tableFromView = (saved) => {
  const { title, ...state } = savedTableOf(saved, saved?.title);
  return { type: TABLE, state, ...(title ? { title } : {}) };
};
export const companionsFromView = (view) => [
  ...(Array.isArray(view?.tables) ? view.tables.map(tableFromView) : []),
  ...(Array.isArray(view?.charts) ? view.charts.map((state) => ({ type: CHART, state: companionStateOf(CHART, state) })) : []),
].slice(0, MAX_COMPANIONS);

// The entry a Graph window is tied to. -> { id, name, version } | null
export const myGraphOf = (windowItem) => {
  const tied = windowItem?.metadata?.myGraph;
  return tied && typeof tied.id === 'string' && tied.id ? { id: tied.id, name: String(tied.name || 'Untitled graph'), version: Number(tied.version) || 1 } : null;
};

// Offered in this window? Not where evidence or an alert has its own save.
export const offersMyGraphs = (windowItem) => !windowItem?.metadata?.alert && !versionedEvidenceId(windowItem);

// What each tied window showed when it was last saved or opened, to mark
// unsaved changes. In memory: a reload starts as "saved".
const baselines = new Map(); // windowId -> signature
export const settleMyGraphWindow = (windowItem) => {
  if (!baselines.has(windowItem.id) && hasGraphStore(windowItem.id)) baselines.set(windowItem.id, evidenceSignature(windowItem));
};
export const isMyGraphChanged = (windowItem) => baselines.has(windowItem.id) && baselines.get(windowItem.id) !== evidenceSignature(windowItem);
export const forgetMyGraphWindow = (windowId) => { baselines.delete(windowId); };

// The Service's limits as last answered (the list and the versions list
// carry them; they follow the owner's settings, so they are read, not fixed
// here). Until one is seen, the evidence version's defaults.
let knownLimits = null;
const positive = (value) => (Number.isInteger(value) && value > 0 ? value : null);
export const rememberMyGraphLimits = (limits) => {
  if (limits && typeof limits === 'object') knownLimits = limits;
};
export const myGraphVersionsKept = (limits = knownLimits) => positive(limits?.versions_kept);
const saveLimits = () => ({
  nodes: positive(knownLimits?.nodes) || DEFAULT_LIMITS.nodes,
  edges: positive(knownLimits?.edges) || DEFAULT_LIMITS.edges,
  bytes: positive(knownLimits?.bytes) || DEFAULT_LIMITS.bytes,
});

const failed = (error, fallback, action) => ({ ok: false, message: myGraphRefusal(error, action) || getServiceRefusalMessage(error) || error?.message || fallback });

// Signed out (reports-C gap 9, 2026-12-25): nothing of one account's My
// graphs stays in the page for the next: the limits last answered, the
// "as saved" marks, and the opened graphs' bodies kept to be drawn
// (graphRestore, which also holds STR alert and evidence graphs; their
// windows are gone with the workspace too).
// Where a Reports window left its My graphs tab (search, sort, page), so a
// tab switch does not lose it; memory only, cleared at sign-out (2026-12-25).
export const myGraphsTabUi = new Map();

export const resetMyGraphs = () => {
  myGraphsTabUi.clear();
  knownLimits = null;
  baselines.clear();
  clearGraphsForRestore();
};

export function myGraphSaveBlock(snapshot) {
  const { status, nodes } = snapshot ?? {};
  if (status?.state === 'queued' || status?.state === 'loading') return 'Wait for the graph to finish loading.';
  if (status?.partial) return 'The graph has not loaded in full. Reload it before saving.';
  if (status?.state === 'error') return 'The graph could not be loaded. Reload it before saving.';
  if (!nodes) return 'There is nothing on this graph to save yet.';
  // A graph built by hand stays idle and can be saved.
  return ['ready', 'idle'].includes(status?.state) ? '' : 'The graph has not loaded.';
}

// Save the window's graph. name given: a new entry; otherwise the next
// version of the entry it is tied to (baseVersion: to save over a version
// saved elsewhere in between). -> { ok, message, saved?, conflict? }
export const saveWindowToMyGraphs = async (apiFetch, windowItem, { name = '', note = '', baseVersion = null, windows = [] } = {}) => {
  if (!hasGraphStore(windowItem.id)) return { ok: false, message: 'The graph has not loaded.' };
  const blocked = myGraphSaveBlock(getGraphStore(windowItem.id).getSnapshot());
  if (blocked) return { ok: false, message: blocked };
  const tied = name ? null : myGraphOf(windowItem);
  const wanted = cleanMyGraphName(name);
  if (!tied && !wanted) return { ok: false, message: 'Give the graph a name.' };
  const graph = versionGraphOf(windowItem);
  const { tables, charts } = companionsOf(windows, windowItem.id);
  graph.view = { ...graph.view, ...(tables.length ? { tables } : {}), ...(charts.length ? { charts } : {}) };
  const over = versionTooLarge(graph, saveLimits());
  if (over) return { ok: false, message: `This graph cannot be saved: ${over}. Remove some of it, or save it as a file instead (Export).` };
  const signature = evidenceSignature(windowItem);
  try {
    const saved = tied
      ? { id: tied.id, name: tied.name, ...(await saveMyGraphVersion(apiFetch, tied.id, { baseVersion: baseVersion ?? tied.version, graph, note })) }
      : await createMyGraph(apiFetch, { name: wanted, graph, note });
    baselines.set(windowItem.id, signature);
    const entry = { id: saved.id, name: saved.name || tied?.name || wanted, version: saved.version };
    return { ok: true, saved: entry, message: `“${entry.name}” is saved in Reports ▸ My graphs${entry.version > 1 ? ` as version ${entry.version}` : ''}.` };
  } catch (error) {
    const conflict = myGraphConflictOf(error);
    if (conflict) return { ok: false, conflict, message: `“${tied?.name}” was saved elsewhere in the meantime (version ${conflict.currentVersion}).` };
    return failed(error, 'The graph could not be saved.', 'save');
  }
};

// Open a saved graph: its version drawn as it was saved, the way an
// evidence version is (positions through graphRestore, the view settings,
// the pins and saved views once drawn). -> { ok, window?, graph?, message? }
export const loadMyGraphWindow = async (apiFetch, entry, version = entry.currentVersion) => {
  try {
    const loaded = await fetchMyGraphVersion(apiFetch, entry.id, version);
    if (!loaded.nodes.length) return { ok: false, message: 'This saved graph is empty.' };
    const key = `mine:${loaded.id}:${loaded.version}:${Date.now()}`;
    const graph = {
      nodes: loaded.nodes.map(sanitizeItem).filter(Boolean),
      edges: loaded.edges.map(sanitizeItem).filter(Boolean),
      positions: loaded.drawing?.positions || null,
      runSettings: loaded.drawing?.runSettings || null,
    };
    keepGraphForRestore(key, graph);
    const { analyst, ...view } = loaded.drawing?.view || {};
    const companions = companionsFromView(loaded.drawing?.linked);
    return {
      ok: true,
      graph,
      window: {
        title: 'Graph',
        customTitle: loaded.name,
        metadata: {
          graphBlank: true,
          graphRestore: key,
          ...view,
          ...(analyst ? { graphAnalystWork: analyst } : {}),
          // Its Table and Chart windows, opened once it is drawn.
          ...(companions.length ? { myGraphCompanions: companions } : {}),
          // Tied to the newest version only: an older one opened is saved
          // as the next version over the current one, said when saving.
          myGraph: { id: loaded.id, name: loaded.name, version: loaded.currentVersion },
        },
      },
    };
  } catch (error) {
    return failed(error, 'The graph could not be opened.', 'open');
  }
};

const count = (value) => value.toLocaleString('en-GB');
const megabytes = (bytes) => (bytes < 1048576 ? 'under 1 MB' : `${Math.round(bytes / 1048576).toLocaleString('en-GB')} MB`);

// How much of what the account may keep is used. '' when the Service did not say.
export const myGraphsUsage = (usage, limits) => {
  if (!usage || !Number.isInteger(usage.graphs)) return '';
  // limits.graphs and limits.stored_bytes pair with the usage (the Service, 2026-12-03).
  const most = positive(limits?.graphs);
  const room = positive(limits?.stored_bytes);
  const stored = Number.isInteger(usage.storedBytes) ? ` · ${megabytes(usage.storedBytes)}${room ? ` of ${megabytes(room)}` : ''} used` : '';
  return `${count(usage.graphs)}${most ? ` of ${count(most)}` : ''} graphs kept${stored}`;
};

