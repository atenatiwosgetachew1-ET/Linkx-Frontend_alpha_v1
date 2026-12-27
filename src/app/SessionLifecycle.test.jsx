// @vitest-environment jsdom
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

const auth = { user: { username: 'analyst' }, token: 't', logout: vi.fn(), verifyToken: vi.fn() };
const session = {};
const notify = vi.fn();

vi.mock('../auth/useAuth.js', () => ({ useAuth: () => auth }));
vi.mock('../shared/session/useSession.js', () => ({ useSession: () => session }));
vi.mock('../shared/notifications/useNotifications.js', () => ({ useNotifications: () => ({ notify }) }));
const workspace = { windows: [] };
vi.mock('../workspace/hooks/useWorkspace.js', () => ({ useWorkspace: () => workspace }));
vi.mock('../auth/WorkspaceLockOverlay.jsx', () => ({
  default: ({ onUnlock, onLogout, isUnlocking, unlockError, lockedBy, losses = [] }) => (
    <div role="dialog" aria-label="Workspace locked">
      <p>locked by: {lockedBy}</p>
      {unlockError ? <p role="alert">{unlockError}</p> : null}
      <ul aria-label="Losses">{losses.map((item) => <li key={item}>{item}</li>)}</ul>
      <button type="button" disabled={isUnlocking} onClick={onUnlock}>Unlock Workspace</button>
      <button type="button" onClick={onLogout}>Sign Out</button>
    </div>
  ),
}));

const { applyServerTask, createTask, linkServerTask, resetTasks } = await import('../features/tasks/lib/taskRegistry.js');
const { default: SessionLifecycle } = await import('./SessionLifecycle.jsx');
const { getWorkspaceLockState, setSigningOut } = await import('../shared/session/workspaceLock.js');
const { onSignOutRequest } = await import('../workspace/lib/signOutRequest.js');

function Harness({ initiallyLocked = true }) {
  const [locked, setLocked] = useState(initiallyLocked);
  return (
    <SessionLifecycle isLocked={locked} setLocked={setLocked} loginLogo="">
      {(performLogout) => <button type="button" onClick={() => performLogout('user_logout')}>Menu sign out</button>}
    </SessionLifecycle>
  );
}

beforeEach(() => {
  Object.assign(session, {
    socket: null,
    idleSettings: { enabled: false, warningMs: 1, lockMs: 2, timeoutMs: 3 },
    lockBackendSession: vi.fn(),
    unlockBackendSession: vi.fn(async () => ''),
    notifyBackendLogout: vi.fn(async () => {}),
    notifyIdleTimeout: vi.fn(async () => {}),
    hasOwnSession: () => false,
    reinitializeSession: vi.fn(async () => 'main-1'),
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SessionLifecycle (production lock / unlock / logout flow)', () => {
  it('unlocks on the backend, re-binds the session, then hides the overlay', async () => {
    session.unlockBackendSession.mockResolvedValueOnce('fresh-token');
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Unlock Workspace' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(session.unlockBackendSession).toHaveBeenCalledWith({ reason: 'idle_lock' });
    expect(auth.verifyToken).toHaveBeenCalledWith('fresh-token');
    expect(session.reinitializeSession).toHaveBeenCalled();
    expect(auth.logout).not.toHaveBeenCalled();
  });

  it('signs out when the backend refuses the unlock, after saying so on the lock screen', async () => {
    session.unlockBackendSession.mockRejectedValueOnce(Object.assign(new Error('nope'), { status: 401 }));
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Unlock Workspace' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Unlock failed. Signing out for a fresh session.');
    expect(auth.logout).not.toHaveBeenCalled();
    await waitFor(() => expect(auth.logout).toHaveBeenCalled(), { timeout: 4000 });
    expect(session.notifyBackendLogout).toHaveBeenCalledWith('unlock_failed');
    // As long as other warnings (no 2.5 s override).
    expect(notify).toHaveBeenCalledWith(expect.not.objectContaining({ durationMs: 2500 }));
  });

  it('Sign out on the lock screen asks first, through the frame’s Sign out now?', async () => {
    const asked = vi.fn();
    const leave = onSignOutRequest(asked);
    try {
      render(<Harness />);
      await userEvent.click(screen.getByRole('button', { name: 'Sign Out' }));
      expect(asked).toHaveBeenCalledTimes(1);
      expect(getWorkspaceLockState()).toMatchObject({ locked: true, signOutFromLock: true });
      expect(auth.logout).not.toHaveBeenCalled();
    } finally {
      leave();
    }
  });

  it('the page’s layers follow the lock; a lock that did not come from the idle clock is the Service’s', () => {
    const { unmount } = render(<Harness />);
    expect(getWorkspaceLockState().locked).toBe(true);
    expect(screen.getByText('locked by: service')).toBeInTheDocument();
    unmount();
    expect(getWorkspaceLockState().locked).toBe(false);
  });

  it('Stop it and sign out: "Signing out…" shows until the page signs out', async () => {
    render(<Harness initiallyLocked={false} />);
    act(() => setSigningOut('stop'));
    expect(screen.getByRole('alertdialog', { name: 'Signing out…' })).toHaveAttribute('aria-busy', 'true');
    await act(async () => { await userEvent.click(screen.getByRole('button', { name: 'Menu sign out' })); });
    await waitFor(() => expect(auth.logout).toHaveBeenCalled());
    expect(screen.queryByRole('alertdialog', { name: 'Signing out…' })).not.toBeInTheDocument();
  });

  it('releases the backend lock before logging out from the lock screen', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign Out' }));
    await waitFor(() => expect(auth.logout).toHaveBeenCalled());
    expect(session.unlockBackendSession).toHaveBeenCalledWith({ reason: 'logout_unlock', quiet: true });
    expect(session.notifyBackendLogout).toHaveBeenCalledWith('user_logout');
  });

  it('tells the backend about a normal sign-out without unlocking', async () => {
    render(<Harness initiallyLocked={false} />);
    await act(async () => { await userEvent.click(screen.getByRole('button', { name: 'Menu sign out' })); });
    await waitFor(() => expect(auth.logout).toHaveBeenCalled());
    expect(session.unlockBackendSession).not.toHaveBeenCalled();
    expect(session.notifyBackendLogout).toHaveBeenCalledWith('user_logout');
  });

  it('signs the shared auto-login account out without /auth/logout (it would end every visitor’s work)', async () => {
    auth.authMethod = 'auto';
    try {
      render(<Harness initiallyLocked={false} />);
      await act(async () => { await userEvent.click(screen.getByRole('button', { name: 'Menu sign out' })); });
      await waitFor(() => expect(auth.logout).toHaveBeenCalled());
      expect(session.notifyBackendLogout).not.toHaveBeenCalled();
    } finally {
      delete auth.authMethod;
    }
  });
});

