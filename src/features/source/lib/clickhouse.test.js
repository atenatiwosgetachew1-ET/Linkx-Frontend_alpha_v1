// ClickHouse beside HDFS on the Storage page (Service 2026-12-04, commit
// 33c6e1d): the calls, the window model, the configuration and the quick panel.
import { describe, expect, it } from 'vitest';

import {
  buildArrayDataframePayload,
  buildClickHouseSourcePayload,
  connectSource,
  disconnectSource,
  formatDataframeFailureMessage,
  searchSourceFiles,
  toStorageFileItem,
} from '../../../services/sourceApi.js';
import { quickInputOffered, quickStorageIsClickHouse } from '../../quick/lib/quickRun.js';
import { buildSourceAutofillPatch, resolveSourceDefaults } from './sourceConfig.js';
import { connectionKindOf, isSourceReady, SOURCE_STATUSES, usesClickHouse } from './sourceModel.js';

const table = {
  name: 'demodb.individual_transactions',
  path: 'clickhouse://demo-clickhouse:8123/demodb/individual_transactions',
  size: 20.0, rows: 1200, date: '2026-12-03', engine: 'MergeTree', strict: '', type: 'clickhouse', storage: 'clickhouse',
};

const capture = (answer) => {
  const calls = [];
  const apiFetch = async (path, options) => { calls.push({ path, body: options.body }); return typeof answer === 'function' ? answer() : answer; };
  return { calls, apiFetch };
};

describe('ClickHouse calls', () => {
  it('connects and disconnects with the three keys the Service names', async () => {
    const payload = buildClickHouseSourcePayload({ sourceSessionId: '1_42', address: ' demo-clickhouse:8123 ' });
    expect(payload).toEqual({ session_id: '1_42', addressType: 'clickhouse', address: 'demo-clickhouse:8123' });
    const { calls, apiFetch } = capture({ success: true, code: 'disconnected' });
    await disconnectSource(apiFetch, payload);
    expect(calls[0]).toEqual({ path: '/disconnect_source', body: payload });
  });

  it('reads `code: "connected"` as connected', async () => {
    const { apiFetch } = capture({ success: true, code: 'connected', message: 'ok' });
    const result = await connectSource(apiFetch, buildClickHouseSourcePayload({ sourceSessionId: '1_42', address: 'h' }));
    expect(result.ok).toBe(true);
  });

  it('reads a 200 `connection_failed` as failed, in plain words', async () => {
    const { apiFetch } = capture({ success: false, code: 'connection_failed', status: 'Warning', message: 'Connection established!' });
    const result = await connectSource(apiFetch, buildClickHouseSourcePayload({ sourceSessionId: '1_42', address: 'h' }));
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/could not be reached/);
  });

  it('words the refusals of a bad address', async () => {
    const refused = (code) => async () => { throw Object.assign(new Error(code), { status: 400, data: { code, message: code } }); };
    const missing = await connectSource(refused('address_required'), {});
    const unsafe = await connectSource(refused('unsafe_host_address'), {});
    expect(missing.message).toBe('Enter the storage address.');
    expect(unsafe.message).toMatch(/local or link-local/);
  });

  it('sends `storage_kind` with a raw search, never with a hybrid one', async () => {
    const { calls, apiFetch } = capture({ message: 'success', results: [] });
    await searchSourceFiles(apiFetch, { sourceSessionId: 's1', keyword: '', hybrid: false, storageKind: 'clickhouse', date: '2026-12-03' });
    await searchSourceFiles(apiFetch, { sourceSessionId: 's1', keyword: 'k', hybrid: true, storageKind: 'clickhouse' });
    expect(calls[0].body.value).toMatchObject({ storage_kind: 'clickhouse', hybrid: false, keyword: '', date: '2026-12-03' });
    expect(calls[1].body.value).not.toHaveProperty('storage_kind');
  });

  it('passes a table to create_DF unchanged, with the search dates', () => {
    expect(toStorageFileItem(table)).toEqual(table);
    expect(toStorageFileItem({ name: 'a.csv', size: 3, extra: 1 })).toEqual({ name: 'a.csv', size: 3, date: '', path: '', type: '' });
    const payload = buildArrayDataframePayload({ sourceSessionId: '1_42', kind: 'hdfs', items: [toStorageFileItem(table)], dateFrom: '2026-12-03', dateTo: '2026-12-03' });
    expect(payload).toMatchObject({ id: 'create_DF', type: 'array', kind: 'hdfs', start_date: '2026-12-03', end_date: '2026-12-03' });
    expect(payload.value[0]).toEqual(table);
  });

  it('shows why a table failed', () => {
    const message = formatDataframeFailureMessage({
      message: 'Selected dataframe sources failed. No partial dataframe was saved.',
      code: 'sources_failed',
      results: { failed_sources: [{ type: 'clickhouse', name: 'demodb.x', message: 'ClickHouse table failed', error: 'demodb.x has no TRANSACTIONDATE column, so it cannot be kept to the dates.' }] },
    }, 'Failed.');
    expect(message).toContain('demodb.x (demodb.x has no TRANSACTIONDATE column');
  });
});

