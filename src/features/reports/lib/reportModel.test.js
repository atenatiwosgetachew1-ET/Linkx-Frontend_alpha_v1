import { describe, expect, it } from 'vitest';

import {
  getDomainDistribution,
  ARCHIVE_AFTER_MS,
  DEFAULT_FILTERS,
  alertStatusOptions,
  buildReportsQuery,
  emptyListText,
  filterAndSortRecords,
  hasListFilters,
  isArchived,
  pageSummary,
  parseWindowTime,
  toReportRecord,
  vigilanceRunView,
} from './reportModel.js';
import { buildLeadingEntitySummary, leadingEntityName, leadingEntityNameOptions, reportListColumns, reportListFrame, reportListRows } from './reportsPdf.js';

const raw = (overrides = {}, payload = {}) => ({
  id: 1,
  report_type: 'STR',
  source_system: 'core',
  status: 'completed',
  created_at: '2026-11-10T10:00:00Z',
  external_reference_id: 'REF-1',
  payload: JSON.stringify(payload),
  ...overrides,
});

describe('toReportRecord', () => {
  it('reads the production payload fields', () => {
    const record = toReportRecord(raw({}, {
      trace_id: 'tr-9', fraud_score: 91.5, score_band: 'FATAL', anomaly_type: 'Fan-out', reason: 'Burst',
      flagged_rules: ['SMURFING', 'FUND_FLOW'], run_id: 7,
    }), 'evidence');
    expect(record).toMatchObject({
      traceId: 'tr-9', fraudScore: 91.5, scoreLabel: '91.5', scoreBand: 'fatal', anomaly: 'Fan-out', reason: 'Burst',
      flaggedRules: ['SMURFING', 'FUND_FLOW'], requesterType: 'service', verdict: 'suspicious', runId: 7, statusTone: 'success',
    });
  });

  it('falls back like production: trace id, anomaly, reason, centrality score', () => {
    const record = toReportRecord(raw({ trace_id: 'x' }, { flagged_rules: 'A, B', is_flagged: true, network_centrality_score: 0.42 }), 'xvigilance');
    expect(record.traceId).toBe('x'); // the record's trace_id (H-1) first
    expect(toReportRecord(raw()).traceId).toBe('REF-1'); // then payload.trace_id, the reference id
    expect(record.anomaly).toBe('A, B');
    expect(record.reason).toBe('Flagged Network Activity');
    expect(record.scoreLabel).toBe('42%');
    expect(toReportRecord(raw({}, { beneficiary_blacklisted: true })).reason).toBe('Beneficiary Blacklisted');
  });

  it('picks the leading entity: top accounts, entity id, then the busiest node', () => {
    expect(toReportRecord(raw({}, { top_5_accounts: ['A1', 'A2'] })).leadingEntity).toBe('A1');
    expect(toReportRecord(raw({}, { entity_id: 'E7' })).leadingEntity).toBe('E7');
    const graph = { edges: [{ from: 'n1', to: 'n2' }, { from: 'n1', to: 'n3' }], nodes: [{ id: 'n1', account_number: '1000' }] };
    expect(toReportRecord(raw({}, graph)).leadingEntity).toBe('1000');
  });

  it('reads has_graph only (H-1); the old guesses are ignored', () => {
    expect(toReportRecord(raw({ has_graph: true })).graphClaim).toBe(true);
    expect(toReportRecord(raw({ has_graph: false })).graphClaim).toBe(false);
    expect(toReportRecord(raw({ graph_available: true }, { include_graph: true })).graphClaim).toBeNull();
    expect(toReportRecord(raw({}, { nodes: [] })).graphClaim).toBeNull();
    expect(toReportRecord(raw()).graphClaim).toBeNull();
  });

  it('asks for the requester on Service evidence only (H-1, H-6)', () => {
    expect(buildReportsQuery({ tabId: 'evidence', filters: { ...DEFAULT_FILTERS, requester: 'analyst' } })).toContain('requester_type=analyst');
    expect(buildReportsQuery({ tabId: 'parent', filters: { ...DEFAULT_FILTERS, requester: 'analyst' } })).not.toContain('requester_type');
    expect(buildReportsQuery({ tabId: 'evidence', filters: DEFAULT_FILTERS })).not.toContain('requester_type');
  });

  it('marks reports older than 180 days as archived', () => {
    const record = toReportRecord(raw());
    expect(isArchived(record, record.createdTs + ARCHIVE_AFTER_MS + 1)).toBe(true);
    expect(isArchived(record, record.createdTs + 1000)).toBe(false);
  });
});

