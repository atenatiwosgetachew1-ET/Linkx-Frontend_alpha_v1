// @vitest-environment jsdom
import React, { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

  it('during Presentation, ` and Ctrl+` leave the docked windows as they are (workspace B gap 2)', () => {
    const focusWindow = vi.fn();
    const toggleMinimizeAll = vi.fn();
    render(<WindowDock workspace={{ ...workspaceOf('chart-1'), focusWindow, toggleMinimizeAll }} keysOff />);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '`' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Backquote', key: '`', ctrlKey: true }));
    expect(focusWindow).not.toHaveBeenCalled();
    expect(toggleMinimizeAll).not.toHaveBeenCalled();
  });

  it('after Ctrl+`, a Show windows button brings them back (workspace B gap 10)', () => {
    const toggleMinimizeAll = vi.fn();
    const minimized = windows.map((item) => ({ ...item, minimized: true }));
    const view = render(<WindowDock workspace={{ ...workspaceOf('graph-1'), toggleMinimizeAll }} />);
    expect(screen.queryByRole('button', { name: /Show windows/ })).not.toBeInTheDocument();
    view.rerender(<WindowDock workspace={{ ...workspaceOf('graph-1'), windows: minimized, activeWindow: minimized[0], toggleMinimizeAll }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show windows (3)' }));
    expect(toggleMinimizeAll).toHaveBeenCalledTimes(1);
  });

  it('the Show all windows menu closes on Escape and on a click outside; arrows move in it (workspace B gap 9)', () => {
    render(<><button type="button">Outside</button><WindowDock workspace={workspaceOf('graph-1')} /></>);
    const button = screen.getByRole('button', { name: 'Show all open windows' });
    fireEvent.click(button);
    const menu = screen.getByRole('menu', { name: 'Open windows overview' });
    const items = screen.getAllByRole('menuitem');
    items[0].focus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(items[1]).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
