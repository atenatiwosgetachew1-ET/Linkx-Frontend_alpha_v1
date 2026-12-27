// @vitest-environment jsdom
// The demo Service's reports, evidence versions and My graphs refusals
// (2026-12-25; reports-A gap 17, reports-B gap 20, reports-C gap 14):
// the list filters, a second page, an archived record, one without a graph,
// an analyst's evidence, refusals by role, versions that are stored and drawn,
// and the My graphs refusals the frontend explains. Invented data only.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { installDemoService } from './demoService.js';
import { DEMO_EVIDENCE_ANALYST, DEMO_EVIDENCE_ARCHIVED, DEMO_EVIDENCE_NO_GRAPH, DEMO_SYSTEM_REPORT_COUNT } from './demoData.js';
import { fetchEvidenceVersions, saveEvidenceVersion } from '../../services/evidenceVersionsApi.js';
import { createMyGraph, myGraphRefusal, renameMyGraph, saveMyGraphVersion } from '../../services/myGraphsApi.js';

let realFetch;
beforeAll(() => {
  realFetch = window.fetch;
  window.fetch = async () => new Response('{}');
  installDemoService();
});
afterAll(() => { window.fetch = realFetch; });
const asRole = (role, extra = '') => window.history.replaceState(null, '', role ? `/?demo=${role}${extra}` : '/');
afterEach(() => asRole(''));

