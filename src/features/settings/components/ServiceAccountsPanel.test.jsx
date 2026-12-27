// @vitest-environment jsdom
// Settings ▸ Service Accounts: the gaps fixed on 2026-12-25 (settings-C,
// part 1): deactivating asks first, the permissions offered follow what the
// account may give, typed tokens and the new secret are not kept longer than
// needed, Copy says only what happened, and errors are the app's wording.
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import ServiceAccountsPanel from './ServiceAccountsPanel.jsx';
import { AuthContext } from '../../../auth/authContext.js';
import { loadPermissionCatalog, resetPermissionCatalog } from '../../../auth/permissions.js';

const setPermissionCatalog = async (keys) => {
  resetPermissionCatalog();
  await loadPermissionCatalog(async () => ({ results: keys.map((key) => ({ key })) }));
};

afterEach(() => { cleanup(); resetPermissionCatalog(); });

const ACCOUNTS = [
  { id: 2, client_id: 'pipeline', is_active: true, permissions: ['graph:read', 'users:manage'], config: { registered_domains: ['cdr'], domains: { cdr: { storage_host: 'h', auth_token_set: true } } } },
];
const makeFetch = (overrides = {}) => vi.fn(async (url, options = {}) => {
  const method = options.method || 'GET';
  const key = `${method} ${url}`;
  if (overrides[key]) return overrides[key](options);
  if (url === '/auth/admin/service-accounts' && method === 'GET') return ACCOUNTS;
  if (url.startsWith('/auth/admin/service-accounts')) return { message: 'success' };
  return { domains: [] };
});
const withAuth = (ui, { permissions = ['users:manage', 'graph:read'], user = { username: 'demo.admin' } } = {}) => (
  <AuthContext.Provider value={{ user, hasPermission: (permission) => permissions.includes(permission) }}>{ui}</AuthContext.Provider>
);
const openExisting = async () => {
  await userEvent.click(screen.getByRole('button', { name: /Existing service accounts/ }));
  return screen.findByRole('dialog', { name: 'Existing service accounts' });
};

describe('Service accounts: deactivating asks first (G1)', () => {
  it('the card switch: off asks, and nothing is saved when declined', async () => {
    const apiFetch = makeFetch();
    const requestConfirmation = vi.fn(async () => false);
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={requestConfirmation} />)}</div>);
    const dialog = await openExisting();
    await userEvent.click(await within(dialog).findByRole('switch', { name: 'Deactivate pipeline' }));
    expect(requestConfirmation).toHaveBeenCalledWith(expect.objectContaining({ title: 'Deactivate service account', confirmText: 'Deactivate' }));
    expect(apiFetch.mock.calls.some(([, options]) => options?.method === 'PATCH')).toBe(false);
  });

  it('the form: Update with Active off asks first', async () => {
    const apiFetch = makeFetch();
    const requestConfirmation = vi.fn(async () => true);
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={requestConfirmation} />)}</div>);
    const dialog = await openExisting();
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Edit pipeline' }));
    const form = screen.getByRole('dialog', { name: 'Modify Service Account' });
    await userEvent.click(within(form).getByRole('switch', { name: 'Active' }));
    await userEvent.click(within(form).getByRole('button', { name: 'Update' }));
    expect(requestConfirmation).toHaveBeenCalledWith(expect.objectContaining({ title: 'Deactivate service account' }));
    const patch = apiFetch.mock.calls.find(([, options]) => options?.method === 'PATCH');
    expect(patch[1].body.is_active).toBe(false);
    // users:manage, which this admin may not give, stays as saved.
    expect(patch[1].body.permissions).toEqual(expect.arrayContaining(['graph:read', 'users:manage']));
  });
});

describe('Service accounts: the permissions offered (G3)', () => {
  it('hides users:manage and superuser:manage without superuser:manage, and what the account does not hold', async () => {
    await setPermissionCatalog(['graph:read', 'users:manage', 'superuser:manage', 'alerts:ingest', 'config:write']);
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={makeFetch()} canManageUsers requestConfirmation={vi.fn()} />)}</div>);
    await userEvent.click(screen.getByRole('button', { name: /Create service account/ }));
    const form = screen.getByRole('dialog', { name: 'Create service account' });
    await userEvent.click(within(form).getByRole('button', { name: /Permissions/ }));
    const picker = screen.getByRole('dialog', { name: 'Permissions' });
    expect(within(picker).getByRole('switch', { name: 'graph:read' })).toBeInTheDocument();
    expect(within(picker).getByRole('switch', { name: 'alerts:ingest' })).toBeInTheDocument();
    expect(within(picker).queryByRole('switch', { name: 'users:manage' })).not.toBeInTheDocument();
    expect(within(picker).queryByRole('switch', { name: 'superuser:manage' })).not.toBeInTheDocument();
    expect(within(picker).queryByRole('switch', { name: 'config:write' })).not.toBeInTheDocument();
  });

  it('a superuser is offered users:manage', async () => {
    await setPermissionCatalog(['graph:read', 'users:manage', 'superuser:manage']);
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={makeFetch()} canManageUsers requestConfirmation={vi.fn()} />, { permissions: ['users:manage', 'superuser:manage', 'graph:read'] })}</div>);
    await userEvent.click(screen.getByRole('button', { name: /Create service account/ }));
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Create service account' })).getByRole('button', { name: /Permissions/ }));
    expect(within(screen.getByRole('dialog', { name: 'Permissions' })).getByRole('switch', { name: 'users:manage' })).toBeInTheDocument();
  });
});

