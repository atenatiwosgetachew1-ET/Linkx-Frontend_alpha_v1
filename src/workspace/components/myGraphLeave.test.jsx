// @vitest-environment jsdom
// A Graph window opened from My graphs, or saved there, counts as saved
// when leaving or closing all, until it is changed again (reports-C gap 1,
// 2026-12-25).
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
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
import { WorkspaceProvider } from '../state/WorkspaceContext.jsx';
import { getGraphStore } from '../../features/graph/lib/graphStore.js';
import { settleMyGraphWindow } from '../../features/reports/lib/myGraphs.js';

afterEach(cleanup);

const graphOf = (count) => ({
  nodes: Array.from({ length: count }, (_, i) => ({ id: i + 1, label: `N${i + 1}` })),
  edges: Array.from({ length: count - 1 }, (_, i) => ({ from: 1, to: i + 2 })),
});
const open = () => {
  const apiFetch = vi.fn(async () => ({ message: 'success', data: [] }));
  const user = { id: 1, username: 'ana' };
  render(
    <AuthContext.Provider value={{ user, hasRole: () => false, hasPermission: () => true }}>
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, socket: null, configuration: {}, mainSessionId: '9' }}>
          <WorkspaceProvider>
            <WorkspaceFrame user={user} token="t" mainSessionId="9" onSignOut={vi.fn()} logoSrc="logo.png" />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    </AuthContext.Provider>,
  );
};
const closeAll = async () => {
  act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '~', ctrlKey: true, shiftKey: true })); });
  return screen.findByRole('dialog', { name: /Close all 2 windows\?/ });
};

describe('leaving with a graph kept in My graphs', () => {
  it('counts only the graph not kept, until the kept one changes', async () => {
    open();
    await waitFor(() => expect(frame).toBeTruthy());
    act(() => {
      frame.openWindow('graph', { id: 'graph-mine', metadata: { graphBlank: true, myGraph: { id: 'g1', name: 'Hubs', version: 2 } } });
      frame.openWindow('graph', { id: 'graph-new', metadata: { graphBlank: true } });
    });
    await waitFor(() => expect(frame.windows).toHaveLength(2));
    act(() => {
      getGraphStore('graph-mine').replace(graphOf(3));
      getGraphStore('graph-new').replace(graphOf(3));
    });
    // As opened from My graphs: saved.
    settleMyGraphWindow(frame.windows.find((item) => item.id === 'graph-mine'));
    let dialog = await closeAll();
    expect(dialog).toHaveTextContent('1 graph has changes not saved or exported');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep open' }));
    act(() => { requestWorkspaceSignOut(); });
    expect(await screen.findByText('1 graph was drawn or changed here: those changes will be lost.')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    // Changed since: counted again.
    act(() => { getGraphStore('graph-mine').replace(graphOf(4)); });
    dialog = await closeAll();
    expect(dialog).toHaveTextContent('2 graphs have changes not saved or exported');
  });
});
