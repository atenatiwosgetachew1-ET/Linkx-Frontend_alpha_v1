// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// No chart library or offscreen canvas in jsdom: both stand in.
vi.mock('../../chart/lib/chartReport.js', () => ({
  reportChartCells: vi.fn(async () => ({ cells: [{ title: 'Degree Centrality', level: 'Node', image: 'data:image/png;base64,C' }], skipped: [] })),
  AUTO_REPORT_CHARTS: [],
  autoReportCards: () => [],
}));
vi.mock('../../graph/lib/offscreenSnapshot.js', async (original) => ({ ...(await original()), renderOffscreenSnapshot: vi.fn(async () => 'data:image/png;base64,G') }));
// The PDF is not drawn here: what it would be drawn from is read.
vi.mock('../../graph/report/graphReportExport.js', async (original) => ({ ...(await original()), downloadGraphReport: vi.fn(async () => {}) }));

const { createMockAlertService } = await import('../mock/mockAlertService.js');
const runtime = await import('./alertRuntime.js');
const { getAlert, getAlertsSnapshot, resetAlerts } = await import('./alertStore.js');
const { getTask, resetTasks } = await import('../../tasks/lib/taskRegistry.js');

const flush = (ms) => vi.advanceTimersByTimeAsync(ms);

describe('STR alert workflow on the mock service', () => {
  let notify;
  let openWindow;
  beforeEach(() => {
    vi.useFakeTimers();
    notify = vi.fn();
    openWindow = vi.fn(() => 'graph-9');
    runtime.setAlertEnvironment({ notify, openWindow, focusWindow: vi.fn(), getWindows: () => [], onArrival: vi.fn(), openReports: vi.fn(), username: 'Me' });
    runtime.startAlertService(createMockAlertService({ userId: 'u1', username: 'Me' }), { mode: 'mock', userId: 'u1' });
  });
  afterEach(() => {
    runtime.stopAlertService();
    resetAlerts();
    resetTasks();
    vi.useRealTimers();
  });

  it('arrival and data: seeded alerts, a summary notice, data completing, a new alert', async () => {
    await flush(0);
    expect(getAlertsSnapshot().alerts.map((alert) => alert.reference)).toEqual(expect.arrayContaining(['STR-2026-0141', 'STR-2026-0139', 'STR-2026-0137', 'STR-2026-0135']));
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: '1 STR alert needs your analysis', source: 'STR alerts (mock)' }));
    await flush(6000);
    expect(getAlert('mock-139').intake).toBe('complete');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR alert ready for analysis', message: 'STR-2026-0139: all its data has arrived.' }));
    await flush(14000);
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'New STR alert' }));
  });

  it('analyse → extract → report back: a task, the graph on request, the draft, sent and acknowledged', async () => {
    await flush(0);
    const started = await runtime.runAlertAnalysis('mock-141');
    expect(started.ok).toBe(true);
    expect(getTask(started.taskId)).toMatchObject({ origin: 'parent', title: 'STR link analysis', status: 'running', alertId: 'mock-141' });
    expect(getAlert('mock-141').response).toBe('analysing');
    await flush(4000);
    expect(getTask(started.taskId).status).toBe('completed');
    // Analysed, nothing extracted yet: closing the alert's Graph window asks first.
    expect(runtime.alertCloseWarning({ id: 'graph-9', type: 'graph', metadata: { alert: { id: 'mock-141' } } }, [])).toMatchObject({ reference: 'STR-2026-0141', never: true });
    expect(runtime.alertCloseWarning({ id: 'graph-8', type: 'graph', metadata: {} }, [])).toBeNull();
    expect(getTask(started.taskId).log.at(-1)).toMatch(/flags:/);
    expect(getAlert('mock-141').response).toBe('analysed');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR analysis finished' }));
    // The graph does not open by itself; Open graph opens it.
    expect(openWindow).not.toHaveBeenCalledWith('graph', expect.anything());
    runtime.openAlertGraph('mock-141');
    expect(openWindow).toHaveBeenCalledWith('graph', expect.objectContaining({ metadata: expect.objectContaining({ alert: { id: 'mock-141', reference: 'STR-2026-0141' } }) }));
    // Opening it reminds the assignee to save the windows' adjustments.
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'Remember to save to the STR results' }));
    // The results' tables and charts: windows linked to the alert's Graph
    // window, focused when one is open.
    const focusWindow = vi.fn();
    const windows = [{ id: 'graph-9', type: 'graph', title: 'G', metadata: { alert: { id: 'mock-141' } } }];
    runtime.setAlertEnvironment({ getWindows: () => windows, focusWindow });
    expect((await runtime.openAlertCompanion('mock-141', 'table')).ok).toBe(true);
    expect(openWindow).toHaveBeenCalledWith('table', { title: 'Table', metadata: { tableGraph: 'graph-9' } });
    windows.push({ id: 'chart-2', type: 'chart', title: 'Chart', metadata: { chartGraph: 'graph-9' } });
    await runtime.openAlertCompanion('mock-141', 'chart');
    expect(focusWindow).toHaveBeenCalledWith('chart-2');
    runtime.setAlertEnvironment({ getWindows: () => [], focusWindow: vi.fn() });
    // Extract: no Graph window open, so the alert's graph with the defaults.
    expect(runtime.feedbackBlocker(getAlert('mock-141'), null)).toBe('Extract the results first.');
    expect((await runtime.extractAlertResults('mock-141')).ok).toBe(true);
    const draft = getAlertsSnapshot().drafts['mock-141'];
    // Extracted with no Graph window open: from the defaults.
    expect(draft.signature).toBe('defaults');
    // With the alert's windows closed, the saved results are not out of date.
    expect(runtime.alertResultsStale('mock-141', [])).toBe(false);
    // A Graph window opened after the save, not yet loaded: not out of date either.
    expect(runtime.alertResultsStale('mock-141', [{ id: 'graph-77', type: 'graph', metadata: { alert: { id: 'mock-141' } } }])).toBe(false);
    // Saved and unchanged: closing its windows asks nothing.
    expect(runtime.alertCloseWarning({ id: 'graph-9', type: 'graph', metadata: { alert: { id: 'mock-141' } } }, [])).toBeNull();
    expect(draft).toMatchObject({ verdict: 'suspicious', graphImage: 'data:image/png;base64,G', include: { graph: true, table: true, charts: true } });
    expect(draft.tables.map((table) => table.title)).toEqual(['Entities', 'Relationships']);
    expect(draft.charts.map((chart) => chart.title)).toEqual(['Degree Centrality']);
    expect(draft.findings).toMatch(/most connected/);
    // Report back.
    const sending = runtime.sendAlertFeedback('mock-141');
    expect(getAlert('mock-141').response).toBe('feedback_sending');
    await flush(1200);
    expect((await sending).ok).toBe(true);
    expect(getAlert('mock-141').response).toBe('feedback_sent');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR feedback sent' }));
    await flush(4000);
    expect(getAlert('mock-141').response).toBe('acknowledged');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR feedback acknowledged' }));
  });

  it('a failed delivery is said once and can be retried; a reassigned alert can no longer be sent', async () => {
    await flush(6000); // STR-0139's data completes
    await runtime.runAlertAnalysis('mock-139');
    await flush(4000);
    await runtime.extractAlertResults('mock-139');
    const first = runtime.sendAlertFeedback('mock-139');
    await flush(1200);
    expect((await first).ok).toBe(false);
    expect(getAlert('mock-139').response).toBe('feedback_failed');
    expect(notify.mock.calls.filter(([notice]) => notice.title === 'STR feedback failed')).toHaveLength(1);
    const retry = runtime.sendAlertFeedback('mock-139');
    await flush(1200);
    expect((await retry).ok).toBe(true);
    expect(getAlert('mock-139').response).toBe('feedback_sent');
    // Reassigned away: a notice, and no more feedback.
    runtime.simulateAlert('reassign', 'mock-141');
    expect(getAlert('mock-141').mine).toBe(false);
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR alert reassigned' }));
    expect((await runtime.runAlertAnalysis('mock-141')).message).toMatch(/only the assignee/);
  });

  // The alert's Graph window, with the first `drawn` of 4 entities drawn.
  const withWindow = async (status = { state: 'ready' }) => {
    const { getGraphStore } = await import('../../graph/lib/graphStore.js');
    const { publishGraphState } = await import('../../graph/lib/graphLinkBus.js');
    const store = getGraphStore('graph-9');
    store.replace({ nodes: ['a', 'b', 'c', 'd'].map((id) => ({ id })), edges: [{ id: 1, from: 'a', to: 'b' }, { id: 2, from: 'c', to: 'd' }] });
    store.setStatus(status);
    publishGraphState('graph-9', { nodeIds: ['a'], edgeIds: [] });
    runtime.setAlertEnvironment({ notify, openWindow, focusWindow: vi.fn(), getWindows: () => [{ id: 'graph-9', type: 'graph', title: 'G', metadata: { alert: { id: 'mock-141' } } }], onArrival: vi.fn(), openReports: vi.fn(), username: 'Me' });
  };

  it('extracts the whole graph, not what the window draws (audit A3)', async () => {
    await flush(0);
    await withWindow();
    expect((await runtime.extractAlertResults('mock-141')).ok).toBe(true);
    expect(getAlertsSnapshot().drafts['mock-141'].counts).toEqual({ nodes: 4, links: 2 });
  });

  it('keeps the windows with results saved from them, and brings them back on reopening (Modified)', async () => {
    const { getGraphForRestore } = await import('../../graph/lib/graphRestore.js');
    const { patchAlert } = await import('./alertStore.js');
    await flush(0);
    await withWindow();
    const windows = [
      { id: 'graph-9', type: 'graph', title: 'G', metadata: { alert: { id: 'mock-141' }, graphElementFilters: { links: false } } },
      { id: 'table-3', type: 'table', title: 'Table', metadata: { tableGraph: 'graph-9', tableState: { tab: 'links', scope: 'all' } } },
    ];
    runtime.setAlertEnvironment({ getWindows: () => windows });
    patchAlert('mock-141', { response: 'analysed', hasGraph: true, traceId: 'mock-141' });
    const saved = await runtime.saveAlertResults('mock-141');
    expect(saved.ok).toBe(true);
    const draft = getAlertsSnapshot().drafts['mock-141'];
    expect(draft.modified).toBe(true);
    expect(draft.workspace.graph.nodes.map((node) => node.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(draft.workspace.view).toEqual({ graphElementFilters: { links: false } });
    expect(draft.workspace.companions).toEqual([{ type: 'table', title: 'Table', customTitle: '', state: { tableState: { tab: 'links', scope: 'all' } } }]);
    // Closed and reopened: the kept graph, its view settings, then its table.
    windows.length = 0;
    openWindow.mockClear();
    runtime.openAlertGraph('mock-141');
    expect(openWindow).toHaveBeenCalledWith('graph', expect.objectContaining({ metadata: expect.objectContaining({ graphRestore: 'alert:mock-141', graphElementFilters: { links: false } }) }));
    expect(getGraphForRestore('alert:mock-141').nodes).toHaveLength(4);
    expect(runtime.alertResultsStale('mock-141', [{ id: 'graph-10', type: 'graph', metadata: { alert: { id: 'mock-141' } } }])).toBe(false);
    windows.push({ id: 'graph-10', type: 'graph', title: 'G', metadata: { alert: { id: 'mock-141' } } });
    await flush(400);
    expect(openWindow).toHaveBeenCalledWith('table', { title: 'Table', metadata: { tableGraph: 'graph-10', tableState: { tab: 'links', scope: 'all' } } });
  });

  it('the feedback PDF of modified results follows the graph as saved, and is marked', async () => {
    const { patchAlert, setAlertDraft } = await import('./alertStore.js');
    const { downloadGraphReport } = await import('../../graph/report/graphReportExport.js');
    await flush(0);
    await withWindow();
    runtime.setAlertEnvironment({ getWindows: () => [{ id: 'graph-9', type: 'graph', title: 'G', metadata: { alert: { id: 'mock-141' } } }] });
    patchAlert('mock-141', { response: 'analysed', hasGraph: true, traceId: 'mock-141' });
    await runtime.saveAlertResults('mock-141');
    // The analyst had removed an entity before saving.
    const { workspace } = getAlertsSnapshot().drafts['mock-141'];
    const nodes = workspace.graph.nodes.filter((node) => node.id !== 'd');
    const edges = workspace.graph.edges.filter((edge) => edge.source !== 'd' && edge.target !== 'd');
    setAlertDraft('mock-141', { workspace: { ...workspace, graph: { ...workspace.graph, nodes, edges } } });
    downloadGraphReport.mockClear();
    expect((await runtime.downloadAlertFeedbackPdf('mock-141')).ok).toBe(true);
    const { input } = downloadGraphReport.mock.calls[0][0];
    expect(input.resultsModified).toBe(true);
    // The picture was asked for as the window draws it; the options reach the PDF.
    const { renderOffscreenSnapshot } = await import('../../graph/lib/offscreenSnapshot.js');
    expect(renderOffscreenSnapshot.mock.calls.at(-1)[1]).toHaveProperty('drawn');
    setAlertDraft('mock-141', { pdf: { range: 'full', nameKey: 'nope' } });
    await runtime.downloadAlertFeedbackPdf('mock-141');
    const { values } = downloadGraphReport.mock.calls.at(-1)[0];
    expect(values.range.preset).toBe('full');
    expect(values.nameKey).toBe('');
    expect(input.graph.nodes().sort()).toEqual(['a', 'b', 'c']);
  });

  it('Extract again (fresh) drops the modified results and what was kept with them', async () => {
    const { getGraphForRestore } = await import('../../graph/lib/graphRestore.js');
    const { patchAlert } = await import('./alertStore.js');
    await flush(0);
    await withWindow();
    const windows = [{ id: 'graph-9', type: 'graph', title: 'G', metadata: { alert: { id: 'mock-141' } } }];
    runtime.setAlertEnvironment({ getWindows: () => windows });
    patchAlert('mock-141', { response: 'analysed', hasGraph: true, traceId: 'mock-141' });
    await runtime.saveAlertResults('mock-141');
    runtime.setAlertEnvironment({ getWindows: () => [] });
    runtime.openAlertGraph('mock-141');
    expect(getGraphForRestore('alert:mock-141')).toBeTruthy();
    expect((await runtime.extractAlertResults('mock-141', { fresh: true })).ok).toBe(true);
    const draft = getAlertsSnapshot().drafts['mock-141'];
    expect(draft.modified).toBe(false);
    expect(draft.workspace).toBeNull();
    expect(draft.source).toMatch(/no Graph window open/);
    expect(getGraphForRestore('alert:mock-141')).toBeFalsy();
    expect(getAlertsSnapshot().events['mock-141'][0].text).toMatch(/modified results were dropped/);
  });

  it.each([[{ state: 'loading' }], [{ state: 'error', message: 'x' }], [{ state: 'ready', partial: true }]])('refuses a graph that did not load in full: %j (audit A3)', async (status) => {
    await flush(0);
    await withWindow(status);
    expect((await runtime.extractAlertResults('mock-141')).ok).toBe(false);
    expect(getAlertsSnapshot().drafts['mock-141']?.extractedAt).toBeUndefined();
  });

  it('never assumes clean; keeps what the analyst chose (audit A2)', async () => {
    const { patchAlert, setAlertDraft } = await import('./alertStore.js');
    await flush(0);
    await withWindow();
    const verdictOf = async () => {
      await runtime.extractAlertResults('mock-141');
      return getAlertsSnapshot().drafts['mock-141'].verdict;
    };
    patchAlert('mock-141', { flags: {}, verdict: null });
    expect(await verdictOf()).toBe('');
    expect(runtime.feedbackBlocker({ ...getAlert('mock-141'), response: 'analysed' }, getAlertsSnapshot().drafts['mock-141'])).toBe('Choose a verdict.');
    patchAlert('mock-141', { flags: {}, verdict: 'suspicious' });
    expect(await verdictOf()).toBe('suspicious');
    setAlertDraft('mock-141', { verdict: 'undetermined', verdictEdited: true });
    expect(await verdictOf()).toBe('undetermined');
  });

  it('knows which STR alert a Graph, Table or Chart window works for', () => {
    const windows = [
      { id: 'graph-1', type: 'graph', metadata: { alert: { id: 'mock-141' } } },
      { id: 'graph-2', type: 'graph', metadata: {} },
      { id: 'table-1', type: 'table', metadata: { tableGraph: 'graph-1' } },
      { id: 'chart-1', type: 'chart', metadata: { chartGraph: 'graph-1' } },
      { id: 'chart-2', type: 'chart', metadata: { chartGraph: 'graph-2' } },
    ];
    expect(runtime.alertIdForWindow(windows[0], windows)).toBe('mock-141');
    expect(runtime.alertIdForWindow(windows[2], windows)).toBe('mock-141');
    expect(runtime.alertIdForWindow(windows[3], windows)).toBe('mock-141');
    expect(runtime.alertIdForWindow(windows[1], windows)).toBe('');
    expect(runtime.alertIdForWindow(windows[4], windows)).toBe('');
  });
});

