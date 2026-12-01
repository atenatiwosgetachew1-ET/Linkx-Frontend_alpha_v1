// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { UsersPanel } from './UsersPanel.jsx';
import { resetDomainRegistry } from '../../../../shared/domains/domainRegistry.js';

afterEach(cleanup);

const USERS = [
  { id: 1, username: 'ana', display_name: 'Ana Lyst', roles: ['analyst'], permissions: ['graph:read'], is_active: true },
  { id: 2, username: 'vic', display_name: 'Vic Viewer', roles: ['viewer'], permissions: [], is_active: false },
];

const RULES = { roles: { permissions: { viewer: ['graph:read', 'session:read'], analyst: ['graph:read', 'graph:create'] } } };
const renderUsers = ({ users = USERS, actor = { id: 9, username: 'boss' }, rules = RULES } = {}) => {
  const apiFetch = vi.fn(async (url, options) => {
    if (url === '/auth/admin/user-rules') return rules;
    return options?.method === 'POST' ? { id: 3 } : users;
  });
  render(
    <div className="settings_window_workspace">
      <UsersPanel apiFetch={apiFetch} canManageUsers canManageSuperusers={false} currentActor={actor} onNotice={vi.fn()} requestConfirmation={vi.fn()} />
    </div>,
  );
  return { apiFetch };
};

