// @vitest-environment jsdom
// The demo Service's Configuration routes (2026-12-25, configuration-C):
// answered in the shapes the frontend reads, refused without the privilege
// the Service needs, and kept while the page lives.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { installDemoService } from './demoService.js';
import { demoLxacText, resetDemoConfigService } from './demoConfigService.js';
import { DEMO_MAIN_SESSION } from './demoData.js';
import { createDomain, fetchDomainProfile, fetchDomains, fetchProfileHistory, fetchRuleSets, patchDomainProfile, setDomainActive } from '../../services/domainProfilesApi.js';
import { fetchCleanupAudit, fetchRuleThresholdHistory, fetchRuleThresholds, fetchScoreLineage, fetchScoreLineageHistory, fetchSessionPolicy, getLxacErrorMessage, importEncryptedConfiguration, loadConfiguration, loadDefaultConfiguration, patchSessionPolicy, requestSessionCleanup, saveConfiguration, saveRuleThresholds, saveScoreLineage, verifyLxacFile } from '../../services/configurationApi.js';
import { fetchDomainHistory, fetchDomainSection, previewPreset, readThresholdAnswer, readVersionConflict, resetDomainSection, saveDomainSection } from '../../services/domainConfigApi.js';
import { loadExternalAccess, setExternalAccess } from '../../features/configuration/lib/externalAccess.js';

let realFetch;
beforeAll(() => {
  realFetch = window.fetch;
  window.fetch = async () => new Response('{}');
  installDemoService();
});
afterAll(() => {
  window.fetch = realFetch;
  window.history.replaceState({}, '', '/');
});
beforeEach(() => resetDemoConfigService());

const as = (role) => window.history.replaceState({}, '', `/?demo=${role}`);
// A client like the app's: JSON or a form in, JSON (or a blob) out, a refusal
// thrown with its status and body.
const apiFetch = async (path, { method = 'GET', body, responseType } = {}) => {
  const form = typeof FormData !== 'undefined' && body instanceof FormData;
  const response = await window.fetch(`/backend${path}`, { method, body: body === undefined || form ? body : JSON.stringify(body) });
  if (response.ok && responseType === 'blob') return response.blob();
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error('refused'), { status: response.status, data });
  return data;
};
const form = (fields) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.append(key, value));
  return data;
};
const lxacFile = (text) => new File([text], 'demo.lxac', { type: 'application/octet-stream' });

