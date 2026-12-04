import { describe, expect, it } from 'vitest';

import {
  effectivePermissions,
  grantChoices,
  grantLock,
  grantsPayload,
  grantsProblem,
  grantsSummary,
  normalizeGrantHistory,
  normalizeGrantPolicy,
  normalizeUserGrants,
  permissionDrift,
  sameGrants,
  unmetRequirements,
} from './userGrants.js';

const POLICY = normalizeGrantPolicy({
  results: {
    grants: {
      enabled: true,
      grantable: ['batch:upload', 'config:write', 'alerts:feedback', 'users:manage'],
      role_only: ['superuser:manage'],
      requires: { 'batch:upload': ['source:create'] },
      reason: { min: 5, max: 100 },
      max_days: 30,
      history: true,
    },
  },
});

describe('grant policy', () => {
  it('is null until the Service enables it', () => {
    expect(normalizeGrantPolicy({ results: {} })).toBeNull();
    expect(normalizeGrantPolicy({ results: { grants: { enabled: false, grantable: ['x:y'] } } })).toBeNull();
  });
  it('never offers the privileges that hand out power, whatever the list says', () => {
    // config:write is role-only (the Service's answer).
    expect(POLICY.grantable).toEqual(['batch:upload', 'alerts:feedback']);
    expect(POLICY.timeZone).toBe('UTC');
    expect(POLICY.roleOnly).toEqual(expect.arrayContaining(['users:manage', 'superuser:manage', 'domains:manage', 'config:write']));
    expect(POLICY).toMatchObject({ reason: { min: 5, max: 100 }, maxDays: 30, history: true });
  });
});

describe('grants on an account', () => {
  const user = {
    permissions: ['graph:read', 'batch:upload'],
    grants: { added: [{ permission: 'batch:upload', reason: 'case 12', granted_by: 'boss', granted_at: '2026-11-30T10:00:00Z', expires_at: '2026-12-15' }], removed: [] },
  };
  it('takes the Service’s role_permissions as the base when sent', () => {
    expect(permissionDrift({ permissions: ['a:b', 'c:d'], role_permissions: ['a:b', 'c:d'] }, ['a:b'])).toEqual({ extra: [], missing: [] });
  });
  it('reads them, and works out the account’s privileges', () => {
    const grants = normalizeUserGrants(user);
    expect(grants.added[0]).toMatchObject({ permission: 'batch:upload', reason: 'case 12', grantedBy: 'boss', expiresAt: '2026-12-15' });
    expect(effectivePermissions(['graph:read', 'graph:create'], { added: grants.added, removed: [{ permission: 'graph:create', reason: 'x' }] })).toEqual(['batch:upload', 'graph:read']);
    expect(grantsSummary({ added: grants.added, removed: [{ permission: 'graph:create' }] })).toBe('+ batch:upload · − graph:create');
  });
  it('shows what neither the role nor a grant explains (B-56)', () => {
    expect(permissionDrift({ permissions: ['graph:read', 'config:write'] }, ['graph:read', 'graph:create'])).toEqual({ extra: ['config:write'], missing: ['graph:create'] });
    expect(permissionDrift(user, ['graph:read'])).toEqual({ extra: [], missing: [] });
    expect(permissionDrift(user, null)).toEqual({ extra: [], missing: [] });
  });
});

