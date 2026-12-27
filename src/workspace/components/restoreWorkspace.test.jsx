// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

let frame;
vi.mock('./WindowManager.jsx', () => ({ default: ({ workspace }) => { frame = workspace; return null; } }));
vi.mock('./WorkspaceHome.jsx', () => ({ default: () => null }));
vi.mock('./RightWorkspace.jsx', () => ({ default: () => null }));
vi.mock('./NetworkBackground.jsx', () => ({ default: () => null }));

import WorkspaceFrame from './WorkspaceFrame.jsx';
import { requestWorkspaceSignOut } from '../lib/signOutRequest.js';
import { AuthContext } from '../../auth/authContext.js';
import { SessionContext } from '../../shared/session/sessionContext.js';
import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';
import { useWorkspace } from '../hooks/useWorkspace.js';
import { WorkspaceProvider } from '../state/WorkspaceContext.jsx';
import { applyServerTask, createTask, linkServerTask, markTaskRunning, resetTasks } from '../../features/tasks/lib/taskRegistry.js';
import { markStreamActive } from '../../features/source/lib/activeStreams.js';
import { requestHelpTopic } from '../state/helpRequests.js';
import { endWalkthrough, getWalkthrough, requestWalkthrough } from '../lib/walkthrough.js';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  resetTasks();
});

let ws;
function Probe() {
  ws = useWorkspace();
  return null;
}
const settle = (ms = 700) => act(async () => { await new Promise((resolve) => { setTimeout(resolve, ms); }); });

const open = ({ user = { id: 1, username: 'ana' }, main = '9', refuse = null, permissions = null, init = null, status = null } = {}) => {
  const calls = [];
  // The Service chooses a new window's number: one more than the last (B-54 E5).
  let lastNumber = Number(sessionStorage.getItem('test.lastWindowNumber') || 0);
  const apiFetch = vi.fn(async (path, options = {}) => {
    calls.push([path, options.body]);
    if (path === '/init_source') {
      if (init) return init(options.body);
      if (refuse) throw Object.assign(new Error('x'), refuse);
      lastNumber += 1;
      sessionStorage.setItem('test.lastWindowNumber', String(lastNumber));
      return { results: { source_id: `${lastNumber}_${options.body.session_id}`, window_id: lastNumber, chosen_by_service: true } };
    }
    if (path === `/session/${main}/status`) return status || { session_id: main, exists: true, ended: false, source_sessions: [] };
    return { message: 'success', data: [] };
  });
  const onSignOut = vi.fn();
  const auth = { user, hasRole: () => false, hasPermission: (permission) => !permissions || permissions.includes(permission) };
  const view = render(
    <AuthContext.Provider value={auth}>
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, socket: null, configuration: {}, mainSessionId: main }}>
          <WorkspaceProvider>
            <Probe />
            <WorkspaceFrame user={user} token="t" mainSessionId={main} onSignOut={onSignOut} logoSrc="logo.png" />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    </AuthContext.Provider>,
  );
  return { ...view, onSignOut, apiFetch, of: (path) => calls.filter(([name]) => name === path).map(([, body]) => body) };
};
const fill = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Source' }));
  await waitFor(() => expect(frame.windows).toHaveLength(1));
  act(() => {
    frame.openWindow('graph', { id: 'graph-a', customTitle: 'Evidence 7', metadata: { evidence: { traceId: 't7' }, windowPosition: { x: 10, y: 20 } } });
    frame.openWindow('graph', { id: 'graph-b', metadata: { graphLinkSource: '1_9' } });
    frame.openWindow('table', { metadata: { tableGraph: 'graph-a' } });
    frame.openWindow('tasks', {});
  });
};
const offer = () => screen.queryByRole('dialog', { name: 'Restore your last workspace?' });
const reopen = async (first, options) => {
  first.unmount();
  const next = open(options);
  await settle(400);
  return next;
};