describe('Service accounts: secrets kept no longer than needed (G8, G9, G10)', () => {
  it('a typed storage token is dropped when the form closes without saving', async () => {
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={makeFetch()} canManageUsers requestConfirmation={vi.fn()} />)}</div>);
    const dialog = await openExisting();
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Edit pipeline' }));
    let form = screen.getByRole('dialog', { name: 'Modify Service Account' });
    await userEvent.click(within(form).getByRole('button', { name: 'Next' }));
    await userEvent.type(within(form).getByLabelText('Auth token'), 'typed-token');
    expect(within(form).getByLabelText('Auth token')).toHaveValue('typed-token');
    await userEvent.click(within(form).getByRole('button', { name: 'Close' }));
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Existing service accounts' })).getByRole('button', { name: 'Edit pipeline' }));
    form = screen.getByRole('dialog', { name: 'Modify Service Account' });
    await userEvent.click(within(form).getByRole('button', { name: 'Next' }));
    expect(within(form).getByLabelText('Auth token')).toHaveValue('');
  });

  it('Copy says so when the clipboard fails; the secret goes when the user changes', async () => {
    const apiFetch = makeFetch({ 'POST /auth/admin/service-accounts/2/rotate-secret': () => ({ client_secret: 'DEMO-ROTATED' }) });
    const writeText = vi.fn(async () => { throw new Error('denied'); });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const ui = (user) => <div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={vi.fn(async () => true)} />, { user })}</div>;
    const { rerender } = render(ui({ username: 'demo.admin' }));
    const dialog = await openExisting();
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Rotate secret of pipeline' }));
    expect((await screen.findAllByText('DEMO-ROTATED')).length).toBeGreaterThan(0);
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Existing service accounts' })).getByRole('button', { name: 'Copy' }));
    expect(await screen.findByText('Could not copy: select the secret and copy it by hand.')).toBeInTheDocument();
    expect(screen.queryByText('✓ Copied')).not.toBeInTheDocument();
    rerender(ui(null));
    await waitFor(() => expect(screen.queryByText('DEMO-ROTATED')).not.toBeInTheDocument());
  });
});

describe('Service accounts: the secret belongs to its account (2026-12-26)', () => {
  it('names its account, and goes when that account is switched off; a system account has no switch', async () => {
    const accounts = [...ACCOUNTS, { id: 1, client_id: 'engine', is_system: true, is_active: true, permissions: [], config: {} }];
    const apiFetch = makeFetch({
      'GET /auth/admin/service-accounts': () => accounts,
      'POST /auth/admin/service-accounts/2/rotate-secret': () => ({ client_secret: 'DEMO-ROTATED' }),
    });
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={vi.fn(async () => true)} />)}</div>);
    const dialog = await openExisting();
    expect(within(dialog).queryByRole('switch', { name: /engine/ })).not.toBeInTheDocument();
    expect(within(dialog).getByText('Always on')).toBeInTheDocument();
    await userEvent.click(await within(dialog).findByRole('button', { name: 'Rotate secret of pipeline' }));
    expect((await screen.findAllByText('DEMO-ROTATED')).length).toBeGreaterThan(0);
    expect(within(dialog).getByText('New client secret', { exact: false })).toHaveTextContent('New client secret for pipeline');
    await userEvent.click(within(dialog).getByRole('switch', { name: 'Deactivate pipeline' }));
    await waitFor(() => expect(screen.queryByText('DEMO-ROTATED')).not.toBeInTheDocument());
  });
});

describe('Service accounts: the app’s wording (G4, G6)', () => {
  it('a failed load shows no raw error text; a duplicate client ID is worded as such', async () => {
    const failing = vi.fn(async (url) => {
      if (url === '/auth/admin/service-accounts') throw Object.assign(new Error('TypeError: x is undefined at line 3'), { status: 500 });
      return { domains: [] };
    });
    render(withAuth(<ServiceAccountsPanel apiFetch={failing} canManageUsers requestConfirmation={vi.fn()} />));
    expect(await screen.findByText('Failed to load service accounts.')).toBeInTheDocument();
    expect(screen.queryByText(/TypeError/)).not.toBeInTheDocument();
    cleanup();

    const apiFetch = makeFetch({ 'POST /auth/admin/service-accounts': () => { throw Object.assign(new Error('conflict'), { status: 409, data: { message: 'conflict' } }); } });
    render(<div className="settings_window_workspace">{withAuth(<ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={vi.fn()} />)}</div>);
    await userEvent.click(screen.getByRole('button', { name: /Create service account/ }));
    const form = screen.getByRole('dialog', { name: 'Create service account' });
    await userEvent.type(within(form).getByLabelText(/^Client ID/), 'pipeline');
    await userEvent.click(within(form).getByRole('button', { name: 'Next' }));
    await userEvent.click(within(form).getByRole('button', { name: /^Create/ }));
    expect(await within(form).findByText('That client ID is already taken.')).toBeInTheDocument();
  });
});
