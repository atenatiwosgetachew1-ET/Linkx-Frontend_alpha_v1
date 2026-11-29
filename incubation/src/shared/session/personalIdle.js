// Each user's own inactivity times (owner's decision 2026-11-29): like the
// theme, a personal preference that needs no permission. The Service's
// session policy (Configuration ▸ System, config:write) is the ceiling: a
// user may warn, lock and sign out sooner than it says, never later, so an
// idle workstation still locks within the organisation's limits.
//
// Kept in this browser, per user (one key per workspace owner), until the
// Service keeps it with the account (backend-requests.md B-55).
import { useSyncExternalStore } from 'react';

import { normalizeIdleSettings } from './idlePolicy.js';

const KEY = 'linkx.idle.personal.v1';
const MAX_OWNERS = 20;
const FIELDS = ['warningMs', 'lockMs', 'timeoutMs'];

const listeners = new Set();
const readAll = () => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

// A user's own times ({ warningMs, lockMs, timeoutMs }), or null.
export const readPersonalIdle = (owner) => {
  const kept = readAll()[String(owner || '')];
  if (!kept || typeof kept !== 'object') return null;
  const value = Object.fromEntries(FIELDS.filter((field) => Number.isFinite(kept[field]) && kept[field] >= 0).map((field) => [field, kept[field]]));
  return Object.keys(value).length ? value : null;
};

// null: back to the organisation's.
export const writePersonalIdle = (owner, value) => {
  const key = String(owner || '');
  if (!key) return;
  const all = readAll();
  delete all[key];
  if (value) all[key] = Object.fromEntries(FIELDS.filter((field) => Number.isFinite(value[field])).map((field) => [field, Math.round(value[field])]));
  const kept = Object.entries(all).slice(-MAX_OWNERS);
  try {
    if (kept.length) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)));
    else localStorage.removeItem(KEY);
  } catch { /* stores nothing: the organisation's times apply */ }
  listeners.forEach((listener) => listener());
};

// What the idle timer uses: the user's own times, never later than the
// policy's, kept in order (warning before lock before sign-out).
export const effectiveIdleSettings = (policy, personal) => {
  if (!personal) return policy;
  const pick = (field) => (Number.isFinite(personal[field]) ? Math.min(personal[field], policy[field]) : policy[field]);
  return normalizeIdleSettings({
    enabled: policy.enabled,
    lockRequiresReauth: policy.lockRequiresReauth,
    warningMs: pick('warningMs'),
    lockMs: pick('lockMs'),
    timeoutMs: pick('timeoutMs'),
  }, policy);
};

const readSnapshot = () => {
  try {
    return localStorage.getItem(KEY) || '';
  } catch {
    return '';
  }
};

const subscribe = (listener) => {
  listeners.add(listener);
  const onStorage = (event) => { if (event.key === KEY) listener(); };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

// The user's own times, following changes (this tab and the others).
export const usePersonalIdle = (owner) => {
  useSyncExternalStore(subscribe, readSnapshot, () => '');
  return readPersonalIdle(owner);
};
