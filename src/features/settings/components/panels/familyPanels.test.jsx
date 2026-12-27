// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { IntegrationPanel } from './IntegrationPanel.jsx';
import { PreferencesPanel } from './PreferencesPanel.jsx';
import ServiceAccountsPanel from '../ServiceAccountsPanel.jsx';
import { normalizeIdleSettings } from '../../../../shared/session/idlePolicy.js';
import { readPersonalIdle } from '../../../../shared/session/personalIdle.js';
import { NotificationProvider } from '../../../../shared/notifications/NotificationContext.jsx';

vi.mock('../theme/ThemeStudio.jsx', () => ({ LiveThemeCustomizerStudio: () => null }));

afterEach(cleanup);

describe('settings pages of the Vigilance family', () => {
  it('Preferences: every option is a switch and the header counts them', async () => {
    const setAnimations = vi.fn();
    render(<NotificationProvider><PreferencesPanel areBackgroundAnimationsEnabled={false} setBackgroundAnimationsEnabled={setAnimations} /></NotificationProvider>);
    expect(screen.getByRole('heading', { name: 'Workspace behaviour' })).toBeInTheDocument();
    const options = within(screen.getByRole('group', { name: 'Preferences' })).getAllByRole('switch');
    expect(options).toHaveLength(4);
    await userEvent.click(screen.getByRole('switch', { name: /Enable background animations/ }));
    expect(setAnimations).toHaveBeenCalledWith(true);
    // Turning it off asks first (settings-A G6).
    const remember = screen.getByRole('switch', { name: /Remember window layout/ });
    if (!remember.checked) await userEvent.click(remember);
    expect(remember).toBeChecked();
    await userEvent.click(remember);
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Keep it' }));
    expect(remember).toBeChecked();
    await userEvent.click(remember);
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Forget it' }));
    expect(remember).not.toBeChecked();
    await userEvent.click(remember);
    expect(remember).toBeChecked();
  });

  it('Integration: the contract notes, and no link to a document that is not shipped (G14)', () => {
    render(<IntegrationPanel />);
    const notes = screen.getByLabelText('Contract notes');
    expect(within(notes).getByText('Socket auth').nextSibling).toHaveTextContent('io(API_URL, auth token)');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('Service accounts: the header figures follow the loaded accounts', async () => {
    const apiFetch = vi.fn(async (url) => (url.startsWith('/auth/admin/service-accounts')
      ? [
        { id: 1, client_id: 'engine', is_system: true, is_active: true, permissions: [], config: { registered_domains: ['banking'], domains: { banking: {} } } },
        { id: 2, client_id: 'pipeline', is_active: false, permissions: ['graph:read'] },
      ]
      : { domains: [] }));
    render(<ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={vi.fn()} />);
    const figures = screen.getByLabelText('Service account figures');
    expect(await within(figures).findByText('1 inactive')).toBeInTheDocument();
    expect(within(figures).getByText('Accounts').nextSibling).toHaveTextContent('2');
    expect(within(figures).getByText('System').nextSibling).toHaveTextContent('1');
    expect(within(figures).getByText('Domains').nextSibling).toHaveTextContent('1');
    // The page offers two actions; the accounts are listed in a popup.
    expect(screen.getByRole('button', { name: /Create service account/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Existing service accounts/ }));
    const list = within(screen.getByRole('dialog', { name: 'Existing service accounts' })).getByRole('list', { name: 'Service accounts' });
    expect(within(list).getByText('pipeline')).toBeInTheDocument();
    expect(within(list).getByRole('switch', { name: 'Activate pipeline' })).not.toBeChecked();
    // Edit: the form, filled with the account, its client ID locked.
    await userEvent.click(within(list).getByRole('button', { name: 'Edit pipeline' }));
    const modify = screen.getByRole('dialog', { name: 'Modify Service Account' });
    expect(within(modify).getByLabelText(/^Client ID/)).toBeDisabled();
    expect(within(modify).getByLabelText(/^Client ID/)).toHaveValue('pipeline');
    // Closing it goes back to the list.
    await userEvent.click(within(modify).getByRole('button', { name: 'Close' }));
    expect(screen.getByRole('dialog', { name: 'Existing service accounts' })).toBeInTheDocument();
  });

  it('Service accounts: says so without the permission', () => {
    render(<ServiceAccountsPanel apiFetch={vi.fn()} canManageUsers={false} requestConfirmation={vi.fn()} />);
    expect(screen.getByText('You need users:manage to manage service accounts.')).toBeInTheDocument();
  });

  it('Service accounts: the Service makes and rotates the secret, shown once (B-3, B-9)', async () => {
    const calls = [];
    const apiFetch = vi.fn(async (url, options = {}) => {
      calls.push([url, options.method || 'GET', options.body]);
      if (url.endsWith('/rotate-secret')) return { client_secret: 'ROTATED-SECRET' };
      if (url === '/auth/admin/service-accounts' && options.method === 'POST') return { client_secret: 'MADE-SECRET' };
      return url.startsWith('/auth/admin/service-accounts') ? [{ id: 2, client_id: 'pipeline', is_active: true, permissions: [] }] : { domains: [] };
    });
    render(<div className="settings_window_workspace"><ServiceAccountsPanel apiFetch={apiFetch} canManageUsers requestConfirmation={vi.fn(async () => true)} /></div>);
    await userEvent.click(screen.getByRole('button', { name: /Create service account/ }));
    const dialog = screen.getByRole('dialog', { name: 'Create service account' });
    expect(within(dialog).queryByLabelText(/Client secret/)).not.toBeInTheDocument();
    await userEvent.type(within(dialog).getByLabelText(/^Client ID/), 'newclient');
    while (within(dialog).queryByRole('button', { name: 'Next' })) await userEvent.click(within(dialog).getByRole('button', { name: 'Next' }));
    await userEvent.click(within(dialog).getByRole('button', { name: /^Create/ }));
    expect(await screen.findByText('MADE-SECRET')).toBeInTheDocument();
    expect(calls.find(([, method]) => method === 'POST')[2]).not.toHaveProperty('client_secret');
    await userEvent.click(screen.getByRole('button', { name: /Existing service accounts/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Rotate secret of pipeline' }));
    expect((await screen.findAllByText('ROTATED-SECRET')).length).toBeGreaterThan(0);
    expect(calls.some(([url, method]) => url === '/auth/admin/service-accounts/2/rotate-secret' && method === 'POST')).toBe(true);
    expect(calls.some(([, method]) => method === 'PUT')).toBe(false);
  });
});

describe('Preferences · Inactivity (2026-11-29)', () => {
  it('a user sets their own lock time, at most the organisation’s, and can go back to it', async () => {
    localStorage.clear();
    const policy = normalizeIdleSettings({ warningMs: 14 * 60000, lockMs: 15 * 60000, timeoutMs: 60 * 60000 });
    render(<NotificationProvider><PreferencesPanel areBackgroundAnimationsEnabled setBackgroundAnimationsEnabled={() => {}} idlePolicy={policy} owner="1|ana" /></NotificationProvider>);
    const lock = screen.getByLabelText('Lock after (min)');
    expect(lock).toHaveValue(15);
    await userEvent.clear(lock);
    await userEvent.type(lock, '90{Enter}');
    expect(readPersonalIdle('1|ana')).toEqual({ lockMs: 15 * 60000 });
    await userEvent.clear(lock);
    await userEvent.type(lock, '5{Enter}');
    expect(screen.getByLabelText('Lock after (min)')).toHaveValue(5);
    // A blank field is not saved as the smallest time: it says why (G8).
    await userEvent.clear(lock);
    await userEvent.tab();
    expect(readPersonalIdle('1|ana')).toEqual({ lockMs: 5 * 60000 });
    expect(screen.getByRole('alert')).toHaveTextContent('Not saved: type a number of minutes, from 1 to 15.');
    // Going back to the organisation's asks first (G9).
    await userEvent.click(screen.getByRole('button', { name: 'Use the organisation’s' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Keep mine' }));
    expect(readPersonalIdle('1|ana')).toEqual({ lockMs: 5 * 60000 });
    await userEvent.click(screen.getByRole('button', { name: 'Use the organisation’s' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Use them' }));
    expect(readPersonalIdle('1|ana')).toBeNull();
    expect(screen.getByLabelText('Lock after (min)')).toHaveValue(15);
  });

  it('says "this browser" for the shared account’s times (G11)', () => {
    const policy = normalizeIdleSettings({ warningMs: 14 * 60000, lockMs: 15 * 60000, timeoutMs: 60 * 60000 });
    render(<NotificationProvider><PreferencesPanel areBackgroundAnimationsEnabled setBackgroundAnimationsEnabled={() => {}} idlePolicy={policy} owner="1|auto" sharedAccount /></NotificationProvider>);
    expect(screen.getByLabelText('Preference figures')).toHaveTextContent('inactivity times: this browser');
  });
});