describe('restoring the last workspace', () => {
  it('asks, says what comes back, and restores (a Service without attach: into new sessions)', async () => {
    const first = open();
    await settle(400);
    expect(offer()).not.toBeInTheDocument();
    await fill();
    await settle();
    const next = await reopen(first);
    const pills = within(screen.getByRole('list', { name: 'Windows' })).getAllByRole('note');
    expect(pills).toHaveLength(5);
    // Every pill says in its tooltip, and to a screen reader, what comes back.
    const tooltips = pills.map((pill) => pill.dataset.tooltip);
    // Same main session: the window is to be attached (B-54 round 4).
    expect(tooltips[0]).toMatch(/^Comes back\. The same window, with its connections/);
    expect(tooltips[1]).toMatch(/^Comes back\. Loaded again from the saved evidence/);
    expect(tooltips[2]).toMatch(/^Cannot come back\. .*session has ended/);
    expect(tooltips[4]).toBe('Comes back. Where it was, as it was.');
    pills.forEach((pill, index) => {
      expect(pill).toHaveAccessibleName(expect.stringContaining(tooltips[index]));
      expect(pill).toHaveAttribute('tabindex', '0');
    });
    expect(pills[1]).toHaveTextContent('Evidence 7');
    // Escape is not an answer.
    await userEvent.keyboard('{Escape}');
    expect(offer()).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows).toHaveLength(5));
    expect(offer()).not.toBeInTheDocument();
    const [source, evidence, lost, table, tasks] = frame.windows;
    // Attach asked first; this Service does not attach, so a new session: the
    // Service chooses its number, never one used before.
    expect(next.of('/init_source')).toEqual([{ id: 'source_window', session_id: '9', window_id: 1, attach: true }, { id: 'source_window', session_id: '9' }]);
    expect(source).toMatchObject({ type: 'source', sourceSessionId: '3_9', backendWindowId: expect.anything() });
    expect(evidence).toMatchObject({ customTitle: 'Evidence 7', metadata: { evidence: { traceId: 't7' }, windowPosition: { x: 10, y: 20 } } });
    expect(lost.metadata).toMatchObject({ restoredNote: expect.stringContaining('session has ended') });
    expect(lost.metadata.graphLinkSource).toBeUndefined();
    // Linked again, by its new id.
    expect(table.metadata.tableGraph).toBe(evidence.id);
    expect(tasks.type).toBe('tasks');
    expect(new Set(frame.windows.map((item) => item.id)).size).toBe(5);
  });

  it('brings the right panel back on the tab that was chosen; opening a window does not change it (2026-12-01)', async () => {
    const first = open();
    await settle(400);
    act(() => {
      frame.openWindow('graph', { id: 'graph-a', metadata: { evidence: { traceId: 't7' } } });
      frame.setContextTab('filter');
    });
    await userEvent.click(screen.getByRole('button', { name: 'Tasks' }));
    expect(frame.contextTab).toBe('filter');
    await settle();
    await reopen(first);
    expect(frame.contextTab).toBe('overview');
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows.length).toBeGreaterThan(0));
    expect(frame.contextTab).toBe('filter');
  });

  it('starting fresh forgets it', async () => {
    const first = open();
    await settle(400);
    act(() => frame.openWindow('tasks', {}));
    await settle();
    const second = await reopen(first);
    await userEvent.click(screen.getByRole('button', { name: 'Start fresh' }));
    expect(frame.windows).toHaveLength(0);
    await reopen(second);
    expect(offer()).not.toBeInTheDocument();
  });

  it('is kept until answered, offered after a new sign-in, and to its user only', async () => {
    const first = open();
    await settle(400);
    act(() => frame.openWindow('tasks', {}));
    await settle();
    const other = await reopen(first, { user: { id: 2, username: 'ben' }, main: '10' });
    expect(offer()).not.toBeInTheDocument();
    const again = await reopen(other, { main: '11' });
    expect(offer()).toBeInTheDocument();
    await reopen(again, { main: '12' });
    expect(offer()).toBeInTheDocument();
  });

  it('says what was refused, and restores the rest', async () => {
    const first = open();
    await settle(400);
    await fill();
    await settle();
    await reopen(first, { refuse: { status: 429, data: { code: 'session_limit', detail: 'Three sessions are open.' } } });
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows).toHaveLength(4));
    expect(screen.getByText(/Three sessions are open/)).toBeInTheDocument();
  });

  it('does not open what the account may not', async () => {
    const first = open();
    await settle(400);
    act(() => { frame.openWindow('configuration', {}); frame.openWindow('tasks', {}); });
    await settle();
    await reopen(first, { permissions: ['graph:create'] });
    // The offer says so first, apart, with the reason (workspace B gap 6, 2026-12-26).
    expect(within(screen.getByRole('list', { name: 'Windows' })).getAllByRole('note').map((pill) => pill.textContent)).toEqual(['Tasks']);
    const apart = within(screen.getByRole('list', { name: 'Will not open now:' })).getByRole('note');
    expect(apart).toHaveTextContent('Configuration');
    expect(apart).toHaveTextContent('Your account cannot open this window now.');
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows.map((item) => item.type)).toEqual(['tasks']));
    expect(screen.getByText('Not restored: Configuration (your account cannot open this window now).')).toBeInTheDocument();
  });

  it('keeps the keyboard inside the offer (workspace B gap 18, 2026-12-26)', async () => {
    const first = open();
    await settle(400);
    act(() => frame.openWindow('tasks', {}));
    await settle();
    await reopen(first);
    const dialog = offer();
    expect(screen.getByRole('button', { name: 'Restore' })).toHaveFocus();
    // Restore is the last control: Tab goes round to the first.
    await userEvent.tab();
    expect(dialog).toContainElement(document.activeElement);
    for (let i = 0; i < 4; i += 1) await userEvent.tab();
    expect(dialog).toContainElement(document.activeElement);
    // Focus taken by the page behind comes back.
    act(() => { screen.getByRole('button', { name: 'Sign out' }).focus(); });
    expect(dialog).toContainElement(document.activeElement);
  });

  it('does nothing when the setting is off', async () => {
    localStorage.setItem('linkx_settings_remember_layout', 'false');
    const first = open();
    await settle(400);
    act(() => frame.openWindow('tasks', {}));
    await settle();
    await reopen(first);
    expect(offer()).not.toBeInTheDocument();
  });
});

