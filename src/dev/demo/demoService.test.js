// @vitest-environment jsdom
// The demo Service answers in the shapes the client reads (2026-12-24,
// manual/coverage/source.md D9 and part C): the filter preview's kept rows
// (B-28), the unattended seats (B-38) and a domain's required fields (B-44).
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { DEMO_NEW_TASK_MS, createDemoSocket, installDemoService, resetDemoRules } from './demoService.js';
import { loadConfiguration, removeRule, uploadRule } from '../../services/configurationApi.js';
import { fetchTaskSummary, listTasks, reconfirmTask } from '../../services/tasksApi.js';
import { previewDataframeFilter } from '../../services/sourceApi.js';
import { fetchDomainHistory, fetchDomainSection, fetchPresentation, savePresentation } from '../../services/domainConfigApi.js';
import { loadSeats, getSeats, resetSeats, SEAT_STATES } from '../../features/tasks/lib/unattendedSeats.js';
import { setTaskUnattended } from '../../services/tasksApi.js';
import { loadSessionConfiguration, switchSessionDomain } from '../../services/sessionApi.js';

let realFetch;
beforeAll(() => {
  realFetch = window.fetch;
  window.fetch = async () => new Response('{}');
  installDemoService();
});
afterAll(() => {
  window.fetch = realFetch;
  resetSeats();
});

