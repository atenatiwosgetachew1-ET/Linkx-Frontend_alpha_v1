// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { NotificationProvider } from './NotificationContext.jsx';
import { useNotifications } from './useNotifications.js';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

let notify;
function Grab() {
  ({ notify } = useNotifications());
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
