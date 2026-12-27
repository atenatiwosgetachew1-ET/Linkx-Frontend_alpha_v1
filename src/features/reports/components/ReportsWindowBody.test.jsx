// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { AuthContext } from '../../../auth/authContext.js';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { SessionContext } from '../../../shared/session/sessionContext.js';
import { WorkspaceProvider } from '../../../workspace/state/WorkspaceContext.jsx';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { clearEvidenceGraphs } from '../lib/evidenceGraphs.js';
import ReportsWindowBody from './ReportsWindowBody.jsx';

// The PDF is drawn for real; the logo, portraits and snapshot need a
// browser (no image loading or canvas in jsdom).
vi.mock('../../graph/report/graphReportPdf.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    rasterizeSvg: vi.fn(async () => null),
    loadPortrait: vi.fn(async () => null),
    renderGraphReportPdf: vi.fn((...args) => original.renderGraphReportPdf(...args)),
  };
});
const reportCharts = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../chart/lib/chartReport.js', () => ({
  reportChartCells: vi.fn(async (options) => {
    reportCharts.calls.push(options);
    return { cells: [{ title: 'Degree Centrality', level: 'Node', image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }], skipped: [] };
  }),
}));
vi.mock('../../graph/lib/offscreenSnapshot.js', async (importOriginal) => ({ ...(await importOriginal()), renderOffscreenSnapshot: vi.fn(async () => null) }));
const { renderGraphReportPdf } = await import('../../graph/report/graphReportPdf.js');
const { renderOffscreenSnapshot } = await import('../../graph/lib/offscreenSnapshot.js');

afterEach(() => {
  cleanup();
  clearEvidenceGraphs();
});

const now = new Date().toISOString();
const inRunWindow = '2026-11-14T10:30:00Z'; // inside the Vigilance run below
const REPORTS = {
  parent: [
    { id: 11, report_type: 'STR', source_system: 'core-banking', status: 'new', created_at: now, external_reference_id: 'ALERT-1', payload: '{"entity_id":"ACC-1"}' },
    { id: 12, report_type: 'CTR', source_system: 'cards', status: 'resolved', created_at: now, external_reference_id: 'ALERT-2', payload: '{}' },
  ],
  xvigilance: [
    { id: 21, report_type: 'Vigilance', source_system: 'xvigilance', status: 'completed', created_at: inRunWindow, payload: { fraud_score: 92, score_band: 'fatal', run_id: 'run-7', anomaly_type: 'Fan-out' } },
    { id: 22, report_type: 'Vigilance', source_system: 'xvigilance', status: 'completed', created_at: inRunWindow, payload: { fraud_score: 30, score_band: 'medium', run_id: 'run-8' } },
  ],
  evidence: [
    { id: 31, report_type: 'Evidence', source_system: 'svc-aml', status: 'success', created_at: now, external_reference_id: 'EV-1', payload: { trace_id: 'trace-1', resolved_domain: 'microfinance', fraud_score: 70, score_band: 'high', flagged_rules: ['FUND_FLOW'], score_evidence: { config_version: 'v3', base_score_applied: 40, node_count_bonus: 10, financial_bonus: 20 } } },
  ],
};

const makeApi = ({ forbidden = false } = {}) => vi.fn(async (url) => {
  if (url === '/get_graph') return { results: { graph: { nodes: [{ id: 1 }, { id: 2 }], edges: [{ from: 1, to: 2 }] } } };
  if (forbidden) {
    const error = new Error('Forbidden');
    error.status = 403;
    throw error;
  }
  const tab = /reports\/(\w+)\?/.exec(url)?.[1];
  return { data: REPORTS[tab] || [], count: (REPORTS[tab] || []).length };
});

let workspaceRef;
function Probe() {
  workspaceRef = useWorkspace();
  return null;
}

const renderReports = ({ apiFetch = makeApi(), metadata = {}, domain = 'bank', auth = null } = {}) => {
  const windowItem = { id: 'r1', type: WORKSPACE_WINDOW_TYPES.REPORTS, title: 'Reports', metadata };
  const tree = (
    <NotificationProvider>
      <SessionContext.Provider value={{ apiFetch, configuration: { active_domain: domain } }}>
        <WorkspaceProvider>
          <Probe />
          <ReportsWindowBody windowItem={windowItem} />
        </WorkspaceProvider>
      </SessionContext.Provider>
    </NotificationProvider>
  );
  const utils = render(auth ? <AuthContext.Provider value={auth}>{tree}</AuthContext.Provider> : tree);
  return { ...utils, apiFetch, windowItem };
};

const lastUrl = (apiFetch) => apiFetch.mock.calls.map(([url]) => url).filter((url) => url.startsWith('/api/v1/reports')).at(-1);

