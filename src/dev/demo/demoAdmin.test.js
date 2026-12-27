// @vitest-environment jsdom
// The demo Service's administration routes (2026-12-25, settings-C part 2):
// Users, Service accounts, the Vigilance engine and the user's idle times
// keep what is changed while the page lives, and refuse as the Service does.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { installDemoService } from './demoService.js';
import { DEMO_IDLE_POLICY, demoVigilanceRuns, resetDemoAdmin } from './demoAdminService.js';
import { getUserAdminErrorMessage } from '../../services/apiErrors.js';
import { extractServiceSecret, formatServiceAccountError, normalizeServiceAccountList } from '../../features/settings/lib/serviceAccounts.js';
import { normalizeUserRules } from '../../features/settings/lib/userRules.js';
import { readUserDomains } from '../../features/settings/lib/userDomains.js';
import { readListAnswer } from '../../services/listAnswer.js';

let realFetch;
const startUrl = window.location.href;
beforeAll(() => {
  realFetch = window.fetch;
  window.fetch = async () => new Response('{}');
  installDemoService();
});
afterAll(() => {
  window.fetch = realFetch;
  window.history.replaceState(null, '', startUrl);
});
afterEach(() => resetDemoAdmin());

const as = (role) => window.history.replaceState(null, '', `/?demo=${role}`);
const apiFetch = async (path, { method = 'GET', body } = {}) => {
  const response = await window.fetch(`/backend${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error('refused'), { status: response.status, data });
  return data;
};
const listUsers = async () => (await apiFetch('/auth/admin/users')).results;

describe('demo Service: users', () => {
  it('create keeps the user; modify and the Active switch keep their changes', async () => {
    as('admin');
    await apiFetch('/auth/admin/users', { method: 'POST', body: { username: 'demo.new', password: 'Invented#Pass1', display_name: 'Demo New', roles: ['analyst'], is_active: true } });
    const made = (await listUsers()).find((user) => user.username === 'demo.new');
    expect(made).toMatchObject({ display_name: 'Demo New', roles: ['analyst'], is_active: true });
    expect(made.permissions).toContain('graph:create');
    await apiFetch(`/auth/admin/users/${made.id}`, { method: 'PATCH', body: { display_name: 'Demo Renamed', roles: ['viewer'], is_active: true } });
    await apiFetch(`/auth/admin/users/${made.id}`, { method: 'PATCH', body: { display_name: 'Demo Renamed', roles: ['viewer'], is_active: false } });
    expect((await listUsers()).find((user) => user.id === made.id)).toMatchObject({ display_name: 'Demo Renamed', roles: ['viewer'], is_active: false });
  });

  it('domains per user keep what was chosen; an empty list is refused', async () => {
    as('admin');
    const analyst = (await listUsers()).find((user) => user.username === 'demo.analyst');
    expect(readUserDomains(await apiFetch(`/auth/admin/users/${analyst.id}/domains`)).domains).toEqual(['bank', 'microfinance']);
    await apiFetch(`/auth/admin/users/${analyst.id}/domains`, { method: 'PUT', body: { domains: ['cdr'] } });
    expect(readUserDomains(await apiFetch(`/auth/admin/users/${analyst.id}/domains`)).domains).toEqual(['cdr']);
    await apiFetch(`/auth/admin/users/${analyst.id}/domains`, { method: 'PUT', body: { domains: null } });
    expect(readUserDomains(await apiFetch(`/auth/admin/users/${analyst.id}/domains`)).domains).toBeNull();
    await expect(apiFetch(`/auth/admin/users/${analyst.id}/domains`, { method: 'PUT', body: { domains: [] } })).rejects.toMatchObject({ status: 400 });
  });

  it('user-rules offer every level the role may assign', async () => {
    as('admin');
    expect(normalizeUserRules(await apiFetch('/auth/admin/user-rules')).assignable.sort()).toEqual(['analyst', 'viewer']);
    as('superuser');
    expect(normalizeUserRules(await apiFetch('/auth/admin/user-rules')).assignable.sort()).toEqual(['admin', 'analyst', 'manager', 'superuser', 'viewer']);
  });

  it('refusals the frontend reads, from natural inputs', async () => {
    as('admin');
    const refusal = (promise) => promise.then(() => null, (error) => error);
    const bad = await refusal(apiFetch('/auth/admin/users', { method: 'POST', body: { username: 'a b', password: 'x', roles: ['analyst'] } }));
    expect(bad.data.code).toBe('invalid_username');
    expect(getUserAdminErrorMessage(bad)).toMatch(/^The username is not accepted/);
    const taken = await refusal(apiFetch('/auth/admin/users', { method: 'POST', body: { username: 'Demo.Viewer', password: 'x', roles: ['viewer'] } }));
    expect(taken.status).toBe(409);
    expect(getUserAdminErrorMessage(taken)).toBe('That username is already taken.');
    const self = await refusal(apiFetch('/auth/admin/users/2', { method: 'PATCH', body: { display_name: 'Demo Administrator', roles: ['admin'], is_active: false } }));
    expect(getUserAdminErrorMessage(self)).toBe('That would lock you out of your own account.');
    // An admin may not give the manager level, nor change a manager.
    expect((await refusal(apiFetch('/auth/admin/users', { method: 'POST', body: { username: 'demo.boss', password: 'x', roles: ['manager'] } }))).data.code).toBe('role_scope_exceeded');
    expect((await refusal(apiFetch('/auth/admin/users/3', { method: 'PATCH', body: { display_name: 'x', roles: ['manager'], is_active: true } }))).data.code).toBe('cannot_manage_account');
  });

  it('without users:manage everything is refused', async () => {
    as('analyst');
    await expect(apiFetch('/auth/admin/users')).rejects.toMatchObject({ status: 403, data: { permission: 'users:manage' } });
    await expect(apiFetch('/auth/admin/service-accounts')).rejects.toMatchObject({ status: 403 });
  });
});

describe('demo Service: service accounts', () => {
  const list = async () => normalizeServiceAccountList(await apiFetch('/auth/admin/service-accounts'));

  it('shows one system account and one storage target, never a token', async () => {
    as('admin');
    const accounts = await list();
    expect(accounts.filter((account) => account.is_system)).toHaveLength(1);
    const ingest = accounts.find((account) => account.client_id === 'demo-ingest');
    expect(ingest.config.domains.bank).toMatchObject({ storage_host: '10.20.0.15', auth_token: '', auth_token_set: true });
    expect(JSON.stringify(await apiFetch('/auth/admin/service-accounts'))).not.toMatch(/secret|auth_token"/);
  });

  it('create gives the secret once; edit, rotate (new secret once) and delete work', async () => {
    as('admin');
    const created = await apiFetch('/auth/admin/service-accounts', { method: 'POST', body: { client_id: 'demo_pipeline', display_name: 'Demo pipeline', permissions: ['batch:query', 'alerts:ingest'], config: { registered_domains: ['bank'], domains: { bank: { storage_host: '10.0.0.9', auth_token: 'typed-demo-token' } } } } });
    const secret = extractServiceSecret(created);
    expect(secret).toMatch(/^demo-secret-/);
    const made = (await list()).find((account) => account.client_id === 'demo_pipeline');
    expect(made.config.domains.bank.auth_token_set).toBe(true);
    expect(JSON.stringify(await apiFetch('/auth/admin/service-accounts'))).not.toContain(secret);
    await apiFetch(`/auth/admin/service-accounts/${made.id}`, { method: 'PATCH', body: { display_name: 'Demo pipeline 2', is_active: false, permissions: ['batch:query'], config: { registered_domains: ['bank'], domains: { bank: { storage_host: '10.0.0.9', auth_token: null } } } } });
    expect((await list()).find((account) => account.id === made.id)).toMatchObject({ display_name: 'Demo pipeline 2', is_active: false, permissions: ['batch:query'], config: { domains: { bank: { auth_token_set: false } } } });
    const rotated = extractServiceSecret(await apiFetch(`/auth/admin/service-accounts/${made.id}/rotate-secret`, { method: 'POST', body: {} }));
    expect(rotated).toMatch(/^demo-secret-/);
    expect(rotated).not.toBe(secret);
    await apiFetch(`/auth/admin/service-accounts/${made.id}`, { method: 'DELETE' });
    expect((await list()).some((account) => account.id === made.id)).toBe(false);
  });

  it('refuses as the Service does, worded by the app', async () => {
    as('admin');
    const refusal = (promise) => promise.then(() => null, (error) => error);
    const taken = await refusal(apiFetch('/auth/admin/service-accounts', { method: 'POST', body: { client_id: 'demo-ingest', permissions: [] } }));
    expect(taken.status).toBe(409);
    expect(formatServiceAccountError(taken, 'x')).toBe('That client ID is already taken.');
    // An admin holds no users:manage-giving power: superuser only.
    const grant = await refusal(apiFetch('/auth/admin/service-accounts', { method: 'POST', body: { client_id: 'demo_power', permissions: ['users:manage'] } }));
    expect(grant.data.code).toBe('cannot_grant_permissions');
    const system = (await list()).find((account) => account.is_system);
    expect(formatServiceAccountError(await refusal(apiFetch(`/auth/admin/service-accounts/${system.id}`, { method: 'DELETE' })), 'x')).toBe('Protected system accounts cannot be deleted.');
    expect(formatServiceAccountError(await refusal(apiFetch(`/auth/admin/service-accounts/${system.id}/rotate-secret`, { method: 'POST', body: {} })), 'x')).toBe('Protected system account secret cannot be modified.');
    expect(formatServiceAccountError(await refusal(apiFetch(`/auth/admin/service-accounts/${system.id}`, { method: 'PATCH', body: { is_active: false } })), 'x')).toBe('Protected system accounts cannot be deactivated.');
    as('superuser');
    expect(extractServiceSecret(await apiFetch('/auth/admin/service-accounts', { method: 'POST', body: { client_id: 'demo_power', permissions: ['users:manage'] } }))).toMatch(/^demo-secret-/);
  });
});

describe('demo Service: Linkx Vigilance', () => {
  it('keeps the paused state; only users:manage may change it', async () => {
    as('admin');
    await apiFetch('/api/v1/reports/xvigilance/state', { method: 'POST', body: { is_paused: true } });
    expect((await apiFetch('/api/v1/reports/xvigilance/health')).checkpoint.is_paused).toBe(true);
    as('analyst');
    await expect(apiFetch('/api/v1/reports/xvigilance/state', { method: 'POST', body: { is_paused: false } })).rejects.toMatchObject({ status: 403 });
    await expect(apiFetch('/api/v1/reports/xvigilance/rewind', { method: 'POST', body: { target_date: new Date().toISOString() } })).rejects.toMatchObject({ status: 403 });
    expect((await apiFetch('/api/v1/reports/xvigilance/health')).checkpoint.is_paused).toBe(true);
    as('admin');
    await expect(apiFetch('/api/v1/reports/xvigilance/rewind', { method: 'POST', body: { target_date: new Date(Date.now() + 86400000).toISOString() } })).rejects.toMatchObject({ status: 400, data: { code: 'invalid_date' } });
  });

  it('each run with records finds its reports, as a click on it asks', async () => {
    as('analyst');
    const runs = demoVigilanceRuns().filter((run) => Number(run.records_count) > 0);
    expect(runs.length).toBeGreaterThan(3);
    for (const run of runs) {
      const at = (text, shift) => encodeURIComponent(new Date(new Date(`${text.replace(' ', 'T')}Z`).getTime() + shift).toISOString());
      const answer = await apiFetch(`/api/v1/reports/xvigilance?limit=1&start_date=${at(run.window_start, -300000)}&end_date=${at(run.window_end, 300000)}`);
      expect(readListAnswer(answer).count).toBeGreaterThan(0);
    }
  });
});

describe('demo Service: /api/v1/me/idle-preferences', () => {
  it('keeps the times per demo user and refuses one above the policy', async () => {
    as('analyst');
    expect(await apiFetch('/api/v1/me/idle-preferences')).toMatchObject({ idle_lock_ms: null, policy: DEMO_IDLE_POLICY });
    await apiFetch('/api/v1/me/idle-preferences', { method: 'PUT', body: { idle_warning_ms: 5 * 60000, idle_lock_ms: 8 * 60000, max_idle_timeout_ms: null } });
    expect(await apiFetch('/api/v1/me/idle-preferences')).toMatchObject({ idle_warning_ms: 5 * 60000, idle_lock_ms: 8 * 60000 });
    as('admin');
    expect((await apiFetch('/api/v1/me/idle-preferences')).idle_lock_ms).toBeNull();
    await expect(apiFetch('/api/v1/me/idle-preferences', { method: 'PUT', body: { idle_lock_ms: 60 * 60000 } }))
      .rejects.toMatchObject({ status: 400, data: { code: 'above_policy', field: 'idle_lock_ms', max: DEMO_IDLE_POLICY.idle_lock_ms } });
    as('analyst');
    expect((await apiFetch('/api/v1/me/idle-preferences')).idle_lock_ms).toBe(8 * 60000);
  });
});