describe('idle sign-out', () => {
  afterEach(() => {
    resetTasks();
    vi.useRealTimers();
  });
  it.each([
    ['no run', undefined, ''],
    ['a run without a seat', false, '1 running analysis will be stopped.'],
    ['a run with a seat', true, '1 running analysis keeps running (it has a seat).'],
  ])('%s: the warning says what a sign-out would mean (Sign out now?’s list)', async (_name, unattended, said) => {
    vi.useFakeTimers();
    if (unattended !== undefined) {
      const id = createTask({ windowId: 'w1', sourceSessionId: '1_9' });
      linkServerTask(id, 'T1');
      applyServerTask({ task_id: 'T1', status: 'running', unattended });
    }
    Object.assign(session, { idleSettings: { enabled: true, warningMs: 1, lockMs: 2, timeoutMs: 3 } });
    render(<Harness initiallyLocked={false} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    const warning = notify.mock.calls.map(([notice]) => notice).find((notice) => notice.title === 'Inactivity warning').message;
    expect(warning.includes('If you are signed out:')).toBe(Boolean(said));
    if (said) expect(warning).toContain(said);
    // Locked: no notice (they are held), the lock screen says it instead.
    expect(notify).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'Workspace locked' }));
    expect(screen.getByText('locked by: idle')).toBeInTheDocument();
    if (said) expect(screen.getByRole('list', { name: 'Losses' })).toHaveTextContent(said);
    await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
    expect(session.notifyIdleTimeout).toHaveBeenCalled();
  });
});

describe('the shared auto-login account and the calls that reach an account (B-54)', () => {
  afterEach(() => {
    delete auth.authMethod;
    vi.useRealTimers();
  });
  it.each([
    ['no session to name: only this screen locks, /auth/lock would lock every visitor', 'auto', false, 0],
    ['its own session named: locked at the Service, that session only', 'auto', true, 1],
    ['a person’s own sign-in is locked at the Service', undefined, false, 1],
  ])('%s', async (_name, method, named, calls) => {
    vi.useFakeTimers();
    if (method) auth.authMethod = method;
    session.hasOwnSession = () => named;
    Object.assign(session, { idleSettings: { enabled: true, warningMs: 1000, lockMs: 2000, timeoutMs: 900000 } });
    render(<Harness initiallyLocked={false} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); });
    expect(screen.getByRole('dialog', { name: 'Workspace locked' })).toBeInTheDocument();
    expect(session.lockBackendSession).toHaveBeenCalledTimes(calls);
  });

  it('signs out at the Service too once its own session is named', async () => {
    auth.authMethod = 'auto';
    session.hasOwnSession = () => true;
    render(<Harness initiallyLocked={false} />);
    await act(async () => { await userEvent.click(screen.getByRole('button', { name: 'Menu sign out' })); });
    await waitFor(() => expect(auth.logout).toHaveBeenCalled());
    expect(session.notifyBackendLogout).toHaveBeenCalledWith('user_logout');
  });
});

