import { GRID_UNITS } from './graphGrid.js';

// The grid lines' own choices (owner, 2026-12-07): what the ruler measures
// in, and whether entities snap to the lines when dragged. Kept on the
// device and shared by every Graph window, as the on-graph components are
// (overlayPrefs.js, which holds whether the grid shows at all).

export const GRID_PREFS_KEY = 'linkx_graph_grid_v1';
export const DEFAULT_GRID_PREFS = Object.freeze({ unit: 'units', snap: false });

export const normalizeGridPrefs = (value) => {
  const source = value && typeof value === 'object' ? value : {};
  return {
    unit: GRID_UNITS.some((unit) => unit.id === source.unit) ? source.unit : DEFAULT_GRID_PREFS.unit,
    snap: source.snap === true,
  };
};

let cache = null;
const listeners = new Set();

const read = () => {
  try {
    return normalizeGridPrefs(JSON.parse(localStorage.getItem(GRID_PREFS_KEY) || 'null'));
  } catch {
    return normalizeGridPrefs(null);
  }
};

export const getGridPrefs = () => {
  if (!cache) cache = read();
  return cache;
};

export const setGridPref = (key, value) => {
  const current = getGridPrefs();
  // Not a unit: the choice stays as it is.
  if (key === 'unit' && !GRID_UNITS.some((unit) => unit.id === value)) return;
  const next = normalizeGridPrefs({ ...current, [key]: value });
  if (next.unit === current.unit && next.snap === current.snap) return;
  cache = next;
  try {
    localStorage.setItem(GRID_PREFS_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: the choice applies to this session only.
  }
  listeners.forEach((listener) => listener());
};

export const subscribeGridPrefs = (listener) => {
  listeners.add(listener);
  // Other browser tabs.
  const onStorage = (event) => {
    if (event.key !== GRID_PREFS_KEY) return;
    cache = null;
    listener();
  };
  globalThis.addEventListener?.('storage', onStorage);
  return () => {
    listeners.delete(listener);
    globalThis.removeEventListener?.('storage', onStorage);
  };
};

// Tests: forget what was read.
export const resetGridPrefsCache = () => {
  cache = null;
};
