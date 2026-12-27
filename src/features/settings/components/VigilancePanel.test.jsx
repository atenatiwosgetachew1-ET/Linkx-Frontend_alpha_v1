// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import VigilancePanel from './VigilancePanel.jsx';

afterEach(cleanup);

const health = (checkpoint = {}) => ({
  success: true,
  checkpoint: { feed_name: 'BDR Transactions', last_window_end: '2026-11-20 08:00:00', total_graph_analyzed: 12500, status: 'active', is_paused: false, ...checkpoint },
  recent_runs: [
    { run_id: 'r1', window_start: '2026-11-20 07:00:00', window_end: '2026-11-20 07:30:00', duration_ms: 1200, records_count: 40, status: 'success' },
    { run_id: 'r2', window_start: '2026-11-20 07:30:00', window_end: '2026-11-20 08:00:00', duration_ms: 800, records_count: 10, status: 'failed', error_message: 'Boom' },
    { run_id: 'r3', window_start: '2026-11-20 08:00:00', window_end: '2026-11-20 08:30:00', duration_ms: null, records_count: 0, status: 'running' },
  ],
});

const renderPanel = (props = {}, payload = health()) => {
  const apiFetch = vi.fn(async (url, options) => (options?.method === 'POST' ? { success: true } : payload));
  const onOpenFindings = vi.fn();
  const notify = vi.fn();
  const requestConfirmation = vi.fn(async () => true);
  const view = render(<VigilancePanel apiFetch={apiFetch} canManage isCdr={false} notify={notify} onOpenFindings={onOpenFindings} requestConfirmation={requestConfirmation} {...props} />);
  return { apiFetch, onOpenFindings, notify, requestConfirmation, view };
};

describe('VigilancePanel', () => {
  it('shows the engine state, its figures and the audit log', async () => {
    renderPanel();
    expect(await screen.findByRole('heading', { name: 'BDR Transactions' })).toBeInTheDocument();
    expect(screen.getByText('active')).toBeInTheDocument();
    const figures = screen.getByLabelText('Engine figures');
    expect(figures).toHaveTextContent((12500).toLocaleString());
    expect(within(figures).getByText('Succeeded').parentElement).toHaveTextContent('1');
    expect(within(figures).getByText('Failed').parentElement).toHaveTextContent('1');
    expect(within(figures).getByText('Average duration').parentElement).toHaveTextContent((1000).toLocaleString());
    // The running run leads the log.
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('r3');
    expect(rows).toHaveLength(3);
  });

  it('pauses the engine, opens findings and shows a run error', async () => {
    const { apiFetch, onOpenFindings, requestConfirmation } = renderPanel();
    await userEvent.click(await screen.findByRole('switch'));
    // Pausing stops it for everyone: asked first (settings-C G2, 2026-12-25).
    expect(requestConfirmation).toHaveBeenCalledWith(expect.objectContaining({ title: 'Pause Linkx Vigilance', confirmText: 'Pause engine' }));
    expect(apiFetch).toHaveBeenCalledWith('/api/v1/reports/xvigilance/state', { method: 'POST', body: { is_paused: true } });

    await userEvent.click(screen.getByRole('button', { name: 'Show findings' }));
    expect(onOpenFindings).toHaveBeenCalledWith({ tab: 'xvigilance' });

    await userEvent.click(screen.getByRole('button', { name: 'View error' }));
    expect(screen.getByText('Boom')).toBeInTheDocument();
    // Opening the error does not open the run's findings.
    expect(onOpenFindings).toHaveBeenCalledTimes(1);
  });

  it('hides the engine controls without the manage permission', async () => {
    renderPanel({ canManage: false });
    await screen.findByRole('heading', { name: 'BDR Transactions' });
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Re-analyze/ })).not.toBeInTheDocument();
  });
});

describe('findings need Reports (owner’s rule 2026-11-29)', () => {
  it('without the right to open Reports: no Show findings, and runs do not open', async () => {
    renderPanel({ canManage: false, onOpenFindings: null });
    await screen.findByText('r1');
    expect(screen.queryByRole('button', { name: /Show findings/ })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Open findings for run r1')).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });
});

describe('settings-C fixes (2026-12-25)', () => {
  it('a declined pause sends nothing; resuming asks nothing', async () => {
    const declined = vi.fn(async () => false);
    const { apiFetch } = renderPanel({ requestConfirmation: declined });
    await userEvent.click(await screen.findByRole('switch'));
    expect(apiFetch.mock.calls.some(([url]) => url.endsWith('/state'))).toBe(false);
    cleanup();
    const resumed = renderPanel({}, health({ is_paused: true }));
    await userEvent.click(await screen.findByRole('switch'));
    expect(resumed.requestConfirmation).not.toHaveBeenCalled();
    expect(resumed.apiFetch).toHaveBeenCalledWith('/api/v1/reports/xvigilance/state', { method: 'POST', body: { is_paused: false } });
    expect(declined).toHaveBeenCalled();
  });

  it('Settings ▸ Refresh reloads the health at once', async () => {
    const { apiFetch, view } = renderPanel({ refreshSignal: 0 });
    await screen.findByText('r1');
    const before = apiFetch.mock.calls.length;
    view.rerender(<VigilancePanel apiFetch={apiFetch} canManage isCdr={false} notify={vi.fn()} onOpenFindings={vi.fn()} refreshSignal={1} />);
    await waitFor(() => expect(apiFetch.mock.calls.length).toBe(before + 1));
  });

  it('runs open their findings only for an account that may read the reports', async () => {
    renderPanel({ canReadReports: false });
    await screen.findByText('r1');
    expect(screen.queryByLabelText('Open findings for run r1')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show findings/ })).toBeInTheDocument();
    cleanup();
    renderPanel({ canReadReports: true });
    expect(await screen.findByLabelText('Open findings for run r1')).toBeInTheDocument();
  });

  it('a refused switch is worded by the app, not the raw error', async () => {
    const apiFetch = vi.fn(async (url, options) => {
      if (options?.method === 'POST') throw Object.assign(new Error('Traceback (most recent call last)'), { status: 403, data: { code: 'forbidden', permission: 'users:manage' } });
      return health();
    });
    const notify = vi.fn();
    render(<VigilancePanel apiFetch={apiFetch} canManage isCdr={false} notify={notify} onOpenFindings={null} requestConfirmation={async () => true} />);
    await userEvent.click(await screen.findByRole('switch'));
    await waitFor(() => expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Engine state', message: 'Your account lacks the “users:manage” permission.' })));
  });
});
