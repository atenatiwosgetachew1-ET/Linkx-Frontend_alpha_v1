// One switch for external access, for emergencies (owner, 2026-12-03; B-61,
// live 2026-12-03). While it is off the Service refuses every service-account
// token, the external API key and the parent's shared-secret sign-in
// (403 external_access_off), and holds what Linkx would send out. People
// signed in to the app go on working. It stops traffic; it does not withdraw
// credentials.
//
//   GET /api/v1/system/external-access   users:manage or config:write
//   PUT /api/v1/system/external-access   config:write and users:manage, a
//       person (not a service account), { enabled, reason } (1-500 chars)
//
// The state is kept here for the Configuration card and the administrators'
// banner; it is read again every minute while someone who may see it is
// signed in (the Service applies a change within 3 seconds).
import { useSyncExternalStore } from 'react';

import { getServiceRefusalMessage } from '../../../services/apiErrors.js';
import { formatDateTime } from '../../tasks/lib/taskFormat.js';

export const EXTERNAL_ACCESS_PATH = '/api/v1/system/external-access';
export const REASON_MAX = 500;

// Who may see the state, and who may change it (privileges by weight).
export const canSeeExternalAccess = (can) => Boolean(can?.('users:manage') || can?.('config:write'));
export const canChangeExternalAccess = (can) => Boolean(can?.('users:manage') && can?.('config:write'));

const text = (value, max = 200) => (typeof value === 'string' ? value.slice(0, max) : null);

// The Service's four fields; null for anything unreadable.
export const readExternalAccess = (data) => {
  const value = data?.results && typeof data.results === 'object' ? data.results : data;
  if (!value || typeof value.enabled !== 'boolean') return null;
  return {
    enabled: value.enabled,
    changedAt: text(value.changed_at, 40),
    changedBy: text(value.changed_by, 120),
    reason: text(value.reason, REASON_MAX),
  };
};

// "2026-12-03 08:00 by admin": when it was last changed, and by whom.
export const externalAccessSince = (value) => {
  if (!value?.changedAt) return '';
  return [formatDateTime(value.changedAt), value.changedBy ? `by ${value.changedBy}` : ''].filter(Boolean).join(' ');
};

// Runs of spaces collapsed, as the Service does; '' when empty.
export const cleanReason = (value) => String(value || '').replace(/\s+/g, ' ').trim();

/* ── The state now ───────────────────────────────────────────────────── */

let state = null;
const listeners = new Set();
const emit = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getExternalAccess = () => state;
export const useExternalAccess = () => useSyncExternalStore(subscribe, getExternalAccess);
export const forgetExternalAccess = () => emit(null);

/* ── The Service ─────────────────────────────────────────────────────── */

export const loadExternalAccess = async (apiFetch, { signal } = {}) => {
  try {
    const data = await apiFetch(EXTERNAL_ACCESS_PATH, { signal, suppressForbiddenHandler: true });
    const value = readExternalAccess(data);
    if (value) emit(value);
    return { ok: Boolean(value), value };
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    return { ok: false, value: null, message: getServiceRefusalMessage(error) || 'The state of external access could not be read.' };
  }
};

export const setExternalAccess = async (apiFetch, { enabled, reason }) => {
  const cleaned = cleanReason(reason);
  if (!cleaned) return { ok: false, message: 'Give the reason for the change.' };
  if (cleaned.length > REASON_MAX) return { ok: false, message: `The reason is longer than ${REASON_MAX} characters.` };
  try {
    const data = await apiFetch(EXTERNAL_ACCESS_PATH, { method: 'PUT', body: { enabled: Boolean(enabled), reason: cleaned }, suppressForbiddenHandler: true });
    const value = readExternalAccess(data);
    if (value) emit(value);
    return { ok: true, changed: data?.changed !== false, value };
  } catch (error) {
    const body = error?.data || {};
    if (body.code === 'invalid_field' && Array.isArray(body.invalid_fields) && body.invalid_fields.includes('reason')) {
      return { ok: false, message: Number.isFinite(body.max) ? `The reason is longer than ${body.max} characters.` : 'The reason is not accepted: give 1 to 500 characters.' };
    }
    return { ok: false, message: getServiceRefusalMessage(error) || 'External access could not be changed. Try again.' };
  }
};
