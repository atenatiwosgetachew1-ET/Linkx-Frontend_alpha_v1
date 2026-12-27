// My graphs (B-67, the Service's answer of 2026-12-03): an analyst's own
// graphs, kept by the Service apart from evidence. Private to the account
// that saved them; saved as versions (the newest 20 kept); deletable.
// The answers have no `results` wrapper: they read like the B-63 lists.
// A version's graph body is the evidence version's (B-53, B-66).
import { readVersionDrawing, runSettingsBody } from './evidenceVersionsApi.js';
import { readListAnswer } from './listAnswer.js';

export const MY_GRAPHS_PERMISSION = 'graph:create';
export const MY_GRAPHS_PAGE_SIZE = 50;
export const MY_GRAPH_NAME_MAX = 120;
export const MY_GRAPH_NOTE_MAX = 500;
export const MY_GRAPH_SORTS = Object.freeze([
  { id: 'updated_at:desc', label: 'Last saved, newest first' },
  { id: 'updated_at:asc', label: 'Last saved, oldest first' },
  { id: 'created_at:desc', label: 'Created, newest first' },
  { id: 'name:asc', label: 'Name, A to Z' },
  { id: 'name:desc', label: 'Name, Z to A' },
]);

const ROUTE = '/api/v1/graphs/mine';
// A refusal is said where the action was asked (the list, the popup), once:
// not also as the general "Not allowed" or "Upload too large" notice
// (reports-C gaps 2 and 4, 2026-12-25). A dead sign-in is still noticed
// (apiClient reports a quiet 403 to the session).
const OPTIONS = { suppressForbiddenHandler: true, suppressPayloadTooLargeHandler: true };
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const text = (value, max) => (typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, max) : '');
const whole = (value) => (Number.isInteger(value) && value >= 0 ? value : null);
const time = (value) => (typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : '');
const one = (id) => `${ROUTE}/${encodeURIComponent(String(id))}`;
const countsOf = (value) => ({ nodes: whole(value?.nodes), edges: whole(value?.edges) });

// A name as the Service keeps it: spaces collapsed, cut to its length.
export const cleanMyGraphName = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, MY_GRAPH_NAME_MAX);

// One entry of the list (also the answer to a rename). -> entry | null
export const readMyGraph = (item) => {
  const id = text(item?.id, 128);
  if (!isObject(item) || !id) return null;
  return {
    id,
    name: text(item.name, MY_GRAPH_NAME_MAX) || 'Untitled graph',
    createdAt: time(item.created_at),
    updatedAt: time(item.updated_at),
    currentVersion: whole(item.current_version) || 1,
    counts: countsOf(item.counts),
  };
};

const readLimits = (value) => (isObject(value) ? value : null);

export const listMyGraphs = async (apiFetch, { q = '', sort = 'updated_at:desc', offset = 0, limit = MY_GRAPHS_PAGE_SIZE, signal } = {}) => {
  const [field, order] = String(sort).split(':');
  const params = new URLSearchParams({ sort: field, order, limit: String(limit), offset: String(offset) });
  if (q.trim()) params.set('q', q.trim());
  const answer = await apiFetch(`${ROUTE}?${params}`, { ...OPTIONS, signal });
  const { rows, count } = readListAnswer(answer);
  return {
    graphs: rows.map(readMyGraph).filter(Boolean),
    count,
    usage: isObject(answer.usage) ? { graphs: whole(answer.usage.graphs), storedBytes: whole(answer.usage.stored_bytes) } : null,
    limits: readLimits(answer.limits),
  };
};

// graph: { nodes, edges, positions, runSettings, view } (evidenceVersions' versionGraphOf).
const graphBody = (graph) => ({
  nodes: graph.nodes,
  edges: graph.edges,
  positions: graph.positions || null,
  run_settings: runSettingsBody(graph.runSettings),
  view: graph.view || {},
});
// Only the fields the Service lists: any other is refused.
const withNote = (body, note) => {
  const kept = text(note, MY_GRAPH_NOTE_MAX).trim();
  return kept ? { ...body, note: kept } : body;
};

// -> { id, name, version }
export const createMyGraph = async (apiFetch, { name, graph, note = '' }) => {
  const answer = await apiFetch(ROUTE, { ...OPTIONS, method: 'POST', body: withNote({ name: cleanMyGraphName(name), graph: graphBody(graph) }, note) });
  const id = text(answer?.id, 128);
  // "Saved" only for an answer that names the graph (as F-007).
  if (!id) throw new Error('The Service’s answer could not be read: the graph may not have been saved.');
  return { id, name: text(answer.name, MY_GRAPH_NAME_MAX) || cleanMyGraphName(name), version: whole(answer.current_version) || 1 };
};

// -> { version }
export const saveMyGraphVersion = async (apiFetch, id, { baseVersion, graph, note = '' }) => {
  const answer = await apiFetch(`${one(id)}/versions`, { ...OPTIONS, method: 'POST', body: withNote({ base_version: baseVersion, graph: graphBody(graph) }, note) });
  const version = whole(answer?.version);
  if (!version) throw new Error('The Service’s answer could not be read: the version may not have been saved.');
  return { version, name: text(answer.name, MY_GRAPH_NAME_MAX) };
};

