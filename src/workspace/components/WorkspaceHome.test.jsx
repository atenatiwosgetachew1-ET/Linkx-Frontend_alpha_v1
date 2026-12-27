// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import WorkspaceHome from './WorkspaceHome.jsx';
import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';
import { applyServerTask, getTasks, markTaskRunning, resetTasks, setTaskHandlers } from '../../features/tasks/lib/taskRegistry.js';
import { WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';
import { resetQuickRun, startQuickRun } from '../../features/quick/lib/quickRun.js';
import { quickReview } from '../lib/quickReview.js';
import { resolveSourceDefaults } from '../../features/source/lib/sourceConfig.js';

const configuration = {
  active_domain: 'bank',
  active_kafka_adress: 'broker:9092',
  active_kafka_topic: 'transactions',
  storage_address: 'hdfs://secret-host',
  active_tool: 'neo4j',
  active_tool_url: 'bolt://secret-tool:7687',
  active_tool_database: 'linkx',
  active_rule: 'FUND_FLOW',
};

vi.mock('../../shared/session/useSession.js', () => ({ useSession: () => ({ configuration }) }));

const permissions = vi.hoisted(() => ({ denied: [] }));
vi.mock('../../auth/useCan.js', () => ({ useCan: () => (permission) => !permissions.denied.includes(permission) }));

afterEach(() => {
  cleanup();
  permissions.denied = [];
  resetQuickRun();
  resetTasks();
});

describe('Quick analysis panel', () => {
  it('names what is missing, and records no task or finding by itself', async () => {
    render(<WorkspaceHome signedIn />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await userEvent.upload(panel.querySelector('input[type="file"]'), new File(['a,b'], 'rows.csv', { type: 'text/csv' }));
    expect(within(panel).getByText('rows.csv')).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: /Analyze/ })).toBeDisabled();
    expect(within(panel).getByRole('status')).toHaveTextContent('graph tool’s address and user');
    expect(getTasks()).toEqual([]);
    expect(panel).not.toHaveTextContent(/Flagged|Smurfing|ACC-8892|Session #/);
  });

  it('refuses a file that is too large, and one it has no permission for', async () => {
    const { rerender } = render(<WorkspaceHome signedIn />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    const input = panel.querySelector('input[type="file"]');
    const big = new File(['a'], 'big.csv', { type: 'text/csv' });
    Object.defineProperty(big, 'size', { value: 6 * 1024 * 1024 });
    await userEvent.upload(input, big);
    expect(panel).toHaveTextContent('over 5 MB');
    permissions.denied = ['batch:upload'];
    await userEvent.upload(input, new File(['a,b'], 'rows.csv', { type: 'text/csv' }));
    rerender(<WorkspaceHome signedIn sessionsFull="" />);
    // In words, not permission keys (2026-12-26).
    expect(within(panel).getByRole('status')).toHaveTextContent('Your account cannot upload files.');
  });

  it('offers only Kafka for the last hour', async () => {
    render(<WorkspaceHome signedIn />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await userEvent.click(within(panel).getByText('Batch Source (1hr)'));
    expect(within(panel).getByRole('button', { name: /Kafka Broker/ })).toBeEnabled();
    expect(within(panel).getByRole('button', { name: /REST API/ })).toBeDisabled();
    expect(within(panel).getByRole('button', { name: /Hadoop/ })).toBeDisabled();
  });

  it('drops a refusal when another source is chosen', async () => {
    render(<WorkspaceHome signedIn />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await startQuickRun({ input: 'rest_api', defaults: resolveSourceDefaults({}) });
    expect(await within(panel).findByText(/Set the REST API address/)).toBeInTheDocument();
    await userEvent.click(within(panel).getByText('Batch Source (1hr)'));
    await userEvent.click(within(panel).getByRole('button', { name: /Kafka Broker/ }));
    expect(panel).not.toHaveTextContent('Set the REST API address');
  });

  it('shows the rows and flags of a live run while it goes on', async () => {
    const answers = {
      '/init_source': { message: 'success', results: { source_id: '7_main', window_id: 7, session_id: 'main', chosen_by_service: true } },
      '/connect_to_source': { message: 'Connection established!' },
      '/connect_to_tool': { message: 'Connected!' },
      '/live_batch_files': { message: 'success', results: { task_id: 'T9' } },
    };
    const defaults = resolveSourceDefaults({ ...configuration, active_tool_username: 'neo' });
    render(<WorkspaceHome signedIn />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await act(() => startQuickRun({ apiFetch: async (path) => answers[path] || { message: 'success' }, socket: null, mainSessionId: 'main', defaults, input: 'kafka' }));
    // Queued: the mark holds still (owner, 2026-12-04).
    expect(within(panel).getByRole('status')).not.toHaveClass('is-running');
    act(() => { applyServerTask({ task_id: 'T9', status: 'running', rows_done: 1200 }); });
    // While it runs, its inputs are locked; Tasks and Reports stay (2026-11-30).
    expect(within(panel).getByRole('radio', { name: 'Real-time Source' })).toBeDisabled();
    expect(within(panel).getByRole('radio', { name: 'Batch Source (1hr)' })).toBeDisabled();
    expect(panel.querySelector('#workspace-home-file-input')).toBeDisabled();
    expect(within(panel).getByRole('radio', { name: /Reports/ })).not.toBeDisabled();
    // Analyze is hidden while it goes (owner, 2026-12-04); the status line stands for it.
    expect(within(panel).queryByRole('button', { name: /Analyz/ })).not.toBeInTheDocument();
    // Tasks has something to count: it shows in the second accent; Reports has none.
    expect(within(panel).getByRole('radio', { name: /Tasks/ }).closest('label')).toHaveClass('is-counted');
    expect(within(panel).getByRole('radio', { name: /Reports/ }).closest('label')).not.toHaveClass('is-counted');
    const status = () => within(panel).getByRole('status');
    expect(status()).toHaveTextContent('1,200 rows');
    act(() => { markTaskRunning(getTasks()[0].id); });
    expect(status()).toHaveTextContent('No flags so far');
    // Running: the mark beats and the title is red, as a live stream.
    expect(status()).toHaveClass('is-running');
    act(() => { applyServerTask({ task_id: 'T9', status: 'running', rows_done: 2000, verdict: 'suspicious', flags: { FUND_FLOW: 9 } }); });
    expect(status()).toHaveTextContent('Flags so far: FUND_FLOW (9)');
    expect(status()).toHaveTextContent('2,000 rows');
    act(() => { applyServerTask({ task_id: 'T9', status: 'completed', verdict: 'suspicious', flags: { FUND_FLOW: 11 }, quick: true, ended_reason: 'finished' }); });
    expect(status()).toHaveTextContent('Suspicious: FUND_FLOW (11)');
    expect(status()).not.toHaveClass('is-running');
    // Ended: unlocked again, and Analyze is back.
    expect(within(panel).getByRole('radio', { name: 'Real-time Source' })).not.toBeDisabled();
    expect(within(panel).getByRole('button', { name: /Analyze/ })).toBeInTheDocument();
    // Its result can be dropped from the panel; the task stays.
    await userEvent.click(within(panel).getByRole('button', { name: 'Drop analysis' }));
    expect(within(panel).queryByText(/Suspicious/)).not.toBeInTheDocument();
    expect(getTasks()).toHaveLength(1);
  });

  it('says when no analysis session is free', async () => {
    render(<WorkspaceHome signedIn sessionsFull="All 3 analysis sessions are in use." />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await userEvent.click(within(panel).getByText('Real-time Source'));
    await userEvent.click(within(panel).getByRole('button', { name: /Kafka broker/ }));
    expect(within(panel).getByRole('status')).toHaveTextContent('All 3 analysis sessions are in use.');
  });

  it('shows the session configuration the input would use', async () => {
    render(<WorkspaceHome />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await userEvent.click(within(panel).getByText('Real-time Source'));
    await userEvent.click(within(panel).getByRole('button', { name: /Kafka broker/ }));
    expect(panel).toHaveTextContent('broker:9092 · transactions');
    expect(panel).toHaveTextContent('FUND_FLOW');
    expect(panel).not.toHaveTextContent('95.8%');
  });

  it('the session configuration folds to one line and opens on its header', async () => {
    render(<WorkspaceHome />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await userEvent.click(within(panel).getByText('Real-time Source'));
    await userEvent.click(within(panel).getByRole('button', { name: /Kafka broker/ }));
    const head = within(panel).getByRole('button', { name: /Session configuration/ });
    expect(head).toHaveAttribute('aria-expanded', 'false');
    expect(panel.querySelector('.workspace_home_configs_grid')).toBeNull();
    await userEvent.click(head);
    expect(head).toHaveAttribute('aria-expanded', 'true');
    expect(panel.querySelector('.workspace_home_configs_grid')).toHaveTextContent('FUND_FLOW');
    // Another input: folded again.
    await userEvent.click(within(panel).getByRole('button', { name: /REST API/ }));
    expect(within(panel).getByRole('button', { name: /Session configuration/ })).toHaveAttribute('aria-expanded', 'false');
  });

  it('says in a popup when a quick analysis ends, with View to open its task', async () => {
    const answers = {
      '/init_source': { message: 'success', results: { source_id: '7_main', window_id: 7, session_id: 'main', chosen_by_service: true } },
      '/connect_to_source': { message: 'Connection established!' },
      '/connect_to_tool': { message: 'Connected!' },
      '/live_batch_files': { message: 'success', results: { task_id: 'T9' } },
    };
    const defaults = resolveSourceDefaults({ ...configuration, active_tool_username: 'neo' });
    const onOpenTask = vi.fn();
    render(<NotificationProvider><WorkspaceHome signedIn onOpenTask={onOpenTask} /></NotificationProvider>);
    await act(() => startQuickRun({ apiFetch: async (path) => answers[path] || { message: 'success' }, socket: null, mainSessionId: 'main', defaults, input: 'kafka' }));
    act(() => { applyServerTask({ task_id: 'T9', status: 'running', rows_done: 10 }); });
    expect(screen.queryByText('Quick analysis finished')).not.toBeInTheDocument();
    act(() => { applyServerTask({ task_id: 'T9', status: 'completed', verdict: 'suspicious', flags: { FUND_FLOW: 3 }, quick: true, ended_reason: 'finished' }); });
    expect(await screen.findByText('Quick analysis finished')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'View' }));
    expect(onOpenTask).toHaveBeenCalledWith(getTasks()[0].id);
  });

  it('the footer’s Privacy Policy opens in a popup, and closes (2026-12-01)', async () => {
    const { container } = render(<WorkspaceHome />);
    await userEvent.click(screen.getByRole('button', { name: 'Privacy Policy' }));
    const popup = await screen.findByRole('dialog', { name: 'Privacy Policy' });
    expect(popup).toHaveTextContent('What stays in your browser');
    expect(popup).toHaveTextContent('To be completed');
    expect(container.querySelector('.workspace_home .footer_document_backdrop')).not.toBeNull();
    await userEvent.click(within(popup).getAllByRole('button', { name: 'Close' }).at(-1));
    expect(screen.queryByRole('dialog', { name: 'Privacy Policy' })).not.toBeInTheDocument();
  });

  it('steps aside while a window or the dock covers the workspace, kept as it was (owner, 2026-12-07)', () => {
    const { container, rerender } = render(<WorkspaceHome />);
    const home = container.querySelector('.workspace_home');
    expect(home).not.toHaveClass('is-covered');
    rerender(<WorkspaceHome covered />);
    expect(container.querySelector('.workspace_home')).toBe(home); // still mounted
    expect(home).toHaveClass('is-covered');
    expect(home).toHaveAttribute('aria-hidden', 'true');
    expect(home).toHaveAttribute('inert');
    rerender(<WorkspaceHome />);
    expect(home).not.toHaveClass('is-covered');
    expect(home).not.toHaveAttribute('inert');
  });

  it('the footer’s Terms of Service opens the same way', async () => {
    render(<WorkspaceHome />);
    await userEvent.click(screen.getByRole('button', { name: 'Terms of Service' }));
    const popup = await screen.findByRole('dialog', { name: 'Terms of Service' });
    expect(popup).toHaveTextContent('Using it properly');
    expect(popup).toHaveTextContent('up to 3 analysis sessions');
  });

  it('opens Reports at any time', async () => {
    const onOpenWindow = vi.fn();
    render(<WorkspaceHome onOpenWindow={onOpenWindow} />);
    await userEvent.click(screen.getByText('Reports'));
    expect(onOpenWindow).toHaveBeenCalledWith(WORKSPACE_WINDOW_TYPES.REPORTS);
  });

  it('no Reports option for an account the launcher hides Reports from (2026-12-25)', () => {
    permissions.denied = ['graph:create', 'reports:read', 'reports:read_system', 'reports:read_evidence'];
    render(<WorkspaceHome onOpenWindow={vi.fn()} />);
    expect(screen.queryByRole('radio', { name: /Reports/ })).not.toBeInTheDocument();
    cleanup();
    // Any one of them is enough, as on the launcher.
    permissions.denied = ['graph:create', 'reports:read', 'reports:read_system'];
    render(<WorkspaceHome onOpenWindow={vi.fn()} />);
    expect(screen.getByRole('radio', { name: /Reports/ })).toBeEnabled();
  });

  it('a greyed Tasks says why: there are no tasks yet (2026-12-25)', () => {
    render(<WorkspaceHome onOpenWindow={vi.fn()} />);
    const tasks = screen.getByRole('radio', { name: 'Tasks' });
    expect(tasks).toBeDisabled();
    expect(tasks.closest('label')).toHaveAttribute('title', 'No tasks yet: runs you start appear here.');
    cleanup();
    applyServerTask({ task_id: 'T1', status: 'completed' });
    render(<WorkspaceHome onOpenWindow={vi.fn()} />);
    expect(screen.getByRole('radio', { name: 'Tasks' }).closest('label')).not.toHaveAttribute('title');
  });

  it('hidden from an account that cannot run an analysis; refused in code (2026-12-26)', async () => {
    permissions.denied = ['analysis:run'];
    const apiFetch = vi.fn();
    render(<WorkspaceHome signedIn apiFetch={apiFetch} onOpenWindow={vi.fn()} />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    expect(panel).toHaveTextContent('Your account cannot run analyses, so the quick analysis is not offered here.');
    expect(panel.querySelector('input[type="file"]')).toBeNull();
    expect(within(panel).queryByRole('radio', { name: 'Real-time Source' })).not.toBeInTheDocument();
    expect(within(panel).queryByRole('button', { name: /Analyze/ })).not.toBeInTheDocument();
    // The shortcuts stay.
    expect(within(panel).getByRole('radio', { name: /Reports/ })).toBeInTheDocument();
    expect(panel).not.toHaveTextContent(/analysis:run|source:create/);
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('Stop asks first, shows that it is stopping, and says a stop the Service did not confirm (2026-12-26)', async () => {
    const answers = {
      '/init_source': { message: 'success', results: { source_id: '7_main', window_id: 7, session_id: 'main', chosen_by_service: true } },
      '/connect_to_source': { message: 'Connection established!' },
      '/connect_to_tool': { message: 'Connected!' },
      '/live_batch_files': { message: 'success', results: { task_id: 'T9' } },
    };
    const defaults = resolveSourceDefaults({ ...configuration, active_tool_username: 'neo' });
    render(<NotificationProvider><WorkspaceHome signedIn /></NotificationProvider>);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    await act(() => startQuickRun({ apiFetch: async (path) => answers[path] || { message: 'success' }, socket: null, mainSessionId: 'main', defaults, input: 'kafka' }));
    act(() => { applyServerTask({ task_id: 'T9', status: 'running', rows_done: 10 }); });
    let finish;
    const terminate = vi.fn(() => new Promise((resolve) => { finish = resolve; }));
    act(() => { setTaskHandlers(getTasks()[0].id, { terminate }); });
    // Asked first: Keep running leaves it.
    await userEvent.click(within(panel).getByRole('button', { name: 'Stop' }));
    const ask = await screen.findByRole('dialog', { name: /Stop the quick analysis\?/ });
    await userEvent.click(within(ask).getByRole('button', { name: 'Keep running' }));
    expect(terminate).not.toHaveBeenCalled();
    await userEvent.click(within(panel).getByRole('button', { name: 'Stop' }));
    await userEvent.click(within(await screen.findByRole('dialog', { name: /Stop the quick analysis\?/ })).getByRole('button', { name: 'Stop' }));
    expect(terminate).toHaveBeenCalledTimes(1);
    expect(within(panel).getByRole('button', { name: 'Stopping…' })).toBeDisabled();
    await act(async () => { finish(false); });
    expect(within(panel).getByRole('status')).toHaveTextContent('Stop not confirmed: the run may still be going. Check it in Tasks.');
    expect(within(panel).getByRole('button', { name: 'Stop' })).toBeEnabled();
  });

  it('the storage card names no request number; the windows line counts in plural (2026-12-26)', async () => {
    render(<WorkspaceHome signedIn openWindowsCount={2} />);
    const panel = screen.getByRole('region', { name: 'Quick analysis' });
    expect(panel).toHaveTextContent('2 workspace windows open.');
    await userEvent.click(within(panel).getByText('Batch Source (1hr)'));
    const hadoop = within(panel).getByRole('button', { name: /Hadoop/ });
    expect(hadoop.getAttribute('title')).not.toMatch(/B-\d|requested|yet/);
  });
});

describe('quickReview', () => {
  it('never shows the graph tool address', () => {
    const text = JSON.stringify(quickReview({ defaults: resolveSourceDefaults(configuration), input: 'kafka' }));
    expect(text).toContain('broker:9092');
    expect(text).not.toMatch(/secret/);
  });

  it('says what is not set', () => {
    expect(quickReview({ defaults: resolveSourceDefaults({}), input: 'kafka' }).map((item) => item.value)).toEqual(['Not set', 'Not set', 'Not set', 'Not set']);
    // Each says which setting it is and whether it is missing (its mark and warning look).
    expect(quickReview({ defaults: resolveSourceDefaults({}), input: 'kafka' }).map((item) => [item.id, item.missing])).toEqual([['input', true], ['domain', true], ['rule', true], ['tool', true]]);
    expect(quickReview({ defaults: resolveSourceDefaults(configuration), input: 'upload' })[0]).toMatchObject({ id: 'file', missing: false });
  });
});