describe('ReportsWindowBody', () => {
  it('loads Alert reports first, with the production columns', async () => {
    const { apiFetch } = renderReports();
    expect(await screen.findByText('core-banking')).toBeInTheDocument();
    expect(lastUrl(apiFetch)).toBe('/api/v1/reports/parent?limit=50&offset=0&sort=created_at&order=desc');
    expect(screen.getByRole('tab', { name: 'Alert reports' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('columnheader', { name: 'Fraud score' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Score band' })).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 to 2 of 2')).toBeInTheDocument();
  });

  it('switches tab and shows the scored columns, band filter and dates', async () => {
    const { apiFetch } = renderReports();
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'Service evidence' }));
    expect(await screen.findByText('svc-aml')).toBeInTheDocument();
    expect(lastUrl(apiFetch)).toBe('/api/v1/reports/evidence?limit=50&offset=0&sort=created_at&order=desc');
    expect(screen.getByRole('columnheader', { name: 'Fraud score' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Score band' })).toBeInTheDocument();
    expect(screen.getByLabelText('From date and time')).toBeInTheDocument();
  });

  it('opens a record’s details in a popup over the table, closed with Escape', async () => {
    renderReports();
    await userEvent.click(await screen.findByText('core-banking'));
    const popup = screen.getByRole('dialog', { name: 'STR' });
    expect(popup).toHaveTextContent('Report #11');
    expect(within(popup).getByRole('complementary', { name: 'Report 11' })).toBeInTheDocument();
    // The table is still all there, under it.
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'STR' })).not.toBeInTheDocument();
  });

  it('shows a record’s run settings in a popup from its mark in the table', async () => {
    const base = makeApi();
    const apiFetch = vi.fn(async (url, options) => (/reports\/evidence\?/.test(url)
      ? { data: [{ id: 41, report_type: 'Evidence', source_system: 'svc-aml', status: 'success', created_at: now, payload: {}, settings_used: { domain: 'bank', overridden: true, overridden_by: 'a.kebede', overrides: { dataframe_mapping: { acct_no: 'account' } } } }], count: 1 }
      : base(url, options)));
    renderReports({ apiFetch, metadata: { reportsTab: 'evidence', openSeq: 903 } });
    expect(await screen.findByRole('columnheader', { name: 'Run settings' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Run settings: Own column mapping/ }));
    const popup = screen.getByRole('dialog', { name: 'Run settings' });
    expect(within(popup).getByRole('cell', { name: 'acct_no' })).toBeInTheDocument();
    expect(within(popup).getByRole('cell', { name: 'account' })).toBeInTheDocument();
    expect(popup).toHaveTextContent('a.kebede');
    await userEvent.click(within(popup).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog', { name: 'Run settings' })).not.toBeInTheDocument();
  });

  it('notes on the STR alerts tab only that they use the domain’s settings', async () => {
    const { setAlertsMode, upsertAlert, resetAlerts } = await import('../../alerts/lib/alertStore.js');
    setAlertsMode('mock', { userId: 'u1' });
    act(() => {
      upsertAlert({ id: 'm1', alert_id: 'm1', external_reference_id: 'STR-1', title: 'Alert STR-1', report_type: 'STR', source_system: 'core-banking', mock: true, payload: { subject: 'Alert STR-1' }, intake_status: 'complete', response_status: 'awaiting_analysis', assignee_user_id: 'u1', created_at: '2026-11-19T08:00:00Z' });
    });
    renderReports({ metadata: { reportsTab: 'parent', openSeq: 902 } });
    await screen.findByText('core-banking');
    expect(screen.getByRole('note')).toHaveTextContent('STR alerts use the domain’s settings only.');
    await userEvent.click(screen.getByRole('tab', { name: 'System reports' }));
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    resetAlerts();
  });

  it('no STR policy note over the plain report list (alert service off; 2026-12-25)', async () => {
    renderReports({ metadata: { reportsTab: 'parent', openSeq: 904 } });
    await screen.findByText('core-banking');
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('never shows another tab\'s rows while a tab is loading', async () => {
    let releaseEvidence;
    const base = makeApi();
    const apiFetch = vi.fn((url, options) => (url.includes('/reports/evidence')
      ? new Promise((resolve) => { releaseEvidence = () => resolve(base(url, options)); })
      : base(url, options)));
    renderReports({ apiFetch, metadata: { reportsTab: 'parent', openSeq: 901 } });
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'Service evidence' }));
    expect(screen.queryByText('core-banking')).not.toBeInTheDocument();
    await act(async () => releaseEvidence());
    expect(await screen.findByText('svc-aml')).toBeInTheDocument();
    // Back to Alert reports: its own cached rows, not the evidence ones.
    await userEvent.click(screen.getByRole('tab', { name: 'Alert reports' }));
    expect(screen.getByText('core-banking')).toBeInTheDocument();
    expect(screen.queryByText('svc-aml')).not.toBeInTheDocument();
  });

  // B-63 (live 2026-12-03): the Service searches the whole set; the page is
  // no longer narrowed here.
  it('reloads on server filters, and asks the Service for a search once typing pauses', async () => {
    const { apiFetch } = renderReports();
    await screen.findByText('core-banking');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Status' }), 'resolved');
    await waitFor(() => expect(lastUrl(apiFetch)).toContain('status=resolved'));
    const calls = apiFetch.mock.calls.length;
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search reports' }), 'cards');
    expect(apiFetch.mock.calls.length).toBe(calls); // no request per keystroke
    expect(screen.getByText('core-banking')).toBeInTheDocument(); // the list waits for the Service's answer
    await waitFor(() => expect(lastUrl(apiFetch)).toContain('q=cards'));
    expect(apiFetch.mock.calls.length).toBe(calls + 1);
    expect(lastUrl(apiFetch)).toContain('offset=0');
    expect(screen.queryByText(/\(Filtered\)/)).not.toBeInTheDocument();
  });

  it('sorts from the sort menu', async () => {
    const { apiFetch } = renderReports();
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'System reports' }));
    await screen.findByText('Fan-out');
    await userEvent.click(screen.getByRole('button', { name: 'Sort: Newest first' }));
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Lowest fraud score' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    // The Service sorts, over the whole set (B-63); the rows are shown in
    // the order it answers.
    await waitFor(() => expect(lastUrl(apiFetch)).toContain('sort=fraud_score&order=asc'));
    expect(lastUrl(apiFetch)).toContain('offset=0');
    expect(screen.getByRole('button', { name: 'Sort: Lowest fraud score' })).toBeInTheDocument();
  });

  it('explains a 403 as access denied', async () => {
    renderReports({ apiFetch: makeApi({ forbidden: true }) });
    expect(await screen.findByRole('alert')).toHaveTextContent('Access denied');
  });

  it('opens a Vigilance run: System reports, its window as dates, its rows highlighted', async () => {
    const { apiFetch } = renderReports({
      metadata: { reportsTab: 'xvigilance', vigilanceRun: { window_start: '2026-11-14 10:00:00', window_end: '2026-11-14 11:00:00', run_id: 'run-7' } },
    });
    const row = (await screen.findByText('Fan-out')).closest('tr');
    expect(row).toHaveClass('is-highlighted');
    expect(screen.getByText('92').closest('tr')).toHaveClass('is-highlighted');
    expect(screen.getAllByRole('row').filter((item) => item.classList.contains('is-highlighted'))).toHaveLength(1);
    expect(lastUrl(apiFetch)).toContain('start_date=');
    expect(screen.getByLabelText('From date and time').value).not.toBe('');
  });

  it('shows report details with payload metrics and the CDR wording', async () => {
    renderReports({ domain: 'cdr' });
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'Service evidence' }));
    await userEvent.click(await screen.findByText('svc-aml'));
    const detail = screen.getByRole('complementary', { name: 'Report 31' });
    expect(within(detail).getByText('Flagged rules')).toBeInTheDocument();
    expect(within(detail).getByText('FUND_FLOW')).toBeInTheDocument();
    expect(within(detail).getByText('Volume bonus')).toBeInTheDocument();
    expect(within(detail).getByRole('region', { name: 'Fraud score' })).toHaveTextContent('70');
    // The record's facts are on the overview, under the findings.
    expect(within(detail).getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    expect(within(detail).getByRole('region', { name: 'Record' })).toHaveTextContent('31');
    // The payload has its own section, behind the Payload tab.
    expect(within(detail).queryByLabelText('Payload data', { selector: 'pre' })).not.toBeInTheDocument();
    await userEvent.click(within(detail).getByRole('tab', { name: 'Payload' }));
    expect(within(detail).getByLabelText('Payload data', { selector: 'pre' })).toHaveTextContent('"config_version": "v3"');
    expect(within(detail).getByRole('button', { name: /Copy JSON/ })).toBeEnabled();
    // The popup's × closes it.
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Evidence' })).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('view only (the Viewer role: reports:read_system and reports:read_evidence, B-60): no Alert reports tab; a request for it shows System reports', async () => {
    renderReports({ auth: { hasPermission: (key) => ['graph:read', 'reports:read_system', 'reports:read_evidence'].includes(key) }, metadata: { reportsTab: 'parent', openSeq: 3 } });
    expect(await screen.findByRole('tab', { name: 'System reports' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tab', { name: 'Alert reports' })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Service evidence' })).toBeInTheDocument();
  });

  it('view only: the graph opens, but no data goes out (no Download list, Download report or Copy JSON; 2026-11-27)', async () => {
    renderReports({ auth: { hasPermission: (key) => ['graph:read', 'reports:read_system', 'reports:read_evidence'].includes(key) } });
    await userEvent.click(await screen.findByRole('tab', { name: 'Service evidence' }));
    await userEvent.click(await screen.findByText('svc-aml'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open graph' })).toBeEnabled());
    expect(screen.queryByRole('button', { name: 'Download report' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Download list/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Copy JSON/ })).not.toBeInTheDocument();
  });

  it('each tab by its privilege (B-60): only Service evidence with reports:read_evidence alone', async () => {
    renderReports({ auth: { hasPermission: (key) => ['graph:read', 'reports:read_evidence'].includes(key) } });
    expect(await screen.findByRole('tab', { name: 'Service evidence' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('tab', { name: 'System reports' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Alert reports' })).not.toBeInTheDocument();
  });

  it('checks the evidence graph, then opens it in one Graph window', async () => {
    const { apiFetch } = renderReports();
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'Service evidence' }));
    await userEvent.click(await screen.findByText('svc-aml'));
    const open = await screen.findByRole('button', { name: 'Open graph' });
    await waitFor(() => expect(open).toBeEnabled());
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({ body: expect.objectContaining({ id: 'evidence', trace_id: 'trace-1' }) }));
    await userEvent.click(open);
    await userEvent.click(screen.getByRole('button', { name: 'Open graph' }));
    const graphs = workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH);
    expect(graphs).toHaveLength(1);
    expect(graphs[0].metadata.evidence).toEqual({ traceId: 'trace-1', reportId: 31, externalReferenceId: 'EV-1', domain: 'microfinance', domainDistribution: [], score: { value: '70', band: 'high' }, systemRules: ['FUND_FLOW'], versioned: true });
    expect(apiFetch.mock.calls.filter(([url]) => url === '/get_graph')).toHaveLength(1); // probe result reused
  });

  it('System reports open their graph too (checked by trace id), in a window named for the report', async () => {
    const { apiFetch } = renderReports();
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'System reports' }));
    await userEvent.click(await screen.findByText('Fan-out'));
    const open = await screen.findByRole('button', { name: 'Open graph' });
    await waitFor(() => expect(open).toBeEnabled());
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({ body: expect.objectContaining({ trace_id: 21 }) }));
    await userEvent.click(open);
    const graphs = workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH);
    expect(graphs).toHaveLength(1);
    expect(graphs[0].customTitle).toBe('System report 21');
  });

  it('Download report: the NBE graph report of the evidence, without opening a Graph window', async () => {
    renderReports();
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'Service evidence' }));
    await userEvent.click(await screen.findByText('svc-aml'));
    const download = await screen.findByRole('button', { name: 'Download report' });
    await waitFor(() => expect(download).toBeEnabled());
    await userEvent.click(download);
    const form = await screen.findByRole('dialog', { name: 'Generate evidence report' });
    expect(within(form).getByLabelText('Analysis Reference ID')).toHaveValue('EV-1');
    expect(within(form).getByLabelText('System Flagged Rule')).toHaveValue('FUND_FLOW');
    expect(within(form).getByLabelText('Graph Alert')).toHaveValue('Not applied (generated from Reports)');
    expect(within(form).getByLabelText('Purpose')).toHaveValue('Link analysis of 2 entities and 1 relationships.');
    expect(within(form).getByLabelText('Key findings').value).not.toBe('');
    expect(within(form).getByLabelText('Report title')).toHaveValue('Evidence Report · EV-1');
    // The Graph options: what the picture draws.
    expect(within(form).getByLabelText('Order by')).toHaveValue('__degree');
    expect(within(form).getByLabelText('Direction')).toHaveValue('desc');
    expect(within(form).getByLabelText('Amount')).toHaveValue(250);
    // Orientation with the Graph window's layout options.
    expect(within(form).getByLabelText('Orientation')).toHaveValue('concentric');
    expect(within(form).queryByLabelText('Group property')).not.toBeInTheDocument();
    await userEvent.selectOptions(within(form).getByLabelText('Orientation'), 'grouped');
    expect(within(form).getByLabelText('Group by')).toHaveValue('node_identity');
    expect(within(form).getByLabelText('Group property')).toBeDisabled();
    await userEvent.selectOptions(within(form).getByLabelText('Group by'), 'by_key');
    expect(within(form).getByLabelText('Group property')).toBeEnabled();
    await userEvent.selectOptions(within(form).getByLabelText('Group property'), 'id');
    await userEvent.selectOptions(within(form).getByLabelText('Orientation'), 'layered');
    expect(within(form).getByLabelText('Layers by')).toHaveValue('by_key');
    await userEvent.selectOptions(within(form).getByLabelText('Flow'), 'LR');
    await userEvent.selectOptions(within(form).getByLabelText('Identify entities by'), 'id');
    await userEvent.clear(within(form).getByLabelText('Amount'));
    await userEvent.type(within(form).getByLabelText('Amount'), '40');
    const blobs = [];
    Object.assign(URL, { createObjectURL: vi.fn((blob) => { blobs.push(blob); return 'blob:x'; }), revokeObjectURL: vi.fn() });
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await userEvent.click(within(form).getByRole('button', { name: 'Generate PDF' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Generate evidence report' })).not.toBeInTheDocument(), { timeout: 5000 });
    expect(renderOffscreenSnapshot).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ order: '__degree', direction: 'desc', layout: 'layered', flow: 'LR', layerMode: 'by_key', layerKey: 'id', amount: '40' }));
    // The picture names entities by the chosen column.
    expect(renderOffscreenSnapshot.mock.calls.at(-1)[1].nameOf('1')).toBe('1');
    const report = renderGraphReportPdf.mock.calls.at(-1)[0];
    expect(report.cover.fields).toContainEqual(['Analysis Reference ID', 'EV-1']);
    expect(report.cover.domain).toBe('Microfinance'); // the evidence's own domain
    expect(report.cover.title).toBe('Evidence Report · EV-1');
    expect(report.kind).toBe('evidence');
    expect(clicked.mock.contexts.at(-1).download).toMatch(/^LinkxEvidence_Report_EV-1_\d+\.pdf$/);
    expect(report.score).toEqual({ value: '70', band: 'high' });
    expect(blobs[0].type).toBe('application/pdf');
    expect(clicked).toHaveBeenCalled();
    expect(workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH)).toHaveLength(0);
    // Measures: the automatic set over the whole evidence graph (never an analyst's windows).
    expect(reportCharts.calls.at(-1)).toMatchObject({ scope: 'all', nameKey: 'id' });
    expect(reportCharts.calls.at(-1).cards).toBeUndefined();
    expect(report.sections.find((section) => section.id === 'measures').blocks[0].text).toMatch(/^An automatic set of measures over the evidence graph/);
    // And the default tables over the whole evidence graph.
    expect(report.sections.filter((section) => section.id.startsWith('table-')).map((section) => section.title)).toEqual(['Table: Entities', 'Table: Relationships']);
    clicked.mockRestore();
  });

  it('has no graph outside Service evidence', async () => {
    renderReports();
    await userEvent.click(await screen.findByText('core-banking'));
    // Neither action can be used: no action bar at all.
    expect(screen.getByRole('complementary', { name: 'Report 11' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /graph/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Download report' })).not.toBeInTheDocument();
  });

  it('comes back where it was left after the window body unmounts', async () => {
    const apiFetch = makeApi();
    const tree = (show) => (
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, configuration: {} }}>
          <WorkspaceProvider>
            <Probe />
            {show ? <WorkspaceReports /> : null}
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    );
    // The real flow: the window lives in workspace state, its metadata keeps the UI.
    function WorkspaceReports() {
      const workspace = useWorkspace();
      const windowItem = workspace.windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.REPORTS);
      return windowItem ? <ReportsWindowBody windowItem={windowItem} /> : null;
    }
    const { rerender } = render(tree(true));
    act(() => { workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.REPORTS); });
    await screen.findByText('core-banking');
    await userEvent.click(screen.getByRole('tab', { name: 'System reports' }));
    await userEvent.click(await screen.findByText('Fan-out'));
    await waitFor(() => expect(workspaceRef.windows[0].metadata.reportsUi).toMatchObject({ tabId: 'xvigilance', selectedId: 21 }));

    rerender(tree(false));
    rerender(tree(true));
    expect(screen.getByRole('tab', { name: 'System reports' })).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('table')).getByText('Fan-out')).toBeInTheDocument(); // cached page, no loading flash
    expect(screen.getByRole('complementary', { name: 'Report 21' })).toBeInTheDocument();
  });

  it('re-applies a new open request while already open', async () => {
    const { rerender, apiFetch, windowItem } = renderReports();
    await screen.findByText('core-banking');
    act(() => {
      rerender(
        <NotificationProvider>
          <SessionContext.Provider value={{ apiFetch, configuration: {} }}>
            <WorkspaceProvider>
              <ReportsWindowBody windowItem={{ ...windowItem, metadata: { reportsTab: 'xvigilance', openSeq: 2 } }} />
            </WorkspaceProvider>
          </SessionContext.Provider>
        </NotificationProvider>,
      );
    });
    expect(await screen.findByText('Fan-out')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'System reports' })).toHaveAttribute('aria-selected', 'true');
  });

  it('STR alerts (mock on): the Alert reports tab lists the alerts, mine or all, opens one from a notice, with its procedure', async () => {
    const { setAlertsMode, upsertAlert, resetAlerts } = await import('../../alerts/lib/alertStore.js');
    setAlertsMode('mock', { userId: 'u1' });
    const raw = (id, ref, fields = {}) => ({
      id, alert_id: id, external_reference_id: ref, title: `Alert ${ref}`, report_type: 'STR', source_system: 'Parent service (mock)', mock: true,
      payload: { subject: `Alert ${ref}` }, intake_status: 'complete', response_status: 'awaiting_analysis', assignee_user_id: 'u1', assignee_username: 'Me', created_at: '2026-11-19T08:00:00Z', ...fields,
    });
    act(() => {
      upsertAlert(raw('m1', 'STR-1'));
      upsertAlert(raw('m2', 'STR-2', { assignee_user_id: 'u2', assignee_username: 'A. Bekele', response_status: 'acknowledged' }));
    });
    const { apiFetch } = renderReports({ auth: { hasPermission: (key) => ['reports:read', 'alerts:read_all'].includes(key) }, metadata: { reportsTab: 'parent', reportsSelect: 'm1', openSeq: 5 } });
    // Mine by default; the alert from the notice is open with its procedure.
    expect(await screen.findByRole('combobox', { name: 'Assigned' })).toHaveValue('mine');
    expect(screen.getAllByRole('row').filter((row) => row.classList.contains('reports_row'))).toHaveLength(1);
    expect(screen.getAllByRole('row').find((row) => row.classList.contains('reports_row'))).toHaveTextContent('Awaiting analysis');
    // Its history is at the foot of Overview (no History tab); its steps are on the Analysis tab.
    expect(screen.getByRole('region', { name: 'History' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'History' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('STR alert procedure')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Analysis' }));
    expect(screen.getByLabelText('STR alert procedure')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Assigned' }), 'all');
    expect(screen.getAllByRole('row').filter((row) => row.classList.contains('reports_row'))).toHaveLength(2);
    // Acknowledged: closed, a neutral badge.
    const acknowledged = screen.getAllByRole('row').find((row) => row.classList.contains('reports_row') && row.textContent.includes('Acknowledged'));
    expect(acknowledged.querySelector('.reports_status')).toHaveClass('is-neutral');
    // The Service's Alert reports list is not asked for while the mock runs.
    expect(apiFetch.mock.calls.some(([url]) => String(url).startsWith('/api/v1/reports/parent'))).toBe(false);
    resetAlerts();
  });

  it('STR alerts: the details tab and the Result popup come back after the body remounts (docked tab switch)', async () => {
    const { setAlertsMode, upsertAlert, setAlertDraft, resetAlerts } = await import('../../alerts/lib/alertStore.js');
    setAlertsMode('mock', { userId: 'u1' });
    act(() => {
      upsertAlert({
        id: 'm1', alert_id: 'm1', external_reference_id: 'STR-1', title: 'Alert STR-1', report_type: 'STR', mock: true, payload: { subject: 'Alert STR-1' },
        intake_status: 'complete', response_status: 'analysed', assignee_user_id: 'u1', assignee_username: 'Me', created_at: '2026-11-19T08:00:00Z',
      });
      setAlertDraft('m1', { extractedAt: Date.now(), source: 'G', counts: { nodes: 1, links: 0 }, tables: [], charts: [], findings: '', comments: '', verdict: '', include: { graph: true, table: true, charts: true } });
    });
    renderReports({
      metadata: {
        reportsTab: 'parent', reportsSelect: 'm1', openSeq: 5,
        reportsUi: { appliedSeq: 5, tabId: 'parent', filters: {}, offset: 0, selectedId: 'm1', highlightRunId: null, detailTab: 'analysis', resultsOpen: true, settingsId: null },
      },
    });
    expect(await screen.findByRole('tab', { name: 'Analysis' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByLabelText('STR alert procedure')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Extracted results' })).toBeInTheDocument();
    // The details take the verdict's tone (none chosen yet), then follow it.
    const details = screen.getByRole('complementary', { name: /Report m1/ });
    expect(details.className).not.toMatch(/verdict-/);
    act(() => setAlertDraft('m1', { verdict: 'suspicious' }));
    expect(details).toHaveClass('verdict-suspicious');
    act(() => setAlertDraft('m1', { verdict: 'clean' }));
    expect(details).toHaveClass('verdict-clean');
    // The table's Status badge reads as the verdict once analysed, in its tone.
    const row = screen.getAllByRole('row').find((item) => item.classList.contains('reports_row'));
    expect(row.querySelector('.reports_status')).toHaveClass('verdict-clean');
    expect(row.querySelector('.reports_status')).toHaveTextContent('Clean');
    resetAlerts();
  });

  it('STR alerts (live): loading, then a failed list with Retry; footer Refresh asks for the list again', async () => {
    const { startAlertService, stopAlertService } = await import('../../alerts/lib/alertRuntime.js');
    const { resetAlerts } = await import('../../alerts/lib/alertStore.js');
    let answer;
    const list = vi.fn(() => new Promise((resolve, reject) => { answer = { resolve, reject }; }));
    act(() => startAlertService({ kind: 'live', start: () => () => {}, list }, { mode: 'live', userId: 'u1' }));
    renderReports({ metadata: { reportsTab: 'parent' } });
    expect(screen.getByText('Loading alerts…')).toBeInTheDocument();
    expect(screen.queryByText('No reports found')).toBeNull();
    await act(async () => { answer.reject(new Error('down')); });
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load alerts');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(list).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Loading alerts…')).toBeInTheDocument();
    await act(async () => { answer.resolve([]); });
    expect(await screen.findByText('No reports found')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Refresh/ }));
    expect(list).toHaveBeenCalledTimes(3);
    expect(screen.getByRole('button', { name: /Refresh/ })).toBeDisabled();
    await act(async () => { answer.resolve([]); });
    expect(screen.getByRole('button', { name: /Refresh/ })).toBeEnabled();
    stopAlertService();
    resetAlerts();
  });
});

// Reports window code gaps (2026-12-25).
describe('ReportsWindowBody: alert list, links, texts and the version question', () => {
  const alertRaw = (id, fields = {}) => ({
    id, alert_id: id, external_reference_id: `STR-${id}`, title: `Alert ${id}`, report_type: 'STR', source_system: 'Parent service (mock)', mock: true,
    payload: { subject: `Subject ${id}` }, intake_status: 'complete', response_status: 'awaiting_analysis', assignee_user_id: 'u1', assignee_username: 'Me', created_at: '2026-11-19T08:00:00Z', ...fields,
  });
  const reportRows = () => screen.getAllByRole('row').filter((row) => row.classList.contains('reports_row'));
  const supervisor = { hasPermission: (key) => ['reports:read', 'alerts:read_all'].includes(key) };
  // The alert store and service are module state: each test starts clean.
  afterEach(async () => {
    const { stopAlertService, reloadAlerts } = await import('../../alerts/lib/alertRuntime.js');
    const { resetAlerts } = await import('../../alerts/lib/alertStore.js');
    stopAlertService();
    await reloadAlerts('me');
    resetAlerts();
  });

  it('Alert reports: Status offers the alert statuses held, and filters by them', async () => {
    const { setAlertsMode, upsertAlert, resetAlerts } = await import('../../alerts/lib/alertStore.js');
    setAlertsMode('mock', { userId: 'u1' });
    act(() => {
      upsertAlert(alertRaw('a1'));
      upsertAlert(alertRaw('a2', { response_status: 'acknowledged' }));
    });
    renderReports({ metadata: { reportsTab: 'parent', openSeq: 21 } });
    const status = await screen.findByRole('combobox', { name: 'Status' });
    expect([...status.options].map((option) => option.textContent)).toEqual(['All statuses', 'Acknowledged', 'Awaiting analysis']);
    expect(reportRows()).toHaveLength(2);
    await userEvent.selectOptions(status, 'Acknowledged');
    expect(reportRows()).toHaveLength(1);
    expect(reportRows()[0]).toHaveTextContent('Acknowledged');
    expect(screen.getByText(/Showing 1 to 1 of 1 \(Filtered\)/)).toBeInTheDocument();
    resetAlerts();
  });

  it('Alert reports: paged by 50 here, so the pager and the rows agree', async () => {
    const { setAlertsMode, upsertAlert, resetAlerts } = await import('../../alerts/lib/alertStore.js');
    setAlertsMode('mock', { userId: 'u1' });
    act(() => {
      for (let index = 0; index < 55; index += 1) upsertAlert(alertRaw(`p${index}`, { created_at: new Date(Date.UTC(2026, 10, 1, 0, index)).toISOString() }));
    });
    renderReports({ metadata: { reportsTab: 'parent', openSeq: 22 } });
    await waitFor(() => expect(reportRows()).toHaveLength(50));
    expect(screen.getByText('Showing 1 to 50 of 55')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('data-tooltip', 'Previous page: this is the first page.');
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(reportRows()).toHaveLength(5);
    expect(screen.getByText('Showing 51 to 55 of 55')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute('data-tooltip', 'Next page: this is the last page.');
    resetAlerts();
  });

  it('Alert reports: searched on the subject and the assignee too', async () => {
    const { setAlertsMode, upsertAlert, resetAlerts } = await import('../../alerts/lib/alertStore.js');
    setAlertsMode('mock', { userId: 'u1' });
    act(() => {
      upsertAlert(alertRaw('s1', { payload: { subject: 'Cash smurfing' } }));
      upsertAlert(alertRaw('s2', { assignee_user_id: 'u2', assignee_username: 'A. Bekele' }));
    });
    renderReports({ auth: supervisor, metadata: { reportsTab: 'parent', openSeq: 23 } });
    await userEvent.selectOptions(await screen.findByRole('combobox', { name: 'Assigned' }), 'all');
    await waitFor(() => expect(reportRows()).toHaveLength(2));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search reports' }), 'smurfing');
    expect(reportRows()).toHaveLength(1);
    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search reports' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search reports' }), 'bekele');
    expect(reportRows()).toHaveLength(1);
    await userEvent.click(reportRows()[0]);
    expect(screen.getByText('Report #s2')).toBeInTheDocument();
    resetAlerts();
  });

  it('Assigned goes back when the Service refuses All alerts', async () => {
    const { startAlertService, stopAlertService } = await import('../../alerts/lib/alertRuntime.js');
    const { resetAlerts } = await import('../../alerts/lib/alertStore.js');
    let calls = 0;
    const list = vi.fn(async () => {
      calls += 1;
      if (calls === 1) return [];
      throw new Error('down');
    });
    act(() => startAlertService({ kind: 'live', start: () => () => {}, list }, { mode: 'live', userId: 'u1' }));
    renderReports({ auth: supervisor, metadata: { reportsTab: 'parent', openSeq: 24 } });
    const assigned = await screen.findByRole('combobox', { name: 'Assigned' });
    await waitFor(() => expect(list).toHaveBeenCalledTimes(1));
    await userEvent.selectOptions(assigned, 'all');
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(assigned).toHaveValue('mine'));
    stopAlertService();
    resetAlerts();
  });

  it('says so when the record a link asked for is not in the loaded page', async () => {
    renderReports({ metadata: { reportsTab: 'evidence', reportsSelect: 999, openSeq: 25 } });
    expect(await screen.findByText(/is not on this page: search for it by its id\./)).toHaveTextContent('The record asked for (999) is not on this page: search for it by its id.');
    // Another record chosen: nothing more to say.
    await userEvent.click(screen.getByText('svc-aml'));
    expect(screen.queryByText(/is not on this page/)).not.toBeInTheDocument();
  });

  it('the empty text depends on the filters and the tab', async () => {
    const apiFetch = vi.fn(async () => ({ data: [], count: 0 }));
    renderReports({ apiFetch, metadata: { reportsTab: 'evidence', openSeq: 26 } });
    expect(await screen.findByText('There is no service evidence yet.')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Score band' }), 'high');
    expect(await screen.findByText('Try adjusting your filters or date range.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Alert reports' }));
    // Its band and dates do not apply here: nothing narrows this tab.
    expect(await screen.findByText('There are no alert reports yet.')).toBeInTheDocument();
  });

  it('Download list: greyed with no rows, and says why', async () => {
    renderReports({ apiFetch: vi.fn(async () => ({ data: [], count: 0 })), metadata: { reportsTab: 'evidence', openSeq: 27 } });
    await screen.findByText('There is no service evidence yet.');
    const download = screen.getByRole('button', { name: /Download list/ });
    expect(download).toBeDisabled();
    expect(download).toHaveAttribute('data-tooltip', 'No reports listed to download.');
  });

  it('Copy JSON without a clipboard says it could not copy', async () => {
    renderReports({ metadata: { reportsTab: 'evidence', openSeq: 28 } });
    await userEvent.click(await screen.findByText('svc-aml'));
    await userEvent.click(screen.getByRole('tab', { name: 'Payload' }));
    const original = Object.getOwnPropertyDescriptor(window.navigator, 'clipboard');
    Object.defineProperty(window.navigator, 'clipboard', { value: undefined, configurable: true });
    try {
      fireEvent.click(screen.getByRole('button', { name: 'Copy JSON' }));
      expect(await screen.findByText('The clipboard is not available.')).toBeInTheDocument();
    } finally {
      if (original) Object.defineProperty(window.navigator, 'clipboard', original);
      else delete window.navigator.clipboard;
    }
  });

  it('Which version?: Escape, × and Cancel cancel (never the original); the button is guarded against a double press', async () => {
    let releaseVersions = null;
    const base = makeApi();
    const apiFetch = vi.fn((url, options) => {
      if (/\/evidence\/31\/versions/.test(url)) {
        const answer = { current_version: 2, versions: [{ version: 0, kind: 'original' }, { version: 1, kind: 'modified' }, { version: 2, kind: 'modified' }] };
        if (releaseVersions === false) return new Promise((resolve) => { releaseVersions = () => resolve(answer); });
        return Promise.resolve(answer);
      }
      return base(url, options);
    });
    renderReports({ apiFetch, metadata: { reportsTab: 'evidence', openSeq: 29 } });
    await userEvent.click(await screen.findByText('svc-aml'));
    const download = await screen.findByRole('button', { name: 'Download report' });
    await waitFor(() => expect(download).toBeEnabled());
    const versionCalls = () => apiFetch.mock.calls.filter(([url]) => /\/versions$/.test(url)).length;
    const graphCalls = () => apiFetch.mock.calls.filter(([url]) => url === '/get_graph').length;

    // Escape: cancelled; the details stay open, nothing is drawn.
    await userEvent.click(download);
    expect(await screen.findByRole('dialog', { name: 'Which version?' })).toBeInTheDocument();
    const graphsBefore = graphCalls();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Which version?' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Evidence' })).toBeInTheDocument();
    // × (Cancel)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Download report' })).toBeEnabled());
    await userEvent.click(screen.getByRole('button', { name: 'Download report' }));
    const question = await screen.findByRole('dialog', { name: 'Which version?' });
    await userEvent.click(within(question).getAllByRole('button', { name: 'Cancel' })[0]);
    expect(screen.queryByRole('dialog', { name: 'Which version?' })).not.toBeInTheDocument();
    expect(graphCalls()).toBe(graphsBefore);
    expect(screen.queryByRole('dialog', { name: 'Generate evidence report' })).not.toBeInTheDocument();

    // A double press while the versions load: asked once.
    releaseVersions = false;
    const before = versionCalls();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Download report' })).toBeEnabled());
    const button = screen.getByRole('button', { name: 'Download report' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(versionCalls()).toBe(before + 1);
    await act(async () => { releaseVersions(); });
    const again = await screen.findByRole('dialog', { name: 'Which version?' });
    await userEvent.click(within(again).getByRole('button', { name: 'Version 2' }));
    expect(await screen.findByRole('dialog', { name: 'Generate evidence report' })).toBeInTheDocument();
  });
});

// Quality audit F-007 (2026-12-03): a 200 that is not a list is an error.
describe('ReportsWindowBody: an answer that is not a list', () => {
  it('says Could not load reports, never an empty list', async () => {
    renderReports({ apiFetch: vi.fn(async () => '<html>504 Gateway Time-out</html>'), metadata: { tab: 'evidence' } });
    expect(await screen.findByText('Could not load reports')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('answer could not be read');
  });
});