describe('leaving', () => {
  const beforeUnload = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const running = () => act(() => { markTaskRunning(createTask({ title: 'LA', windowId: 'x', sourceSessionId: '1_9' })); });

  it('warns on reload and sign-out only when something would be lost', async () => {
    const { onSignOut } = open();
    await settle(400);
    expect(beforeUnload()).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
    running();
    expect(beforeUnload()).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('dialog', { name: 'Sign out now?' })).toHaveTextContent('1 running analysis will be stopped.');
    await userEvent.click(screen.getByRole('button', { name: 'Stay' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sign out anyway' }));
    expect(onSignOut).toHaveBeenCalledTimes(2);
  });

  it('a sign-out asked from a window (Settings) takes the same flow', async () => {
    const { onSignOut } = open();
    await settle(400);
    running();
    let taken;
    act(() => { taken = requestWorkspaceSignOut(); });
    expect(taken).toBe(true);
    expect(onSignOut).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Sign out now?' })).toHaveTextContent('1 running analysis will be stopped.');
  });

  it('a Platform help link minimizes the open windows, as Ctrl+` does, and never restores them (2026-12-01)', async () => {
    open();
    await settle(400);
    act(() => {
      frame.openWindow('graph', { id: 'graph-a', metadata: {} });
      frame.openWindow('tasks', {});
    });
    act(() => requestHelpTopic('source-window', 'Step 4: run it'));
    expect(frame.windows.every((item) => item.minimized)).toBe(true);
    // Asked again with all minimized: they stay so (a toggle would restore them).
    act(() => requestHelpTopic('tasks'));
    expect(frame.windows.every((item) => item.minimized)).toBe(true);
  });

  it('a window’s Help button leaves the windows as they are: Help shows over them (owner, 2026-12-24)', async () => {
    open();
    await settle(400);
    act(() => {
      frame.openWindow('graph', { id: 'graph-b', metadata: {} });
      frame.openWindow('tasks', {});
    });
    act(() => requestHelpTopic('tasks', '', { overWindows: true }));
    // Not minimized. (Where Help then shows is HelpPopup.test.jsx's: this
    // file stands the central panel in with nothing.)
    expect(frame.windows.every((item) => !item.minimized)).toBe(true);
  });

  it('Take the tour (Help): the windows step aside, then the guided tour starts (2026-12-01)', async () => {
    open();
    await settle(400);
    act(() => { endWalkthrough(); frame.openWindow('settings', {}); });
    act(() => requestWalkthrough());
    expect(frame.windows.every((item) => item.minimized)).toBe(true);
    await settle(500);
    expect(getWalkthrough()?.steps[0].id).toBe('welcome');
    act(() => endWalkthrough());
  });

  it('Ctrl+Shift+` closes every window after one confirmation (2026-12-01)', async () => {
    const page = open();
    await settle(400);
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    await waitFor(() => expect(ws.windows).toHaveLength(1));
    act(() => { frame.openWindow('tasks', {}); });
    await waitFor(() => expect(ws.windows).toHaveLength(2));
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '~', ctrlKey: true, shiftKey: true })); });
    const dialog = await screen.findByRole('dialog', { name: 'Close all 2 windows?' });
    expect(dialog).toHaveTextContent('Nothing open would be lost.');
    // Keep open: nothing closes.
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep open' }));
    expect(ws.windows).toHaveLength(2);
    act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '~', ctrlKey: true, shiftKey: true })); });
    await userEvent.click(within(await screen.findByRole('dialog', { name: 'Close all 2 windows?' })).getByRole('button', { name: 'Close all' }));
    await waitFor(() => expect(ws.windows).toHaveLength(0));
    expect(page.of('/close_source_window')).toEqual([expect.objectContaining({ window_id: 1, session_id: '9' })]);
  });

  it('leaves the Source sessions of a page that goes away open, for the reload to attach (B-54 round 4)', async () => {
    const page = open();
    await settle(400);
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    await waitFor(() => expect(ws.windows).toHaveLength(1));
    act(() => { window.dispatchEvent(new Event('pagehide')); });
    expect(page.of('/close_source_window')).toEqual([]);
  });
});

