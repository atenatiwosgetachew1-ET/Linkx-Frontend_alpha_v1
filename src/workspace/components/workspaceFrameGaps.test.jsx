// @vitest-environment jsdom
// Workspace coverage gaps fixed in WorkspaceFrame (2026-12-26): a changed
// Graph window asks before it closes; Source-open and session-start errors in
// the app's words; the canvas notice can be closed; the Source button says
// why it is greyed.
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
import { AuthContext } from '../../auth/authContext.js';
import { SessionContext } from '../../shared/session/sessionContext.js';
import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';
import { WorkspaceProvider } from '../state/WorkspaceContext.jsx';
import { getGraphStore } from '../../features/graph/lib/graphStore.js';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);

const graphOf = (count) => ({
  nodes: Array.from({ length: count }, (_, i) => ({ id: i + 1, label: `N${i + 1}` })),
  edges: Array.from({ length: count - 1 }, (_, i) => ({ from: 1, to: i + 2 })),
});
const open = ({ initSource = null, sessionError = '' } = {}) => {
  const apiFetch = vi.fn(async (path, options = {}) => {
    if (path === '/init_source' && initSource) return initSource(options.body);
    return { message: 'success', data: [] };
  });
  const user = { id: 1, username: 'ana' };
  render(
    <AuthContext.Provider value={{ user, hasRole: () => false, hasPermission: () => true }}>
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, socket: null, configuration: {}, mainSessionId: '9' }}>
          <WorkspaceProvider>
            <WorkspaceFrame user={user} token="t" mainSessionId="9" sessionError={sessionError} onSignOut={vi.fn()} logoSrc="logo.png" />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    </AuthContext.Provider>,
  );
  return { apiFetch };
};

describe('closing a Graph window drawn or changed here (workspace B gap 5)', () => {
  it('asks first, as Close all counts it; Keep open keeps it, Close anyway closes it', async () => {
    open();
    await waitFor(() => expect(frame).toBeTruthy());
    act(() => { frame.openWindow('graph', { id: 'graph-new', metadata: { graphBlank: true } }); });
    await waitFor(() => expect(frame.windows).toHaveLength(1));
    act(() => { getGraphStore('graph-new').replace(graphOf(3)); });
    act(() => { frame.closeWindow('graph-new'); });
    let dialog = await screen.findByRole('dialog', { name: /Close without saving\?/ });
    expect(dialog).toHaveTextContent('This graph has changes not saved or exported. Close it, and they are lost.');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep open' }));
    expect(frame.windows).toHaveLength(1);
    act(() => { frame.closeWindow('graph-new'); });
    dialog = await screen.findByRole('dialog', { name: /Close without saving\?/ });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close anyway' }));
    await waitFor(() => expect(frame.windows).toHaveLength(0));
  });

  it('an empty Graph window closes at once', async () => {
    open();
    await waitFor(() => expect(frame).toBeTruthy());
    act(() => { frame.openWindow('graph', { id: 'graph-empty', metadata: { graphBlank: true } }); });
    await waitFor(() => expect(frame.windows).toHaveLength(1));
    act(() => { frame.closeWindow('graph-empty'); });
    await waitFor(() => expect(frame.windows).toHaveLength(0));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('the canvas notice line (workspace A gaps 2, 3 and 4)', () => {
  it("a failed Source open says it in the app's words, never the Service's raw text, and can be closed", async () => {
    open({ initSource: async () => { throw Object.assign(new Error('Traceback: KeyError main_session'), { status: 500, data: { message: 'Traceback: KeyError main_session' } }); } });
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    const notice = await screen.findByText('Source window could not be initialized.');
    expect(screen.queryByText(/Traceback/)).not.toBeInTheDocument();
    await userEvent.click(within(notice.closest('.workspace_session_notice')).getByRole('button', { name: 'Close this notice' }));
    expect(screen.queryByText('Source window could not be initialized.')).not.toBeInTheDocument();
  });

  it("a refusal with a code is worded by the app's refusal texts", async () => {
    open({ initSource: async () => { throw Object.assign(new Error('x'), { status: 429, data: { code: 'session_limit', detail: 'Three sessions are open.' } }); } });
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    expect(await screen.findByText(/Three sessions are open/)).toBeInTheDocument();
  });

  it('the Source button says why it is greyed while a Source window opens', async () => {
    let finish;
    open({ initSource: () => new Promise((resolve) => { finish = resolve; }) });
    await userEvent.click(screen.getByRole('button', { name: 'Source' }));
    const busy = await screen.findByRole('button', { name: 'Source: opening a Source window…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('data-tooltip', 'Opening a Source window…');
    await act(async () => { finish({ results: { source_id: '1_9', window_id: 1 } }); });
    expect(await screen.findByRole('button', { name: 'Source' })).toBeEnabled();
  });

  it('a session that could not start is said in plain words, and the notice can be closed', async () => {
    open({ sessionError: 'Request failed with status 502' });
    const notice = await screen.findByText('Your session could not be started. Refresh the page to try again.');
    expect(screen.queryByText(/status 502/)).not.toBeInTheDocument();
    await userEvent.click(within(notice.closest('.workspace_session_notice')).getByRole('button', { name: 'Close this notice' }));
    expect(screen.queryByText(/could not be started/)).not.toBeInTheDocument();
  });
});
