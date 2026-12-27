// @vitest-environment jsdom
// Each user's window layout (owner, 2026-12-04): docked by default, set in
// Settings ▸ Preferences or with the launcher's Dock / Float button.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { DEFAULT_WINDOW_LAYOUT, readWindowLayout, saveWindowLayout } from './windowLayout.js';
import { initialWorkspaceState } from '../state/workspaceReducer.js';
import { WorkspaceProvider } from '../state/WorkspaceContext.jsx';
import { useWorkspace } from '../hooks/useWorkspace.js';
import { PreferencesPanel } from '../../features/settings/components/panels/PreferencesPanel.jsx';
import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';

vi.mock('../../features/settings/components/theme/ThemeStudio.jsx', () => ({ LiveThemeCustomizerStudio: () => null }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('the window layout kept per user', () => {
  it('is docked until a user chooses', () => {
    expect(DEFAULT_WINDOW_LAYOUT).toBe('docked');
    expect(initialWorkspaceState.orientation).toBe('docked');
    expect(readWindowLayout('1|ana')).toBe('docked');
    expect(readWindowLayout('')).toBe('docked');
  });

  it('keeps each user’s own choice, and nothing else', () => {
    saveWindowLayout('1|ana', 'floating');
    saveWindowLayout('2|ben', 'docked');
    saveWindowLayout('3|cy', 'sideways');
    saveWindowLayout('', 'floating');
    expect(readWindowLayout('1|ana')).toBe('floating');
    expect(readWindowLayout('2|ben')).toBe('docked');
    expect(readWindowLayout('3|cy')).toBe('docked');
    expect(Object.keys(JSON.parse(localStorage.getItem('linkx.windowLayout.v1')))).toEqual(expect.arrayContaining(['1|ana', '2|ben']));
  });

  it('keeps the newest 20 users only', () => {
    for (let index = 0; index < 25; index += 1) saveWindowLayout(`${index}|u`, index % 2 ? 'floating' : 'docked');
    expect(Object.keys(JSON.parse(localStorage.getItem('linkx.windowLayout.v1')))).toHaveLength(20);
  });

  it('forgets a layout not used for 90 days, and renews one in use (owner 2026-12-26)', () => {
    const day = 24 * 60 * 60 * 1000;
    const now = Date.now();
    localStorage.setItem('linkx.windowLayout.v1', JSON.stringify({
      '1|ana': { orientation: 'floating', at: now - 91 * day },
      '2|ben': { orientation: 'floating', at: now - 89 * day },
    }));
    expect(readWindowLayout('1|ana')).toBe('docked');
    expect(readWindowLayout('2|ben')).toBe('floating');
    const kept = JSON.parse(localStorage.getItem('linkx.windowLayout.v1'));
    expect(Object.keys(kept)).toEqual(['2|ben']);
    expect(kept['2|ben'].at).toBeGreaterThanOrEqual(now);
  });

  it('reads a damaged entry as the default', () => {
    localStorage.setItem('linkx.windowLayout.v1', '{not json');
    expect(readWindowLayout('1|ana')).toBe('docked');
  });
});

describe('Settings ▸ Preferences: Dock windows as tabs', () => {
  let workspace;
  function Probe() {
    workspace = useWorkspace();
    return null;
  }
  const renderPreferences = () => render(
    <NotificationProvider>
      <WorkspaceProvider>
        <Probe />
        <PreferencesPanel areBackgroundAnimationsEnabled={false} setBackgroundAnimationsEnabled={() => {}} owner="1|ana" />
      </WorkspaceProvider>
    </NotificationProvider>,
  );

  it('shows the layout in use and switches it, remembered for the user', async () => {
    renderPreferences();
    const dock = screen.getByRole('switch', { name: /Dock windows as tabs/ });
    expect(dock).toBeChecked();
    await userEvent.click(dock);
    expect(workspace.orientation).toBe('floating');
    expect(readWindowLayout('1|ana')).toBe('floating');
    await userEvent.click(dock);
    expect(workspace.orientation).toBe('docked');
    expect(readWindowLayout('1|ana')).toBe('docked');
  });

  it('follows the launcher’s Dock / Float button', async () => {
    renderPreferences();
    expect(screen.getByRole('switch', { name: /Dock windows as tabs/ })).toBeChecked();
    act(() => workspace.toggleOrientation());
    expect(screen.getByRole('switch', { name: /Dock windows as tabs/ })).not.toBeChecked();
    act(() => workspace.toggleOrientation());
    expect(screen.getByRole('switch', { name: /Dock windows as tabs/ })).toBeChecked();
  });
});
