// Which on-graph components the Graph windows show (not in production;
// analyst decision 2026-11-15): the minimap, the relationship legend and the
// Graph Alerts / Pinned Evidence cards, and the grid lines (off until
// chosen; owner, 2026-12-07). Kept in this browser per user (owner,
// 2026-12-25) and shared by that user's Graph windows, which follow changes
// at once.

import { getPreferenceOwner, subscribePreferenceOwner, userPreference } from '../../../shared/session/preferenceOwner.js';

// The browser-wide key (used while no one is signed in, and adopted once by
// the first account that reads it); per user: `linkx.graph.overlays.v2|<owner>`.
export const OVERLAY_PREFS_KEY = 'linkx_graph_overlays_v1';
export const OVERLAY_PREFS_BASE = 'linkx.graph.overlays.v2';
const stored = userPreference(OVERLAY_PREFS_BASE, OVERLAY_PREFS_KEY);
// The key the signed-in user's choices are kept under.
export const overlayPrefsKey = () => stored.key();

export const OVERLAY_COMPONENTS = Object.freeze([
  { key: 'minimap', label: 'Minimap', hint: 'Shown while part of the graph is outside the view' },
  { key: 'legend', label: 'Relationship legend', hint: 'Line types, bottom-left' },
  { key: 'glyphs', label: 'Node badges', hint: 'Alert, pinned, flag, note, group and merged badges on nodes' },
  { key: 'alerts', label: 'Graph Alerts', hint: 'Alert card, bottom-right' },
  { key: 'pinned', label: 'Pinned Evidence', hint: 'Pinned items card, top-right' },
  { key: 'combined', label: 'Merged & Grouped', hint: 'Merged and grouped nodes card, top-left' },
  // `apart`: a working aid, not one of the cards and marks: the menu's "All"
  // leaves it as it is.
  { key: 'grid', label: 'Grid lines', hint: 'A reference grid behind the graph; on screen only', apart: true },
]);

export const DEFAULT_OVERLAY_PREFS = Object.freeze({ minimap: true, legend: true, glyphs: true, alerts: true, pinned: true, combined: true, grid: false });

export const normalizeOverlayPrefs = (value) => {
  const source = value && typeof value === 'object' ? value : {};
  // Not said: the component's default (shown, except the grid lines).
  return Object.fromEntries(Object.entries(DEFAULT_OVERLAY_PREFS).map(([key, shown]) => [key, typeof source[key] === 'boolean' ? source[key] : shown]));
};

// Read again for another user.
let cache = null;
let cacheOwner = '';
const listeners = new Set();
subscribePreferenceOwner(() => listeners.forEach((listener) => listener()));

const read = () => {
  try {
    return normalizeOverlayPrefs(JSON.parse(stored.read() || 'null'));
  } catch {
    return normalizeOverlayPrefs(null);
  }
};

export const getOverlayPrefs = () => {
  if (!cache || cacheOwner !== getPreferenceOwner()) {
    cacheOwner = getPreferenceOwner();
    cache = read();
  }
  return cache;
};

// -> false when the browser would not keep it (the choice then applies to
// this visit only, and the caller may say so).
const publish = (next) => {
  cache = next;
  cacheOwner = getPreferenceOwner();
  const kept = stored.write(JSON.stringify(next));
  listeners.forEach((listener) => listener());
  return kept;
};

export const setOverlayPref = (key, on) => {
  const current = getOverlayPrefs();
  if (!(key in current) || current[key] === Boolean(on)) return true;
  return publish({ ...current, [key]: Boolean(on) });
};

export const subscribeOverlayPrefs = (listener) => {
  listeners.add(listener);
  // Other browser tabs.
  const onStorage = (event) => {
    if (!stored.isKey(event.key)) return;
    cache = read();
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

// Tests.
export const resetOverlayPrefsCache = () => {
  cache = null;
};
