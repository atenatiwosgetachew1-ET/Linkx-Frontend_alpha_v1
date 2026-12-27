import { DEFAULT_GRAPH_SETTINGS, GRAPH_LIMITS, normalizeGraphSettings } from './graphSettings.js';
import { getPreferenceOwner, subscribePreferenceOwner, userPreference } from '../../../shared/session/preferenceOwner.js';

// How a Graph window starts (Libraries ▸ Graph defaults; analyst request
// 2026-11-23): how many nodes it shows first, its layout, what it draws
// (labels, titles, link weights), which of its helpers are on, and how the
// geo location halo is shown. Kept in
// this browser (localStorage), per user (owner, 2026-12-25). A Graph window reads them until it has
// settings of its own (its first change); from then on it keeps what it has.
//
// Only what makes sense before a graph is loaded can be set here. What
// depends on the data (the property a limit sorts by, a label's property,
// link aggregation, formatting rules) stays with each graph.

// Per user: `linkx.graph.defaults.v2|<owner>`; the browser-wide v1 is adopted
// once by the first account that reads it (preferenceOwner.js).
export const GRAPH_DEFAULTS_LEGACY_KEY = 'linkx.graph.defaults.v1';
export const GRAPH_DEFAULTS_BASE = 'linkx.graph.defaults.v2';
const stored = userPreference(GRAPH_DEFAULTS_BASE, GRAPH_DEFAULTS_LEGACY_KEY);
// The key the signed-in user's defaults are kept under.
export const graphDefaultsKey = () => stored.key();
// The most nodes a new graph may show first: the standard renderer's cap.
export const GRAPH_DEFAULT_LIMIT_MAX = GRAPH_LIMITS.CANVAS_HARD_CAP;

const clamp = (value, min, max, fallback) => {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
};

// Complete, valid settings from what was saved: the tunable ones kept, the
// rest as built in.
export const normalizeGraphDefaults = (input) => {
  const d = DEFAULT_GRAPH_SETTINGS;
  const source = input && typeof input === 'object' ? input : {};
  const base = normalizeGraphSettings({
    limit: { sort: source.limit?.sort, min: 0, max: clamp(source.limit?.max, 1, GRAPH_DEFAULT_LIMIT_MAX, d.limit.max) },
    layout: {
      type: source.layout?.type,
      direction: source.layout?.direction,
      sortMethod: source.layout?.sortMethod,
      spacing: source.layout?.spacing,
      // Layers by a property need the data: by hop distance, or by node type.
      layerMode: source.layout?.layerMode === 'node_identity' ? 'node_identity' : d.layout.layerMode,
    },
    edgeWeight: source.edgeWeight === 'default' ? 'default' : '',
    showTitles: source.showTitles,
    showLabels: source.showLabels,
    physics: source.physics,
    performance: source.performance,
    alertRules: source.alertRules,
    edgeBundling: source.edgeBundling,
    edgeBundleMin: source.edgeBundleMin,
    actorProfile: source.actorProfile,
    useDomainRules: source.useDomainRules,
    // Geo location halo: whose is shown, and how much map.
    geo: source.geo,
  });
  return base;
};

const BUILTIN = normalizeGraphDefaults(null);
const signature = (settings) => JSON.stringify(settings);
export const isBuiltinGraphDefaults = (settings) => signature(settings) === signature(BUILTIN);

const read = () => {
  try {
    const raw = stored.read();
    return normalizeGraphDefaults(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeGraphDefaults(null);
  }
};

// One snapshot object until something changes (useSyncExternalStore).
// Read again for another user.
let snapshot = null;
let snapshotOwner = '';
const listeners = new Set();
const publish = (next) => {
  snapshot = next;
  snapshotOwner = getPreferenceOwner();
  listeners.forEach((listener) => listener());
};
subscribePreferenceOwner(() => listeners.forEach((listener) => listener()));

export const getGraphDefaults = () => {
  if (!snapshot || snapshotOwner !== getPreferenceOwner()) {
    snapshotOwner = getPreferenceOwner();
    snapshot = read();
  }
  return snapshot;
};

// patch: top-level keys; `limit`, `layout` and `geo` are merged into what is there.
// -> false when the browser would not keep them (full or blocked): they then
// hold for this visit only, and the caller says so.
export const setGraphDefaults = (patch = {}) => {
  const current = getGraphDefaults();
  const next = normalizeGraphDefaults({
    ...current,
    ...patch,
    limit: { ...current.limit, ...(patch.limit || {}) },
    layout: { ...current.layout, ...(patch.layout || {}) },
    geo: { ...current.geo, ...(patch.geo || {}) },
  });
  if (signature(next) === signature(current)) return true;
  const kept = stored.write(JSON.stringify(next));
  publish(next);
  return kept;
};

export const resetGraphDefaults = () => {
  stored.remove();
  publish(normalizeGraphDefaults(null));
};

export const subscribeGraphDefaults = (listener) => {
  listeners.add(listener);
  // Another tab changed them.
  const onStorage = (event) => {
    if (stored.isKey(event.key)) publish(read());
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
};

// For tests: forget what was read.
export const forgetGraphDefaults = () => { snapshot = null; };