describe('a domain changed by an administrator (B-47)', () => {
  const setUp = (answer = { message: 'success', results: { configuration: { domain: 'bank', active_domain: 'bank', fetch_columns: ['NEW'] } } }) => {
    const handlers = {};
    Object.assign(session, {
      socket: { on: (name, handler) => { handlers[name] = handler; }, off: vi.fn(), emit: vi.fn(), connected: true },
      mainSessionId: 'main-1',
      configuration: { domain: 'bank', active_domain: 'bank', fetch_columns: ['OLD'] },
      setConfiguration: vi.fn(),
      apiFetch: vi.fn(async () => answer),
    });
    render(<Harness initiallyLocked={false} />);
    return (payload) => act(async () => { await handlers.domain_config_changed(payload); });
  };

  it('its column mapping: said, and the session’s configuration is loaded again', async () => {
    const send = setUp();
    await send({ domain: 'bank', section: 'mapping', version_id: 4 });
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Banking settings changed', message: expect.stringContaining('must be made again') }));
    expect(session.apiFetch).toHaveBeenCalledWith('/configuration', expect.objectContaining({ body: { id: 'load', session_id: 'main-1' } }));
    expect(session.setConfiguration.mock.calls[0][0]({}).fetch_columns).toEqual(['NEW']);
  });

  it('a preset is said once; another domain’s change is not said', async () => {
    const send = setUp();
    await send({ domain: 'bank', section: 'sensitivity', version_id: 7 });
    await send({ domain: 'bank', section: 'thresholds', version_id: 7 });
    expect(notify).toHaveBeenCalledTimes(1);
    await send({ domain: 'cdr', section: 'mapping', version_id: 1 });
    expect(notify).toHaveBeenCalledTimes(1);
    // The list of domains is read once signed in (round 4); the configuration is not loaded again.
    // Nothing but the sign-in reads (the domain list; the user's own times, B-55).
    expect(session.apiFetch.mock.calls.filter(([url]) => url !== '/domains' && url !== '/api/v1/me/idle-preferences')).toEqual([]);
  });

  it('a configuration of another domain is not taken', async () => {
    const send = setUp({ message: 'success', results: { configuration: { domain: 'cdr', active_domain: 'cdr' } } });
    await send({ domain: 'bank', section: 'columns', version_id: 2 });
    expect(session.setConfiguration).not.toHaveBeenCalled();
  });
});

// Quality audit F-004 (2026-12-03): behind the lock screen the workspace is
// inert; unlocked, it is not.
describe('SessionLifecycle: the workspace behind the lock', () => {
  it('is inert while locked and usable when not', () => {
    const { unmount } = render(<Harness />);
    expect(screen.getByText('Menu sign out').closest('.workspace_lock_scope')).toHaveAttribute('inert');
    unmount();
    render(<Harness initiallyLocked={false} />);
    expect(screen.getByText('Menu sign out').closest('.workspace_lock_scope')).not.toHaveAttribute('inert');
  });
});

// Coverage D gap 8 (2026-12-26): a Source window's notice never shows a raw code.
describe('Source window notices', () => {
  afterEach(() => { workspace.windows = []; });
  it('a code is not a title, nor the message', () => {
    const handlers = {};
    workspace.windows = [{ id: 'w1', type: 'source', sourceSessionId: '1_9' }];
    Object.assign(session, { socket: { on: (name, handler) => { handlers[name] = handler; }, off: vi.fn(), emit: vi.fn(), connected: true } });
    render(<Harness initiallyLocked={false} />);
    act(() => handlers.notification({ session_id: '1_9', code: 'xyz_refresh_failed' }));
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Service Notice', message: 'The Service sent a notice about this session.' }));
    act(() => handlers.notification({ session_id: '1_9', code: 'xyz', title: 'Data refreshed', message: 'The source was read again.' }));
    expect(notify).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'Data refreshed', message: 'The source was read again.' }));
  });
});
