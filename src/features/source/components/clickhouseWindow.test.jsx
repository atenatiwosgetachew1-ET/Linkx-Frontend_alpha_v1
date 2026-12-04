// @vitest-environment jsdom
// The Source window's Storage page on ClickHouse (Service 2026-12-04, commit
// 33c6e1d): choosing it, connecting, searching and making the dataframe, as
// the Service's contract asks.
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import SourceWindowBody from './SourceWindowBody.jsx';
import { AuthContext } from '../../../auth/authContext.js';
import { SessionContext } from '../../../shared/session/sessionContext.js';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { WorkspaceProvider } from '../../../workspace/state/WorkspaceContext.jsx';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { disposeAllSourceRuntimes } from '../lib/sourceRuntime.js';
import { disposeAllStreamLogs } from '../lib/streamLogs.js';
import { resetTasks } from '../../tasks/lib/taskRegistry.js';

globalThis.ResizeObserver ||= class { observe() {} unobserve() {} disconnect() {} };
afterEach(() => {
  cleanup();
  disposeAllSourceRuntimes();
  resetTasks();
  disposeAllStreamLogs();
});

let ws;
function Windows() {
  ws = useWorkspace();
  return ws.windows.filter((item) => item.type === 'source').map((item) => <SourceWindowBody key={item.id} windowItem={item} />);
}
const CONFIG = {
  active_domain: 'bank', domain: 'bank', domain_connections: { bank: { storage_path: '/bank' } },
  active_tool_url: 'bolt://t', active_tool_username: 'neo', storage_address: 'hdfs://h', active_tool_password_ref: 'r',
  clickhouse_port: '8123',
};
const TABLE = {
  name: 'demodb.individual_transactions', path: 'clickhouse://ch-1:8123/demodb/individual_transactions',
  size: 20.0, rows: 400, date: '2026-12-03', engine: 'MergeTree', strict: '', type: 'clickhouse', storage: 'clickhouse',
};
const settle = (ms = 250) => act(async () => { await new Promise((resolve) => { setTimeout(resolve, ms); }); });

const mount = async (batch, { connect = { success: true, code: 'connected' } } = {}) => {
  const calls = [];
  const apiFetch = vi.fn(async (path, options = {}) => {
    calls.push([path, options.body]);
    if (path === '/connect_to_source') return connect;
    if (path === '/disconnect_source') return { success: true, code: 'disconnected' };
    if (options.body?.id === 'search') return { message: 'success', results: [TABLE], has_more: false };
    if (options.body?.id === 'create_DF') return { message: 'success', results: { columns: ['A', 'B'], total_rows: 400, rules: ['R1'], tool: 'neo4j' } };
    return { message: 'success' };
  });
  render(
    <AuthContext.Provider value={{ hasPermission: () => true, hasRole: () => false, user: {} }}>
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, socket: null, configuration: CONFIG, setConfiguration: () => {}, mainSessionId: '9' }}>
          <WorkspaceProvider><Windows /></WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    </AuthContext.Provider>,
  );
  act(() => ws.openWindow('source', {
    sourceSessionId: '5_9',
    sourceState: {
      mode: 'batch', autofillApplied: true,
      batch: { step: 'upload', selectedConnectionType: 'storage', sourceAddressType: 'storage', toolStatus: 'connected', storageToolbarCollapsed: false, ...batch },
    },
  }));
  await settle();
  return { of: (name) => calls.filter(([path, body]) => path === name || body?.id === name).map(([, body]) => body) };
};
const state = () => ws.windows.find((item) => item.type === 'source').sourceState.batch;
const press = async (name) => {
  await userEvent.click(screen.getByRole('button', { name }));
  await settle();
};

describe('ClickHouse on the Storage page', () => {
  it('choosing it closes the HDFS connection; connecting sends the ClickHouse body', async () => {
    const service = await mount({ sourceStatus: 'connected', connectedKind: 'storage' });
    await press('ClickHouse');
    expect(service.of('/disconnect_source')[0]).toMatchObject({ addressType: 'storage', session_id: '5_9' });
    expect(state()).toMatchObject({ storageKind: 'clickhouse', sourceStatus: 'idle', storageToolbarCollapsed: false });

    await userEvent.type(screen.getByLabelText('ClickHouse address'), 'ch-1');
    await userEvent.type(screen.getByLabelText('HTTP port'), '8123');
    await press('Connect');
    expect(service.of('/connect_to_source')).toEqual([{ session_id: '5_9', addressType: 'clickhouse', address: 'ch-1:8123' }]);
    expect(state()).toMatchObject({ sourceStatus: 'connected', connectedKind: 'clickhouse' });
  });

  it('a 200 `connection_failed` shows the connection as failed', async () => {
    await mount({ storageKind: 'clickhouse', clickhouseAddress: 'ch-1', sourceStatus: 'idle' }, { connect: { success: false, code: 'connection_failed', status: 'Warning' } });
    await press('Connect');
    expect(state().sourceStatus).toBe('failed');
    expect(screen.getAllByText(/could not be reached/).length).toBeGreaterThan(0);
  });

  it('is never connected by itself on a visit', async () => {
    const service = await mount({ storageKind: 'clickhouse', clickhouseAddress: 'ch-1', sourceStatus: 'idle', storageToolbarCollapsed: true });
    expect(service.of('/connect_to_source')).toEqual([]);
  });

  it('searches with `storage_kind`, and makes the dataframe from the tables as returned, for the searched day', async () => {
    const service = await mount({ storageKind: 'clickhouse', sourceStatus: 'connected', connectedKind: 'clickhouse' });
    fireEvent.change(screen.getByLabelText('Rows of date'), { target: { value: '2026-12-03' } });
    await press('Search');
    expect(service.of('search')[0].value).toMatchObject({ storage_kind: 'clickhouse', hybrid: false, keyword: '', date: '2026-12-03' });

    await userEvent.click(screen.getByRole('checkbox', { name: TABLE.name }));
    await press('Continue');
    const [body] = service.of('create_DF');
    expect(body).toMatchObject({ id: 'create_DF', type: 'array', kind: 'hdfs', session_id: '5_9', start_date: '2026-12-03', end_date: '2026-12-03' });
    expect(body.value).toEqual([TABLE]);
  });

  it('a search on another day starts a new selection', async () => {
    await mount({ storageKind: 'clickhouse', sourceStatus: 'connected', connectedKind: 'clickhouse' });
    fireEvent.change(screen.getByLabelText('Rows of date'), { target: { value: '2026-12-03' } });
    await press('Search');
    await userEvent.click(screen.getByRole('checkbox', { name: TABLE.name }));
    expect(state().selectedStorageFiles).toHaveLength(1);
    fireEvent.change(screen.getByLabelText('Rows of date'), { target: { value: '2026-12-02' } });
    await press('Search');
    expect(state()).toMatchObject({ selectedStorageFiles: [], storageSelectionDate: '2026-12-02' });
  });
});