// A Service-shaped stand-in: what it lists, and how it answers (2026-12-25).
describe('STR alert runtime: unconfirmed feedback, stuck runs, catch-up, memory, the PDF', () => {
  const raw = (fields = {}) => ({
    id: 'r1', alert_id: 'a1', external_reference_id: 'STR-1', title: 'Transfers', intake_status: 'complete', response_status: 'analysed',
    assignee_user_id: 'u1', trace_id: 't1', has_graph: true, flags: { FUND_FLOW: 1 }, ...fields,
  });
  let notify;
  let fake;
  const start = (records = [raw()]) => {
    notify = vi.fn();
    fake = {
      kind: 'live',
      emit: null,
      start(onEvent) { fake.emit = onEvent; return () => {}; },
      list: vi.fn(async () => records),
      startAnalysis: vi.fn(async () => ({ task: { task_id: 'srv-1' }, alert: raw({ response_status: 'analysing' }) })),
      sendFeedback: vi.fn(),
    };
    runtime.setAlertEnvironment({ notify, openWindow: vi.fn(), focusWindow: vi.fn(), getWindows: () => [], onArrival: vi.fn(), openReports: vi.fn(), username: 'Me', apiFetch: null });
    runtime.startAlertService(fake, { mode: 'live', userId: 'u1' });
  };
  const readyDraft = async (patch = {}) => {
    const { setAlertDraft } = await import('./alertStore.js');
    setAlertDraft('a1', {
      extractedAt: Date.now(), source: 'G', graphImage: 'data:image/png;base64,G', counts: { nodes: 2, links: 1 },
      tables: [{ title: 'Entities', total: 2, columns: [{ label: 'id' }], rows: [{ id: 1 }, { id: 2 }] }], charts: [{ title: 'Degree', image: 'data:image/png;base64,C' }],
      findings: 'A pays B.', comments: '', verdict: 'suspicious', include: { graph: true, table: true, charts: true }, ...patch,
    });
  };
  afterEach(() => {
    runtime.stopAlertService();
    resetAlerts();
    resetTasks();
  });

  it.each([
    [{ status: 0 }, /not confirmed: the Service could not be reached\. It may not have reached the parent service\. Try again\./],
    [{ status: 401 }, /not confirmed: the sign-in was not accepted/],
    [{ status: 404 }, /not confirmed: the Service did not find the alert/],
    [{ status: 500 }, /not confirmed: the Service answered with an error \(500\)/],
    [{ status: 413 }, /too large for the Service to take \(10 MB at most\)/],
    [{ status: 429, data: { retry_after: 30 } }, /too many requests\. Wait 30 seconds/],
  ])('an error the Service did not name leaves the feedback sendable: %j', async (shape, text) => {
    start();
    await vi.waitFor(() => expect(getAlert('a1')).toBeTruthy());
    await readyDraft();
    fake.sendFeedback.mockRejectedValueOnce(Object.assign(new Error('x'), shape));
    const result = await runtime.sendAlertFeedback('a1');
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(text);
    expect(getAlert('a1').response).toBe('analysed');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR feedback not confirmed', level: 'warning' }));
    expect(notify).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'STR feedback failed' }));
    expect(runtime.feedbackBlocker(getAlert('a1'), getAlertsSnapshot().drafts.a1)).toBe('');
  });

  it('a refusal the Service names (delivery_failed) marks Feedback failed with its text', async () => {
    start();
    await vi.waitFor(() => expect(getAlert('a1')).toBeTruthy());
    await readyDraft();
    fake.sendFeedback.mockRejectedValueOnce(Object.assign(new Error('x'), { status: 502, data: { code: 'delivery_failed' } }));
    const result = await runtime.sendAlertFeedback('a1');
    expect(result.message).toBe('The parent service could not be reached.');
    expect(getAlert('a1').response).toBe('feedback_failed');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR feedback failed' }));
  });

  it('"Analysing…" ends when the run\'s task ends, or when the Service no longer says Analysing', async () => {
    const { finishTask } = await import('../../tasks/lib/taskRegistry.js');
    start([raw({ response_status: 'awaiting_analysis' })]);
    await vi.waitFor(() => expect(getAlert('a1')).toBeTruthy());
    const started = await runtime.runAlertAnalysis('a1');
    expect(getAlertsSnapshot().busy.a1).toBe('analysing');
    finishTask(started.taskId, 'completed');
    expect(getAlertsSnapshot().busy.a1).toBeUndefined();
    // Again, with the end event missed: the record says Analysed.
    const { patchAlert, setAlertBusy } = await import('./alertStore.js');
    patchAlert('a1', { response_status: 'analysing' });
    setAlertBusy('a1', 'analysing');
    fake.emit({ type: 'upsert', alert: raw({ response_status: 'analysed' }), reason: 'updated' });
    expect(getAlertsSnapshot().busy.a1).toBeUndefined();
  });

  it('reads the list again when the socket comes back', async () => {
    start();
    await vi.waitFor(() => expect(fake.list).toHaveBeenCalledTimes(1));
    fake.emit({ type: 'reconnected' });
    await vi.waitFor(() => expect(fake.list).toHaveBeenCalledTimes(2));
  });

  it('counts only alerts awaiting analysis in the summary notice', async () => {
    start([raw({ alert_id: 'a1', response_status: 'awaiting_analysis' }), raw({ alert_id: 'a2', external_reference_id: 'STR-2' }), raw({ alert_id: 'a3', external_reference_id: 'STR-3', response_status: 'feedback_failed' })]);
    await vi.waitFor(() => expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: '1 STR alert needs your analysis', message: 'STR-1' })));
  });

  it('lets go of the pictures, rows and graph copy once the feedback is acknowledged; the PDF says why it is not made', async () => {
    start();
    await vi.waitFor(() => expect(getAlert('a1')).toBeTruthy());
    await readyDraft({ workspace: { graph: { nodes: [{ id: 'x' }], edges: [] } } });
    fake.emit({ type: 'upsert', alert: raw({ response_status: 'acknowledged' }), reason: 'updated' });
    const draft = getAlertsSnapshot().drafts.a1;
    expect(draft).toMatchObject({ released: true, graphImage: null, workspace: null, verdict: 'suspicious', findings: 'A pays B.', counts: { nodes: 2, links: 1 } });
    expect(draft.tables).toEqual([{ title: 'Entities', source: undefined, columns: [], rows: [], total: 2 }]);
    expect(draft.charts[0]).toMatchObject({ title: 'Degree', image: null });
    expect((await runtime.downloadAlertFeedbackPdf('a1')).message).toBe(runtime.RELEASED_NOTE);
  });

  it('the PDF: an unreadable graph is said as such; a failing drawing is a notice; one at a time', async () => {
    const { downloadGraphReport } = await import('../../graph/report/graphReportExport.js');
    start();
    await vi.waitFor(() => expect(getAlert('a1')).toBeTruthy());
    await readyDraft();
    // No graph can be read (no Service call possible here).
    expect((await runtime.downloadAlertFeedbackPdf('a1')).message).toBe('The alert’s graph could not be loaded.');
    const { cacheEvidenceGraph } = await import('../../reports/lib/evidenceGraphs.js');
    cacheEvidenceGraph('t1', { nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ id: 1, from: 'a', to: 'b' }] });
    downloadGraphReport.mockRejectedValueOnce(new Error('The canvas ran out of memory.'));
    const failed = await runtime.downloadAlertFeedbackPdf('a1');
    expect(failed).toEqual({ ok: false, message: 'The PDF could not be made: The canvas ran out of memory.' });
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'STR feedback PDF not made', level: 'error' }));
    expect(getAlertsSnapshot().pdf.a1).toBeUndefined();
    let release;
    downloadGraphReport.mockClear();
    downloadGraphReport.mockImplementationOnce(() => new Promise((resolve) => { release = resolve; }));
    const first = runtime.downloadAlertFeedbackPdf('a1');
    await vi.waitFor(() => expect(getAlertsSnapshot().pdf.a1).toBe(true));
    expect((await runtime.downloadAlertFeedbackPdf('a1')).ok).toBe(false);
    await vi.waitFor(() => expect(release).toBeTypeOf('function'));
    release();
    expect((await first).ok).toBe(true);
    expect(downloadGraphReport).toHaveBeenCalledTimes(1);
  });

  it('only the assignee extracts the results', async () => {
    start([raw({ assignee_user_id: 'u2', assignee_name: 'B. Desta' })]);
    await vi.waitFor(() => expect(getAlert('a1')).toBeTruthy());
    expect(await runtime.extractAlertResults('a1')).toEqual({ ok: false, message: 'Only the analyst the alert is assigned to can work on it.' });
  });
});