describe('filterAndSortRecords', () => {
  const records = [
    toReportRecord(raw({ id: 1, status: 'FLAGGED', created_at: '2026-11-01T00:00:00Z' }, { fraud_score: 95, reason: 'fan-out' }), 'xvigilance'),
    toReportRecord(raw({ id: 2, status: 'NEW', created_at: '2026-11-05T00:00:00Z' }, { fraud_score: 40, score_band: 'medium' }), 'xvigilance'),
    toReportRecord(raw({ id: 3, status: 'resolved', created_at: '2026-11-09T00:00:00Z' }, { fraud_score: 85, score_band: 'critical' }), 'xvigilance'),
  ];
  const ids = (list) => list.map((record) => record.id);

  it('filters by the stored statuses (Service S-10, 2026-12-27)', () => {
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, status: 'flagged' }, 'xvigilance'))).toEqual([1]);
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, status: 'new' }, 'xvigilance'))).toEqual([2]);
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, status: 'resolved' }, 'xvigilance'))).toEqual([3]);
  });

  it('treats a score of 90+ as fatal, and ignores bands on Alert reports', () => {
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, band: 'fatal' }, 'xvigilance'))).toEqual([1]);
    expect(filterAndSortRecords(records, { ...DEFAULT_FILTERS, band: 'fatal' }, 'parent')).toHaveLength(3);
  });

  it('searches the payload reason and filters by date', () => {
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, search: 'FAN-OUT' }, 'xvigilance'))).toEqual([1]);
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, from: '2026-11-04T00:00', to: '2026-11-06T00:00' }, 'xvigilance'))).toEqual([2]);
  });

  it('sorts by date and by fraud score', () => {
    expect(ids(filterAndSortRecords(records, DEFAULT_FILTERS, 'xvigilance'))).toEqual([3, 2, 1]);
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, sort: 'date_asc' }, 'xvigilance'))).toEqual([1, 2, 3]);
    expect(ids(filterAndSortRecords(records, { ...DEFAULT_FILTERS, sort: 'score_desc' }, 'xvigilance'))).toEqual([1, 3, 2]);
  });
});

describe('buildReportsQuery', () => {
  it('sends the production server-side filters', () => {
    const url = buildReportsQuery({ tabId: 'evidence', offset: 50, filters: { ...DEFAULT_FILTERS, status: 'flagged', band: 'fatal', search: 'acc', from: '2026-11-01T00:00', to: '2026-11-02T00:00' } });
    const params = new URL(url, 'http://x').searchParams;
    expect(url.startsWith('/api/v1/reports/evidence?')).toBe(true);
    expect(Object.fromEntries(params)).toEqual({
      limit: '50', offset: '50', status: 'flagged', min_fraud_score: '90', q: 'acc',
      // The field's wall-clock time as its instant in UTC: the Service
      // refuses a time without a zone (B-63).
      start_date: new Date('2026-11-01T00:00').toISOString(), end_date: new Date('2026-11-02T00:00').toISOString(),
      sort: 'created_at', order: 'desc',
    });
    expect(params.get('start_date')).toMatch(/Z$/);
  });

  // B-63 (live 2026-12-03): the Service sorts over the whole set.
  it('asks the Service for the chosen sort', () => {
    const sorted = (tabId, sort) => {
      const params = new URL(buildReportsQuery({ tabId, filters: { ...DEFAULT_FILTERS, sort } }), 'http://x').searchParams;
      return [params.get('sort'), params.get('order')];
    };
    expect(sorted('xvigilance', 'date_asc')).toEqual(['created_at', 'asc']);
    expect(sorted('xvigilance', 'score_desc')).toEqual(['fraud_score', 'desc']);
    expect(sorted('evidence', 'score_asc')).toEqual(['fraud_score', 'asc']);
    // No score sort on a tab without scores; an unknown choice is the default.
    expect(sorted('parent', 'score_desc')).toEqual(['created_at', 'desc']);
    expect(sorted('xvigilance', 'nonsense')).toEqual(['created_at', 'desc']);
  });

  it('sends no date it cannot read, and trims the search', () => {
    const params = new URL(buildReportsQuery({ tabId: 'xvigilance', filters: { ...DEFAULT_FILTERS, from: 'not a date', search: '  acc  ' } }), 'http://x').searchParams;
    expect(params.has('start_date')).toBe(false);
    expect(params.get('q')).toBe('acc');
  });

  it('leaves band and dates off the Alert reports tab', () => {
    const url = buildReportsQuery({ tabId: 'parent', filters: { ...DEFAULT_FILTERS, band: 'high', from: '2026-11-01T00:00' } });
    expect(url).toBe('/api/v1/reports/parent?limit=50&offset=0&sort=created_at&order=desc');
  });
});