describe('ClickHouse in the window model', () => {
  it('is a connection of its own, on the Storage page only', () => {
    const storage = { selectedConnectionType: 'storage', storageKind: 'clickhouse' };
    expect(usesClickHouse(storage)).toBe(true);
    expect(connectionKindOf(storage)).toBe('clickhouse');
    expect(usesClickHouse({ selectedConnectionType: 'search', storageKind: 'clickhouse' })).toBe(false);
    expect(connectionKindOf({ selectedConnectionType: 'search', storageKind: 'clickhouse' })).toBe('storage');
    expect(connectionKindOf({ selectedConnectionType: 'storage' })).toBe('storage');
  });

  it('an HDFS connection does not make a ClickHouse page ready', () => {
    const state = { selectedConnectionType: 'storage', storageKind: 'clickhouse', sourceStatus: SOURCE_STATUSES.CONNECTED };
    expect(isSourceReady({ ...state, connectedKind: 'storage' })).toBe(false);
    expect(isSourceReady({ ...state, connectedKind: 'clickhouse' })).toBe(true);
  });
});

describe('ClickHouse in the session configuration', () => {
  const configuration = {
    active_storage_kind: 'clickhouse',
    active_clickhouse_address: 'ch-1:8123',
    clickhouse_addresses: ['ch-1:8123', 'ch-2:8123'],
    clickhouse_port: '8123',
    clickhouse_server_version: '24.8.1',
  };

  it('reads the ClickHouse keys', () => {
    const { clickhouse } = resolveSourceDefaults(configuration);
    expect(clickhouse).toEqual({ activeKind: 'clickhouse', activeAddress: 'ch-1:8123', addresses: ['ch-1:8123', 'ch-2:8123'], port: '8123', version: '24.8.1' });
    expect(resolveSourceDefaults({}).clickhouse).toMatchObject({ activeKind: '', addresses: [], port: '8123' });
  });

  it('shows a window as ClickHouse after a reload, never over its own choice', () => {
    const defaults = resolveSourceDefaults(configuration);
    expect(buildSourceAutofillPatch(defaults, {})).toMatchObject({ storageKind: 'clickhouse', clickhouseAddress: 'ch-1:8123' });
    expect(buildSourceAutofillPatch(defaults, { storageKind: 'hdfs' })).not.toHaveProperty('storageKind');
    const hdfsSession = resolveSourceDefaults({ ...configuration, active_storage_kind: 'hdfs' });
    expect(buildSourceAutofillPatch(hdfsSession, {})).not.toHaveProperty('storageKind');
  });

  it('takes the quick storage batch away while the session searches ClickHouse', () => {
    const listed = { quick_inputs: ['batch_storage'] };
    expect(quickInputOffered('batch_storage', listed)).toBe(true);
    expect(quickStorageIsClickHouse({ ...listed, active_storage_kind: 'clickhouse' })).toBe(true);
    expect(quickInputOffered('batch_storage', { ...listed, active_storage_kind: 'clickhouse' })).toBe(false);
    expect(quickInputOffered('upload', { active_storage_kind: 'clickhouse' })).toBe(true);
  });
});
