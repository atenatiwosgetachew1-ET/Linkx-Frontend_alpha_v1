// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import SlideToUnlock from './SlideToUnlock.jsx';
import WorkspaceLockOverlay from './WorkspaceLockOverlay.jsx';

afterEach(cleanup);

// jsdom has no PointerEvent: one with the mouse's coordinates.
if (typeof window.PointerEvent !== 'function') {
  window.PointerEvent = class PointerEvent extends MouseEvent {
    constructor(type, init = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
    }
  };
}

// jsdom lays nothing out: a 300px track with a 40px handle.
const sized = () => {
  const handle = screen.getByRole('slider', { name: 'Slide to unlock' });
  handle.parentElement.getBoundingClientRect = () => ({ width: 300, left: 0 });
  handle.getBoundingClientRect = () => ({ width: 40, left: 0 });
  return handle;
};
const drag = (handle, to) => {
  fireEvent.pointerDown(handle, { clientX: 0, pointerId: 1, button: 0 });
  fireEvent.pointerMove(handle, { clientX: to, pointerId: 1 });
  fireEvent.pointerUp(handle, { clientX: to, pointerId: 1 });
};

describe('slide to unlock (2026-11-30)', () => {
  it('a click, Enter or Space never unlocks', async () => {
    const onUnlock = vi.fn();
    render(<SlideToUnlock onUnlock={onUnlock} />);
    const handle = sized();
    await userEvent.click(handle);
    handle.focus();
    await userEvent.keyboard('{Enter}{ }');
    expect(onUnlock).not.toHaveBeenCalled();
  });

  it('let go before the end, it slides back; dragged to the end, it unlocks', () => {
    const onUnlock = vi.fn();
    render(<SlideToUnlock onUnlock={onUnlock} />);
    const handle = sized();
    drag(handle, 150);
    expect(onUnlock).not.toHaveBeenCalled();
    expect(handle).toHaveAttribute('aria-valuenow', '0');
    drag(handle, 260);
    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(handle).toHaveAttribute('aria-valuenow', '100');
  });

  it('from the keyboard: arrows move it, reaching the end unlocks', async () => {
    const onUnlock = vi.fn();
    render(<SlideToUnlock onUnlock={onUnlock} />);
    const handle = sized();
    handle.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(handle).toHaveAttribute('aria-valuenow', '20');
    expect(onUnlock).not.toHaveBeenCalled();
    await userEvent.keyboard('{End}');
    expect(onUnlock).toHaveBeenCalledTimes(1);
  });

  it('the lock screen: a confirmation box, Sign out, and the slider only', async () => {
    const onUnlock = vi.fn();
    const onLogout = vi.fn();
    render(<WorkspaceLockOverlay user={{ username: 'ana' }} onUnlock={onUnlock} onLogout={onLogout} lockMinutes={5} logoutMinutes={30} />);
    expect(screen.getByRole('dialog', { name: 'Workspace locked' })).toHaveTextContent('Welcome back, ana.');
    expect(screen.queryByRole('button', { name: /Unlock/ })).not.toBeInTheDocument();
    drag(sized(), 290);
    expect(onUnlock).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
