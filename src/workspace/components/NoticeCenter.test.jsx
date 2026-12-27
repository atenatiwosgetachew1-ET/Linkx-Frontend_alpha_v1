// @vitest-environment jsdom
// The notification list (owner, 2026-12-26).
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';
import { useNotifications } from '../../shared/notifications/useNotifications.js';
import NoticeCenter from './NoticeCenter.jsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

let api;
function Probe() {
  api = useNotifications();
  return null;
}

const renderCenter = (owner = '1|ana') => render(
  <NotificationProvider>
    <Probe />
    <NoticeCenter owner={owner} renderIcon={() => null} />
  </NotificationProvider>
);

describe('the notification list', () => {
  it('counts what is new, lists it newest first, and marks it seen when opened', async () => {
    renderCenter();
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    act(() => {
      api.notify({ title: 'Run finished', message: 'Task 4 is done.', level: 'success' });
      api.notify({ title: 'Export failed', message: 'The Service refused it.', level: 'error', source: 'Reports' });
    });
    await userEvent.click(screen.getByRole('button', { name: 'Notifications: 2 new' }));
    const panel = screen.getByRole('dialog', { name: 'Notifications' });
    const items = within(panel).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Export failed');
    expect(items[0]).toHaveTextContent('Error · Reports');
    expect(items[0]).toHaveClass('is-new');
    expect(items[1]).toHaveTextContent('Run finished');
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('keeps messages too, and removes one or all', async () => {
    renderCenter();
    act(() => {
      api.showMessage({ title: 'Save refused', message: 'You lack config:write.' });
      api.notify({ title: 'Saved', message: 'Graph saved.', level: 'success' });
    });
    await userEvent.click(screen.getByRole('button', { name: /^Notifications/ }));
    const panel = screen.getByRole('dialog', { name: 'Notifications' });
    await userEvent.click(within(panel).getByRole('button', { name: 'Remove Saved' }));
    expect(within(panel).getAllByRole('listitem')).toHaveLength(1);
    await userEvent.click(within(panel).getByRole('button', { name: 'Clear all' }));
    expect(within(panel).getByRole('status')).toHaveTextContent('No notifications yet.');
  });

  it('keeps at most 50, and nothing in browser storage', async () => {
    renderCenter();
    act(() => {
      for (let index = 0; index < 55; index += 1) api.notify({ title: 'N' + index, message: 'Reference STR-' + index, level: 'warning' });
    });
    await userEvent.click(screen.getByRole('button', { name: 'Notifications: 50 new' }));
    expect(within(screen.getByRole('dialog', { name: 'Notifications' })).getAllByRole('listitem')).toHaveLength(50);
    const stored = JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage });
    expect(stored).not.toContain('STR-');
  });

  it('starts empty for another account', () => {
    const view = renderCenter('1|ana');
    act(() => { api.notify({ title: 'Ana only', message: 'Hers.', level: 'warning' }); });
    expect(screen.getByRole('button', { name: 'Notifications: 1 new' })).toBeInTheDocument();
    view.rerender(
      <NotificationProvider>
        <Probe />
        <NoticeCenter owner="2|ben" renderIcon={() => null} />
      </NotificationProvider>
    );
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('closes with Escape', async () => {
    renderCenter();
    await userEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).not.toBeInTheDocument();
  });
});