describe('demo Service: Domain profiles (B-49)', () => {
  beforeEach(() => as('superuser'));

  it('answers a profile with its version, and a save makes a new version', async () => {
    const profile = await fetchDomainProfile(apiFetch, 'bank');
    expect(profile).toMatchObject({ versionId: 2, versioned: true, origins: { description: 'superuser', display_name: 'file' } });
    expect(profile.editable.rule_set.allowed).toContain('call data records');
    expect(profile.fields.relationships).toContain('SMURFING');
    const dry = await patchDomainProfile(apiFetch, 'bank', { rule_set: 'microfinance' }, 2, { dryRun: true });
    expect(dry.preview).toEqual([{ key: 'rule_set', from: 'bank transactions', to: 'microfinance' }]);
    expect(dry.warnings[0]).toMatchObject({ code: 'rule_set_changed', from: 'bank transactions', to: 'microfinance' });
    const saved = await patchDomainProfile(apiFetch, 'bank', { default_relationship: 'PAID_TO' }, 2);
    expect(saved.profile).toMatchObject({ versionId: 3, fields: { default_relationship: 'PAID_TO' }, origins: { default_relationship: 'superuser' } });
    expect((await fetchDomainProfile(apiFetch, 'bank')).fields.default_relationship).toBe('PAID_TO');
    expect((await fetchProfileHistory(apiFetch, 'bank'))[0]).toMatchObject({ version_id: 3, action: 'changed', changed: { default_relationship: ['TRANSFERRED_TO', 'PAID_TO'] } });
    expect((await fetchDomains(apiFetch)).domains.find((domain) => domain.id === 'bank').profileVersionId).toBe(3);
    // Back to built in: null.
    const back = await patchDomainProfile(apiFetch, 'bank', { description: null }, 3);
    expect(back.profile.origins.description).toBe('file');
  });

  it('refuses an old version with the current one, and values it does not take', async () => {
    const result = await patchDomainProfile(apiFetch, 'bank', { display_name: 'Banking' }, 1);
    expect(result).toMatchObject({ ok: false, conflict: { versionId: 2 } });
    await expect(patchDomainProfile(apiFetch, 'bank', { default_relationship: 'PAID TO' }, 2)).rejects.toMatchObject({ status: 400, data: { code: 'invalid_field', invalid_fields: ['default_relationship'] } });
    await expect(patchDomainProfile(apiFetch, 'bank', { relationships: ['X'] }, 2)).rejects.toMatchObject({ data: { code: 'field_not_editable' } });
    await expect(patchDomainProfile(apiFetch, 'bank', { display_name: 'Insurance' }, 2)).rejects.toMatchObject({ status: 409, data: { code: 'display_name_exists' } });
  });

  it('creates a domain that is listed and has a profile; a dry run keeps nothing', async () => {
    const draft = { domain_id: 'retail_demo', display_name: 'Retail (demo)', description: 'Invented.', rule_set: 'bank transactions', copy_from: 'bank' };
    const dry = await createDomain(apiFetch, draft, { dryRun: true });
    expect(dry.profile.fields).toMatchObject({ display_name: 'Retail (demo)', default_source_col: 'ACCOUNTNO' });
    expect((await fetchDomains(apiFetch)).domains.map((domain) => domain.id)).not.toContain('retail_demo');
    const made = await createDomain(apiFetch, draft);
    expect(made).toMatchObject({ domain: { id: 'retail_demo', origin: 'created', ruleSet: 'bank transactions' }, copiedFrom: 'bank' });
    expect(made.copied).toContain('column_mapping');
    expect((await fetchDomains(apiFetch)).domains.map((domain) => domain.id)).toContain('retail_demo');
    expect((await fetchDomainProfile(apiFetch, 'retail_demo')).versionId).toBe(1);
    expect((await fetchRuleSets(apiFetch)).find((set) => set.name === 'bank transactions').domains).toContain('retail_demo');
    await expect(createDomain(apiFetch, draft)).rejects.toMatchObject({ status: 409, data: { code: 'domain_exists' } });
    await expect(createDomain(apiFetch, { ...draft, domain_id: 'telecom' })).rejects.toMatchObject({ data: { code: 'domain_exists' } });
    await expect(createDomain(apiFetch, { ...draft, domain_id: 'other_demo', copy_from: 'cdr' })).rejects.toMatchObject({ data: { invalid_fields: ['copy_from'] } });
  });

  it('switches a domain off and on with a reason; the default domain is in use', async () => {
    expect(await setDomainActive(apiFetch, 'insurance', false, 'Demo pause')).toMatchObject({ id: 'insurance', active: false });
    expect((await fetchDomains(apiFetch)).domains.find((domain) => domain.id === 'insurance').active).toBe(false);
    expect((await fetchProfileHistory(apiFetch, 'insurance'))[0]).toMatchObject({ action: 'deactivated', reason: 'Demo pause' });
    expect(await setDomainActive(apiFetch, 'insurance', true, 'Back')).toMatchObject({ active: true });
    await expect(setDomainActive(apiFetch, 'insurance', false, '  ')).rejects.toMatchObject({ data: { invalid_fields: ['reason'] } });
    await expect(setDomainActive(apiFetch, 'bank', false, 'Try')).rejects.toMatchObject({ status: 409, data: { code: 'domain_in_use' } });
  });

  it('gives the rule sets their required fields and patterns', async () => {
    const bank = (await fetchRuleSets(apiFetch)).find((set) => set.name === 'bank transactions');
    expect(bank.requiredFields).toContainEqual(['AMOUNTINBIRR', 'AMOUNT']);
    expect(bank.relationships).toContain('FUND_FLOW');
  });

  it('refuses the profile routes without domains:manage', async () => {
    as('admin');
    await expect(fetchDomainProfile(apiFetch, 'bank')).rejects.toMatchObject({ status: 403, data: { permission: 'domains:manage' } });
    await expect(createDomain(apiFetch, { domain_id: 'x_demo' })).rejects.toMatchObject({ status: 403 });
  });
});