describe('a run goes on without its owner only with a seat (analyst decision 2026-11-25)', () => {
  const run = async ({ seat }) => {
    await settle(400);
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    await waitFor(() => expect(ws.windows).toHaveLength(1));
    const id = ws.windows[0].id;
    act(() => {
      const taskId = createTask({ title: 'Link Analysis', windowId: id, sourceSessionId: '1_9' });
      markTaskRunning(taskId);
      linkServerTask(taskId, 'T1');
      markStreamActive(id, { sourceSessionId: '1_9', logFile: 'x.log' });
      applyServerTask({ task_id: 'T1', status: 'running', unattended: seat });
    });
  };
  const stops = (page) => page.of('/live_batch_files').filter((body) => body.id === 'end_session');

  it.each([[true], [false]])('closing or reloading the page stops nothing and keeps the session of a run (seat: %s): the Service has the 2 minutes', async (seat) => {
    const page = open();
    await run({ seat });
    act(() => { window.dispatchEvent(new Event('pagehide')); });
    expect(stops(page)).toEqual([]);
    expect(page.of('/close_source_window')).toEqual([]);
  });

  it.each([[true, 0], [false, 1]])('an automatic sign-out, with a seat: %s', async (seat, stopped) => {
    const page = open();
    await run({ seat });
    page.unmount();
    expect(stops(page)).toHaveLength(stopped);
  });

  it('a window number still in use at the Service: the next one is taken', async () => {
    let refused = 0;
    const page = open({ refuse: null, init: () => { if (refused < 2) { refused += 1; throw Object.assign(new Error('x'), { status: 409, data: { code: 'session_id_in_use' } }); } return { results: { source_id: '3_9', window_id: 3 } }; } });
    await settle(400);
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    await waitFor(() => expect(ws.windows).toHaveLength(1));
    // Asked again, without a number of its own, until the Service gives one.
    expect(page.of('/init_source')).toHaveLength(3);
    expect(page.of('/init_source').every((body) => !('window_id' in body))).toBe(true);
    expect(ws.windows[0].sourceSessionId).toBe('3_9');
  });

  it('signing out asks about the run with a seat: keep it, or stop it', async () => {
    const page = open();
    await run({ seat: true });
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(screen.getByRole('dialog', { name: 'Sign out now?' })).toHaveTextContent('1 running analysis keeps running (it has a seat).');
    await userEvent.click(screen.getByRole('button', { name: 'Keep running and sign out' }));
    expect(stops(page)).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await userEvent.click(screen.getByRole('button', { name: 'Stop it and sign out' }));
    await waitFor(() => expect(page.onSignOut).toHaveBeenCalledTimes(2));
    expect(stops(page)).toHaveLength(1);
    page.unmount();
    // Stopped on purpose: not told at the next sign-in.
    expect(localStorage.getItem('linkx.runs.away.v1')).toBeNull();
  });

  it('a seat taken back is told', async () => {
    open();
    await run({ seat: true });
    act(() => { applyServerTask({ task_id: 'T1', status: 'running', unattended: false }); });
    expect(await screen.findByText('A run lost its seat')).toBeInTheDocument();
  });

  it('tells at the next sign-in how it ended, once; a run still going later', async () => {
    const first = open();
    await run({ seat: true });
    first.unmount();
    open();
    await settle(400);
    act(() => { applyServerTask({ task_id: 'T1', status: 'running', action: 'Link Analysis', username: 'ana', source_session_id: '1_9' }); });
    expect(screen.queryByText(/while you were away/)).not.toBeInTheDocument();
    act(() => { applyServerTask({ task_id: 'T1', status: 'completed', action: 'Link Analysis', username: 'ana', source_session_id: '1_9' }); });
    expect(await screen.findByText('A run ended while you were away')).toBeInTheDocument();
    expect(localStorage.getItem('linkx.runs.away.v1')).toBeNull();
  });
});