describe('Vigilance runs and paging', () => {
  it('reads zone-less run times as UTC and widens the window by 5 minutes', () => {
    expect(parseWindowTime('2026-11-14 10:00:00')).toBe(Date.parse('2026-11-14T10:00:00Z'));
    const view = vigilanceRunView({ window_start: '2026-11-14 10:00:00', window_end: '2026-11-14 11:00:00', run_id: 'r1' });
    expect(new Date(view.from).getTime()).toBe(Date.parse('2026-11-14T09:55:00Z'));
    expect(new Date(view.to).getTime()).toBe(Date.parse('2026-11-14T11:05:00Z'));
    expect(view.runId).toBe('r1');
  });

  it('summarises the page as production does', () => {
    expect(pageSummary({ offset: 50, shown: 50, loaded: 50, total: 120 })).toBe('Showing 51 to 100 of 120');
    expect(pageSummary({ offset: 0, shown: 3, loaded: 50, total: 120 })).toBe('Showing 1 to 3 of 120 (Filtered)');
  });
});

describe('list PDF rows', () => {
  const records = [
    toReportRecord(raw({ id: 1, external_reference_id: 'R1' }, { entity_id: 'E1', fraud_score: 50 }), 'evidence'),
    toReportRecord(raw({ id: 2, external_reference_id: 'R2' }, { entity_id: 'E1', fraud_score: 90 }), 'evidence'),
    toReportRecord(raw({ id: 3, external_reference_id: 'R3' }, { entity_id: 'E2' }), 'evidence'),
  ];

  // The list PDF in the NBE frame (owner decision 2026-12-03, F-012).
  it('offers the scored columns on scored tabs and Source on Alert reports; nine columns start ticked at most', () => {
    const ticked = (tabId) => reportListColumns(tabId).filter((column) => !column.hidden).map((column) => column.label);
    expect(ticked('evidence')).toEqual(['No.', 'Leading entity (Account / ID)', 'Report ID', 'Reference ID', 'Type', 'Fraud score', 'Score band', 'Status', 'Date']);
    expect(ticked('parent')).toContain('Source');
    expect(reportListColumns('parent').map((column) => column.key)).not.toContain('score');
    expect(reportListColumns('evidence', { isCdr: true })[1].label).toBe('Leading entity (MSISDN / ID)');
  });

  it('prints what the screen shows: the score as its label, the band, and the row number on its page', () => {
    const rows = reportListRows(records, { offset: 50 });
    expect(rows[1].values).toMatchObject({ no: '52', entity: 'E1', id: '2', ref: 'R2', score: records[1].scoreLabel, band: records[1].scoreBand, status: 'completed' });
    expect(rows[2].values.score).toBe('\u2014'); // no score is a dash, never 0
  });

  it('frames the list with the screen\u2019s own summary, its filters and the leading entities', () => {
    const frame = reportListFrame({ records, tabId: 'evidence', summary: 'Showing 1 to 3 of 3', filters: 'Newest first', now: new Date(2026, 11, 3, 9, 0) });
    expect(frame.title).toBe('LINKX \u00b7 SERVICE EVIDENCE');
    expect(frame.source).toBe('Reports \u00b7 Service evidence \u00b7 Newest first');
    expect(frame.details).toMatch(/^Showing 1 to 3 of 3 \u00b7 /);
    expect(frame.remark).toBe('');
    expect(frame.sections[0].rows).toEqual([['1', 'E1', '2', 'R2'], ['2', 'E2', '1', 'R3']]);
  });

  // Download list ▸ Identify leading entities by (owner decision 2026-12-03).
  it('offers only the naming values the listed records have, and falls back to the listed name', () => {
    const withNode = toReportRecord(raw({ id: 9, title: 'Case 9' }, { entity_id: 'N1', account_no: 'ACC-9', nodes: [{ id: 'N1', full_name: 'Demo Holder', empty: '' }, { id: 'N2', other: 'x' }] }), 'evidence');
    expect(leadingEntityNameOptions(records).map((option) => option.value)).toEqual(['', 'entity_id']);
    expect(leadingEntityNameOptions([withNode]).map((option) => option.value)).toEqual(['', 'title', 'entity_id', 'account_no', 'node:full_name', 'node:id']);
    expect(leadingEntityName(withNode)).toBe('Case 9');
    expect(leadingEntityName(withNode, 'account_no')).toBe('ACC-9');
    expect(leadingEntityName(withNode, 'node:full_name')).toBe('Demo Holder');
    expect(leadingEntityName(records[0], 'node:full_name')).toBe('E1');
    expect(reportListRows([withNode], { nameBy: 'entity_id' })[0].values.entity).toBe('N1');
    expect(buildLeadingEntitySummary([withNode], 'account_no')[0][1]).toBe('ACC-9');
  });

  it('ranks leading entities by appearances with their highest-scoring ref id', () => {
    expect(buildLeadingEntitySummary(records)).toEqual([[1, 'E1', 2, 'R2'], [2, 'E2', 1, 'R3']]);
  });
});