// A client like the app's: JSON in, JSON out, a refusal thrown with its body.
const apiFetch = async (path, { method = 'GET', body } = {}) => {
  const response = await window.fetch(`/backend${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error('refused'), { status: response.status, data });
  return data;
};

describe('demo Service answers', () => {
  it('/domain-config: presentation, sensitivity, columns and history in the shapes the client reads (2026-12-25)', async () => {
    expect(await fetchPresentation(apiFetch, 'bank')).toMatchObject({ versionId: null, actorProfile: null, formattingRules: [] });
    expect(await fetchDomainSection(apiFetch, 'bank', 'sensitivity')).toMatchObject({ preset: 'balanced', versionId: 2 });
    expect((await fetchDomainSection(apiFetch, 'bank', 'columns')).columns.fetch_columns).toContain('ACCOUNTNO');
    // The history needs users:manage, as on the Service (C-6): an analyst is refused.
    await expect(fetchDomainHistory(apiFetch, 'bank', 'sensitivity')).rejects.toMatchObject({ status: 403 });
    // An analyst has no config:write: the save is refused, as on the Service.
    await expect(savePresentation(apiFetch, 'bank', { formatting_rules: [] }, null)).rejects.toMatchObject({ status: 403 });
  });

  it('preview_DF_filter: the kept rows the client reads', async () => {
    const preview = await previewDataframeFilter(apiFetch, { sourceSessionId: '1_9', dataframeFilter: { drop_columns: ['B'] } });
    expect(preview).toMatchObject({ available: true, totalRows: 18400, keptRows: 6120, keptColumns: 7 });
  });

  it('/api/v1/unattended-seats and POST /tasks/<id>/unattended: { seats: { total, available } }, { task, seats }', async () => {
    await loadSeats(apiFetch);
    expect(getSeats()).toMatchObject({ state: SEAT_STATES.READY, total: 2, available: 2 });
    const on = await setTaskUnattended(apiFetch, 'demo-task-new', true);
    expect(on.task).toMatchObject({ task_id: 'demo-task-new', unattended: true });
    expect(on.seats).toEqual({ total: 2, available: 1 });
    const off = await setTaskUnattended(apiFetch, 'demo-task-new', false);
    expect(off.task.unattended).toBe(false);
    expect(off.seats.available).toBe(2);
  });

  it('/domain-config?section=mapping: the required fields, as groups', async () => {
    const section = await fetchDomainSection(apiFetch, 'bank', 'mapping');
    expect(section.requiredFields).toContainEqual(['BENBANKCODE']);
    expect(section.requiredFields).toContainEqual(['AMOUNTINBIRR', 'AMOUNT']);
  });
});

// The session's active domain (R2-18). Uses its own session ids, so the main
// session the other answers read stays on bank.
describe('demo Service: the session domain', () => {
  it('a switch to microfinance is remembered and returned on the next read', async () => {
    const before = await loadSessionConfiguration(apiFetch, '7_700100');
    expect(before.configuration).toMatchObject({ active_domain: 'bank', domain: 'bank' });
    const switched = await switchSessionDomain(apiFetch, '7_700100', 'microfinance');
    expect(switched.configuration).toMatchObject({ active_domain: 'microfinance', domain: 'microfinance', active_kafka_topic: 'demo.mfi.transactions' });
    const after = await loadSessionConfiguration(apiFetch, '7_700100');
    expect(after.configuration).toMatchObject({ active_domain: 'microfinance', domain: 'microfinance', active_storage_address: 'hdfs://demo-mfi-storage:9000' });
    expect(after.data.results.state.active_domain).toBe('microfinance');
  });

  it('an unknown domain is refused (404 unknown_domain), and nothing changes', async () => {
    await expect(switchSessionDomain(apiFetch, '8_700100', 'no_such_domain'))
      .rejects.toMatchObject({ status: 404, data: { code: 'unknown_domain', domain: 'no_such_domain' } });
    expect((await loadSessionConfiguration(apiFetch, '8_700100')).configuration.active_domain).toBe('bank');
  });

  it('a domain the analyst was not granted is refused (403 domain_not_granted)', async () => {
    await expect(switchSessionDomain(apiFetch, '9_700100', 'insurance'))
      .rejects.toMatchObject({ status: 403, data: { code: 'domain_not_granted', domain: 'insurance', allowed_domains: ['bank', 'microfinance'] } });
  });

  it('an analyst saving other keys than R2-18 allows is refused with config:write and invalid_fields', async () => {
    await expect(apiFetch('/configuration', { method: 'POST', body: { id: 'save', session_id: '9_700100', configuration: { fetch_columns: ['A'], active_rule: 'SMURFING' } } }))
      .rejects.toMatchObject({ status: 403, data: { permission: 'config:write', invalid_fields: ['active_rule'] } });
  });
});

// The Service's tasks as the app asks for them (2026-12-25; manual/coverage/tasks.md part C).
describe('demo Service: tasks', () => {
  const asRole = (role) => window.history.replaceState(null, '', role ? `/?demo=${role}` : '/');
  afterEach(() => {
    asRole('');
    vi.useRealTimers();
  });
  const ids = (tasks) => tasks.map((task) => task.task_id);

  it('/api/v1/tasks/summary is answered, not taken for a task id', async () => {
    const summary = await fetchTaskSummary(apiFetch, { scope: 'mine', days: 7 });
    expect(summary.days).toHaveLength(7);
    expect(summary.timeZone).toBe('Africa/Addis_Ababa');
  });

  it('"mine" for every role; archived only when asked; every lifecycle the Service names', async () => {
    const mine = await listTasks(apiFetch, { scope: 'mine' });
    expect(mine.tasks.every((task) => task.username === 'demo.analyst')).toBe(true);
    expect(mine.tasks.map((task) => task.lifecycle)).toEqual(expect.arrayContaining(['active', 'expiring', 'expired']));
    expect(ids(mine.tasks)).not.toContain('demo-task-7');
    expect(mine.tasks.some((task) => task.lifecycle === 'finished')).toBe(false);
    const archived = await listTasks(apiFetch, { scope: 'mine', archived: true });
    expect(archived.tasks.find((task) => task.task_id === 'demo-task-7')).toMatchObject({ lifecycle: 'archived' });
    asRole('manager');
    const manager = await listTasks(apiFetch, { scope: 'mine' });
    expect(manager.tasks.length).toBeGreaterThan(0);
    expect(manager.tasks.every((task) => task.username === 'demo.manager')).toBe(true);
    const all = await listTasks(apiFetch, { scope: 'all' });
    expect(new Set(all.tasks.map((task) => task.username)).size).toBeGreaterThan(1);
  });

  it('refuses "All tasks" without tasks:read_all', async () => {
    await expect(listTasks(apiFetch, { scope: 'all' })).rejects.toMatchObject({ status: 403, data: { permission: 'tasks:read_all' } });
  });

  it('honours limit and offset, and counts the whole list', async () => {
    const whole = await listTasks(apiFetch, { scope: 'mine' });
    const first = await listTasks(apiFetch, { scope: 'mine', limit: 2, offset: 0 });
    const second = await listTasks(apiFetch, { scope: 'mine', limit: 2, offset: 2 });
    expect(first.tasks).toHaveLength(2);
    expect(first.count).toBe(whole.count);
    expect(first.count).toBeGreaterThan(2);
    expect(ids(second.tasks)).toEqual(ids(whole.tasks).slice(2, 4));
  });

  it('POST /api/v1/tasks/<id>/reconfirm: { task } active again, with a new expires_at', async () => {
    const task = await reconfirmTask(apiFetch, 'demo-task-6');
    expect(task).toMatchObject({ task_id: 'demo-task-6', lifecycle: 'active' });
    expect(Date.parse(task.expires_at)).toBeGreaterThan(Date.now() + 6 * 86400000);
    const listed = (await listTasks(apiFetch, { scope: 'mine' })).tasks.find((item) => item.task_id === 'demo-task-6');
    expect(listed.lifecycle).toBe('active');
  });

  it("a demo run's task is listed, and ends (task_updated) a short while later", async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const socket = createDemoSocket();
    const updates = [];
    socket.on('task_updated', (payload) => updates.push(payload));
    const answer = await apiFetch('/live_batch_files', { method: 'POST', body: { id: 'stream' } });
    expect(answer.results.task_id).toBe('demo-task-new');
    const running = (await listTasks(apiFetch, { scope: 'mine' })).tasks.find((task) => task.task_id === 'demo-task-new');
    expect(running).toMatchObject({ status: 'running', username: 'demo.analyst' });
    vi.advanceTimersByTime(DEMO_NEW_TASK_MS);
    expect(updates.at(-1).task).toMatchObject({ task_id: 'demo-task-new', status: 'completed' });
    const ended = (await listTasks(apiFetch, { scope: 'mine' })).tasks.find((task) => task.task_id === 'demo-task-new');
    expect(ended).toMatchObject({ status: 'completed', ended_reason: 'finished' });
    expect(ended.ended_at).toBeTruthy();
  });
});

// Libraries ▸ Rules (2026-12-25): upload, removal (a built-in refused as the
// Service words it) and the rule template. Invented rule names only.
describe('demo Service: the rule catalogue', () => {
  const asRole = (role) => window.history.replaceState(null, '', role ? `/?demo=${role}` : '/');
  // The app's client sends a FormData body as it is.
  const formFetch = async (path, { method = 'GET', body } = {}) => {
    const sent = body instanceof FormData || body === undefined ? body : JSON.stringify(body);
    const response = await window.fetch(`/backend${path}`, { method, body: sent });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error('refused'), { status: response.status, data });
    return data;
  };
  const names = async () => (await loadConfiguration(formFetch, 's-rules')).configuration.rule_names;
  const ruleFile = (name, text = '{"name":"x"}') => new File([text], name, { type: 'application/json' });
  afterEach(() => {
    asRole('');
    resetDemoRules();
  });

  it('an upload adds the rule (named, or after its file); a removal takes it away', async () => {
    asRole('admin');
    const uploaded = await uploadRule(formFetch, 's-rules', { file: ruleFile('demo_upload.json'), ruleName: 'DEMO_UPLOADED' });
    expect(uploaded.ok).toBe(true);
    expect(uploaded.configuration.rule_names).toContain('DEMO_UPLOADED');
    await uploadRule(formFetch, 's-rules', { file: ruleFile('demo_from_file.json'), ruleName: '' });
    expect(await names()).toEqual(expect.arrayContaining(['DEMO_UPLOADED', 'demo_from_file']));
    const removed = await removeRule(formFetch, 's-rules', 'DEMO_UPLOADED');
    expect(removed.ok).toBe(true);
    expect(await names()).not.toContain('DEMO_UPLOADED');
  });

  it('a built-in rule is refused on removal in the Service\'s words, and its name on upload (rule_name_reserved)', async () => {
    asRole('admin');
    await expect(removeRule(formFetch, 's-rules', 'FUND_FLOW')).rejects.toMatchObject({ status: 400, data: { error: 'rule_remove_failed', detail: "rule 'FUND_FLOW' is built-in and cannot be removed." } });
    expect(await names()).toContain('FUND_FLOW');
    await expect(uploadRule(formFetch, 's-rules', { file: ruleFile('x.json'), ruleName: 'SMURFING' })).rejects.toMatchObject({ status: 400, data: { code: 'rule_name_reserved', name: 'SMURFING' } });
    await expect(uploadRule(formFetch, 's-rules', { file: ruleFile('bad.json', 'not json'), ruleName: 'DEMO_BAD' })).rejects.toMatchObject({ status: 400, data: { error: 'rule_upload_failed' } });
  });

  it('rule changes need config:write and users:manage (B-60)', async () => {
    await expect(uploadRule(formFetch, 's-rules', { file: ruleFile('a.json'), ruleName: 'DEMO_A' })).rejects.toMatchObject({ status: 403, data: { code: 'forbidden' } });
    await expect(removeRule(formFetch, 's-rules', 'CIRCULAR_FLOW')).rejects.toMatchObject({ status: 403 });
    expect(await names()).toContain('CIRCULAR_FLOW');
  });

  it('GET /api/v1/rules/template: a ZIP file with its name', async () => {
    const response = await window.fetch('/backend/api/v1/rules/template');
    expect(response.headers.get('Content-Type')).toBe('application/zip');
    expect(response.headers.get('Content-Disposition')).toContain('Linkx_Rules_Template.zip');
    const bytes = new Uint8Array(await response.arrayBuffer());
    // Local file header first, end of central directory last, two entries.
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    const end = bytes.slice(bytes.length - 22);
    expect([...end.slice(0, 4)]).toEqual([0x50, 0x4b, 0x05, 0x06]);
    expect(end[10]).toBe(2);
  });
});
