// Each user's own inactivity times (owner's decision 2026-11-29): like the
// theme, a personal preference that needs no permission. The Service's
// session policy (Configuration ▸ System, config:write) is the ceiling: a
// user may warn, lock and sign out sooner than it says, never later, so an
// idle workstation still locks within the organisation's limits.
//
// Kept by the Service with the account (B-55, live 2026-12-02): read at
// sign-in into this browser's copy (what the idle timer reads), and saved
// there on each change. The shared auto-login account has none on the Service
// (403 not_available): its times stay in this browser, as before.
import { useSyncExternalStore } from 'react';

import { normalizeIdleSettings } from './idlePolicy.js';
import { getServiceRefusalMessage } from '../../services/apiErrors.js';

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

/* ── The Service's copy (B-55) ───────────────────────────────────────── */

// The Service's names for the fields.
const SERVICE_FIELDS = { warningMs: 'idle_warning_ms', lockMs: 'idle_lock_ms', timeoutMs: 'max_idle_timeout_ms' };
// Owners whose times the Service keeps (read from it at this sign-in).
const serviceOwners = new Set();

const fromService = (data) => {
  const body = data?.results && typeof data.results === 'object' ? data.results : data;
  const value = Object.fromEntries(Object.entries(SERVICE_FIELDS)
    .filter(([, name]) => Number.isFinite(body?.[name]) && body[name] >= 0)
    .map(([field, name]) => [field, body[name]]));
  return Object.keys(value).length ? value : null;
};

// At sign-in: the Service's times become this browser's copy. A refusal (the
// shared account) or an older Service leaves the browser's copy as it is.
export const syncPersonalIdle = async (apiFetch, owner) => {
  if (!apiFetch || !owner) return false;
  try {
    const data = await apiFetch('/api/v1/me/idle-preferences', { suppressForbiddenHandler: true });
    serviceOwners.add(String(owner));
    writePersonalIdle(owner, fromService(data));
    return true;
  } catch {
    serviceOwners.delete(String(owner));
    return false;
  }
};

// The words for a refused save.
const refusalText = (error) => {
  const body = error?.data || error?.response?.data || {};
  if (body.code === 'above_policy' && Number.isFinite(body.max)) return `That is longer than your organisation allows: at most ${Math.round(body.max / 60000)} minutes.`;
  if (body.code === 'above_policy') return 'That is longer than your organisation allows.';
  // The app's refusal wording, never the Service's raw text (settings-A G7).
  return getServiceRefusalMessage(error) || 'Your times could not be saved. Try again.';
};

// A change from Settings ▸ Preferences: kept here at once (the idle timer
// follows), and on the Service when it keeps them. null: the organisation's.
// -> { ok, message }
export const savePersonalIdle = async (apiFetch, owner, value) => {
  writePersonalIdle(owner, value);
  if (!apiFetch || !serviceOwners.has(String(owner))) return { ok: true, message: '' };
  const body = Object.fromEntries(Object.entries(SERVICE_FIELDS).map(([field, name]) => [name, Number.isFinite(value?.[field]) ? Math.round(value[field]) : null]));
  try {
    const data = await apiFetch('/api/v1/me/idle-preferences', { method: 'PUT', body, suppressForbiddenHandler: true });
    writePersonalIdle(owner, fromService(data));
    return { ok: true, message: '' };
  } catch (error) {
    // Refused: back to what the Service keeps.
    await syncPersonalIdle(apiFetch, owner);
    return { ok: false, message: refusalText(error) };
  }
};