describe('getDomainDistribution', () => {
  it('reads an object, an array of items or a list of names, largest first', () => {
    expect(getDomainDistribution({ domain_distribution: { microfinance: 3, bank: 12, telecom: 0 } })).toEqual([{ domain: 'bank', count: 12 }, { domain: 'microfinance', count: 3 }]);
    expect(getDomainDistribution({ domain_distribution: [{ name: 'bank', share: 0.6 }, { domain: 'cdr', percentage: '0.4' }] })).toEqual([{ domain: 'bank', count: 0.6 }, { domain: 'cdr', count: 0.4 }]);
    expect(getDomainDistribution({ domain_distribution: ['bank', 'cdr', ''] })).toEqual([{ domain: 'bank', count: null }, { domain: 'cdr', count: null }]);
    expect(getDomainDistribution({})).toEqual([]);
    expect(getDomainDistribution({ domain_distribution: 'bank' })).toEqual([]);
  });

  it('takes the score band from the fraud score when the Service gave none', () => {
    expect(toReportRecord({ id: 1, payload: { fraud_score: 85 } }, 'evidence').scoreBand).toBe('critical');
    expect(toReportRecord({ id: 2, payload: { fraud_score: 19.9 } }, 'evidence').scoreBand).toBe('low');
    expect(toReportRecord({ id: 3, payload: { fraud_score: 90 } }, 'evidence').scoreBand).toBe('fatal');
    expect(toReportRecord({ id: 4, payload: { fraud_score: 30, score_band: 'High' } }, 'evidence').scoreBand).toBe('high');
    expect(toReportRecord({ id: 5, payload: { is_flagged: true } }, 'evidence').scoreBand).toBe('');
  });

  it('reads the H-1 record-level fraud score and band before the payload', () => {
    expect(toReportRecord({ id: 1, fraud_score: 87, score_band: 'High', payload: {} }, 'evidence')).toMatchObject({ fraudScore: 87, scoreLabel: '87', scoreBand: 'high' });
    expect(toReportRecord({ id: 2, fraud_score: 92, payload: { is_flagged: true } }, 'evidence')).toMatchObject({ fraudScore: 92, scoreBand: 'fatal' });
    expect(toReportRecord({ id: 3, payload: { fraud_score: 40, score_band: 'medium' } }, 'xvigilance').scoreBand).toBe('medium');
  });

  it('bands the centrality percentage when there is no fraud score', () => {
    expect(toReportRecord({ id: 1, payload: { network_centrality_score: 0.45 } }, 'evidence')).toMatchObject({ scoreLabel: '45%', scoreBand: 'medium' });
    expect(toReportRecord({ id: 2, payload: { network_centrality_score: 0.93 } }, 'evidence').scoreBand).toBe('fatal');
  });
});

