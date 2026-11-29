// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';

import { AuthContext } from '../../auth/authContext.js';
import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';
import { useWorkspace } from '../hooks/useWorkspace.js';
import { getVisibleLauncherItems } from '../components/launcherItems.js';
import { WorkspaceProvider } from './WorkspaceContext.jsx';
import { WORKSPACE_WINDOW_TYPES } from './workspaceTypes.js';

afterEach(cleanup);

let workspaceRef;
function Probe() {
  workspaceRef = useWorkspace();
  return null;
}
const viewer = { hasPermission: (key) => ['graph:read', 'reports:read'].includes(key) };
const mount = (auth) => render(
  <AuthContext.Provider value={auth}>
    <NotificationProvider>
      <WorkspaceProvider><Probe /></WorkspaceProvider>
    </NotificationProvider>
  </AuthContext.Provider>,
);

describe('view only windows (the Viewer role)', () => {
  it('the launcher offers Reports, Settings and Libraries only', () => {
    const can = viewer.hasPermission;
    expect(getVisibleLauncherItems(can, true).map((item) => item.id).sort()).toEqual(['libraries', 'reports', 'settings']);
    // Not view only: as before.
    expect(getVisibleLauncherItems(() => true, false).length).toBeGreaterThan(3);
  });

  it('opens a report graph with its Table and Chart; Source, Tasks and Configuration do not open, also when restored', () => {
    mount(viewer);
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.REPORTS);
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH);
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.TABLE);
    });
    let opened;
    act(() => { opened = workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.TASKS); });
    expect(opened).toBe(false);
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.SOURCE);
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.CONFIGURATION);
      workspaceRef.restoreWindows({ windows: [{ id: 'x', type: 'source' }, { id: 'y', type: 'libraries' }] });
    });
    expect(workspaceRef.windows.map((item) => item.type).sort()).toEqual(['graph', 'libraries', 'reports', 'table']);
  });

  it('an account with graph:create opens any window', () => {
    mount({ hasPermission: () => true });
    act(() => { workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.TASKS); });
    expect(workspaceRef.windows.map((item) => item.type)).toEqual(['tasks']);
  });
});

describe('the Configuration window needs config:read, from anywhere (2026-11-29)', () => {
  // An account that is not view only (graph:create) and has no config:read.
  const noConfig = { hasPermission: (key) => ['graph:create', 'source:create'].includes(key) };

  it('is not in the launcher', () => {
    expect(getVisibleLauncherItems(noConfig.hasPermission).map((item) => item.id)).not.toContain('configuration');
  });

  it('a link does not open it, and a restored workspace leaves it out', () => {
    mount(noConfig);
    let opened;
    act(() => { opened = workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.CONFIGURATION); });
    expect(opened).toBe(false);
    act(() => {
      workspaceRef.restoreWindows({ windows: [{ id: 'configuration-1', type: WORKSPACE_WINDOW_TYPES.CONFIGURATION }, { id: 'tasks-2', type: WORKSPACE_WINDOW_TYPES.TASKS }] });
    });
    expect(workspaceRef.windows.map((item) => item.type)).toEqual([WORKSPACE_WINDOW_TYPES.TASKS]);
  });

  it('opens with config:read', () => {
    mount({ hasPermission: (key) => ['graph:create', 'config:read'].includes(key) });
    let opened;
    act(() => { opened = workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.CONFIGURATION); });
    expect(opened).toBe(true);
  });
});
