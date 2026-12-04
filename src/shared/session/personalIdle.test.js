// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';

import { normalizeIdleSettings } from './idlePolicy.js';
import { effectiveIdleSettings, readPersonalIdle, writePersonalIdle } from './personalIdle.js';

const MIN = 60000;
const policy = normalizeIdleSettings({ warningMs: 14 * MIN, lockMs: 15 * MIN, timeoutMs: 60 * MIN });

beforeEach(() => localStorage.clear());

describe('each user’s own inactivity times (2026-11-29)', () => {
  it('none set: the organisation’s', () => {
    expect(effectiveIdleSettings(policy, readPersonalIdle('1|ana'))).toBe(policy);
  });

  it('sooner than the policy: taken, and kept in order', () => {
    writePersonalIdle('1|ana', { lockMs: 5 * MIN });
    const own = effectiveIdleSettings(policy, readPersonalIdle('1|ana'));
    expect(own.lockMs).toBe(5 * MIN);
    expect(own.warningMs).toBeLessThan(own.lockMs);
    expect(own.timeoutMs).toBe(60 * MIN);
  });

  it('later than the policy: brought down to it', () => {
    writePersonalIdle('1|ana', { timeoutMs: 600 * MIN, lockMs: 90 * MIN });
    const own = effectiveIdleSettings(policy, readPersonalIdle('1|ana'));
    expect(own.timeoutMs).toBe(60 * MIN);
    expect(own.lockMs).toBe(15 * MIN);
  });

  it('per user, and back to the organisation’s', () => {
    writePersonalIdle('1|ana', { lockMs: 5 * MIN });
    expect(readPersonalIdle('2|ben')).toBeNull();
    writePersonalIdle('1|ana', null);
    expect(readPersonalIdle('1|ana')).toBeNull();
  });
});