const apiFetch = async (path, { method = 'GET', body } = {}) => {
  const response = await window.fetch(`/backend${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw Object.assign(new Error('refused'), { status: response.status, data });
  return data;
};
const list = (kind, query = '') => apiFetch(`/api/v1/reports/${kind}?limit=50&offset=0${query}`);
const graph = { nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }], positions: null, runSettings: null, view: {} };

describe('demo Service: report lists', () => {
  it('System reports run to a second page', async () => {
    const first = await list('xvigilance');
    expect(first.count).toBe(DEMO_SYSTEM_REPORT_COUNT);
    expect(first.data).toHaveLength(50);
    const second = await apiFetch('/api/v1/reports/xvigilance?limit=50&offset=50');
    expect(second.data).toHaveLength(DEMO_SYSTEM_REPORT_COUNT - 50);
  });

  it('honours status, score_band, min_fraud_score and requester_type', async () => {
    const success = await list('xvigilance', '&status=success');
    expect(success.count).toBeGreaterThan(0);
    expect(success.data.every((row) => ['success', 'completed', 'succeeded'].includes(row.status))).toBe(true);
    const failed = await list('xvigilance', '&status=error');
    expect(failed.count).toBeGreaterThan(0);
    expect(failed.data.every((row) => ['error', 'failed'].includes(row.status))).toBe(true);
    expect((await list('evidence', '&status=resolved')).data.every((row) => row.status === 'resolved')).toBe(true);
    const high = await list('xvigilance', '&score_band=high');
    expect(high.count).toBeGreaterThan(0);
    expect(high.data.every((row) => row.score_band === 'high')).toBe(true);
    const fatal = await list('xvigilance', '&min_fraud_score=90');
    expect(fatal.count).toBeGreaterThan(0);
    expect(fatal.data.every((row) => row.fraud_score >= 90)).toBe(true);
    const analyst = await list('evidence', '&requester_type=analyst');
    expect(analyst.data.map((row) => row.id)).toEqual([`demo-evidence-${DEMO_EVIDENCE_ANALYST}`]);
    expect(analyst.data[0].settings_used).toBeTruthy();
    expect((await list('evidence', '&requester_type=service')).data.every((row) => row.requester_type === 'service')).toBe(true);
  });

  it('has a record without a graph and an archived one (older than 180 days)', async () => {
    const { data } = await list('evidence');
    const graphless = data.find((row) => row.id === `demo-evidence-${DEMO_EVIDENCE_NO_GRAPH}`);
    expect(graphless).toMatchObject({ has_graph: false, graph_archived: false });
    const archived = data.find((row) => row.id === `demo-evidence-${DEMO_EVIDENCE_ARCHIVED}`);
    expect(archived).toMatchObject({ has_graph: false, graph_archived: true });
    expect(Date.now() - Date.parse(archived.created_at)).toBeGreaterThan(180 * 86400000);
    await expect(apiFetch('/get_graph', { method: 'POST', body: { id: 'evidence', trace_id: archived.trace_id } })).rejects.toMatchObject({ status: 410, data: { code: 'graph_archived' } });
    const empty = await apiFetch('/get_graph', { method: 'POST', body: { id: 'evidence', trace_id: graphless.trace_id } });
    expect(empty.results.graph.nodes).toEqual([]);
  });

  it('refuses a list the role may not read (403, the app’s permission names)', async () => {
    asRole('viewer');
    await expect(list('parent')).rejects.toMatchObject({ status: 403, data: { code: 'forbidden', permission: 'reports:read' } });
    expect((await list('xvigilance')).count).toBe(DEMO_SYSTEM_REPORT_COUNT);
    expect((await list('evidence')).count).toBeGreaterThan(0);
  });

  it('STR alerts: "me" lists the account’s own; "all" needs alerts:read_all', async () => {
    const mine = await apiFetch('/api/v1/reports/parent?assignee=me&limit=50&offset=0');
    expect(mine.data.length).toBeGreaterThan(0);
    expect(mine.data.every((row) => row.assignee_username === 'demo.analyst')).toBe(true);
    await expect(apiFetch('/api/v1/reports/parent?assignee=all&limit=50&offset=0')).rejects.toMatchObject({ status: 403, data: { permission: 'alerts:read_all' } });
    asRole('manager');
    const all = await apiFetch('/api/v1/reports/parent?assignee=all&limit=50&offset=0');
    expect(new Set(all.data.map((row) => row.assignee_username)).size).toBeGreaterThan(1);
  });
});

describe('demo Service: evidence versions (B-53)', () => {
  it('answers only for evidence, stores a save, refuses a stale base, and draws the version asked for', async () => {
    await expect(fetchEvidenceVersions(apiFetch, 'demo-xvigilance-1')).rejects.toMatchObject({ status: 404, data: { code: 'evidence_not_found' } });
    const before = await fetchEvidenceVersions(apiFetch, 'demo-evidence-1');
    expect(before.currentVersion).toBe(0);
    expect(before.versions.map((item) => item.kind)).toEqual(['original']);
    const saved = await saveEvidenceVersion(apiFetch, 'demo-evidence-1', { baseVersion: 0, graph: { ...graph, view: { graphSearch: 'a' } }, note: 'Two of them' });
    expect(saved).toMatchObject({ version: 1, kind: 'modified' });
    const after = await fetchEvidenceVersions(apiFetch, 'demo-evidence-1');
    expect(after.currentVersion).toBe(1);
    expect(after.versions[0]).toMatchObject({ version: 1, note: 'Two of them', counts: { nodes: 2, edges: 1 } });
    await expect(saveEvidenceVersion(apiFetch, 'demo-evidence-1', { baseVersion: 0, graph })).rejects.toMatchObject({ status: 409, data: { code: 'version_conflict', current_version: 1 } });
    const row = (await list('evidence')).data.find((item) => item.id === 'demo-evidence-1');
    expect(row).toMatchObject({ current_version: 1, modified: true });
    const body = { id: 'evidence', trace_id: row.trace_id, report_id: row.id };
    const current = await apiFetch('/get_graph', { method: 'POST', body });
    expect(current.results).toMatchObject({ version: 1, view: { graphSearch: 'a' } });
    expect(current.results.graph.nodes).toHaveLength(2);
    const original = await apiFetch('/get_graph', { method: 'POST', body: { ...body, version: 0 } });
    expect(original.results.version).toBe(0);
    expect(original.results.graph.nodes.length).toBeGreaterThan(2);
    const reverted = await saveEvidenceVersion(apiFetch, 'demo-evidence-1', { baseVersion: 1, fromVersion: 0 });
    expect(reverted).toMatchObject({ version: 2, kind: 'reverted' });
  });

  it('the first evidence starts with two saved versions; a viewer may not save', async () => {
    const { currentVersion, versions } = await fetchEvidenceVersions(apiFetch, 'demo-evidence-0');
    expect(currentVersion).toBe(2);
    expect(versions.map((item) => item.version)).toEqual([2, 1, 0]);
    asRole('viewer');
    await expect(saveEvidenceVersion(apiFetch, 'demo-evidence-0', { baseVersion: 2, graph })).rejects.toMatchObject({ status: 403, data: { permission: 'evidence:edit' } });
  });
});

describe('demo Service: My graphs refusals (B-67)', () => {
  it('a role without graph:create gets a coded 403, said as the list refused', async () => {
    asRole('viewer');
    const error = await apiFetch('/api/v1/graphs/mine?limit=50&offset=0').catch((refusal) => refusal);
    expect(error).toMatchObject({ status: 403, data: { code: 'forbidden', permission: 'graph:create' } });
    expect(myGraphRefusal(error, 'list')).toMatch(/may not see My graphs/);
  });

  it('a blank name, an unreadable graph and a graph too large are refused', async () => {
    await expect(renameMyGraph(apiFetch, 'demo-graph-2', '   ')).rejects.toMatchObject({ status: 400, data: { code: 'invalid_field' } });
    await expect(apiFetch('/api/v1/graphs/mine', { method: 'POST', body: { name: 'X', graph: { nodes: 'no' } } })).rejects.toMatchObject({ status: 400, data: { code: 'invalid_graph' } });
    const huge = { ...graph, nodes: Array.from({ length: 20001 }, (_, i) => ({ id: i })) };
    const error = await createMyGraph(apiFetch, { name: 'Huge', graph: huge }).catch((refusal) => refusal);
    expect(error).toMatchObject({ status: 413, data: { code: 'graph_too_large' } });
    expect(myGraphRefusal(error)).toMatch(/more entities or links than a saved graph may hold/);
  });

  it('with &mygraphs=full the number of graphs allowed is reached', async () => {
    asRole('analyst', '&mygraphs=full');
    const error = await createMyGraph(apiFetch, { name: 'One more', graph }).catch((refusal) => refusal);
    expect(error).toMatchObject({ status: 409, data: { code: 'graph_limit' } });
    expect(myGraphRefusal(error)).toMatch(/reached the number of saved graphs allowed/);
  });

  it('more than 10 saves a minute are refused (429 rate_limited)', async () => {
    const created = await createMyGraph(apiFetch, { name: 'Rate test', graph });
    let version = created.version;
    let refused = null;
    for (let n = 0; n < 11 && !refused; n += 1) {
      try {
        version = (await saveMyGraphVersion(apiFetch, created.id, { baseVersion: version, graph })).version;
      } catch (error) {
        refused = error;
      }
    }
    expect(refused).toMatchObject({ status: 429, data: { code: 'rate_limited' } });
    expect(refused.data.retry_after).toBeGreaterThan(0);
    expect(myGraphRefusal(refused)).toMatch(/Too many saves/);
  });
});

// table-A gap 14 (2026-12-25): the saved Table is really sorted by amount and
// keeps its title and filter, the runs' settings are recorded, and the saved
// Chart window has charts on its board.
describe('demo Service: My graphs "Hub accounts, first pass" with its Table and Chart', () => {
  it('opens with a sorted, titled, filtered Table, a Chart with two charts and recorded run settings', async () => {
    asRole('analyst');
    const { loadMyGraphWindow } = await import('../../features/reports/lib/myGraphs.js');
    const { runRemark } = await import('../../shared/runSettings.js');
    const { normalizeChartState } = await import('../../features/chart/lib/chartState.js');
    const opened = await loadMyGraphWindow(apiFetch, { id: 'demo-graph-1', currentVersion: 2 }, 2);
    expect(opened.ok).toBe(true);
    expect(runRemark(opened.graph.runSettings)).toMatchObject({ kind: 'domain' });
    const [table, chart] = opened.window.metadata.myGraphCompanions;
    expect(table).toMatchObject({ type: 'table', title: 'Hub links by amount', state: { tab: 'links', sort: { links: { key: 'amount', dir: 'desc' } }, filter: 'hub' } });
    expect(chart.type).toBe('chart');
    expect(normalizeChartState(chart.state).cards.map((card) => card.metric)).toEqual(['degree', 'moneyFlow']);
  });
});
