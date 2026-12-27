import { describe, expect, it } from 'vitest';

import { renderTablePdf } from '../../table/lib/tablePdf.js';
import { vigilanceColumns, vigilanceFrame, vigilanceRows, vigilanceRunsFor } from './vigilanceSummary.js';

// Invented runs only.
const runs = [
  { run_id: 'demo-run-3', window_start: '2026-12-01 08:00:00', window_end: '2026-12-01 08:05:00', duration_ms: 4100, records_count: 1200, status: 'succeeded' },
  { run_id: 'demo-run-2', window_start: '2026-12-01 07:55:00', window_end: '2026-12-01 08:00:00', duration_ms: 3900, records_count: 0, status: 'failed', error_message: 'Storage did not answer.' },
  { run_id: 'demo-run-1', window_start: '2026-12-01 07:50:00', window_end: '2026-12-01 07:55:00', duration_ms: 3800, records_count: 900, status: 'success' },
];
const data = { checkpoint: { feed_name: 'bdr_transactions', last_window_end: '2026-12-01 08:05:00', total_graph_analyzed: 12345, status: 'active' }, recent_runs: runs };

describe('xVigilance summary (NBE frame; owner decision 2026-12-03)', () => {
  it('rows by choice: all, successful, failed or incomplete', () => {
    expect(vigilanceRunsFor(runs, 'all')).toHaveLength(3);
    expect(vigilanceRunsFor(runs, 'succeeded').map((run) => run.run_id)).toEqual(['demo-run-3', 'demo-run-1']);
    expect(vigilanceRunsFor(runs, 'failed').map((run) => run.run_id)).toEqual(['demo-run-2']);
  });

  it('the columns follow the domain; Error is optional; 0 records prints as 0', () => {
    expect(vigilanceColumns(true).find((column) => column.key === 'records').label).toBe('Calls (CDRs)');
    expect(vigilanceColumns(false).filter((column) => column.hidden).map((column) => column.key)).toEqual(['error']);
    expect(vigilanceRows(runs)[1].values).toMatchObject({ no: '2', records: '0', error: 'Storage did not answer.' });
  });

  it('the PDF carries the engine facts, the marking and the watermark on every page', async () => {
    const frame = vigilanceFrame({ data, isCdr: false, rowsMode: 'all', shown: 3, now: new Date(2026, 11, 3, 9, 0) });
    expect(frame.source).toBe('Feed: bdr_transactions · State: ACTIVE · Last window end: 2026-12-01 08:05:00');
    expect(frame.details).toMatch(/^Total records analysed: 12,345 · All runs: 3 · /);
    const doc = await renderTablePdf({ rows: vigilanceRows(runs), columns: vigilanceColumns(false).filter((column) => !column.hidden), ...frame });
    const text = doc.internal.pages[1].join('\n');
    expect(doc.getNumberOfPages()).toBe(1);
    expect(text).toContain('XVIGILANCE HEALTH SUMMARY');
    expect(text).toContain('For authorised investigation use only');
    expect(text).toMatch(/\(CONFIDENTIAL\) Tj/);
    expect(text).toContain('(demo-run-2) Tj');
  });
});

it('prints the state the page shows: paused wins over the status (settings-C G14)', () => {
  const frame = vigilanceFrame({ data: { checkpoint: { status: 'active', is_paused: true } }, isCdr: false });
  expect(frame.source).toContain('State: PAUSED');
});
