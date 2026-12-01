// @vitest-environment jsdom
import React, { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { WORKSPACE_WINDOW_TYPES } from '../state/workspaceTypes.js';

// Each body counts its mounts.
const mounts = {};
vi.mock('./WorkspaceWindowBody.jsx', () => ({
  default: function Body({ windowItem }) {
    useEffect(() => { mounts[windowItem.id] = (mounts[windowItem.id] || 0) + 1; }, [windowItem.id]);
    return <div data-testid={`body-${windowItem.id}`}>{windowItem.title}</div>;
  },
}));
// jsdom has no scrolling.
Element.prototype.scrollIntoView = () => {};
const { default: WindowDock } = await import('./WindowDock.jsx');

afterEach(() => {
  cleanup();
  Object.keys(mounts).forEach((key) => delete mounts[key]);
});

const windows = [
  { id: 'graph-1', type: WORKSPACE_WINDOW_TYPES.GRAPH, title: 'Graph 1' },
  { id: 'chart-1', type: WORKSPACE_WINDOW_TYPES.CHART, title: 'Chart 1' },
  { id: 'table-1', type: WORKSPACE_WINDOW_TYPES.TABLE, title: 'Table 1' },
];
const workspaceOf = (activeId) => ({ windows, activeWindow: windows.find((item) => item.id === activeId), focusWindow: () => {}, closeWindow: () => {}, reorderWindows: () => {}, updateWindowCustomTitle: () => {} });

describe('WindowDock', () => {
  it('a Chart window stays mounted (hidden) once shown; other windows mount with their tab', () => {
    const view = render(<WindowDock workspace={workspaceOf('graph-1')} />);
    expect(screen.queryByTestId('body-chart-1')).not.toBeInTheDocument();
    view.rerender(<WindowDock workspace={workspaceOf('chart-1')} />);
    expect(screen.getByTestId('body-chart-1').parentElement).toHaveStyle({ display: 'contents' });
    expect(screen.queryByTestId('body-graph-1')).not.toBeInTheDocument();
    view.rerender(<WindowDock workspace={workspaceOf('table-1')} />);
    expect(screen.getByTestId('body-chart-1').parentElement).toHaveStyle({ display: 'none' });
    expect(screen.getByTestId('body-table-1').parentElement).toHaveStyle({ display: 'contents' });
    view.rerender(<WindowDock workspace={workspaceOf('chart-1')} />);
    view.rerender(<WindowDock workspace={workspaceOf('graph-1')} />);
    view.rerender(<WindowDock workspace={workspaceOf('chart-1')} />);
    expect(mounts['chart-1']).toBe(1);
    expect(mounts['graph-1']).toBe(2);
    expect(mounts['table-1']).toBe(1);
  });

  it('Ctrl+` minimizes the docked windows: the dock is hidden, kept mounted, until it is pressed again (2026-12-01)', async () => {
    const toggleMinimizeAll = vi.fn();
    const view = render(<WindowDock workspace={{ ...workspaceOf('graph-1'), toggleMinimizeAll }} />);
    const dock = () => document.querySelector('.workspace_window_dock');
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '`', ctrlKey: true }));
    expect(toggleMinimizeAll).toHaveBeenCalledTimes(1);
    // A plain ` does not.
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '`' }));
    expect(toggleMinimizeAll).toHaveBeenCalledTimes(1);
    const minimized = windows.map((item) => ({ ...item, minimized: true }));
    view.rerender(<WindowDock workspace={{ ...workspaceOf('graph-1'), windows: minimized, activeWindow: minimized[0], toggleMinimizeAll }} />);
    expect(dock()).toHaveClass('is-minimized');
    expect(screen.getByTestId('body-graph-1')).toBeInTheDocument();
    view.rerender(<WindowDock workspace={{ ...workspaceOf('graph-1'), toggleMinimizeAll }} />);
    expect(dock()).not.toHaveClass('is-minimized');
  });

  it('` alone steps through the tabs, Shift+` back, round at the ends; not while typing', () => {
    const focusWindow = vi.fn();
    render(<WindowDock workspace={{ ...workspaceOf('chart-1'), focusWindow, toggleMinimizeAll: vi.fn() }} />);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '`' }));
    expect(focusWindow).toHaveBeenLastCalledWith('table-1');
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '~', shiftKey: true }));
    expect(focusWindow).toHaveBeenLastCalledWith('graph-1');
    const label = screen.getByRole('textbox', { name: 'Chart 1 custom title' });
    label.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '`', bubbles: true }));
    expect(focusWindow).toHaveBeenCalledTimes(2);
  });
});
