// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthContext } from '../../../auth/authContext.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';

const openWindow = vi.fn();
vi.mock('../../../workspace/hooks/useWorkspace.js', () => ({ useWorkspaceActions: () => ({ openWindow }) }));

const { default: MyGraphOpenButton } = await import('./MyGraphOpenButton.jsx');

const show = (windowItem, permissions = ['graph:create']) => render(
  <AuthContext.Provider value={{ hasPermission: (key) => permissions.includes(key) }}>
    <MyGraphOpenButton windowItem={windowItem} />
  </AuthContext.Provider>,
);

beforeEach(() => openWindow.mockReset());
afterEach(cleanup);

describe('My graphs in a Graph window: go to Reports ▸ My graphs (owner, 2026-12-03)', () => {
  it('opens the Reports window on the My graphs tab, with no popup', () => {
    show({ id: 'w1', title: 'Graph 1', metadata: { graphBlank: true } });
    fireEvent.click(screen.getByRole('button', { name: 'My graphs' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(openWindow).toHaveBeenCalledTimes(1);
    const [type, options] = openWindow.mock.calls[0];
    expect(type).toBe(WORKSPACE_WINDOW_TYPES.REPORTS);
    expect(options.metadata).toMatchObject({ reportsTab: 'mine' });
    expect(options.metadata.openSeq).toEqual(expect.any(Number));
  });

  it('is not shown without graph:create, in an evidence or alert window, or in one linked to a stream', () => {
    const cases = [
      [{ id: 'w1', title: 'Graph', metadata: { graphBlank: true } }, ['graph:read']],
      [{ id: 'w1', title: 'Graph', metadata: { evidence: { traceId: 't1', reportId: 7, versioned: true } } }, ['graph:create']],
      [{ id: 'w1', title: 'Graph', metadata: { alert: { id: 1 }, evidence: { traceId: 't1' } } }, ['graph:create']],
      [{ id: 'w1', title: 'Graph', metadata: { graphLinkSource: '1_700100' } }, ['graph:create']],
    ];
    cases.forEach(([windowItem, permissions]) => {
      const view = show(windowItem, permissions);
      expect(screen.queryByRole('button', { name: 'My graphs' })).toBeNull();
      view.unmount();
    });
  });
});
