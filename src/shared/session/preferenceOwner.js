// Whose preferences this browser keeps now (docs/working-guide.md §3:
// preferences are kept per user; owner, 2026-12-25 for the Libraries
// defaults and icon sets). The owner is the signed-in account's owner key
// (workspaceOwnerKey), set by SessionLifecycle; '' while no one is signed in.
//
// A per-user value lives under `<base>|<owner>`. A value kept before it was
// per user (one key for the whole browser) is adopted once by the first
// account that reads it, and that key is then removed, so nothing goes over
// to a second account. With no owner the old browser-wide key is read and
// written as before (no window that changes these is open while signed out).
//
// Kept: the newest few owners only (linkx.preferences.owners.v1); the values
// of an owner that falls out are removed, so a shared workstation does not
// grow for ever.

export const PREFERENCE_OWNERS_KEY = 'linkx.preferences.owners.v1';
const MAX_OWNERS = 20;
// What a per-user key's base looks like ("linkx.graph.defaults.v2").
const BASE_RE = /^linkx\.[\w.]+\.v\d+$/;

let owner = '';
let pending = false;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

export const getPreferenceOwner = () => owner;

export const subscribePreferenceOwner = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// The values of owners that fell out of the newest few.
const forgetOwners = (dropped) => {
  const keys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key && dropped.some((who) => key.endsWith(`|${who}`) && BASE_RE.test(key.slice(0, key.length - who.length - 1)))) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
};

const rememberOwner = (who) => {
  try {
    const value = JSON.parse(localStorage.getItem(PREFERENCE_OWNERS_KEY) || '{}');
    const all = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const sorted = Object.entries({ ...all, [who]: Date.now() }).sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0));
    localStorage.setItem(PREFERENCE_OWNERS_KEY, JSON.stringify(Object.fromEntries(sorted.slice(0, MAX_OWNERS))));
    const dropped = sorted.slice(MAX_OWNERS).map(([key]) => key);
    if (dropped.length) forgetOwners(dropped);
  } catch {
    // Storage refused: nothing to keep or forget.
  }
};

// `defer`: set during a render (SessionLifecycle), so what renders next reads
// the new owner's values at once; the stores' listeners hear of it just after.
export const setPreferenceOwner = (next, { defer = false } = {}) => {
  const value = typeof next === 'string' ? next.slice(0, 260) : '';
  if (value === owner) return;
  owner = value;
  if (value) rememberOwner(value);
  if (!defer) {
    notify();
    return;
  }
  if (pending) return;
  pending = true;
  queueMicrotask(() => {
    pending = false;
    notify();
  });
};

// One per-user value: `base` (versioned) for the owner's key, `legacyKey`
// the browser-wide key it replaces.
export const userPreference = (base, legacyKey) => {
  const keyFor = () => (owner ? `${base}|${owner}` : legacyKey);
  return {
    key: keyFor,
    // -> the stored text, or null.
    read: () => {
      const key = keyFor();
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null || !owner || !legacyKey) return raw;
        const old = localStorage.getItem(legacyKey);
        if (old === null) return null;
        // Adopted once, by this account; the browser-wide copy goes.
        try {
          localStorage.setItem(key, old);
        } catch { /* storage full: kept for this visit only */ }
        localStorage.removeItem(legacyKey);
        return old;
      } catch {
        return null;
      }
    },
    // -> true when kept, false when the browser refused (full or blocked).
    write: (text) => {
      try {
        localStorage.setItem(keyFor(), text);
        return true;
      } catch {
        return false;
      }
    },
    remove: () => {
      try {
        localStorage.removeItem(keyFor());
      } catch { /* nothing to remove */ }
    },
    // A storage event (another tab) about this owner's value.
    isKey: (eventKey) => eventKey === keyFor(),
  };
};
