// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { NotificationProvider } from './NotificationContext.jsx';
import { useNotifications } from './useNotifications.js';
import { setWorkspaceLocked } from '../session/workspaceLock.js';

afterEach(() => {
  cleanup();
  localStorage.clear();
  setWorkspaceLocked(false);
});

let notify;
let requestConfirmation;
let showMessage;
let context;
function Grab() {
  context = useNotifications();
  ({ notify, requestConfirmation, showMessage } = context);
  return null;
}
const mount = () => render(<NotificationProvider><Grab /></NotificationProvider>);

describe('Settings ▸ Preferences ▸ Enable notifications (2026-12-01)', () => {
  it('on (the default): every notice shows', () => {
    mount();
    act(() => { notify({ title: 'Graph linked', message: 'Linked to session 1.', level: 'success' }); });
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent('Graph linked');
  });

  it('off: routine notices are hidden; warnings and errors still show', () => {
    localStorage.setItem('linkx_settings_enable_notifications', 'false');
    mount();
    act(() => {
      notify({ title: 'Graph linked', message: 'Linked to session 1.', level: 'success' });
      notify({ title: 'Saved', message: 'Your note was saved.', level: 'info' });
    });
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
    act(() => {
      notify({ title: 'Graph link blocked', message: 'Start streaming first.', level: 'warning' });
      notify({ title: 'Graph link failed', message: 'Try again.', level: 'error' });
    });
    const stack = screen.getByRole('region', { name: 'Notifications' });
    expect(stack).toHaveTextContent('Graph link blocked');
    expect(stack).toHaveTextContent('Graph link failed');
    expect(stack).not.toHaveTextContent('Graph linked');
  });
});

// Owner, 2026-12-26: the lock screen lets nothing else be used.
describe('while the workspace is locked', () => {
  it('notices are held, their time stopped, and come back on unlock', () => {
    vi.useFakeTimers();
    try {
      mount();
      act(() => setWorkspaceLocked(true));
      act(() => { notify({ title: 'Run ended', message: 'Graph 1 finished.', level: 'warning' }); });
      expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
      act(() => { vi.advanceTimersByTime(20000); });
      act(() => setWorkspaceLocked(false));
      expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent('Run ended');
      act(() => { vi.advanceTimersByTime(8100); });
      expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('confirmation and message dialogs are held, and their keys do nothing', async () => {
    mount();
    act(() => setWorkspaceLocked(true));
    let answer = 'none';
    act(() => { requestConfirmation({ title: 'Delete it?', message: 'Gone for good.' }).then((value) => { answer = value; }); });
    act(() => { showMessage({ title: 'Heads up', message: 'Something.' }); });
    expect(screen.queryByRole('dialog', { name: 'Delete it?' })).not.toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(answer).toBe('none');
    act(() => setWorkspaceLocked(false));
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Heads up');
  });
});

describe('confirmation dialog keys', () => {
  it('Enter presses the focused button: Cancel stays Cancel', async () => {
    mount();
    let answer = 'none';
    act(() => { requestConfirmation({ title: 'Close it?', message: 'Sure?', cancelText: 'Keep open', confirmText: 'Close' }).then((value) => { answer = value; }); });
    screen.getByRole('button', { name: 'Keep open' }).focus();
    await userEvent.keyboard('{Enter}');
    await act(async () => {});
    expect(answer).toBe(false);
  });

  it('Enter on the focused confirm button confirms', async () => {
    mount();
    let answer = 'none';
    act(() => { requestConfirmation({ title: 'Close it?', message: 'Sure?', confirmText: 'Close' }).then((value) => { answer = value; }); });
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await act(async () => {});
    expect(answer).toBe(true);
  });

  it('has no unread count (nothing showed it)', () => {
    mount();
    expect(context).not.toHaveProperty('unreadCount');
    expect(context).not.toHaveProperty('markAllRead');
  });
});