export const readMyGraphVersion = (item) => {
  if (!isObject(item) || !whole(item.version)) return null;
  return { version: item.version, savedBy: text(item.saved_by, 120), savedAt: time(item.saved_at), note: text(item.note, MY_GRAPH_NOTE_MAX), counts: countsOf(item.counts) };
};

// -> { entry, versions (newest first), limits }
export const fetchMyGraphVersions = async (apiFetch, id) => {
  const answer = await apiFetch(`${one(id)}/versions`, OPTIONS);
  if (!isObject(answer) || !Array.isArray(answer.versions)) throw new Error('The Service’s answer could not be read.');
  return { entry: readMyGraph(answer), versions: answer.versions.map(readMyGraphVersion).filter(Boolean), limits: readLimits(answer.limits) };
};

// One version, to draw. -> { id, name, version, currentVersion, nodes, edges, drawing }
export const fetchMyGraphVersion = async (apiFetch, id, version) => {
  const answer = await apiFetch(`${one(id)}/versions/${encodeURIComponent(String(version))}`, OPTIONS);
  if (!isObject(answer) || !Array.isArray(answer.nodes) || !Array.isArray(answer.edges) || !whole(answer.version)) {
    throw new Error('The Service’s answer could not be read.');
  }
  return {
    id: text(answer.id, 128) || String(id),
    name: text(answer.name, MY_GRAPH_NAME_MAX) || 'Untitled graph',
    version: answer.version,
    currentVersion: whole(answer.current_version) || answer.version,
    nodes: answer.nodes,
    edges: answer.edges,
    // Positions, run settings and view (with the analyst's pins and views).
    drawing: readVersionDrawing(answer),
    runSettingsBody: answer.run_settings ?? null,
  };
};

export const renameMyGraph = async (apiFetch, id, name) => {
  const answer = await apiFetch(one(id), { ...OPTIONS, method: 'PATCH', body: { name: cleanMyGraphName(name) } });
  return readMyGraph(answer);
};

export const deleteMyGraph = (apiFetch, id) => apiFetch(one(id), { ...OPTIONS, method: 'DELETE' });

// A stale base_version. -> { currentVersion, savedBy, savedAt } | null
export const myGraphConflictOf = (error) => (Number(error?.status) === 409 && error?.data?.code === 'version_conflict'
  ? { currentVersion: whole(error.data.current_version) || 0, savedBy: text(error.data.saved_by, 120), savedAt: time(error.data.saved_at) }
  : null);

const megabytes = (bytes) => `${Math.max(1, Math.round(Number(bytes) / 1048576)).toLocaleString('en-GB')} MB`;

// What was asked, for a 403 to say what was refused (reports-C gap 2,
// 2026-12-25): loading the list must not say the account may not save.
const REFUSED_ACTIONS = Object.freeze({
  list: 'see My graphs',
  open: 'open saved graphs',
  save: 'save graphs',
  rename: 'rename saved graphs',
  delete: 'delete saved graphs',
  versions: 'see the versions of saved graphs',
});

// The Service's refusals in plain words. '' when it is none of these.
// action: one of REFUSED_ACTIONS (save when not given).
export const myGraphRefusal = (error, action = 'save') => {
  const status = Number(error?.status);
  const data = error?.data || {};
  const asked = REFUSED_ACTIONS[action] ? action : 'save';
  if (data.code === 'graph_limit') return `You have reached the number of saved graphs allowed${whole(data.limit) ? ` (${data.limit})` : ''}. Delete one in Reports ▸ My graphs, then save again.`;
  if (data.code === 'storage_limit') return `Your saved graphs have used the space allowed${whole(data.limit) ? ` (${megabytes(data.limit)})` : ''}. Delete one in Reports ▸ My graphs, then save again.`;
  if (data.code === 'graph_too_large') return 'This graph has more entities or links than a saved graph may hold. Save it as a file instead (Export).';
  if (status === 413) return 'This graph is larger than a saved graph may be. Save it as a file instead (Export).';
  if (data.code === 'invalid_graph') return 'The Service could not read this graph, so it was not saved. Save it as a file instead (Export).';
  if (data.code === 'rate_limited' || status === 429) return 'Too many saves in a short time. Wait a minute, then save again.';
  if (data.code === 'users_only') return asked === 'save' ? 'A service account cannot save graphs.' : 'A service account cannot use My graphs.';
  if (data.code === 'version_not_found') return 'That version is no longer kept: only the newest versions of a graph are.';
  // The list route itself not found (an older Service): not a deleted graph.
  if (status === 404) return asked === 'list' ? 'The Service did not find the My graphs list, so it could not be loaded.' : 'This graph is no longer in My graphs. It may have been deleted.';
  if (status === 403) {
    const permission = text(data.permission, 60) || MY_GRAPHS_PERMISSION;
    return `Your account may not ${REFUSED_ACTIONS[asked]} (it lacks the “${permission}” permission).`;
  }
  if (data.code === 'invalid_field') return 'The Service refused the name or the note. Use a name of 1 to 120 characters.';
  return '';
};
