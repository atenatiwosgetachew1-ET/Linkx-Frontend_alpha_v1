// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

const state = vi.hoisted(() => ({ allowed: new Set(['graph:link', 'graph:create']), task: null, available: false, windows: [], workspace: null }));
vi.mock('../../../auth/useCan.js', () => ({ useCan: () => (permission) => state.allowed.has(permission) }));
vi.mock('../../../shared/session/useSession.js', () => ({ useSession: () => ({ apiFetch: vi.fn() }) }));
vi.mock('../../../shared/notifications/useNotifications.js', () => ({ useNotifications: () => ({ notify: vi.fn() }) }));
vi.mock('../../../workspace/hooks/useWorkspace.js', () => ({ useWorkspace: () => state.workspace }));
vi.mock('../../tasks/lib/taskRegistry.js', () => ({
  TASK_STATUSES: { STARTING: 'starting', RUNNING: 'running' },
  subscribeTasks: () => () => {},
  getTasksSnapshot: () => 1,
  getLatestTaskForWindow: () => state.task,
  isTaskActive: (task) => ['starting', 'running'].includes(task?.status),
}));
vi.mock('../../graph/lib/graphLinkFlow.js', async (importOriginal) => ({
  ...(await importOriginal()),
  isRunGraphAvailable: () => state.available,
  openLinkedGraphWindow: vi.fn(),
}));

import { openLinkedGraphWindow } from '../../graph/lib/graphLinkFlow.js';
import SourceGraphLink from './SourceGraphLink.jsx';
import { LINK_SETTLE_MS } from '../../graph/lib/graphLinkFlow.js';

afterEach(cleanup);
beforeEach(() => {
  state.allowed = new Set(['graph:link', 'graph:create']);
  state.task = null;
  state.available = false;
  state.workspace = { windows: [], focusWindow: vi.fn() };
  openLinkedGraphWindow.mockClear();
});

const button = () => screen.queryByRole('button', { name: 'Link to Graph Window' });

describe('Source window ▸ Link to Graph Window (2026-12-01)', () => {
  it('is hidden from accounts that may not link or make graphs', () => {
    state.allowed = new Set(['graph:create']);
    render(<SourceGraphLink windowId="source-1" />);
    expect(button()).not.toBeInTheDocument();
  });

  it('waits for a run, and says why', () => {
    render(<SourceGraphLink windowId="source-1" />);
    expect(button()).toBeDisabled();
    expect(button()).toHaveAttribute('data-tooltip', 'Run an analysis first to link its graph');
  });

  it('opens a Graph window linked to the running run', async () => {
    state.task = { id: 't1', status: 'running', sourceSessionId: '1_700100', title: 'Link Analysis', number: 2, action: 'Link Analysis' };
    state.available = true;
    render(<SourceGraphLink windowId="source-1" />);
    await userEvent.click(button());
    expect(openLinkedGraphWindow).toHaveBeenCalledWith(expect.objectContaining({
      sourceSessionId: '1_700100', customTitle: 'Link Analysis #2', metadata: { taskId: 't1' }, finishedRun: false,
    }));
  });

  it('brings the Graph window already showing that run to the front', async () => {
    state.task = { id: 't1', status: 'completed', sourceSessionId: '1_700100', title: 'Link Analysis', number: 2 };
    state.available = true;
    state.workspace.windows = [{ id: 'graph-3', type: 'graph', metadata: { taskId: 't1' } }];
    render(<SourceGraphLink windowId="source-1" />);
    await userEvent.click(button());
    expect(state.workspace.focusWindow).toHaveBeenCalledWith('graph-3');
    expect(openLinkedGraphWindow).not.toHaveBeenCalled();
  });

  it('waits while the run is queued, and a moment after it starts; then it can link (owner, 2026-12-01)', () => {
    vi.useFakeTimers();
    try {
      state.available = true;
      state.task = { id: 't1', status: 'starting', sourceSessionId: '1_700100', title: 'Link Analysis', number: 2 };
      const view = render(<SourceGraphLink windowId="source-1" />);
      expect(button()).toBeDisabled();
      expect(button()).toHaveAttribute('data-tooltip', 'Starting… the graph can be linked in a moment');
      state.task = { ...state.task, status: 'running', runningAt: Date.now() };
      view.rerender(<SourceGraphLink windowId="source-1" />);
      expect(button()).toBeDisabled();
      act(() => { vi.advanceTimersByTime(LINK_SETTLE_MS + 50); });
      expect(button()).toBeEnabled();
      expect(button()).toHaveAttribute('data-tooltip', 'Link to Graph Window');
    } finally {
      vi.useRealTimers();
    }
  });

  it('says so when the run’s graph can no longer be reached from here', () => {
    state.task = { id: 't1', status: 'failed' };
    render(<SourceGraphLink windowId="source-1" />);
    expect(button()).toBeDisabled();
    expect(button()).toHaveAttribute('data-tooltip', 'This run’s graph can no longer be linked from here: open it from Tasks');
  });
});
