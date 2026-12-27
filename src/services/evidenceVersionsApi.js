// Evidence versions (B-53, owner's decisions 2026-11-27; Service answer the
// same day): evidence is changed as STR results are, saved explicitly as a new
// version; the original (version 0) and every version are kept. Decided by
// the Service, not deployed yet; 404 reads as "not offered" and evidence
// windows work as before.
// The versions answer carries the save limits (limits: { nodes, edges, bytes };
// 20 000, 50 000 and 16 MB by default). An archived original answers 410
// graph_archived, and going back to it is refused the same way; version 0
// says archived: true | false in the list.
// Built by the Service (86f7504, "B-53 is built"): get_graph's results say
// which version they are, and a saved version also carries the positions,
// run settings and view it was saved with (null for one made by going back
// to the original). Too large is 413 graph_too_large { limits } (counts) or
// 413 payload_too_large { max_bytes } (the body); 429 rate_limited after 10
// saves a minute.
//   GET  /api/v1/reports/evidence/<id>/versions
//        -> { current_version, versions: [{ version, kind, saved_by, saved_at, note, counts, from_version }] }
//   POST /api/v1/reports/evidence/<id>/versions
//        { base_version, graph: { nodes, edges, positions, run_settings, view }, note }
//        | { base_version, from_version: 0, note }    (back to the original: the Service copies it)
//        -> { version, kind, saved_by, saved_at }
//   POST /get_graph { id: "evidence", trace_id, report_id, version }   (absent: current; 0: original)
// Refusals: 409 version_conflict { current_version, saved_by, saved_at },
// 403 { permission: "evidence:edit" }, 400 invalid_graph, 413.
import { buildEvidencePayload } from './graphApi.js';
import { exportRunSettings, importRunSettings } from '../shared/runSettings.js';

export const EVIDENCE_EDIT_PERMISSION = 'evidence:edit';
// run_settings must be an object or null (the Service): the window's run
// settings, in the same raw form as a graph file's, under `runs`.
export const runSettingsBody = (entries) => (Array.isArray(entries) && entries.length ? { runs: exportRunSettings(entries) } : null);
const readRunSettingsBody = (value) => (isObject(value) && Array.isArray(value.runs) ? importRunSettings(value.runs) : null);

// The Service's defaults, used until its versions answer gives its own.
export const DEFAULT_LIMITS = Object.freeze({ nodes: 20000, edges: 50000, bytes: 16 * 1024 * 1024 });
const OPTIONS = { suppressForbiddenHandler: true };
const KINDS = new Set(['original', 'modified', 'reverted']);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const text = (value, max = 200) => (typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, max) : '');
const whole = (value) => (Number.isInteger(value) && value >= 0 ? value : null);
const time = (value) => (typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : '');
const route = (evidenceId) => `/api/v1/reports/evidence/${encodeURIComponent(String(evidenceId))}/versions`;
const bodyOf = (data) => [data?.results, data].find((item) => isObject(item) && ('current_version' in item || 'version' in item)) || {};

export const readVersion = (item) => {
  if (!isObject(item) || whole(item.version) === null) return null;
  const counts = isObject(item.counts) ? item.counts : {};
  return {
    version: item.version,
    kind: KINDS.has(item.kind) ? item.kind : item.version === 0 ? 'original' : 'modified',
    savedBy: text(item.saved_by, 120),
    savedAt: time(item.saved_at),
    note: text(item.note, 500),
    fromVersion: whole(item.from_version),
    counts: { nodes: whole(counts.nodes), edges: whole(counts.edges) },
    archived: item.archived === true,
  };
};

// The original is archived (version 0 says so in the list).
export const isOriginalArchived = (versions = []) => Boolean(versions.find((item) => item.version === 0)?.archived);

// analyst: the pins and saved views saved with a version (B-66); read and
// bounded where they are applied (graph/lib/analystWork.js).
const VIEW_KEYS = ['graphSettings', 'graphElementFilters', 'graphSearch', 'analyst'];
const POSITION_LIMIT = 10000000;
const point = (value) => (isObject(value) && [value.x, value.y].every((n) => Number.isFinite(n) && Math.abs(n) <= POSITION_LIMIT) ? { x: value.x, y: value.y } : null);
const readPositions = (value) => {
  const entries = Array.isArray(value) ? value : isObject(value) ? Object.entries(value) : [];
  const read = entries
    .map((entry) => (Array.isArray(entry) && (typeof entry[0] === 'string' || typeof entry[0] === 'number') ? [String(entry[0]), point(entry[1])] : null))
    .filter((entry) => entry && entry[1]);
  return read.length ? read : null;
};
const readView = (value) => {
  if (!isObject(value)) return {};
  const view = {};
  if (isObject(value.graphSettings)) view.graphSettings = value.graphSettings;
  if (isObject(value.graphElementFilters) || Array.isArray(value.graphElementFilters)) view.graphElementFilters = value.graphElementFilters;
  if (typeof value.graphSearch === 'string' || value.graphSearch === null) view.graphSearch = value.graphSearch;
  if (isObject(value.analyst)) view.analyst = value.analyst;
  return Object.fromEntries(VIEW_KEYS.filter((key) => key in view).map((key) => [key, view[key]]));
};

