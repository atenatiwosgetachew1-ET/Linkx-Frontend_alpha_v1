// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { exportIdWithin, exportRecordLine, installExportRecorder, recordExport } from './exportAudit.js';

let uninstall = () => {};
afterEach(() => {
  uninstall();
  uninstall = () => {};
  vi.useRealTimers();
});

// B-64 (live 2026-12-03): each export is told to the Service.
describe('recordExport', () => {
  it('sends the kind, the record, the session, this browser and the rows, and answers the record id', async () => {
    const apiFetch = vi.fn(async () => ({ id: 'row-1', recorded_at: '2026-12-03T09:00:00+00:00' }));
    uninstall = installExportRecorder(apiFetch, () => 'main-7');
    await expect(recordExport({ kind: 'table_csv', recordId: 42, rows: 120 })).resolves.toBe('row-1');
    const [path, options] = apiFetch.mock.calls[0];
    expect(path).toBe('/api/v1/audit/exports');
    expect(options.method).toBe('POST');
    expect(options.body).toMatchObject({ kind: 'table_csv', record_id: '42', session_id: 'main-7', rows: 120 });
    expect(typeof options.body.client_id === 'string' || options.body.client_id === null).toBe(true);
    // Only the fields the Service takes: it refuses an unknown one.
    expect(Object.keys(options.body).sort()).toEqual(['client_id', 'kind', 'record_id', 'rows', 'session_id']);
  });

  it('never fails the export: no sender, an unknown kind, a refusal or a thrown error all answer no id', async () => {
    await expect(recordExport({ kind: 'table_csv' })).resolves.toBe(''); // nobody signed in
    const refused = vi.fn(async () => { throw Object.assign(new Error('not_recorded'), { status: 503 }); });
    uninstall = installExportRecorder(refused, () => '');
    await expect(recordExport({ kind: 'log' })).resolves.toBe('');
    await expect(recordExport({ kind: 'something_else' })).resolves.toBe('');
    expect(refused).toHaveBeenCalledTimes(1); // the unknown kind was not sent
    uninstall();
    uninstall = installExportRecorder(() => { throw new Error('boom'); }, () => '');
    await expect(recordExport({ kind: 'snap' })).resolves.toBe('');
  });

  it('sends null for what it does not know, and cuts an id to the 128 characters the Service takes', async () => {
    const apiFetch = vi.fn(async () => ({}));
    uninstall = installExportRecorder(apiFetch, () => '');
    await expect(recordExport({ kind: 'snap', recordId: 'x'.repeat(300), rows: -1 })).resolves.toBe('');
    const { body } = apiFetch.mock.calls[0][1];
    expect(body.record_id).toHaveLength(128);
    expect(body.session_id).toBeNull();
    expect(body.rows).toBeNull();
  });

  it('after sign-out (the sender removed) nothing is sent', async () => {
    const apiFetch = vi.fn(async () => ({ id: 'row-2' }));
    installExportRecorder(apiFetch, () => 's')();
    await expect(recordExport({ kind: 'log' })).resolves.toBe('');
    expect(apiFetch).not.toHaveBeenCalled();
  });
});

describe('the id on a PDF', () => {
  it('is printed only when it came in time', async () => {
    vi.useFakeTimers();
    const slow = new Promise((resolve) => { setTimeout(() => resolve('late'), 5000); });
    const waited = exportIdWithin(slow, 600);
    await vi.advanceTimersByTimeAsync(600);
    await expect(waited).resolves.toBe('');
    await expect(exportIdWithin(Promise.resolve('row-3'), 600)).resolves.toBe('row-3');
    expect(exportRecordLine('row-3')).toBe('Export record row-3');
    expect(exportRecordLine('')).toBe('');
  });
});
