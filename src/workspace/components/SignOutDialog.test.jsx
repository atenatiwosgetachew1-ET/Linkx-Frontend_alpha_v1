// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import SignOutDialog from './SignOutDialog.jsx';
import { askSignOutFromLock, getWorkspaceLockState, setSigningOut, setWorkspaceLocked } from '../../shared/session/workspaceLock.js';

afterEach(() => {
  cleanup();
  setWorkspaceLocked(false);
  setSigningOut('');
});

const props = () => ({ reasons: ['1 graph was drawn or changed here: those changes will be lost.'], running: 1, onSignOut: vi.fn(), onStopAndSignOut: vi.fn(), onCancel: vi.fn() });

// Owner, 2026-12-26: held while locked, except when asked from the lock screen.
describe('Sign out now? and the lock screen', () => {
  it('is held while locked, and back on unlock', () => {
    setWorkspaceLocked(true);
    render(<SignOutDialog {...props()} />);
    expect(screen.queryByRole('dialog', { name: 'Sign out now?' })).not.toBeInTheDocument();
    act(() => setWorkspaceLocked(false));
    expect(screen.getByRole('dialog', { name: 'Sign out now?' })).toBeInTheDocument();
  });

  it('shows over the lock screen when Sign out was pressed there; Stay keeps the lock', async () => {
    setWorkspaceLocked(true);
    askSignOutFromLock();
    const p = props();
    render(<SignOutDialog {...p} />);
    const dialog = screen.getByRole('dialog', { name: 'Sign out now?' });
    expect(dialog.parentElement).toHaveClass('is-over-lock');
    await userEvent.keyboard('{Escape}');
    expect(p.onCancel).toHaveBeenCalledTimes(1);
    expect(getWorkspaceLockState()).toMatchObject({ locked: true, signOutFromLock: false });
  });

  it('Stop it and sign out says the sign-out is under way', async () => {
    const p = props();
    render(<SignOutDialog {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Stop it and sign out' }));
    expect(getWorkspaceLockState().signingOut).toBe('stop');
    expect(p.onStopAndSignOut).toHaveBeenCalledTimes(1);
  });
});
