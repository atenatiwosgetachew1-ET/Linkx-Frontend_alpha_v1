// @vitest-environment jsdom
// The Source window's footer and what an account may do there (2026-12-24,
// manual/coverage/source.md parts B and C): the primary button says why it is
// greyed, a changed column mapping blocks the run, Analyze is not silent after
// a finished run (B-D2), Terminate is hidden without analysis:run, the keep-
// running switch is hidden on live runs, Configuration links follow the
// workspace's rule, and a refused or impossible disconnect is told.
import React, { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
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
import { resetSeats } from '../../tasks/lib/unattendedSeats.js';

globalThis.ResizeObserver ||= class { observe() {} unobserve() {} disconnect() {} };
afterEach(() => {
  cleanup();
  disposeAllSourceRuntimes();
  resetTasks();
  resetSeats();
  disposeAllStreamLogs();
});

let ws;
function Windows() {
  ws = useWorkspace();
  return ws.windows.filter((item) => item.type === 'source').map((item) => <SourceWindowBody key={item.id} windowItem={item} />);
}
const CONFIG = {
  active_domain: 'bank', domain: 'bank', domain_connections: { bank: { storage_path: '/bank' }, cdr: { storage_path: '/cdr' } },
  active_kafka_adress: 'kafkaA:9092', active_kafka_topic: 'topicA', active_tool_url: 'bolt://t', active_tool_username: 'neo', storage_address: 'hdfs://h', active_tool_password_ref: 'r',
};
const settle = (ms = 250) => act(async () => { await new Promise((resolve) => { setTimeout(resolve, ms); }); });
const ALL = () => true;
const without = (...missing) => (key) => !missing.includes(key);
const mount = async (sourceState, { configuration = CONFIG, can = ALL, answer = null } = {}) => {
  const calls = [];
  const apiFetch = vi.fn(async (path, options = {}) => {
    calls.push([path, options.body]);
    const special = answer?.(path, options);
    if (special) return special;
    if (path === '/connect_to_source') return { message: 'Connection established!' };
    if (path === '/connect_to_tool') return { message: 'Connected!' };
    if (options.body?.id === 'stream') return { message: 'success', results: { log_file: 'x.log', task_id: 'T9' } };
    return { message: 'success' };
  });
  function App() {
    const [value, set] = useState(configuration);
    return (
      <AuthContext.Provider value={{ hasPermission: can, hasRole: () => false, user: {} }}>
        <NotificationProvider>
          <SessionContext.Provider value={{ apiFetch, socket: null, configuration: value, setConfiguration: set, mainSessionId: '9' }}>
            <WorkspaceProvider><Windows /></WorkspaceProvider>
          </SessionContext.Provider>
        </NotificationProvider>
      </AuthContext.Provider>
    );
  }
  render(<App />);
  act(() => ws.openWindow('source', { sourceSessionId: '5_9', sourceState }));
  await settle();
  return { of: (name) => calls.filter(([path, body]) => path === name || body?.id === name).map(([, body]) => body) };
};
const READY = {
  selectedConnectionType: 'upload', selectedFiles: ['a.csv'], uploadedFiles: ['a.csv'], uploadStatus: 'uploaded', sourceStatus: 'uploaded', toolStatus: 'connected',
  dataframeStatus: 'ready', dataframeDomain: 'bank', dataframeInfo: { actions: [], columns: ['A', 'B'], totalColumns: 2, totalRows: 100, rules: ['R1'], source: '', storage: 'a.csv', tool: 'neo4j' },
  dataframeAction: 'Link Analysis', rule: 'R1',
};
const batch = (fields) => ({ mode: 'batch', autofillApplied: true, batch: fields });
const tooltipOf = (name) => screen.getByRole('button', { name }).parentElement.getAttribute('data-tooltip');

describe('the primary footer button says why it is greyed', () => {
  it('enabled: no reason; the Dataframe step names its button', async () => {
    await mount(batch({ ...READY, step: 'dataframe' }));
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeEnabled();
    expect(tooltipOf('Analyze')).toBeNull();
    expect(screen.getByText('Choose what the run does, then press Analyze to start it.')).toBeInTheDocument();
  });

  it.each([
    ['no batch:query', without('batch:query'), 'Your account cannot prepare dataframes.'],
    ['no analysis:run', without('analysis:run'), 'Your account cannot run analyses.'],
  ])('%s', async (_name, can, reason) => {
    await mount(batch({ ...READY, step: 'dataframe' }), { can });
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeDisabled();
    expect(tooltipOf('Analyze')).toBe(reason);
  });

  it('another domain: the notice is the reason', async () => {
    await mount(batch({ ...READY, dataframeDomain: 'cdr', step: 'dataframe' }));
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeDisabled();
    expect(tooltipOf('Analyze')).toMatch(/^This dataframe was made under Cdr/);
  });

  it('a column mapping changed since it was made now blocks the run, with the notice as the reason', async () => {
    const service = await mount(batch({ ...READY, dataframeMapping: JSON.stringify({ A: 'X' }), step: 'dataframe' }), { configuration: { ...CONFIG, column_mapping: { A: 'Y' } } });
    const analyze = screen.getByRole('button', { name: 'Analyze' });
    expect(analyze).toBeDisabled();
    expect(tooltipOf('Analyze')).toBe('The column mapping has changed since this dataframe was made. Go back and create it again to use the new one.');
    await userEvent.click(analyze);
    expect(service.of('stream')).toEqual([]);
  });

  it('after a finished run, an incomplete action disables Analyze with the reason (B-D2)', async () => {
    await mount(batch({ ...READY, rule: '', streamStatus: 'completed', step: 'dataframe' }));
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeDisabled();
    expect(tooltipOf('Analyze')).toBe('To continue: Select a rule to apply');
    expect(screen.getByText('To continue')).toBeInTheDocument();
  });

  it('on the stream page: the action incomplete, or the dataframe gone', async () => {
    await mount(batch({ ...READY, rule: '', streamStatus: 'failed', step: 'stream' }));
    expect(tooltipOf('Analyze')).toBe('Go back to choose what the run does.');
    cleanup();
    await mount(batch({ ...READY, dataframeStatus: 'none', dataframeInfo: null, streamStatus: 'failed', step: 'stream' }));
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeDisabled();
    expect(tooltipOf('Analyze')).toBe('The dataframe is no longer valid: go back to make it again.');
  });

  it('on the input step: the existing blockers', async () => {
    await mount(batch({ selectedConnectionType: 'upload', step: 'upload' }));
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(tooltipOf('Continue')).toBe('To continue: Stage at least one file');
  });
});

describe('the stream page', () => {
  it('Terminate is hidden without analysis:run, and Back does not take its place while the run goes', async () => {
    await mount(batch({ ...READY, streamStatus: 'running', step: 'stream' }), { can: without('analysis:run') });
    expect(screen.queryByRole('button', { name: 'Terminate' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    cleanup();
    await mount(batch({ ...READY, streamStatus: 'running', step: 'stream' }));
    expect(screen.getByRole('button', { name: 'Terminate' })).toBeEnabled();
  });

  it.each([['batch', true], ['realtime', false]])('the keep-running switch on a %s run: shown %s', async (mode, shown) => {
    const fields = mode === 'realtime'
      ? { ...READY, selectedConnectionType: 'broker', sourceAddressType: 'broker', sourceStatus: 'connected', step: 'dataframe' }
      : { ...READY, step: 'dataframe' };
    await mount({ mode, autofillApplied: true, [mode]: fields });
    await userEvent.click(screen.getByRole('button', { name: 'Analyze' }));
    await settle();
    expect(screen.queryByText('Keep running while I’m away') !== null).toBe(shown);
  });
});

describe('Configuration links follow the workspace rule', () => {
  const choose = { mode: 'choose', lastMode: 'batch', autofillApplied: true, batch: { selectedConnectionType: 'storage' } };
  it('Open configuration needs config:read', async () => {
    await mount(choose);
    expect(screen.getByRole('button', { name: /Open configuration/ })).toBeInTheDocument();
    cleanup();
    await mount(choose, { can: without('config:read') });
    expect(screen.queryByRole('button', { name: /Open configuration/ })).not.toBeInTheDocument();
  });

  it('Save in Configuration needs what saving there needs (config:write with users:manage)', async () => {
    await mount(choose);
    expect(screen.getByRole('button', { name: /Save in Configuration/ })).toBeInTheDocument();
    cleanup();
    await mount(choose, { can: without('users:manage') });
    expect(screen.queryByRole('button', { name: /Save in Configuration/ })).not.toBeInTheDocument();
  });

  it('the Dataframe step hides it too, and the Rules library link with it (2026-12-25)', async () => {
    await mount(batch({ ...READY, step: 'dataframe' }), { can: without('config:read') });
    expect(screen.queryByRole('button', { name: /Open configuration/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Rules library/ })).not.toBeInTheDocument();
    cleanup();
    await mount(batch({ ...READY, step: 'dataframe' }));
    expect(screen.getByRole('button', { name: /Rules library/ })).toHaveTextContent('List, upload or remove the analysis rules of this session.');
  });
});

describe('switching input with a live connection', () => {
  const storage = { mode: 'choose', lastMode: 'batch', autofillApplied: true, batch: { selectedConnectionType: 'storage', sourceAddressType: 'storage', sourceStatus: 'connected', connectedKind: 'storage', step: 'upload' } };

  it('a refused disconnect is told, not claimed as done', async () => {
    await mount(storage, { answer: (path) => (path === '/disconnect_source' ? { status: 'error', message: 'refused' } : null) });
    await userEvent.click(screen.getByRole('button', { name: /Upload file/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await settle();
    expect(await screen.findByText('Storage disconnect failed')).toBeInTheDocument();
    expect(screen.queryByText('Storage disconnected')).not.toBeInTheDocument();
  });

  it('without source:disconnect the Service is not asked: the other inputs are greyed with the reason', async () => {
    const service = await mount(storage, { can: without('source:disconnect') });
    const upload = screen.getByRole('button', { name: /Upload file/ });
    expect(upload).toBeDisabled();
    expect(upload).toHaveAttribute('title', 'Your account cannot disconnect, so this window keeps its current connection. Open a new Source window to use another input.');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await settle();
    expect(service.of('/disconnect_source')).toEqual([]);
  });
});