describe('who may give what', () => {
  const actor = ['batch:upload', 'config:write', 'users:manage'];
  it('only what the Service allows by hand, the actor holds, and never to oneself', () => {
    expect(grantLock('batch:upload', { policy: POLICY, actorPermissions: actor })).toBe('');
    expect(grantLock('alerts:feedback', { policy: POLICY, actorPermissions: actor })).toMatch(/does not hold/);
    expect(grantLock('users:manage', { policy: POLICY, actorPermissions: actor })).toMatch(/role only/);
    expect(grantLock('graph:read', { policy: POLICY, actorPermissions: actor })).toMatch(/not allow/);
    expect(grantLock('batch:upload', { policy: POLICY, actorPermissions: actor, self: true })).toMatch(/your own/);
    expect(grantLock('batch:upload', { policy: null, actorPermissions: actor })).toMatch(/not allow/);
  });
  it('offers to add what the role lacks and to take what it gives', () => {
    const both = [...actor, 'alerts:feedback'];
    const choices = grantChoices({ policy: POLICY, rolePermissions: ['graph:read', 'alerts:feedback'], grants: { added: [], removed: [] }, actorPermissions: both, catalog: ['graph:read', 'batch:upload', 'config:write'] });
    expect(choices).toEqual({ addable: ['batch:upload'], removable: ['alerts:feedback'] });
    expect(grantChoices({ policy: POLICY, rolePermissions: [], grants: { added: [{ permission: 'batch:upload' }], removed: [] }, actorPermissions: both }).addable).toEqual(['alerts:feedback']);
  });
  it('says when an addition needs a privilege the account would not hold', () => {
    const grants = { added: [{ permission: 'batch:upload', reason: 'x' }], removed: [] };
    expect(unmetRequirements(POLICY, ['batch:upload'], grants)).toEqual([{ permission: 'batch:upload', needs: ['source:create'] }]);
    expect(unmetRequirements(POLICY, ['batch:upload', 'source:create'], grants)).toEqual([]);
  });
});

describe('what is sent', () => {
  const today = new Date('2026-11-30T12:00:00Z');
  it('new entries need a reason; an end date after today and within max_days', () => {
    expect(grantsProblem(POLICY, { added: [{ permission: 'batch:upload', reason: 'abc' }], removed: [] }, undefined, today)).toMatch(/at least 5/);
    expect(grantsProblem(POLICY, { added: [{ permission: 'batch:upload', reason: 'case 12', expiresAt: '2026-11-30' }], removed: [] }, undefined, today)).toMatch(/tomorrow \(UTC\)/);
    expect(grantsProblem(POLICY, { added: [{ permission: 'batch:upload', reason: 'case 12', expiresAt: '2027-02-01' }], removed: [] }, undefined, today)).toMatch(/30 days/);
    expect(grantsProblem(POLICY, { added: [{ permission: 'batch:upload', reason: 'case 12', expiresAt: '2026-12-10' }], removed: [{ permission: 'x:y', reason: 'not needed' }] }, undefined, today)).toBe('');
    // A saved entry keeps the reason it was recorded with.
    const saved = { added: [{ permission: 'batch:upload', reason: 'ok' }], removed: [] };
    expect(grantsProblem(POLICY, saved, saved, today)).toBe('');
  });
  it('the whole set, trimmed, and compares sets', () => {
    expect(grantsPayload({ added: [{ permission: 'batch:upload', reason: ' case 12 ', expiresAt: '' }], removed: [{ permission: 'graph:create', reason: 'no graphs' }] })).toEqual({
      added: [{ permission: 'batch:upload', reason: 'case 12', expires_at: null }],
      removed: [{ permission: 'graph:create', reason: 'no graphs' }],
    });
    expect(sameGrants({ added: [{ permission: 'a', reason: 'r', expiresAt: '' }], removed: [] }, { added: [{ permission: 'a', reason: 'r' }], removed: [] })).toBe(true);
    expect(sameGrants({ added: [{ permission: 'a', reason: 'r', expiresAt: '2026-12-01' }], removed: [] }, { added: [{ permission: 'a', reason: 'r' }], removed: [] })).toBe(false);
  });
  it('reads the history tolerantly', () => {
    expect(normalizeGrantHistory({ results: { history: [{ at: '2026-11-30T10:00:00Z', by: 'boss', action: 'expired', permission: 'batch:upload' }, 'junk'] } })).toEqual([
      { at: '2026-11-30T10:00:00Z', by: 'boss', action: 'Ended (date reached)', permission: 'batch:upload', reason: '', expiresAt: '' },
    ]);
  });
});
