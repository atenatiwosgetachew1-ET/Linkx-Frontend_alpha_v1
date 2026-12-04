// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { readPersonalIdle, savePersonalIdle, syncPersonalIdle, writePersonalIdle } from './personalIdle.js';

afterEach(() => localStorage.clear());

describe('each user’s inactivity times, kept by the Service (B-55, 2026-12-02)', () => {
  it('read at sign-in into this browser, and saved there on a change', async () => {
    const apiFetch = vi.fn(async (path, options = {}) => {
      if (options.method === 'PUT') return { idle_warning_ms: options.body.idle_warning_ms, idle_lock_ms: options.body.idle_lock_ms, max_idle_timeout_ms: null, policy: {} };
      return { idle_warning_ms: 300000, idle_lock_ms: null, max_idle_timeout_ms: null, policy: {} };
    });
    expect(await syncPersonalIdle(apiFetch, 'ana')).toBe(true);
    expect(readPersonalIdle('ana')).toEqual({ warningMs: 300000 });
    expect(await savePersonalIdle(apiFetch, 'ana', { warningMs: 240000, lockMs: 480000 })).toEqual({ ok: true, message: '' });
    expect(apiFetch).toHaveBeenLastCalledWith('/api/v1/me/idle-preferences', expect.objectContaining({ method: 'PUT', body: { idle_warning_ms: 240000, idle_lock_ms: 480000, max_idle_timeout_ms: null } }));
    expect(readPersonalIdle('ana')).toEqual({ warningMs: 240000, lockMs: 480000 });
  });

  it('a refusal says why and goes back to what the Service keeps', async () => {
    const apiFetch = vi.fn(async (path, options = {}) => {
      if (options.method === 'PUT') throw Object.assign(new Error('x'), { status: 400, data: { code: 'above_policy', field: 'idle_lock_ms', max: 900000 } });
      return { idle_warning_ms: 300000 };
    });
    await syncPersonalIdle(apiFetch, 'ana');
    const result = await savePersonalIdle(apiFetch, 'ana', { lockMs: 1800000 });
    expect(result).toEqual({ ok: false, message: 'That is longer than your organisation allows: at most 15 minutes.' });
    expect(readPersonalIdle('ana')).toEqual({ warningMs: 300000 });
  });

  it('the shared account (not available on the Service) keeps its times in this browser', async () => {
    writePersonalIdle('shared', { lockMs: 600000 });
    const apiFetch = vi.fn(async (path, options = {}) => {
      if (!options.method) throw Object.assign(new Error('x'), { status: 403, data: { code: 'not_available' } });
      throw new Error('must not save');
    });
    expect(await syncPersonalIdle(apiFetch, 'shared')).toBe(false);
    expect(readPersonalIdle('shared')).toEqual({ lockMs: 600000 });
    expect(await savePersonalIdle(apiFetch, 'shared', { lockMs: 300000 })).toEqual({ ok: true, message: '' });
    expect(readPersonalIdle('shared')).toEqual({ lockMs: 300000 });
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });
});
