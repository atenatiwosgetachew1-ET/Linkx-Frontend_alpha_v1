// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import ActivityLogPanel from './ActivityLogPanel.jsx';

vi.mock('../../../services/configurationApi.js', () => ({
  fetchCleanupAudit: vi.fn(async () => ({
    items: [
      { id: 1, created_at: '2026-11-20T10:00:00Z', session_id: 's1', cleanup_type: 'window', status: 'succeeded', artifacts: { deleted_count: 3, count: 3 } },
      { id: 2, created_at: '2026-11-20T11:00:00Z', session_id: 's2', cleanup_type: 'run', status: 'failed', artifacts: { deleted_count: 1, count: 4 }, error_message: 'boom' },
    ],
    total: 42,
    limit: 20,
    offset: 0,
  })),
  requestSessionCleanup: vi.fn(async () => ({ cleanup_type: 'session', status: 'previewed', dry_run: true })),
}));

afterEach(cleanup);

const renderPanel = (props = {}) => render(
  <NotificationProvider>
    <ActivityLogPanel apiFetch={vi.fn()} canManage defaultSessionId="s1" {...props} />
  </NotificationProvider>,
);

describe('Configuration · Activity log', () => {
  it('sums the log up in the header and lists it with status tags and paging', async () => {
    renderPanel();
    // The Linkx load screen stands in for the table until the log arrives.
    expect(screen.getByRole('status')).toHaveTextContent('Loading cleanup activity…');
    const table = await screen.findByRole('table', { name: 'Cleanup activity' });
    expect(within(table).getByText('succeeded')).toHaveClass('is-ok');
    expect(within(table).getByText('failed')).toHaveClass('is-bad');
    const figures = screen.getByLabelText('Cleanup figures');
    expect(within(figures).getByText('42')).toBeInTheDocument();
    expect(within(figures).getByText('4')).toBeInTheDocument(); // artifacts removed on this page
    const log = screen.getByRole('region', { name: 'Cleanup activity' });
    expect(log).toHaveTextContent('1–2 of 42');
    expect(within(log).getByRole('button', { name: 'Prev' })).toBeDisabled();
    expect(within(log).getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('previews a cleanup and shows what came back', async () => {
    renderPanel();
    const form = screen.getByRole('region', { name: 'Manual cleanup' });
    expect(within(form).getByLabelText(/Session ID/)).toHaveValue('s1');
    expect(within(form).getByRole('switch', { name: /Preserve session configuration/ })).toBeChecked();
    await userEvent.click(within(form).getByRole('button', { name: 'Preview cleanup' }));
    expect(await within(form).findByRole('status')).toHaveTextContent('Preview queued: what it would remove shows in its entry under Cleanup activity once it has run (Refresh).');
    expect(within(form).getByLabelText('Cleanup result')).toHaveTextContent('previewed');
  });

  it('explains itself without users:manage', () => {
    renderPanel({ canManage: false });
    expect(screen.getByText('Requires users:manage')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});

// configuration-C gaps 12, 19-22, 25 (2026-12-25).
describe('Configuration · Activity log: said, not silently changed', () => {
  it('pages through the applied filters, not those typed since', async () => {
    const { fetchCleanupAudit } = await import('../../../services/configurationApi.js');
    fetchCleanupAudit.mockClear();
    renderPanel();
    const log = await screen.findByRole('region', { name: 'Cleanup activity' });
    await screen.findByRole('table', { name: 'Cleanup activity' });
    await userEvent.type(within(log).getAllByRole('textbox')[0], 'typed');
    await userEvent.click(within(log).getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(fetchCleanupAudit).toHaveBeenCalledTimes(2));
    expect(fetchCleanupAudit.mock.calls[1][1]).toMatchObject({ offset: 20, sessionId: '' });
  });

  it('says a Limit outside 1 to 100 instead of changing it', async () => {
    const { fetchCleanupAudit } = await import('../../../services/configurationApi.js');
    renderPanel();
    const log = await screen.findByRole('region', { name: 'Cleanup activity' });
    await screen.findByRole('table', { name: 'Cleanup activity' });
    fetchCleanupAudit.mockClear();
    const limit = within(log).getByRole('spinbutton');
    await userEvent.clear(limit);
    await userEvent.type(limit, '500');
    await userEvent.click(within(log).getByRole('button', { name: 'Refresh' }));
    expect(within(log).getByRole('alert')).toHaveTextContent('Limit: a whole number from 1 to 100.');
    expect(limit).toHaveValue(500);
    expect(fetchCleanupAudit).not.toHaveBeenCalled();
  });

  it('refuses a Session ID with other characters, under the form', async () => {
    const { requestSessionCleanup } = await import('../../../services/configurationApi.js');
    requestSessionCleanup.mockClear();
    renderPanel({ defaultSessionId: '1 815/493' });
    const form = screen.getByRole('region', { name: 'Manual cleanup' });
    await userEvent.click(within(form).getByRole('button', { name: 'Preview cleanup' }));
    expect(within(form).getByRole('alert')).toHaveTextContent('Session ID: only letters, digits and _ . : - are accepted.');
    expect(requestSessionCleanup).not.toHaveBeenCalled();
  });

  it('words a refusal and lists the artifacts a preview reports', async () => {
    const { requestSessionCleanup } = await import('../../../services/configurationApi.js');
    requestSessionCleanup.mockRejectedValueOnce(Object.assign(new Error('validation_error'), { status: 400, data: { message: 'validation_error' } }));
    renderPanel();
    const form = screen.getByRole('region', { name: 'Manual cleanup' });
    await userEvent.click(within(form).getByRole('button', { name: 'Preview cleanup' }));
    expect(await within(form).findByRole('alert')).toHaveTextContent('Cleanup request failed.');
    requestSessionCleanup.mockResolvedValueOnce({ cleanup_type: 'session', status: 'previewed', dry_run: true, artifacts: { count: 2, items: [{ kind: 'dataframe', name: 'df_demo_1' }, { kind: 'graph', name: 'graph_demo_1' }] } });
    await userEvent.click(within(form).getByRole('button', { name: 'Preview cleanup' }));
    const list = await within(form).findByRole('list', { name: 'Artifacts it would remove' });
    expect(list).toHaveTextContent('dataframe · df_demo_1');
    expect(within(form).getByLabelText('Cleanup result')).toHaveTextContent('Artifacts2');
  });
});
