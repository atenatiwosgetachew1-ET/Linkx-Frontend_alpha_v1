import { DEFAULT_SCHEMA, SCHEMA_NAMES } from './chartColors.js';
import { CHART_METRICS, isMetricAvailable } from './chartMetrics.js';
import { getPreferenceOwner, subscribePreferenceOwner, userPreference } from '../../../shared/session/preferenceOwner.js';

// How a Chart window starts (Libraries ▸ Charts; analyst request
// 2026-11-23): its scope, how its charts come up, which ones come up by
// themselves, their colours, and whether they follow the graph's selection.
// Kept in this browser (localStorage), per user (owner, 2026-12-25). A Chart window reads them until it
// has a state of its own (its first change, or the first charts coming up);
// from then on it keeps what it has.

// Per user: `linkx.chart.defaults.v2|<owner>`; the browser-wide v1 is adopted
// once by the first account that reads it (preferenceOwner.js).
export const CHART_DEFAULTS_LEGACY_KEY = 'linkx.chart.defaults.v1';
export const CHART_DEFAULTS_BASE = 'linkx.chart.defaults.v2';
const stored = userPreference(CHART_DEFAULTS_BASE, CHART_DEFAULTS_LEGACY_KEY);
// The key the signed-in user's defaults are kept under.
export const chartDefaultsKey = () => stored.key();
const SCOPES = ['drawn', 'selected', 'all'];
const MODES = ['auto', 'manual'];

// The charts Automatic brought up before this could be chosen: the
// Global-level ones.
export const builtinAutoMetrics = () => CHART_METRICS.filter((metric) => metric.group === 'global' && isMetricAvailable(metric)).map((metric) => metric.id);

export const BUILTIN_CHART_DEFAULTS = Object.freeze({
  scope: 'drawn',
  mode: 'auto',
  colorful: true,
  schema: DEFAULT_SCHEMA,
  follow: true,
  autoMetrics: Object.freeze(builtinAutoMetrics()),
});

// Cleaned on read: known values only; the charts in the menu's order, each
// once, available ones only.
export const normalizeChartDefaults = (input) => {
  const chosen = Array.isArray(input?.autoMetrics) ? new Set(input.autoMetrics) : null;
  return {
    scope: SCOPES.includes(input?.scope) ? input.scope : BUILTIN_CHART_DEFAULTS.scope,
    mode: MODES.includes(input?.mode) ? input.mode : BUILTIN_CHART_DEFAULTS.mode,
    colorful: input?.colorful === undefined ? BUILTIN_CHART_DEFAULTS.colorful : input.colorful !== false,
    schema: SCHEMA_NAMES.includes(input?.schema) ? input.schema : BUILTIN_CHART_DEFAULTS.schema,
    follow: input?.follow === undefined ? BUILTIN_CHART_DEFAULTS.follow : input.follow !== false,
    autoMetrics: chosen
      ? CHART_METRICS.filter((metric) => chosen.has(metric.id) && isMetricAvailable(metric)).map((metric) => metric.id)
      : [...BUILTIN_CHART_DEFAULTS.autoMetrics],
  };
};

const sameDefaults = (a, b) => a.scope === b.scope && a.mode === b.mode && a.colorful === b.colorful && a.schema === b.schema && a.follow === b.follow
  && a.autoMetrics.length === b.autoMetrics.length && a.autoMetrics.every((id, index) => id === b.autoMetrics[index]);
export const isBuiltinChartDefaults = (defaults) => sameDefaults(defaults, BUILTIN_CHART_DEFAULTS);

const read = () => {
  try {
    const raw = stored.read();
    return normalizeChartDefaults(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeChartDefaults(null);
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

export const getChartDefaults = () => {
  if (!snapshot || snapshotOwner !== getPreferenceOwner()) {
    snapshotOwner = getPreferenceOwner();
    snapshot = read();
  }
  return snapshot;
};

// -> false when the browser would not keep them (full or blocked): they then
// hold for this visit only, and the caller says so.
export const setChartDefaults = (patch) => {
  const next = normalizeChartDefaults({ ...getChartDefaults(), ...patch });
  if (sameDefaults(next, getChartDefaults())) return true;
  const kept = stored.write(JSON.stringify(next));
  publish(next);
  return kept;
};

export const resetChartDefaults = () => {
  stored.remove();
  publish(normalizeChartDefaults(null));
};

export const subscribeChartDefaults = (listener) => {
  listeners.add(listener);
  // Another tab changed them. One listener per subscriber, so an
  // unsubscribe never leaves the others deaf (libraries-B gap 14).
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
export const forgetChartDefaults = () => { snapshot = null; };