describe('demo Service: Activity log', () => {
  it('previews a cleanup with what it would remove, and queues one that is listed', async () => {
    as('admin');
    const preview = await requestSessionCleanup(apiFetch, { session_id: '1_700200', dry_run: true, preserve_session_config: false });
    expect(preview).toMatchObject({ dry_run: true, status: 'previewed', cleanup_type: 'window' });
    expect(preview.artifacts.items).toContainEqual({ kind: 'session_config', name: 'config_1_700200' });
    expect(preview.artifacts.count).toBe(preview.artifacts.items.length);
    const queued = await requestSessionCleanup(apiFetch, { session_id: '1_700200', dry_run: false });
    expect(queued).toMatchObject({ dry_run: false, status: 'queued' });
    const log = await fetchCleanupAudit(apiFetch, { sessionId: '1_700200' });
    expect(log.items[0]).toMatchObject({ id: queued.cleanup_id, status: 'queued' });
    await expect(requestSessionCleanup(apiFetch, { session_id: '1 700/200' })).rejects.toMatchObject({ status: 400, data: { invalid_fields: ['session_id'] } });
  });

  it('filters and pages the log', async () => {
    as('admin');
    const first = await fetchCleanupAudit(apiFetch, { limit: 10 });
    expect(first).toMatchObject({ total: 27, limit: 10, offset: 0 });
    expect(first.items).toHaveLength(10);
    const third = await fetchCleanupAudit(apiFetch, { limit: 10, offset: 20 });
    expect(third.items).toHaveLength(7);
    const failed = await fetchCleanupAudit(apiFetch, { status: 'failed', limit: 100 });
    expect(failed.items.every((item) => item.status === 'failed')).toBe(true);
    expect(failed.total).toBeGreaterThan(1);
    const windows = await fetchCleanupAudit(apiFetch, { cleanupType: 'window', limit: 100 });
    expect(windows.items.every((item) => item.cleanup_type === 'window')).toBe(true);
    expect((await fetchCleanupAudit(apiFetch, { sessionId: '2_700100' })).items.map((item) => item.id)).toEqual(['c3']);
  });

  it('refuses both routes without users:manage', async () => {
    as('manager');
    await expect(fetchCleanupAudit(apiFetch)).rejects.toMatchObject({ status: 403, data: { permission: 'users:manage' } });
    await expect(requestSessionCleanup(apiFetch, { session_id: '1_1', dry_run: true })).rejects.toMatchObject({ status: 403 });
  });
});

