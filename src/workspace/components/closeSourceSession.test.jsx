// @vitest-environment jsdom
// A failed /close_source_window is told, not only logged (2026-12-24,
// manual/coverage/source.md part C, "Silent failures").
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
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
import { resetTasks } from '../../features/tasks/lib/taskRegistry.js';

afterEach(() => {
  cleanup();
  resetTasks();
});

const start = (closeAnswer) => {
  const calls = [];
  const apiFetch = vi.fn(async (path, options = {}) => {
    calls.push([path, options.body]);
    if (path === '/close_source_window') return closeAnswer();
    return { message: 'success', data: [] };
  });
  const auth = { user: { username: 'a' }, hasRole: () => false, hasPermission: () => true };
  render(
    <AuthContext.Provider value={auth}>
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, socket: null, configuration: {}, mainSessionId: '9' }}>
          <WorkspaceProvider>
            <WorkspaceFrame user={{ username: 'a' }} token="t" mainSessionId="9" onSignOut={() => {}} logoSrc="logo.png" />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    </AuthContext.Provider>,
  );
  act(() => frame.openWindow('source', { id: 'source-1', title: 'Source A', sourceSessionId: '1_9', parentSessionId: '9', backendWindowId: '1' }));
  return { of: (path) => calls.filter(([name]) => name === path) };
};

describe('closing a Source window whose session the Service does not close', () => {
  it.each([
    ['refused', () => { throw Object.assign(new Error('x'), { status: 500, data: { code: 'internal' } }); }],
    ['answered with an error', () => ({ status: 'error', message: 'not closed' })],
  ])('%s: a notice says so', async (_name, answer) => {
    const service = start(answer);
    act(() => frame.closeWindow('source-1'));
    await waitFor(() => expect(service.of('/close_source_window')).toHaveLength(1));
    expect(await screen.findByText('Session not closed')).toBeInTheDocument();
    expect(screen.getByText(/^The Service did not confirm closing the session of .+\. It may still count as an analysis session in use\.$/)).toBeInTheDocument();
  });

  it('closed: no notice', async () => {
    const service = start(() => ({ message: 'success' }));
    act(() => frame.closeWindow('source-1'));
    await waitFor(() => expect(service.of('/close_source_window')).toHaveLength(1));
    await act(async () => { await new Promise((resolve) => { setTimeout(resolve, 50); }); });
    expect(screen.queryByText('Session not closed')).not.toBeInTheDocument();
  });
});
