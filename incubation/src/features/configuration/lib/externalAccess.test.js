import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '../../../services/apiClient.js';
import {
  EXTERNAL_ACCESS_PATH,
  canChangeExternalAccess,
  canSeeExternalAccess,
  cleanReason,
  forgetExternalAccess,
  getExternalAccess,
  loadExternalAccess,
  readExternalAccess,
  setExternalAccess,
} from './externalAccess.js';

const granted = (...held) => (permission) => held.includes(permission);
const OFF = { enabled: false, changed_at: '2026-12-03T08:00:00+00:00', changed_by: 'admin', reason: 'Suspected leak' };

describe('external access (B-61)', () => {
  it('is seen with either privilege, changed only with both', () => {
    expect(canSeeExternalAccess(granted('users:manage'))).toBe(true);
    expect(canSeeExternalAccess(granted('config:write'))).toBe(true);
    expect(canSeeExternalAccess(granted('config:read'))).toBe(false);
    expect(canChangeExternalAccess(granted('config:write'))).toBe(false);
    expect(canChangeExternalAccess(granted('config:write', 'users:manage'))).toBe(true);
  });

  it('reads the Service’s four fields; nothing without a boolean state', () => {
    expect(readExternalAccess({ message: 'success', results: OFF })).toEqual({ enabled: false, changedAt: OFF.changed_at, changedBy: 'admin', reason: 'Suspected leak' });
    expect(readExternalAccess({ results: { enabled: true, changed_at: null, changed_by: null, reason: null } })).toEqual({ enabled: true, changedAt: null, changedBy: null, reason: null });
    expect(readExternalAccess({ results: { enabled: 'false' } })).toBeNull();
  });

  it('collapses runs of spaces in the reason, as the Service does', () => {
    expect(cleanReason('  a   leak\n on X ')).toBe('a leak on X');
  });

  it('loads into the shared state, and forgets it', async () => {
    const apiFetch = vi.fn(async () => ({ message: 'success', results: OFF }));
    await loadExternalAccess(apiFetch);
    expect(apiFetch).toHaveBeenCalledWith(EXTERNAL_ACCESS_PATH, expect.objectContaining({ suppressForbiddenHandler: true }));
    expect(getExternalAccess().enabled).toBe(false);
    forgetExternalAccess();
    expect(getExternalAccess()).toBeNull();
  });

  it('sends only enabled and the cleaned reason; refuses an empty or long reason before sending', async () => {
    const apiFetch = vi.fn(async () => ({ message: 'success', changed: true, results: OFF }));
    expect((await setExternalAccess(apiFetch, { enabled: false, reason: '   ' })).ok).toBe(false);
    expect((await setExternalAccess(apiFetch, { enabled: false, reason: 'x'.repeat(501) })).message).toMatch(/500/);
    expect(apiFetch).not.toHaveBeenCalled();
    const result = await setExternalAccess(apiFetch, { enabled: false, reason: ' Suspected   leak ' });
    expect(apiFetch).toHaveBeenCalledWith(EXTERNAL_ACCESS_PATH, expect.objectContaining({ method: 'PUT', body: { enabled: false, reason: 'Suspected leak' } }));
    expect(result).toMatchObject({ ok: true, changed: true });
    expect(getExternalAccess().enabled).toBe(false);
    forgetExternalAccess();
  });

  it('words the Service’s refusals', async () => {
    const refuse = (status, data) => vi.fn(async () => { throw new ApiError('refused', { status, data }); });
    expect((await setExternalAccess(refuse(403, { code: 'users_only' }), { enabled: true, reason: 'ok' })).message).toMatch(/not a service account/);
    expect((await setExternalAccess(refuse(403, { code: 'forbidden', permission: 'users:manage' }), { enabled: true, reason: 'ok' })).message).toMatch(/users:manage/);
    expect((await setExternalAccess(refuse(400, { code: 'invalid_field', invalid_fields: ['reason'], max: 500 }), { enabled: true, reason: 'ok' })).message).toMatch(/longer than 500/);
  });
});