// How a saved version was left, from get_graph's answer: null for the
// original, one made by going back to it, or an older Service.
// -> { version, positions: [[id, { x, y }]] | null, runSettings, view }
export const readVersionDrawing = (data) => {
  const body = [data?.results, data].find((item) => isObject(item) && 'version' in item);
  const version = whole(body?.version);
  if (!body || !version) return null;
  const drawing = {
    version,
    positions: readPositions(body.positions),
    runSettings: readRunSettingsBody(body.run_settings),
    view: readView(body.view),
  };
  // A graph saved to My graphs also keeps its linked Table and Chart
  // windows' settings (view.tables, view.charts; owner, 2026-12-03). Kept
  // apart from the view, which becomes the Graph window's metadata; cleaned
  // where they are opened (reports/lib/myGraphs.js).
  const tables = Array.isArray(body.view?.tables) ? body.view.tables.slice(0, 10) : [];
  const charts = Array.isArray(body.view?.charts) ? body.view.charts.slice(0, 10) : [];
  if (tables.length || charts.length) drawing.linked = { tables, charts };
  // Run settings alone count too: a version saved without a layout still
  // says what it was made with (2026-12-25).
  return drawing.positions || drawing.linked || (Array.isArray(drawing.runSettings) ? drawing.runSettings.length : drawing.runSettings) || Object.keys(drawing.view).length ? drawing : null;
};

// What the person is told when the Service refused a save for its size.
export const versionTooLargeMessage = (error) => {
  if (Number(error?.status) !== 413) return '';
  const data = error?.data || {};
  if (data.code === 'graph_too_large' && isObject(data.limits)) {
    const n = (value) => Number(value).toLocaleString('en-GB');
    return `It is larger than a version may be (${n(data.limits.nodes)} entities and ${n(data.limits.edges)} links at most). Save it as a file instead (Export).`;
  }
  const bytes = whole(data.max_bytes);
  return `It is larger than a version may be${bytes ? ` (${Math.floor(bytes / 1048576)} MB at most)` : ''}. Save it as a file instead (Export).`;
};

// -> { currentVersion, versions (newest first) }
export const readVersions = (data) => {
  const body = bodyOf(data);
  const versions = (Array.isArray(body.versions) ? body.versions : []).map(readVersion).filter(Boolean)
    .sort((a, b) => b.version - a.version);
  const limits = isObject(body.limits) ? body.limits : {};
  return {
    currentVersion: whole(body.current_version) ?? versions[0]?.version ?? 0,
    versions,
    limits: { nodes: whole(limits.nodes) ?? DEFAULT_LIMITS.nodes, edges: whole(limits.edges) ?? DEFAULT_LIMITS.edges, bytes: whole(limits.bytes) ?? DEFAULT_LIMITS.bytes },
  };
};

export const isGraphArchived = (error) => Number(error?.status) === 410 && error?.data?.code === 'graph_archived';
export const ARCHIVED_ORIGINAL_MESSAGE = 'The original evidence is archived (older than 180 days): it cannot be drawn or gone back to.';

// The Service has no such route (an older deployment).
export const isVersionsRouteMissing = (error) => [404, 405, 501].includes(Number(error?.status))
  && !['evidence_not_found', 'not_found', 'version_not_found'].includes(error?.data?.code);

// -> { currentVersion, savedBy, savedAt } when someone saved in between, else null.
export const versionConflictOf = (error) => (Number(error?.status) === 409 && error?.data?.code === 'version_conflict'
  ? { currentVersion: whole(error.data.current_version) ?? 0, savedBy: text(error.data.saved_by, 120), savedAt: time(error.data.saved_at) }
  : null);

export const fetchEvidenceVersions = async (apiFetch, evidenceId) => readVersions(await apiFetch(route(evidenceId), OPTIONS));

// graph: { nodes, edges, positions, runSettings, view } | null with fromVersion 0.
export const saveEvidenceVersion = async (apiFetch, evidenceId, { baseVersion, graph = null, fromVersion = null, note = '' }) => {
  const body = fromVersion === 0
    ? { base_version: baseVersion, from_version: 0, note: text(note, 500) }
    : {
      base_version: baseVersion,
      graph: { nodes: graph.nodes, edges: graph.edges, positions: graph.positions || null, run_settings: runSettingsBody(graph.runSettings), view: graph.view || {} },
      note: text(note, 500),
    };
  const data = await apiFetch(route(evidenceId), { ...OPTIONS, method: 'POST', body });
  return readVersion(bodyOf(data)) || { version: baseVersion + 1, kind: fromVersion === 0 ? 'reverted' : 'modified', savedBy: '', savedAt: '', note: '', fromVersion, counts: {} };
};

// The graph payload of a version (undefined: the current one).
export const buildEvidenceVersionPayload = (traceId, report, version) => ({
  ...buildEvidencePayload(traceId, report),
  ...(Number.isInteger(version) ? { version } : {}),
});
