import { BUILTIN_TABLE_START, LINK_BUILT_INS, NODE_BUILT_INS, TABLE_SCOPES, TABLE_TABS } from './tableRows.js';
import { getPreferenceOwner, subscribePreferenceOwner, userPreference } from '../../../shared/session/preferenceOwner.js';

// How a Table window starts (Libraries ▸ Table defaults; analyst request
// 2026-11-23): the tab it opens on, its scope, whether it follows the
// graph's selection, which built-in columns it shows and how its rows are
// sorted, and how Print table starts. Kept in this browser (localStorage),
// per user (owner, 2026-12-25).
// A Table window reads them until it has a state of its own (its first
// change); from then on it keeps what it has.
//
// Only the built-in columns can be chosen here: the property columns come
// from each graph's data, and are shown or hidden in the window.

// Per user: `linkx.table.defaults.v2|<owner>`; the browser-wide v1 is adopted
// once by the first account that reads it (preferenceOwner.js).
export const TABLE_DEFAULTS_LEGACY_KEY = 'linkx.table.defaults.v1';
export const TABLE_DEFAULTS_BASE = 'linkx.table.defaults.v2';
const stored = userPreference(TABLE_DEFAULTS_BASE, TABLE_DEFAULTS_LEGACY_KEY);
// The key the signed-in user's defaults are kept under.
export const tableDefaultsKey = () => stored.key();
export const TABLE_PRINT_ROWS = Object.freeze(['shown', 'all', 'selected']);
export const TABLE_PRINT_PAGES = Object.freeze(['auto', 'portrait', 'landscape']);
const BUILT_INS = { nodes: NODE_BUILT_INS, links: LINK_BUILT_INS };

export const BUILTIN_TABLE_DEFAULTS = Object.freeze({
  ...BUILTIN_TABLE_START,
  print: Object.freeze({ rows: 'shown', page: 'auto' }),
});

// Cleaned on read: known values only; a tab never hides all of its
// built-in columns; a sort only by a built-in column.
export const normalizeTableDefaults = (input) => {
  const source = input && typeof input === 'object' ? input : {};
  const hiddenOf = (tab) => {
    const keys = BUILT_INS[tab].map((column) => column.key);
    const hidden = keys.filter((key) => Array.isArray(source.hidden?.[tab]) && source.hidden[tab].includes(key));
    return hidden.length >= keys.length ? hidden.slice(1) : hidden;
  };
  const sortOf = (tab) => {
    const value = source.sort?.[tab];
    return value && BUILT_INS[tab].some((column) => column.key === value.key) ? { key: value.key, dir: value.dir === 'desc' ? 'desc' : 'asc' } : null;
  };
  return {
    tab: TABLE_TABS.includes(source.tab) ? source.tab : BUILTIN_TABLE_DEFAULTS.tab,
    scope: TABLE_SCOPES.some((entry) => entry.id === source.scope) ? source.scope : BUILTIN_TABLE_DEFAULTS.scope,
    follow: source.follow === undefined ? BUILTIN_TABLE_DEFAULTS.follow : source.follow !== false,
    hidden: { nodes: hiddenOf('nodes'), links: hiddenOf('links') },
    sort: { nodes: sortOf('nodes'), links: sortOf('links') },
    print: {
      rows: TABLE_PRINT_ROWS.includes(source.print?.rows) ? source.print.rows : BUILTIN_TABLE_DEFAULTS.print.rows,
      page: TABLE_PRINT_PAGES.includes(source.print?.page) ? source.print.page : BUILTIN_TABLE_DEFAULTS.print.page,
    },
  };
};

const signature = (defaults) => JSON.stringify(defaults);
const BUILTIN_SIGNATURE = signature(normalizeTableDefaults(null));
export const isBuiltinTableDefaults = (defaults) => signature(defaults) === BUILTIN_SIGNATURE;

const read = () => {
  try {
    const raw = stored.read();
    return normalizeTableDefaults(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeTableDefaults(null);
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

export const getTableDefaults = () => {
  if (!snapshot || snapshotOwner !== getPreferenceOwner()) {
    snapshotOwner = getPreferenceOwner();
    snapshot = read();
  }
  return snapshot;
};

// patch: top-level keys; `hidden`, `sort` and `print` are merged into what
// is there. -> false when the browser would not keep them (full or blocked):
// they then hold for this visit only, and the caller says so.
export const setTableDefaults = (patch = {}) => {
  const current = getTableDefaults();
  const next = normalizeTableDefaults({
    ...current,
    ...patch,
    hidden: { ...current.hidden, ...(patch.hidden || {}) },
    sort: { ...current.sort, ...(patch.sort || {}) },
    print: { ...current.print, ...(patch.print || {}) },
  });
  if (signature(next) === signature(current)) return true;
  const kept = stored.write(JSON.stringify(next));
  publish(next);
  return kept;
};

export const resetTableDefaults = () => {
  stored.remove();
  publish(normalizeTableDefaults(null));
};

export const subscribeTableDefaults = (listener) => {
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
export const forgetTableDefaults = () => { snapshot = null; };