describe('demo Service: the Domains tab', () => {
  beforeEach(() => as('admin'));

  it('thresholds: read, saved with a version, refused on an old one, with history', async () => {
    const answer = readThresholdAnswer(await fetchRuleThresholds(apiFetch, 'bank'));
    expect(answer).toMatchObject({ versionId: 3, config: { fund_flow_min_amount: 200 } });
    await saveRuleThresholds(apiFetch, 'bank', { fund_flow_min_amount: 250, version_id: 3 });
    expect(readThresholdAnswer(await fetchRuleThresholds(apiFetch, 'bank'))).toMatchObject({ versionId: 4, config: { fund_flow_min_amount: 250 } });
    const refused = await saveRuleThresholds(apiFetch, 'bank', { fund_flow_min_amount: 260, version_id: 3 }).catch((error) => error);
    expect(readVersionConflict(refused, readThresholdAnswer)).toMatchObject({ versionId: 4 });
    await expect(saveRuleThresholds(apiFetch, 'bank', { fund_flow_min_amount: 'many' })).rejects.toMatchObject({ data: { errors: [{ field: 'fund_flow_min_amount' }] } });
    expect((await fetchRuleThresholdHistory(apiFetch, 'bank')).results[0]).toMatchObject({ version_id: 4, config: { fund_flow_min_amount: 250 } });
    // An open domain lists its keys and takes new ones.
    expect(readThresholdAnswer(await fetchRuleThresholds(apiFetch, 'insurance'))).toMatchObject({ closed: false, keys: { claim_min_amount: { type: 'number' } } });
    await saveRuleThresholds(apiFetch, 'insurance', { new_demo_threshold: 7 });
    expect((await fetchRuleThresholds(apiFetch, 'insurance')).results.config.new_demo_threshold).toBe(7);
  });

  it('score lineage: versions and a conflict on an old version', async () => {
    const answer = readThresholdAnswer(await fetchScoreLineage(apiFetch, 'cdr'));
    expect(answer.config.duration_thresholds[0]).toHaveProperty('min_seconds');
    const payload = { domain_id: 'cdr', base_scores: { STAR_PATTERN: 35 }, node_thresholds: [{ min_nodes: 10, add_points: 5 }], duration_thresholds: [{ min_seconds: 600, add_points: 10 }] };
    await saveScoreLineage(apiFetch, 'cdr', { ...payload, version_id: 1 });
    expect(readThresholdAnswer(await fetchScoreLineage(apiFetch, 'cdr'))).toMatchObject({ versionId: 2, config: { base_scores: { STAR_PATTERN: 35 } } });
    await expect(saveScoreLineage(apiFetch, 'cdr', { ...payload, version_id: 1 })).rejects.toMatchObject({ status: 409, data: { code: 'version_conflict', current: { version_id: 2 } } });
    expect((await fetchScoreLineageHistory(apiFetch, 'cdr')).results.map((item) => item.version_id)).toEqual([2, 1]);
  });

  it('sensitivity: a preview of a preset, then applying it writes the thresholds', async () => {
    const before = await fetchDomainSection(apiFetch, 'bank', 'sensitivity');
    expect(before).toMatchObject({ preset: 'balanced', versionId: 2, modified: [] });
    expect(await previewPreset(apiFetch, 'bank', 'strict')).toContainEqual({ key: 'fund_flow_min_amount', from: 200, to: 100 });
    const result = await saveDomainSection(apiFetch, 'bank', 'sensitivity', { preset: 'strict' }, 2);
    expect(result.state).toMatchObject({ preset: 'strict', versionId: 3 });
    expect(readThresholdAnswer(await fetchRuleThresholds(apiFetch, 'bank')).config.fund_flow_min_amount).toBe(100);
    expect((await fetchDomainHistory(apiFetch, 'bank', 'sensitivity'))[0]).toMatchObject({ preset: 'strict', threshold_version_id: 4 });
    // A threshold set by hand since: named.
    await saveRuleThresholds(apiFetch, 'bank', { fund_flow_min_amount: 120 });
    expect((await fetchDomainSection(apiFetch, 'bank', 'sensitivity')).modified).toEqual(['fund_flow_min_amount']);
  });

  it('columns and mapping: saved, reset, with history per section and warnings', async () => {
    const columns = await fetchDomainSection(apiFetch, 'bank', 'columns');
    expect(columns.origins).toMatchObject({ search_columns_fuzzy: 'admin', fetch_columns: 'profile' });
    const saved = await saveDomainSection(apiFetch, 'bank', 'columns', { columns: { fetch_columns: ['ACCOUNTNO', 'CHANNEL'] } }, columns.versionId);
    expect(saved.state.columns.fetch_columns).toEqual(['ACCOUNTNO', 'CHANNEL']);
    await expect(saveDomainSection(apiFetch, 'bank', 'columns', { columns: { fetch_columns: ['BAD NAME'] } }, saved.state.versionId)).rejects.toMatchObject({ data: { invalid_fields: ['fetch_columns'] } });
    const reset = await resetDomainSection(apiFetch, 'bank', 'columns', {}, saved.state.versionId);
    expect(reset.state.origins.fetch_columns).toBe('profile');
    expect((await fetchDomainHistory(apiFetch, 'bank', 'columns'))[0].config).toMatchObject({ fetch_columns: null });
    const mapping = await fetchDomainSection(apiFetch, 'bank', 'mapping');
    expect(mapping.unmappedRequired).toEqual([['BENBANKCODE']]);
    const removed = await saveDomainSection(apiFetch, 'bank', 'mapping', { column_mapping: { TX_DATE: null } }, mapping.versionId);
    expect(removed.warnings).toEqual(['Nothing is mapped to TRANSACTIONDATE any more.']);
    expect((await fetchDomainHistory(apiFetch, 'bank', 'mapping'))[0].config).toEqual({ TX_DATE: null });
    const old = await saveDomainSection(apiFetch, 'bank', 'mapping', { column_mapping: { BANK_CODE: 'BENBANKCODE' } }, mapping.versionId);
    expect(old.ok).toBe(false);
  });

  it('refuses changes without users:manage', async () => {
    as('manager');
    await expect(saveRuleThresholds(apiFetch, 'bank', { fund_flow_min_amount: 1 })).rejects.toMatchObject({ status: 403, data: { permission: 'users:manage' } });
    await expect(saveDomainSection(apiFetch, 'bank', 'columns', { columns: { fetch_columns: ['A'] } })).rejects.toMatchObject({ status: 403 });
    await expect(fetchRuleThresholdHistory(apiFetch, 'bank')).rejects.toMatchObject({ status: 403 });
    expect(readThresholdAnswer(await fetchRuleThresholds(apiFetch, 'bank'))).not.toBeNull();
  });

  it('own columns: /account/configuration/reset puts them back to the domain’s', async () => {
    as('analyst');
    await saveConfiguration(apiFetch, DEMO_MAIN_SESSION, { fetch_columns: ['ACCOUNTNO'] });
    expect((await loadConfiguration(apiFetch, DEMO_MAIN_SESSION)).configuration.fetch_columns).toEqual(['ACCOUNTNO']);
    await apiFetch('/account/configuration/reset', { method: 'POST', body: { section: 'columns', domain: 'bank' } });
    expect((await loadConfiguration(apiFetch, DEMO_MAIN_SESSION)).configuration.fetch_columns).toEqual(['ACCOUNTNO', 'BENACCOUNTNO', 'AMOUNT', 'TRANSACTIONDATE']);
  });
});

