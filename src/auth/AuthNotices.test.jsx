// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

const auth = { authNotice: null, clearAuthNotice: vi.fn(), retryAutoLogin: vi.fn(), isAuthenticated: false };
vi.mock('./useAuth.js', () => ({ useAuth: () => auth }));

const { default: AuthNotices } = await import('./AuthNotices.jsx');
const { NotificationProvider } = await import('../shared/notifications/NotificationContext.jsx');

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AuthNotices (coverage D gap 11, 2026-12-26)', () => {
  it('a failed auto-login is said, with Try again; it goes once signed in', async () => {
    auth.authNotice = { title: 'Not signed in', message: 'Linkx could not sign in to the Service.', level: 'warning', retry: true, seq: 1 };
    const view = render(<NotificationProvider><AuthNotices /></NotificationProvider>);
    const stack = screen.getByRole('region', { name: 'Notifications' });
    expect(stack).toHaveTextContent('Not signed in');
    expect(auth.clearAuthNotice).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(auth.retryAutoLogin).toHaveBeenCalledTimes(1);
    auth.authNotice = { ...auth.authNotice, seq: 2 };
    view.rerender(<NotificationProvider><AuthNotices /></NotificationProvider>);
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveTextContent('Not signed in');
    auth.authNotice = null;
    auth.isAuthenticated = true;
    view.rerender(<NotificationProvider><AuthNotices /></NotificationProvider>);
    expect(screen.queryByRole('region', { name: 'Notifications' })).not.toBeInTheDocument();
  });
});