describe('UsersPanel', () => {
  it('offers the two actions side by side, each opening a popup', async () => {
    const { apiFetch } = renderUsers();
    const create = screen.getByRole('button', { name: /Create user/ });
    const existing = screen.getByRole('button', { name: /Existing users/ });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(create);
    const createDialog = screen.getByRole('dialog', { name: 'Create user' });
    expect(within(createDialog).getByLabelText(/^Username/)).toBeInTheDocument();
    expect(within(createDialog).getByRole('button', { name: 'Next' })).toBeInTheDocument();
    await userEvent.click(within(createDialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(existing);
    const usersDialog = screen.getByRole('dialog', { name: 'Existing users' });
    // The list only: one card per account, a search and a status filter.
    const list = await within(usersDialog).findByRole('list', { name: 'Users' });
    const names = () => within(list).getAllByRole('listitem').map((row) => row.querySelector('strong').textContent);
    expect(names()).toEqual(expect.arrayContaining(['ana', 'vic']));
    expect(within(usersDialog).queryByRole('region', { name: 'User details' })).not.toBeInTheDocument();
    await userEvent.click(within(usersDialog).getByRole('radio', { name: 'Inactive' }));
    expect(names()).toEqual(['vic']);
    // Each card has two actions: the active / inactive switch and Edit.
    expect(within(list).getByRole('switch', { name: 'Activate vic' })).not.toBeChecked();
    // Edit: the Create user form, filled with the account, as Modify User.
    await userEvent.click(within(list).getByRole('button', { name: 'Edit vic' }));
    let modify = screen.getByRole('dialog', { name: 'Modify User' });
    expect(within(modify).getByLabelText(/^Username/)).toBeDisabled();
    expect(within(modify).getByLabelText(/^Username/)).toHaveValue('vic');
    expect(within(modify).getByLabelText(/^Display name/)).toHaveValue('Vic Viewer');
    // Cancel returns to Existing users as it was left (still filtered).
    await userEvent.click(within(modify).getByRole('button', { name: 'Cancel' }));
    let back = screen.getByRole('dialog', { name: 'Existing users' });
    expect(within(back).getByRole('radio', { name: 'Inactive' })).toBeChecked();
    expect(within(within(back).getByRole('list', { name: 'Users' })).getAllByRole('listitem')).toHaveLength(1);
    // An update is saved without a new password, and returns there too.
    await userEvent.click(within(back).getByRole('button', { name: 'Edit vic' }));
    modify = screen.getByRole('dialog', { name: 'Modify User' });
    await userEvent.type(within(modify).getByLabelText(/^Display name/), ' II');
    await userEvent.click(within(modify).getByRole('button', { name: 'Update user' }));
    const patch = apiFetch.mock.calls.find(([, options]) => options?.method === 'PATCH');
    expect(patch[0]).toBe('/auth/admin/users/2');
    expect(patch[1].body).toEqual({ display_name: 'Vic Viewer II', roles: ['viewer'], is_active: false });
    back = await screen.findByRole('dialog', { name: 'Existing users' });
    expect(within(back).getByRole('radio', { name: 'Inactive' })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('creates a user in three steps and closes the popup', async () => {
    const { apiFetch } = renderUsers();
    await userEvent.click(screen.getByRole('button', { name: /Create user/ }));
    const dialog = screen.getByRole('dialog', { name: 'Create user' });
    const next = () => userEvent.click(within(dialog).getByRole('button', { name: 'Next' }));

    // Step 1, the account: Next stops while it is incomplete.
    expect(dialog).toHaveTextContent('Step 1 of 2');
    await next();
    expect(dialog).toHaveTextContent('Step 1 of 2');
    expect(within(dialog).getByText(/Username is required/)).toBeInTheDocument();
    await userEvent.type(within(dialog).getByLabelText(/^Username/), 'newbie');
    await userEvent.type(within(dialog).getByLabelText(/^Password/), 'Str0ng!Passw0rd#2026');
    // The password is typed twice; a mismatch stops Next.
    await userEvent.type(within(dialog).getByLabelText(/^Confirm password/), 'Str0ng!Passw0rd#2027');
    await next();
    expect(dialog).toHaveTextContent('Step 1 of 2');
    expect(dialog).toHaveTextContent('The passwords do not match.');
    await userEvent.clear(within(dialog).getByLabelText(/^Confirm password/));
    await userEvent.type(within(dialog).getByLabelText(/^Confirm password/), 'Str0ng!Passw0rd#2026');
    await next();

    // Step 2, the access level: Analyst by default; without superuser:manage
    // Manager, Admin and Superuser are not offered.
    expect(dialog).toHaveTextContent('Step 2 of 2');
    const levels = within(dialog).getByRole('radiogroup', { name: 'Access level' });
    // Only the levels this account may give (owner's rule 2026-11-29).
    expect(within(levels).getAllByRole('radio').map((radio) => radio.closest('label').querySelector('strong').textContent)).toEqual(['Viewer', 'Analyst']);
    expect(within(levels).getByRole('radio', { name: /Analyst/ })).toBeChecked();
    await userEvent.click(within(levels).getByRole('radio', { name: /Viewer/ }));
    // The level is enough to create the account.
    expect(within(dialog).getByRole('button', { name: 'Create user' })).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: /Privileges/ }));

    // The privileges open in a popup of their own: the role's, as the Service
    // says them, read-only (B-33).
    const privileges = screen.getByRole('dialog', { name: 'Privileges' });
    expect(within(privileges).getByRole('switch', { name: 'graph:read' })).toBeChecked();
    expect(within(privileges).getByRole('switch', { name: 'graph:create' })).not.toBeChecked();
    await userEvent.click(within(privileges).getByRole('switch', { name: 'graph:create' }));
    expect(within(privileges).getByRole('switch', { name: 'graph:create' })).not.toBeChecked();
    await userEvent.click(within(privileges).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog', { name: 'Privileges' })).not.toBeInTheDocument();
    expect(dialog).toHaveTextContent('Step 2 of 2');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Create user' }));
    const post = apiFetch.mock.calls.find(([, options]) => options?.method === 'POST');
    expect(post?.[0]).toBe('/auth/admin/users');
    expect(post[1].body.username).toBe('newbie');
    expect(post[1].body.roles).toEqual(['viewer']);
    expect(post[1].body).not.toHaveProperty('permissions');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('never guesses what a role gives', async () => {
    renderUsers({ rules: {} });
    await userEvent.click(screen.getByRole('button', { name: /Create user/ }));
    const dialog = screen.getByRole('dialog', { name: 'Create user' });
    await userEvent.type(within(dialog).getByLabelText(/^Username/), 'newbie');
    await userEvent.type(within(dialog).getByLabelText(/^Password/), 'Str0ng!Passw0rd#2026');
    await userEvent.type(within(dialog).getByLabelText(/^Confirm password/), 'Str0ng!Passw0rd#2026');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Next' }));
    await userEvent.click(within(dialog).getByRole('button', { name: /Privileges/ }));
    expect(screen.getByRole('dialog', { name: 'Privileges' })).toHaveTextContent('has not said which privileges');
  });

  it('keeps an empty display name empty, and offers no change of an admin without superuser:manage', async () => {
    const users = [
      { id: 5, username: 'nodn', roles: ['analyst'], permissions: [], is_active: true },
      { id: 6, username: 'adm', display_name: 'Ad Min', roles: ['admin'], permissions: [], is_active: true },
    ];
    const { apiFetch } = renderUsers({ users });
    await userEvent.click(screen.getByRole('button', { name: /Existing users/ }));
    const list = await screen.findByRole('list', { name: 'Users' });
    expect(within(list).queryByRole('button', { name: 'Edit adm' })).not.toBeInTheDocument();
    expect(within(list).queryByRole('switch', { name: 'Deactivate adm' })).not.toBeInTheDocument();
    expect(within(list).getByRole('button', { name: 'Edit nodn' })).toBeEnabled();
    await userEvent.click(within(list).getByRole('switch', { name: 'Deactivate nodn' }));
    const patch = apiFetch.mock.calls.find(([, options]) => options?.method === 'PATCH');
    expect(patch[1].body).toEqual({ display_name: '', roles: ['analyst'], is_active: false });
  });

  const openLevel = async (username, options = {}) => {
    const rendered = renderUsers(options);
    await userEvent.click(screen.getByRole('button', { name: /Existing users/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Edit ' + username }));
    const dialog = screen.getByRole('dialog', { name: 'Modify User' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Next' }));
    return { ...rendered, dialog, levels: within(dialog).getByRole('radiogroup', { name: 'Access level' }) };
  };
  const patched = (apiFetch) => apiFetch.mock.calls.find(([, options]) => options?.method === 'PATCH')[1].body;

  it('an existing account’s level can be changed, within what this account may give; its other roles stay', async () => {
    const users = [{ id: 7, username: 'sam', roles: ['viewer', 'auditor'], is_active: true }];
    const { apiFetch, dialog, levels } = await openLevel('sam', { users });
    expect(within(levels).getByRole('radio', { name: /Viewer/ })).toBeChecked();
    expect(within(levels).queryByRole('radio', { name: /Admin/ })).not.toBeInTheDocument();
    await userEvent.click(within(levels).getByRole('radio', { name: /Analyst/ }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Update user' }));
    expect(patched(apiFetch)).toEqual({ display_name: '', roles: ['analyst', 'auditor'], is_active: true });
  });

  it('an unchanged level sends the roles exactly as saved', async () => {
    const users = [{ id: 7, username: 'sam', roles: ['viewer', 'analyst', 'auditor'], is_active: true }];
    const { apiFetch, dialog } = await openLevel('sam', { users });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Update user' }));
    expect(patched(apiFetch).roles).toEqual(['viewer', 'analyst', 'auditor']);
  });

  it('one’s own level cannot be changed', async () => {
    const users = [{ id: 9, username: 'boss', roles: ['analyst'], is_active: true }];
    const { levels } = await openLevel('boss', { users });
    // Only its own level, and that one fixed.
    expect(within(levels).getAllByRole('radio')).toHaveLength(1);
    expect(within(levels).getByRole('radio', { name: /Analyst/ })).toBeChecked();
    expect(within(levels).getByRole('radio', { name: /Analyst/ })).toBeDisabled();
  });
});

describe('domain access (C10)', () => {
  const people = [{ ...USERS[0], domains: null }, { ...USERS[1], domains: ['bank'] }];
  afterEach(() => resetDomainRegistry());
  const open = async (answer, registry = null) => {
    const apiFetch = vi.fn(async (url, options) => {
      if (url === '/auth/admin/user-rules') return RULES;
      if (url === '/domains') {
        if (!registry) throw Object.assign(new Error('not found'), { status: 404 });
        return registry;
      }
      if (String(url).endsWith('/domains')) return options?.method === 'PUT' ? { domains: options.body.domains, unrestricted: false, enforced: true } : answer;
      return people;
    });
    const onNotice = vi.fn();
    render(<div className="settings_window_workspace"><UsersPanel apiFetch={apiFetch} canManageUsers canManageSuperusers={false} currentActor={{ id: 9, username: 'boss' }} onNotice={onNotice} requestConfirmation={vi.fn()} /></div>);
    await userEvent.click(screen.getByRole('button', { name: /Existing users/ }));
    return { apiFetch, onNotice };
  };

  it('shows it in the list and saves the chosen domains, never an empty list', async () => {
    const { apiFetch, onNotice } = await open({ domains: null, unrestricted: true, enforced: true });
    expect(await screen.findByRole('button', { name: 'Domain access of vic' })).toHaveTextContent('1 domain');
    await userEvent.click(screen.getByRole('button', { name: 'Domain access of ana' }));
    const dialog = screen.getByRole('dialog', { name: 'Domain access' });
    const save = within(dialog).getByRole('button', { name: 'Save domains' });
    const all = await within(dialog).findByRole('switch', { name: /All domains/ });
    expect(all).toBeChecked();
    expect(save).toBeDisabled();
    await userEvent.click(all);
    expect(save).toBeDisabled();
    expect(within(dialog).getByRole('alert')).toHaveTextContent('at least one domain');
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Banking' }));
    await userEvent.click(save);
    const put = apiFetch.mock.calls.find(([, options]) => options?.method === 'PUT');
    expect(put[0]).toBe('/auth/admin/users/1/domains');
    expect(put[1].body).toEqual({ domains: ['bank'] });
    expect(onNotice).toHaveBeenCalledWith(expect.objectContaining({ title: 'Domain access saved' }));
    expect(screen.getByRole('button', { name: 'Domain access of ana' })).toHaveTextContent('1 domain');
  });

  it('lists every domain the Service has, those a superuser created too', async () => {
    const registry = { message: 'success', results: [
      { domain_id: 'bank', display_name: 'Bank Transactions', active: true, origin: 'builtin' },
      { domain_id: 'foreign_exchange', display_name: 'Foreign Exchange', active: true, origin: 'created' },
      { domain_id: 'payment_issuer_01', display_name: 'Payment Issuer', active: false, origin: 'created' },
    ] };
    await open({ domains: ['bank'], unrestricted: false, enforced: true }, registry);
    await userEvent.click(await screen.findByRole('button', { name: 'Domain access of ana' }));
    const dialog = screen.getByRole('dialog', { name: 'Domain access' });
    const group = await within(dialog).findByRole('group', { name: 'Domains' });
    await waitFor(() => expect(within(group).getAllByRole('checkbox').map((box) => box.getAttribute('aria-label'))).toEqual(['Bank Transactions', 'Foreign Exchange', 'Payment Issuer']));
    expect(group).toHaveTextContent('Inactive: takes no new work');
  });

  it('is not offered where the Service does not list it', async () => {
    renderUsers();
    await userEvent.click(screen.getByRole('button', { name: /Existing users/ }));
    await screen.findByText('ana');
    expect(screen.queryByRole('button', { name: /Domain access/ })).toBeNull();
  });
});

describe('privileges by hand (B-57)', () => {
  const GRANTS = { enabled: true, grantable: ['batch:upload', 'graph:create', 'alerts:feedback'], reason: { min: 5, max: 200 } };
  const BOSS = { id: 9, username: 'boss', permissions: ['users:manage', 'batch:upload', 'graph:create', 'graph:read'] };
  const openPrivileges = async (username) => {
    await userEvent.click(screen.getByRole('button', { name: /Existing users/ }));
    const list = await within(screen.getByRole('dialog', { name: 'Existing users' })).findByRole('list', { name: 'Users' });
    await userEvent.click(within(list).getByRole('button', { name: `Edit ${username}` }));
    const modify = screen.getByRole('dialog', { name: 'Modify User' });
    await userEvent.click(within(modify).getByRole('button', { name: 'Next' }));
    return modify;
  };

  it('are not offered while the Service does not allow them', async () => {
    renderUsers({ actor: BOSS });
    const modify = await openPrivileges('ana');
    await userEvent.click(within(modify).getByRole('button', { name: /Privileges/ }));
    const popup = screen.getByRole('dialog', { name: 'Privileges' });
    expect(within(popup).queryByLabelText('Privilege to add')).not.toBeInTheDocument();
    expect(within(popup).getByText(/cannot be given one by one/)).toBeInTheDocument();
  });

  it('an addition with its reason is sent as grants, apart from the role', async () => {
    const { apiFetch } = renderUsers({ actor: BOSS, rules: { ...RULES, grants: GRANTS } });
    const modify = await openPrivileges('ana');
    await userEvent.click(within(modify).getByRole('button', { name: /Privileges/ }));
    const popup = screen.getByRole('dialog', { name: 'Privileges' });
    // Only what the actor holds and the Service allows: not alerts:feedback.
    const pick = within(popup).getByLabelText('Privilege to add');
    expect(within(pick).getAllByRole('option').map((option) => option.value)).toEqual(['', 'batch:upload']);
    // graph:create is the role's, and may be taken away.
    expect(within(within(popup).getByLabelText('Privilege to take away')).getAllByRole('option').map((option) => option.value)).toEqual(['', 'graph:create']);
    await userEvent.selectOptions(pick, 'batch:upload');
    await userEvent.click(within(popup).getByRole('button', { name: 'Add' }));
    await userEvent.type(within(popup).getByLabelText('Reason, batch:upload'), 'Case 12 files');
    await userEvent.click(within(popup).getByRole('button', { name: 'Done' }));
    await userEvent.click(within(modify).getByRole('button', { name: 'Update user' }));
    const patch = apiFetch.mock.calls.find(([, options]) => options?.method === 'PATCH');
    expect(patch[1].body).toEqual({
      display_name: 'Ana Lyst',
      roles: ['analyst'],
      is_active: true,
      grants: { added: [{ permission: 'batch:upload', reason: 'Case 12 files', expires_at: null }], removed: [] },
    });
  });

  it('each card folds from its head; History starts folded', async () => {
    renderUsers({ actor: BOSS, rules: { ...RULES, grants: { ...GRANTS, history: true } } });
    const modify = await openPrivileges('ana');
    await userEvent.click(within(modify).getByRole('button', { name: /Privileges/ }));
    const popup = screen.getByRole('dialog', { name: 'Privileges' });
    const added = within(popup).getByRole('region', { name: 'Added for this account' });
    const head = within(added).getByRole('button', { name: /Added for this account/ });
    expect(head).toHaveAttribute('aria-expanded', 'true');
    expect(within(added).getByLabelText('Privilege to add')).toBeInTheDocument();
    await userEvent.click(head);
    expect(head).toHaveAttribute('aria-expanded', 'false');
    expect(within(added).queryByLabelText('Privilege to add')).not.toBeInTheDocument();
  });

  it('a new entry without a reason is not sent', async () => {
    const { apiFetch } = renderUsers({ actor: BOSS, rules: { ...RULES, grants: GRANTS } });
    const modify = await openPrivileges('ana');
    await userEvent.click(within(modify).getByRole('button', { name: /Privileges/ }));
    const popup = screen.getByRole('dialog', { name: 'Privileges' });
    await userEvent.selectOptions(within(popup).getByLabelText('Privilege to take away'), 'graph:create');
    await userEvent.click(within(popup).getByRole('button', { name: 'Take away' }));
    await userEvent.click(within(popup).getByRole('button', { name: 'Done' }));
    await userEvent.click(within(modify).getByRole('button', { name: 'Update user' }));
    expect(apiFetch.mock.calls.some(([, options]) => options?.method === 'PATCH')).toBe(false);
    expect(within(modify).getByText(/graph:create: give a reason of at least 5 characters/)).toBeInTheDocument();
  });

  it('a level change on an account with grants asks to keep or drop them', async () => {
    const users = [{ ...USERS[0], permissions: ['graph:read', 'graph:create', 'batch:upload'], grants: { added: [{ permission: 'batch:upload', reason: 'Case 12 files' }], removed: [] } }, USERS[1]];
    const { apiFetch } = renderUsers({ users, actor: BOSS, rules: { ...RULES, grants: GRANTS } });
    const modify = await openPrivileges('ana');
    await userEvent.click(within(modify).getByRole('radio', { name: /Viewer/ }));
    await userEvent.click(within(modify).getByRole('button', { name: 'Update user' }));
    expect(apiFetch.mock.calls.some(([, options]) => options?.method === 'PATCH')).toBe(false);
    expect(within(modify).getByText(/choose to keep or drop them/)).toBeInTheDocument();
    await userEvent.click(within(modify).getByRole('radio', { name: /Keep them/ }));
    await userEvent.click(within(modify).getByRole('button', { name: 'Update user' }));
    const patch = apiFetch.mock.calls.find(([, options]) => options?.method === 'PATCH');
    expect(patch[1].body).toEqual({ display_name: 'Ana Lyst', roles: ['viewer'], is_active: true, on_role_change: 'keep' });
  });

  it('the list shows grants, and privileges neither the role nor a grant explains (B-56)', async () => {
    const users = [
      { ...USERS[0], permissions: ['graph:read', 'graph:create', 'config:write'] },
      { ...USERS[1], permissions: ['graph:read', 'session:read', 'batch:upload'], grants: { added: [{ permission: 'batch:upload', reason: 'Case 12 files' }], removed: [] } },
    ];
    renderUsers({ users, actor: BOSS });
    await userEvent.click(screen.getByRole('button', { name: /Existing users/ }));
    const list = await within(screen.getByRole('dialog', { name: 'Existing users' })).findByRole('list', { name: 'Users' });
    const [ana, vic] = within(list).getAllByRole('listitem').filter((row) => ['ana', 'vic'].includes(row.querySelector('strong').textContent));
    expect(within(ana).getByRole('note')).toHaveTextContent('1 not from its level');
    expect(within(ana).getByRole('note')).toHaveAttribute('title', expect.stringContaining('config:write'));
    expect(within(vic).queryByRole('note')).not.toBeInTheDocument();
    expect(within(vic).getByText('+ batch:upload')).toBeInTheDocument();
  });
});