describe('demo Service: the configuration', () => {
  beforeEach(() => as('admin'));

  it('keeps a save for the page’s life; the default configuration drops it', async () => {
    await saveConfiguration(apiFetch, DEMO_MAIN_SESSION, { storage_path: '/demo/landing/changed', active_tool_password: 'not-kept' });
    const loaded = (await loadConfiguration(apiFetch, DEMO_MAIN_SESSION)).configuration;
    expect(loaded.storage_path).toBe('/demo/landing/changed');
    expect(JSON.stringify(loaded)).not.toContain('not-kept');
    await loadDefaultConfiguration(apiFetch, DEMO_MAIN_SESSION);
    expect((await loadConfiguration(apiFetch, DEMO_MAIN_SESSION)).configuration.storage_path).toBe('/demo/landing');
  });

  it('exports an .lxac file it reads back; a wrong password is refused with the code the frontend reads', async () => {
    await saveConfiguration(apiFetch, DEMO_MAIN_SESSION, { storage_path: '/demo/landing/exported' });
    const blob = await apiFetch('/configuration/export/encrypted', { method: 'POST', body: { session_id: DEMO_MAIN_SESSION, password: 'demo-password-1' }, responseType: 'blob' });
    const text = await blob.text();
    expect(text).not.toContain('/demo/landing/exported');
    expect(await verifyLxacFile(apiFetch, lxacFile(text))).toEqual({ ok: true });
    expect((await verifyLxacFile(apiFetch, lxacFile('not a file'))).ok).toBe(false);
    await loadDefaultConfiguration(apiFetch, DEMO_MAIN_SESSION);
    const wrong = await importEncryptedConfiguration(apiFetch, DEMO_MAIN_SESSION, lxacFile(text), 'wrong-password-9').catch((error) => error);
    expect(wrong.data.code).toBe('wrong_password_or_damaged');
    expect(getLxacErrorMessage(wrong, '')).toBe('The password is wrong, or the file is damaged.');
    const imported = await importEncryptedConfiguration(apiFetch, DEMO_MAIN_SESSION, lxacFile(text), 'demo-password-1');
    expect(imported.configuration.storage_path).toBe('/demo/landing/exported');
    // A file made by the demo itself for another configuration reads back too.
    expect(demoLxacText({ a: 1 }, 'x').startsWith('LXAC-DEMO-1\n')).toBe(true);
  });

  it('export, import and the session policy need config:write', async () => {
    as('manager');
    await expect(apiFetch('/configuration/export/encrypted', { method: 'POST', body: { session_id: DEMO_MAIN_SESSION, password: 'demo-password-1' } })).rejects.toMatchObject({ status: 403, data: { permission: 'config:write' } });
    await expect(apiFetch('/configuration/import/encrypted', { method: 'POST', body: form({ session_id: DEMO_MAIN_SESSION, password: 'x', file: lxacFile('x') }) })).rejects.toMatchObject({ status: 403 });
    await expect(patchSessionPolicy(apiFetch, DEMO_MAIN_SESSION, { warningMs: 60000, lockMs: 120000, timeoutMs: 180000 })).rejects.toMatchObject({ status: 403, data: { permission: 'config:write' } });
    expect((await fetchSessionPolicy(apiFetch, DEMO_MAIN_SESSION)).results.policy.idle_lock_ms).toBe(15 * 60000);
  });

  it('keeps a session policy an admin saves', async () => {
    const data = await patchSessionPolicy(apiFetch, DEMO_MAIN_SESSION, { warningMs: 60000, lockMs: 120000, timeoutMs: 180000, lockRequiresReauth: false });
    expect(data.results.policy).toMatchObject({ idle_warning_ms: 60000, idle_lock_ms: 120000, max_idle_timeout_ms: 180000, lock_requires_reauth: false });
    expect((await fetchSessionPolicy(apiFetch, DEMO_MAIN_SESSION)).results.policy.idle_lock_ms).toBe(120000);
    await expect(patchSessionPolicy(apiFetch, 'someone_else', { warningMs: 1, lockMs: 2, timeoutMs: 3 })).rejects.toMatchObject({ status: 403 });
  });

  it('external access: read with config:write or users:manage, changed only with both', async () => {
    expect((await loadExternalAccess(apiFetch)).ok).toBe(true);
    as('manager');
    expect(await loadExternalAccess(apiFetch)).toMatchObject({ ok: false });
    expect(await setExternalAccess(apiFetch, { enabled: false, reason: 'Demo' })).toMatchObject({ ok: false });
  });
});
