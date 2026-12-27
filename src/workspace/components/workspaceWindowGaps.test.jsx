// @vitest-environment jsdom
// Floating window and closing-dialog gaps (workspace B gaps 8, 14, 18, 21;
// 2026-12-26).
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

vi.mock('./WorkspaceWindowBody.jsx', () => ({ default: () => <div>Body</div> }));
vi.mock('./WindowHelpButton.jsx', () => ({ default: () => null }));
const { default: WorkspaceWindow } = await import('./WorkspaceWindow.jsx');
const { default: SaveBeforeCloseDialog } = await import('./SaveBeforeCloseDialog.jsx');
const { default: RealWindowBody } = await vi.importActual('./WorkspaceWindowBody.jsx');

beforeAll(() => {
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, right: 1400, bottom: 900, width: 1400, height: 900, x: 0, y: 0 });
});
afterEach(cleanup);

const renderWindow = (metadata, onWindowLayoutChange = vi.fn()) => {
  render(
    <div className="workspace_work_area">
      <section className="workspace_canvas">
        <WorkspaceWindow
          windowItem={{ id: 'graph-1', type: 'graph', title: 'Graph 1', metadata }}
          isActive
          onFocus={vi.fn()}
          onCustomTitleChange={vi.fn()}
          onWindowLayoutChange={onWindowLayoutChange}
          onClose={vi.fn()}
        />
      </section>
    </div>,
  );
  return onWindowLayoutChange;
};

describe('a floating window', () => {
  it('comes back maximized, and Restore returns it to the size it had before', () => {
    const onLayout = renderWindow({
      windowPosition: { x: 0, y: 0 }, windowSize: { width: 1400, height: 900 },
      windowMaximized: true, windowRestoreLayout: { position: { x: 40, y: 30 }, size: { width: 900, height: 600 } },
    });
    const button = screen.getByRole('button', { name: 'Restore Graph 1' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(button);
    expect(onLayout).toHaveBeenLastCalledWith('graph-1', { metadata: { windowPosition: { x: 40, y: 30 }, windowSize: { width: 900, height: 600 }, windowMaximized: false, windowRestoreLayout: null } });
    fireEvent.click(screen.getByRole('button', { name: 'Maximize Graph 1' }));
    expect(onLayout).toHaveBeenLastCalledWith('graph-1', { metadata: expect.objectContaining({ windowMaximized: true, windowRestoreLayout: { position: { x: 40, y: 30 }, size: { width: 900, height: 600 } } }) });
  });

  it('keeps its mouse-only resize handles out of the tab order and away from screen readers', () => {
    renderWindow({});
    const handles = document.querySelectorAll('.workspace_window_resize_handle');
    expect(handles).toHaveLength(5);
    handles.forEach((handle) => {
      expect(handle).toHaveAttribute('tabindex', '-1');
      expect(handle).toHaveAttribute('aria-hidden', 'true');
    });
    expect(screen.queryByRole('button', { name: 'Resize window' })).not.toBeInTheDocument();
  });
});

it('a window of a type this page cannot show says so in words, not a developer placeholder', () => {
  render(<RealWindowBody windowItem={{ id: 'odd-1', type: 'odd', title: 'Odd' }} />);
  expect(screen.getByText('This window ran into a problem.')).toBeInTheDocument();
  expect(screen.queryByText(/placeholder/)).not.toBeInTheDocument();
});

it('the closing question keeps the keyboard inside it', async () => {
  render(<><button type="button">Behind</button><SaveBeforeCloseDialog windowTitle="Source 1" taskTitle="LA #1" onSave={vi.fn()} onClose={vi.fn()} onCancel={vi.fn()} /></>);
  const dialog = screen.getByRole('dialog', { name: 'Save this run first?' });
  expect(screen.getByRole('button', { name: 'Save as evidence' })).toHaveFocus();
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Keep the window open' })).toHaveFocus();
  await userEvent.tab({ shift: true });
  expect(screen.getByRole('button', { name: 'Save as evidence' })).toHaveFocus();
  screen.getByRole('button', { name: 'Behind' }).focus();
  expect(dialog).toContainElement(document.activeElement);
});