describe('report dates the wrong way round (owner, 2026-12-03)', () => {
  it('is reversed when To is the same as or before From, on scored tabs only', async () => {
    const { isDateRangeReversed } = await import('./reportModel.js');
    expect(isDateRangeReversed('xvigilance', { from: '2026-12-03T10:00', to: '2026-12-03T10:00' })).toBe(true);
    expect(isDateRangeReversed('xvigilance', { from: '2026-12-03T10:00', to: '2026-12-02T10:00' })).toBe(true);
    expect(isDateRangeReversed('xvigilance', { from: '2026-12-03T10:00', to: '2026-12-03T10:01' })).toBe(false);
    expect(isDateRangeReversed('xvigilance', { from: '2026-12-03T10:00', to: '' })).toBe(false);
    expect(isDateRangeReversed('parent', { from: '2026-12-03T10:00', to: '2026-12-02T10:00' })).toBe(false);
  });

  it('says a refused date or filter in plain words, not the Service\'s message', async () => {
    const { reportsLoadMessage } = await import('./reportModel.js');
    expect(reportsLoadMessage({ message: 'validation_error', data: { code: 'invalid_date' } })).toMatch(/^These dates could not be used/);
    expect(reportsLoadMessage({ message: 'validation_error', data: { code: 'invalid_field' } })).toMatch(/filters could not be used/);
    expect(reportsLoadMessage({ message: 'The server could not be reached.' })).toBe('The server could not be reached.');
  });
});

// Alert reports with the alert service on (2026-12-25).
describe('the alert list: statuses, search, filters and the empty text', () => {
  const alert = (id, status, extra = {}) => ({ ...toReportRecord(raw({ id, created_at: '2026-11-01T00:00:00Z' }, extra.payload || {}), 'parent'), status, alert: extra.alert || null });
  const rows = [
    alert('a1', 'Awaiting analysis', { payload: { subject: 'Cash smurfing', account_no: 'ACC-77' } }),
    alert('a2', 'Acknowledged', { alert: { title: 'Alert a2', subject: 'Wire', reference: 'STR-2', assigneeName: 'A. Bekele' } }),
  ];
  const ids = (list) => list.map((record) => record.id);

  it('offers the statuses held, A to Z, and keeps the one chosen', () => {
    expect(alertStatusOptions(rows).map((option) => option.label)).toEqual(['All statuses', 'Acknowledged', 'Awaiting analysis']);
    expect(alertStatusOptions(rows, 'Feedback sent').map((option) => option.id)).toContain('Feedback sent');
  });

  it('filters by the alert status, never by the report statuses', () => {
    expect(ids(filterAndSortRecords(rows, { ...DEFAULT_FILTERS, alertStatus: 'Acknowledged' }, 'parent'))).toEqual(['a2']);
    expect(ids(filterAndSortRecords(rows, { ...DEFAULT_FILTERS, alertStatus: 'all' }, 'parent'))).toHaveLength(2);
  });

  it('searches the subject, the account and the assignee too', () => {
    expect(ids(filterAndSortRecords(rows, { ...DEFAULT_FILTERS, search: 'smurf' }, 'parent'))).toEqual(['a1']);
    expect(ids(filterAndSortRecords(rows, { ...DEFAULT_FILTERS, search: 'acc-77' }, 'parent'))).toEqual(['a1']);
    expect(ids(filterAndSortRecords(rows, { ...DEFAULT_FILTERS, search: 'bekele' }, 'parent'))).toEqual(['a2']);
  });

  it('knows whether anything narrows the list, and says what fits', () => {
    expect(hasListFilters('evidence', DEFAULT_FILTERS)).toBe(false);
    expect(hasListFilters('evidence', { ...DEFAULT_FILTERS, sort: 'date_asc' })).toBe(false);
    expect(hasListFilters('evidence', { ...DEFAULT_FILTERS, requester: 'analyst' })).toBe(true);
    expect(hasListFilters('parent', { ...DEFAULT_FILTERS, band: 'high' })).toBe(false);
    expect(hasListFilters('parent', { ...DEFAULT_FILTERS, status: 'flagged' }, { alertList: true })).toBe(false);
    expect(hasListFilters('parent', { ...DEFAULT_FILTERS, alertStatus: 'Acknowledged' }, { alertList: true })).toBe(true);
    expect(emptyListText('xvigilance', { filtered: true })).toBe('Try adjusting your filters or date range.');
    expect(emptyListText('parent', { filtered: true, alertList: true })).toBe('Try another search or status.');
    expect(emptyListText('parent', { alertList: true })).toBe('No STR alert is assigned to you.');
    expect(emptyListText('parent', { alertList: true, alertScope: 'all' })).toBe('There are no STR alerts yet.');
    expect(emptyListText('xvigilance')).toBe('There are no system reports yet.');
    expect(emptyListText('evidence')).toBe('There is no service evidence yet.');
    expect(emptyListText('parent')).toBe('There are no alert reports yet.');
  });
});