describe('a reload keeps its Source windows (B-54 round 4)', () => {
  const attaching = (run = 'none') => (body) => {
    if (body.attach) return { results: { source_id: `${body.window_id}_${body.session_id}`, window_id: body.window_id, session_id: body.session_id, already_open: true, chosen_by_service: false, attached: true, run } };
    return { results: { source_id: `7_${body.session_id}`, window_id: 7, chosen_by_service: true } };
  };

  it('attaches the same window, shows what the Service holds, and opens nothing new', async () => {
    const first = open();
    await settle(400);
    await fill();
    await settle();
    const status = { session_id: '9', exists: true, ended: false, source_sessions: [{ id: '1_9', status: 'active', source_connected: true, dataframe_ready: true, tool_connected: true, run: 'live' }] };
    const next = await reopen(first, { init: attaching('live'), status });
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows).toHaveLength(5));
    expect(next.of('/init_source')).toEqual([{ id: 'source_window', session_id: '9', window_id: 1, attach: true }]);
    expect(frame.windows[0]).toMatchObject({ type: 'source', sourceSessionId: '1_9', backendWindowId: '1' });
    expect(await screen.findByText(/Back with their work on the Service: .*source connected, dataframe ready, Neo4j connected.*still running, follow it in Tasks/)).toBeInTheDocument();
  });

  it('a window the Service no longer holds opens new, and says its data is gone', async () => {
    const first = open();
    await settle(400);
    await fill();
    await settle();
    const gone = (body) => {
      if (body.attach) throw Object.assign(new Error('closed'), { status: 409, data: { code: 'source_session_closed' } });
      return attaching()(body);
    };
    const next = await reopen(first, { init: gone });
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows).toHaveLength(5));
    expect(next.of('/init_source')).toEqual([{ id: 'source_window', session_id: '9', window_id: 1, attach: true }, { id: 'source_window', session_id: '9' }]);
    expect(frame.windows[0].sourceSessionId).toBe('7_9');
    expect(await screen.findByText(/no longer held .*opened as new windows/)).toBeInTheDocument();
  });

  it('an attach refused for another reason opens new, and says so with the reason (2026-12-24)', async () => {
    const first = open();
    await settle(400);
    await fill();
    await settle();
    const refused = (body) => {
      if (body.attach) throw Object.assign(new Error('refused'), { status: 403, data: { code: 'session_not_owned' } });
      return attaching()(body);
    };
    const next = await reopen(first, { init: refused });
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows).toHaveLength(5));
    expect(next.of('/init_source')).toHaveLength(2);
    expect(await screen.findByText('Source window not reattached')).toBeInTheDocument();
    expect(screen.getByText(/The Service did not reattach .*\(This session belongs to another user\.\): opened as new windows with their setup\./)).toBeInTheDocument();
  });

  it('another main session: opened new without asking to attach', async () => {
    const first = open();
    await settle(400);
    await fill();
    await settle();
    const next = await reopen(first, { main: '10', init: attaching() });
    await userEvent.click(screen.getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(frame.windows).toHaveLength(5));
    expect(next.of('/init_source')).toEqual([{ id: 'source_window', session_id: '10' }]);
  });

  it('closes what no page shows, once the offer is settled; leaves a live run and its own windows', async () => {
    const status = { session_id: '9', exists: true, ended: false, source_sessions: [
      { id: '1_9', status: 'active', run: 'none' },
      { id: '5_9', status: 'active', run: 'none' },
      { id: '6_9', status: 'active', run: 'live' },
    ] };
    const page = open({ status });
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    await waitFor(() => expect(ws.windows).toHaveLength(1));
    // (Effects run as each act ends: the sweep starts after the first.)
    await settle(900);
    await settle(900);
    expect(page.of('/close_source_window')).toEqual([{ id: 'close_source_window', session_id: '9', window_id: 5, reason: 'not_shown' }]);
  });

  it('closes nothing while a restore offer waits', async () => {
    const first = open();
    await settle(400);
    act(() => frame.openWindow('tasks', {}));
    await settle();
    const status = { session_id: '9', exists: true, ended: false, source_sessions: [{ id: '5_9', status: 'active', run: 'none' }] };
    const next = await reopen(first, { status });
    expect(offer()).toBeInTheDocument();
    await settle(900);
    expect(next.of('/close_source_window')).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Start fresh' }));
    await settle(900);
    await settle(900);
    expect(next.of('/close_source_window')).toEqual([expect.objectContaining({ window_id: 5, reason: 'not_shown' })]);
  });
});
