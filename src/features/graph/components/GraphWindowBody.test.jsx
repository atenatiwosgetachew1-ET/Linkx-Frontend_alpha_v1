// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { WorkspaceProvider } from '../../../workspace/state/WorkspaceContext.jsx';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { SessionContext } from '../../../shared/session/sessionContext.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { cacheEvidenceGraph, clearEvidenceGraphs } from '../../reports/lib/evidenceGraphs.js';
import { clearGraphStores, getGraphStore, hasGraphStore } from '../lib/graphStore.js';
import { getPinnedEvidence, pinEvidence, resetPinnedEvidenceCache } from '../lib/pinnedEvidence.js';
import { OVERLAY_PREFS_KEY, resetOverlayPrefsCache } from '../lib/overlayPrefs.js';
import { CLIPBOARD_KEY, resetClipboardCache } from '../lib/graphClipboard.js';
import { getProfileSettings, resetProfileSettingsCache, setProfileSettings } from '../lib/nodeProfile.js';
import { resetDomainFormattingCache, setDomainFormatting } from '../lib/conditionalFormatting.js';
import { createTask, finishTask, markTaskRunning, resetTasks } from '../../tasks/lib/taskRegistry.js';
import { runSettingsLine } from '../report/graphReportModel.js';
import { getGraphState, resetGraphLinkBus } from '../lib/graphLinkBus.js';
import { bindGraphStatusSocket, clearGraphStatus, markGraphSessionClosed, markGraphSessionTerminated } from '../lib/graphStatus.js';

// jsdom cannot draw: the canvas is replaced by a probe showing what it gets.
// The latest props are kept so tests can play right-click / double-click.
const canvasProps = { current: null };
// The canvas's methods a test gives it (none by default: nothing captures).
const canvasApi = { current: null };
vi.mock('./GraphCanvas.jsx', () => ({
  default: React.forwardRef(function GraphCanvasProbe(props, ref) {
    const { view, renderer } = props;
    canvasProps.current = props;
    React.useImperativeHandle(ref, () => canvasApi.current, []);
    return <div data-testid="canvas" data-renderer={renderer} data-nodes={view.nodeIds.length} data-edges={view.edgeIds.length} />;
  }),
}));

// jsdom has no WebGL: the device check is answered here.
vi.mock('../../../shared/device/gpuCapability.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getGpuCapability: vi.fn(() => ({ verdict: 'capable', reasons: [] })),
}));

// The logo is drawn by the browser (no image loading in jsdom).
vi.mock('../report/graphReportPdf.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    rasterizeSvg: vi.fn(async () => null),
    loadPortrait: vi.fn(async () => null),
    renderGraphReportPdf: vi.fn((...args) => original.renderGraphReportPdf(...args)),
  };
});
const { renderGraphReportPdf } = await import('../report/graphReportPdf.js');

// The report's charts stand in (jsdom cannot draw them): what they were asked.
const reportCharts = vi.hoisted(() => ({ calls: [] }));
vi.mock('../../chart/lib/chartReport.js', () => ({
  reportChartCells: vi.fn(async (options) => {
    reportCharts.calls.push(options);
    return { cells: [{ title: 'Degree Centrality', level: 'Node', image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }], skipped: ['Flow In / Out / Net: No link has an amount.'] };
  }),
}));
const { default: GraphWindowBody } = await import('./GraphWindowBody.jsx');
const { getGpuCapability, recheckGpuCapability } = await import('../../../shared/device/gpuCapability.js');
const { getGpuPreference, setGpuPreference } = await import('../lib/rendererPreference.js');

afterEach(() => {
  cleanup();
  canvasApi.current = null;
  clearGraphStatus();
  clearGraphStores();
  resetTasks();
  clearEvidenceGraphs();
  localStorage.clear();
  resetPinnedEvidenceCache();
  resetOverlayPrefsCache();
  resetClipboardCache();
  resetGraphLinkBus();
});

const graphOf = (count) => ({
  nodes: Array.from({ length: count }, (_, i) => ({ id: i + 1, label: `N${i + 1}` })),
  edges: Array.from({ length: count - 1 }, (_, i) => ({ from: 1, to: i + 2 })),
});

let workspaceRef;
function Probe() {
  workspaceRef = useWorkspace();
  return null;
}

const renderGraph = ({ metadata = {}, apiFetch = vi.fn(), id = 'graph-1' } = {}) => {
  const windowItem = { id, type: WORKSPACE_WINDOW_TYPES.GRAPH, title: 'Graph 1', metadata };
  return render(
    <NotificationProvider>
      <SessionContext.Provider value={{ apiFetch, configuration: { active_domain: 'bank' } }}>
        <WorkspaceProvider>
          <Probe />
          <GraphWindowBody windowItem={windowItem} />
        </WorkspaceProvider>
      </SessionContext.Provider>
    </NotificationProvider>,
  );
};

describe('GraphWindowBody', () => {
  it('opens an evidence graph from the Reports cache without a request', async () => {
    cacheEvidenceGraph('tr-1', { data: {}, ...graphOf(40) });
    const apiFetch = vi.fn();
    renderGraph({ metadata: { evidence: { traceId: 'tr-1', reportId: 5 } }, apiFetch });
    // Production default: 25 visible nodes.
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
    expect(screen.getByText(/of 40 nodes/)).toBeInTheDocument();
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-renderer', 'canvas');
    expect(screen.getByText('Standard')).toBeInTheDocument();
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('fetches an evidence graph that is not cached, then shows it', async () => {
    const apiFetch = vi.fn(async () => ({ results: { graph: graphOf(3) } }));
    renderGraph({ metadata: { evidence: { traceId: 'tr-2', reportId: 9, externalReferenceId: 'R-9' } }, apiFetch });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({
      method: 'POST',
      body: expect.objectContaining({ id: 'evidence', trace_id: 'tr-2', report_id: '9', external_reference_id: 'R-9' }),
    }));
  });

  it('shows the backend error with a working Retry', async () => {
    const apiFetch = vi.fn()
      .mockResolvedValueOnce({ message: 'Evidence not found' })
      .mockResolvedValueOnce({ results: { graph: graphOf(2) } });
    renderGraph({ metadata: { evidence: { traceId: 'tr-3' } }, apiFetch });
    expect(await screen.findByText('Evidence not found')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
  });

  it('closes with "Graph Empty" when the evidence has no graph (production)', async () => {
    const apiFetch = vi.fn(async () => ({ results: { graph: { nodes: [], edges: [] } } }));
    // A real workspace window, rendered from the workspace like the dock does.
    function OpenGraphWindows() {
      const workspace = useWorkspace();
      workspaceRef = workspace;
      return workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH)
        .map((item) => <GraphWindowBody key={item.id} windowItem={item} />);
    }
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <OpenGraphWindows />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { id: 'graph-5', metadata: { evidence: { traceId: 'tr-5' } } });
    });
    expect(workspaceRef.windows.map((item) => item.id)).toContain('graph-5');
    expect(await screen.findByText('No graph data found for this evidence.')).toBeInTheDocument();
    expect(screen.getByText('Graph Empty')).toBeInTheDocument();
    await waitFor(() => expect(workspaceRef.windows.map((item) => item.id)).not.toContain('graph-5'));
    expect(hasGraphStore('graph-5')).toBe(false);
  });

  it('closes the same way for an empty graph from the Reports cache', async () => {
    cacheEvidenceGraph('tr-6', { data: {}, nodes: [], edges: [] });
    const apiFetch = vi.fn();
    renderGraph({ id: 'graph-6', metadata: { evidence: { traceId: 'tr-6' } }, apiFetch });
    expect(await screen.findByText('Graph Empty')).toBeInTheDocument();
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('keeps its data across remounts (docked tab switch) without refetching', async () => {
    const apiFetch = vi.fn(async () => ({ results: { graph: graphOf(3) } }));
    const first = renderGraph({ metadata: { evidence: { traceId: 'tr-4' } }, apiFetch });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    first.unmount();
    renderGraph({ metadata: { evidence: { traceId: 'tr-4' } }, apiFetch });
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3');
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });

  it('folds the toolbar away and back, keeping the counts on the tab (owner 2026-12-25)', async () => {
    getGraphStore('graph-8').replace(graphOf(5));
    renderGraph({ id: 'graph-8' });
    const toolbar = document.querySelector('.graph_window_toolbar');
    expect(toolbar).not.toHaveClass('is-folded');
    await userEvent.click(screen.getByRole('button', { name: 'Hide the toolbar' }));
    expect(toolbar).toHaveClass('is-folded');
    expect(toolbar).toHaveAttribute('inert');
    const tab = screen.getByRole('button', { name: 'Show the toolbar' });
    expect(tab).toHaveAttribute('aria-expanded', 'false');
    expect(tab).toHaveTextContent('5/5');
    await userEvent.click(tab);
    expect(toolbar).not.toHaveClass('is-folded');
  });

  it('caps the view for the standard renderer and says so', () => {
    getGraphStore('graph-9').replace(graphOf(2500));
    renderGraph({ id: 'graph-9', metadata: { graphSettings: { limit: { min: 0, max: 3000 } } } });
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2000');
    expect(screen.getByText('Limited to 2,000')).toBeInTheDocument();
  });

  it('follows the GPU choice and the GPU check at once, and keeps the choice when a graph fails', async () => {
    cacheEvidenceGraph('tr-gpu', { data: {}, ...graphOf(3) });
    const verdict = { current: 'capable' };
    getGpuCapability.mockImplementation(() => ({ verdict: verdict.current, reasons: [] }));
    const windowItem = { id: 'graph-gpu', type: WORKSPACE_WINDOW_TYPES.GRAPH, title: 'Graph 1', metadata: { evidence: { traceId: 'tr-gpu', reportId: 5 } } };
    const ui = (configuration) => (
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration }}>
          <WorkspaceProvider><GraphWindowBody windowItem={windowItem} /></WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>
    );
    const { rerender } = render(ui({ active_domain: 'bank' }));
    const drawnWith = () => screen.getByTestId('canvas').dataset.renderer;
    await waitFor(() => expect(drawnWith()).toBe('canvas'));
    act(() => setGpuPreference(true));
    expect(drawnWith()).toBe('webgl');
    // The configuration cannot forbid it (B-36).
    rerender(ui({ active_domain: 'bank', graph_gpu_allowed: false }));
    expect(drawnWith()).toBe('webgl');
    act(() => {
      verdict.current = 'not_capable';
      canvasProps.current.onRendererFailed(new Error('The GPU context was lost.'));
    });
    expect(drawnWith()).toBe('canvas');
    expect(getGpuPreference()).toBe(true);
    // Check again finds it usable.
    act(() => {
      verdict.current = 'capable';
      recheckGpuCapability();
    });
    expect(drawnWith()).toBe('webgl');
    getGpuCapability.mockImplementation(() => ({ verdict: 'capable', reasons: [] }));
  });

  it('the GPU limit is the benchmark’s, and a new one keeps what was hidden', async () => {
    const { saveGpuBenchmark } = await import('../lib/gpuBenchmark.js');
    const result = (limit) => ({ version: 1, at: 'x', outcome: 'ok', limit, warnAt: limit, steps: [] });
    setGpuPreference(true);
    saveGpuBenchmark(result(2000));
    cacheEvidenceGraph('tr-cap', { data: {}, ...graphOf(6000) });
    renderGraph({ id: 'graph-cap', metadata: { evidence: { traceId: 'tr-cap', reportId: 5 }, graphSettings: { limit: { key: '', sort: 'asc', min: 0, max: 6000 } } } });
    const shown = () => screen.getByTestId('canvas').dataset.nodes;
    await waitFor(() => expect(shown()).toBe('2000'));
    expect(screen.getByText('Limited to 2,000')).toBeInTheDocument();
    act(() => saveGpuBenchmark(result(5000)));
    expect(shown()).toBe('5000');
    const store = getGraphStore('graph-cap');
    const viewKey = canvasProps.current.view.viewKey;
    act(() => store.hideNodes([canvasProps.current.view.nodeIds[4]], { viewKey, visibleIds: canvasProps.current.view.nodeIds }));
    expect(shown()).toBe('4999');
    act(() => saveGpuBenchmark(result(10000)));
    expect(shown()).toBe('4999');
    expect(screen.getByText('Kept at 5,000')).toBeInTheDocument();
    act(() => setGpuPreference(false)); // standard drawing, the hidden one still hidden
    expect(shown()).toBe('1999');
    act(() => setGpuPreference(true));
    expect(shown()).toBe('4999');
  });

  it('warns above 300 visible nodes, and suggests GPU rendering once per device', () => {
    getGraphStore('graph-8').replace(graphOf(400));
    const first = renderGraph({ id: 'graph-8', metadata: { graphSettings: { limit: { min: 0, max: 350 } } } });
    expect(screen.getByText('Large view: may be slow')).toBeInTheDocument();
    expect(screen.getByText('Faster drawing available')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open Libraries' })).toBeInTheDocument();
    first.unmount();
    renderGraph({ id: 'graph-8', metadata: { graphSettings: { limit: { min: 0, max: 350 } } } });
    expect(screen.queryByText('Faster drawing available')).not.toBeInTheDocument();
  });

  it('explains an empty window and a linked session', () => {
    const { unmount } = renderGraph();
    expect(screen.getByText('No graph to render')).toBeInTheDocument();
    unmount();
    renderGraph({ id: 'graph-2', metadata: { graphLinkSource: '1_7' } });
    expect(screen.getByText('Waiting for the linked session')).toBeInTheDocument();
    expect(screen.getByText(/Waiting for relationships from session 1_7/)).toBeInTheDocument();
  });
});

describe('GraphWindowBody linked to a session', () => {
  const statusSocket = () => {
    const handlers = {};
    const socket = { connected: true, on: (event, fn) => { handlers[event] = fn; }, off: () => {}, emit: vi.fn(), receive: (event, payload) => handlers[event]?.(payload) };
    bindGraphStatusSocket(socket);
    return socket;
  };

  function Windows() {
    const workspace = useWorkspace();
    workspaceRef = workspace;
    return workspace.windows.map((item) => <GraphWindowBody key={item.id} windowItem={item} />);
  }

  const openLinked = (apiFetch, extra = {}) => {
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <Windows />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { id: 'graph-7', metadata: { graphLinkSource: '3_17', ...extra } });
    });
  };

  it('shows the relationship tabs from the status socket, starts on All and loads one', async () => {
    const socket = statusSocket();
    const apiFetch = vi.fn(async () => ({ results: { graph: graphOf(4) } }));
    openLinked(apiFetch);
    expect(screen.getByText('Waiting for the linked session')).toBeInTheDocument();
    act(() => socket.receive('status', { session_id: '3_17', type: 'relationships', data: [{ type: 'FUND_FLOW', bgcolor: '#2563eb' }] }));
    expect(screen.getByRole('tablist', { name: 'Graph relationships' })).toBeInTheDocument();
    // All loads by itself once the relationships arrive.
    expect(screen.getByRole('tab', { name: 'All (*)' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'FUND_FLOW' })).toHaveAttribute('aria-selected', 'false');
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({ body: { id: 'relationship', source_id: '3_17', relationship: '*' } }));
    await userEvent.click(screen.getByRole('tab', { name: 'FUND_FLOW' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({ body: { id: 'relationship', source_id: '3_17', relationship: 'FUND_FLOW' } }));
    // The drawn tab is selected, read as words, in its backend colour.
    const tab = screen.getByRole('tab', { name: 'FUND_FLOW' });
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(tab).toHaveTextContent('Fund flow');
    expect(tab.style.getPropertyValue('--chip-bg')).toBe('#2563eb');
    expect(screen.getByRole('tab', { name: 'All (*)' })).toHaveAttribute('aria-selected', 'false');
  });

  it('a finished run loads All at once, without waiting for relationship tabs (a run with nodes only)', async () => {
    statusSocket();
    const apiFetch = vi.fn(async () => ({ results: { graph: { nodes: graphOf(3).nodes, edges: [] } } }));
    openLinked(apiFetch, { graphFinishedRun: true });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({ body: { id: 'relationship', source_id: '3_17', relationship: '*' } }));
  });

  it('a finished run with nothing in its session says so', async () => {
    statusSocket();
    openLinked(vi.fn(async () => ({ results: { graph: { nodes: [], edges: [] } } })), { graphFinishedRun: true });
    expect(await screen.findByText('No graph data')).toBeInTheDocument();
    expect(screen.getByText(/^Session 3_17 has no relationships to draw\./)).toBeInTheDocument();
  });

  it('an empty finished run can be loaded again', async () => {
    statusSocket();
    let graph = { nodes: [], edges: [] };
    openLinked(vi.fn(async () => ({ results: { graph } })), { graphFinishedRun: true });
    const again = await screen.findByRole('button', { name: 'Load again' });
    graph = graphOf(3);
    await userEvent.click(again);
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
  });

  it('keeps the window when a relationship has no data', async () => {
    const socket = statusSocket();
    openLinked(vi.fn(async () => ({ results: { graph: { nodes: [], edges: [] } } })));
    act(() => socket.receive('status', { session_id: '3_17', type: 'relationships', data: ['SMURFING'] }));
    expect(await screen.findByText('No graph data found for this session.')).toBeInTheDocument();
    expect(workspaceRef.windows.map((item) => item.id)).toContain('graph-7');
  });

  it('a failed relationship keeps the graph before it, under its own tab (audit D1)', async () => {
    const socket = statusSocket();
    openLinked(vi.fn(async (path, options) => {
      if (options?.body?.relationship === 'A') throw new Error('Neo4j unavailable');
      return { results: { graph: graphOf(4) } };
    }));
    act(() => socket.receive('status', { session_id: '3_17', type: 'relationships', data: ['A'] }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    await userEvent.click(screen.getByRole('tab', { name: 'A' }));
    expect(await screen.findByText(/The graph shown before is kept/)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'All (*)' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4');
  });

  it('a graph the Service left incomplete says so, and asks before an export (audit D1)', async () => {
    statusSocket();
    openLinked(vi.fn(async () => ({ results: { graph: graphOf(4) } })), { graphFinishedRun: true });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    act(() => getGraphStore('graph-7').setStatus({ state: 'ready', source: 'relationship', partial: true, received: { nodes: 4, edges: 0 }, expected: { nodes: 500, edges: 3 } }));
    expect(screen.getByText('Incomplete')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: /JSON/ }));
    expect(await screen.findByText(/4 of 500 entities and 0 of 3 links came/)).toBeInTheDocument();
  });

  it('a graph loaded while its run was going offers the rest; nothing is exported while loading (audit D4, D6)', async () => {
    statusSocket();
    const taskId = createTask({ origin: 'source', sourceSessionId: '3_17', windowId: 'source-3' });
    markTaskRunning(taskId);
    let size = 2;
    openLinked(vi.fn(async () => ({ results: { graph: graphOf(size) } })), { graphFinishedRun: true, taskId });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    // An icon only while the run is going (owner, 2026-12-04): named, no words shown.
    expect(screen.getByRole('button', { name: 'Run going: reload' })).toHaveTextContent(/^$/);
    act(() => finishTask(taskId, 'completed'));
    size = 5;
    // Once finished, the same dot, still (owner, 2026-12-04): no words.
    expect(screen.getByRole('button', { name: 'Run finished: reload' })).toHaveTextContent(/^$/);
    expect(document.querySelector('.graph_window_toolbar')).not.toHaveClass('is-run-live');
    await userEvent.click(screen.getByRole('button', { name: 'Run finished: reload' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    expect(screen.queryByRole('button', { name: /reload/ })).not.toBeInTheDocument();
  });

  it('the report names the domain of the run, not today\u2019s (audit D8); an edge weight is not an amount (E4)', async () => {
    statusSocket();
    const taskId = createTask({ origin: 'source', sourceSessionId: '3_17', windowId: 'source-3', domain: 'cdr' });
    finishTask(taskId, 'completed');
    openLinked(vi.fn(async () => ({ results: { graph: graphOf(3) } })), { graphFinishedRun: true, taskId, graphSettings: { edgeWeight: 'balance' } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(getGraphState('graph-7').weightKey).toBe('');
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Generate report…' }));
    const form = await screen.findByRole('dialog', { name: 'Generate graph report' });
    await userEvent.click(within(form).getByRole('button', { name: 'Generate PDF' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Generate graph report' })).not.toBeInTheDocument(), { timeout: 5000 });
    expect(renderGraphReportPdf.mock.calls.at(-1)[0].cover.domain).toMatch(/CDR|Telecom/i);
  });

  it('a finished run’s kept graph loads by its task, with no session (B-37); one the Service cut says so', async () => {
    statusSocket();
    const apiFetch = vi.fn(async () => ({ success: true, nodes: graphOf(3).nodes, edges: graphOf(3).edges, total_nodes: 9, total_edges: 8, complete: false, truncated_by: 'link_limit', expires_at: 'x' }));
    openLinked(apiFetch, { graphLinkSource: null, graphTaskId: 'T5' });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(apiFetch).toHaveBeenCalledWith('/get_graph', expect.objectContaining({ body: { id: 'relationship', task_id: 'T5' } }));
    const flag = screen.getByText('Incomplete');
    expect(flag.dataset.tooltip).toContain('cut it (link limit): 3 of 9 entities');
    expect(screen.queryByLabelText('Source ID')).not.toBeInTheDocument();
  });

  it('a report of a run says what it was made with (Q16)', async () => {
    expect(runSettingsLine({ rule: 'bank_rules', filter: ['Keep only the rows where A is "x".'], configVersions: { thresholds: '12', preset: 'baseline', mapping: null }, rulesSkipped: [{ rule: 'SMURFING', fields: [] }] }))
      .toBe('Run: rule bank_rules; dataframe filter: Keep only the rows where A is "x".; settings: thresholds version 12, preset baseline, mapping built-in; rules that could not run: SMURFING.');
    expect(runSettingsLine(null)).toBe('');
  });

  it.each([
    [404, 'graph_not_kept', /kept no graph of this run/],
    [410, 'graph_expired', /no longer kept \(24 hours\)/],
    [409, 'task_running', /still going/],
  ])('a kept graph that cannot be had: %s %s', async (status, code, text) => {
    statusSocket();
    openLinked(vi.fn(async () => { throw Object.assign(new Error('x'), { status, data: { code } }); }), { graphLinkSource: null, graphTaskId: 'T5' });
    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it('a kept graph with no relationships says so', async () => {
    statusSocket();
    openLinked(vi.fn(async () => ({ nodes: [], edges: [], complete: true })), { graphLinkSource: null, graphTaskId: 'T5' });
    expect(await screen.findByText('No graph data')).toBeInTheDocument();
  });

  it('a window of an earlier run never loads the newer one (audit D5)', async () => {
    const socket = statusSocket();
    const first = createTask({ origin: 'source', sourceSessionId: '3_17', windowId: 'source-3' });
    finishTask(first, 'completed');
    const apiFetch = vi.fn(async () => ({ results: { graph: graphOf(2) } }));
    openLinked(apiFetch, { graphFinishedRun: true, taskId: first });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    act(() => { createTask({ origin: 'source', sourceSessionId: '3_17', windowId: 'source-3' }); });
    act(() => socket.receive('status', { session_id: '3_17', type: 'relationships', data: ['A'] }));
    const before = apiFetch.mock.calls.length;
    await userEvent.click(screen.getByRole('tab', { name: 'A' }));
    expect(await screen.findByText(/shows an earlier run/)).toBeInTheDocument();
    expect(apiFetch.mock.calls.length).toBe(before);
  });

  it('unlinks but keeps the graph when the source is terminated; resets when it is closed', async () => {
    const socket = statusSocket();
    openLinked(vi.fn(async () => ({ results: { graph: graphOf(3) } })));
    act(() => socket.receive('status', { session_id: '3_17', type: 'relationships', data: ['A'] }));
    await userEvent.click(screen.getByRole('tab', { name: 'A' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    act(() => markGraphSessionTerminated('3_17'));
    await waitFor(() => expect(workspaceRef.windows[0].metadata.graphLinkSource).toBeNull());
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3');

    // Linked again, then the Source window is closed: production resets it.
    act(() => workspaceRef.updateWindowMetadata('graph-7', { metadata: { graphLinkSource: '4_17' } }));
    act(() => markGraphSessionClosed('4_17'));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '0'));
  });
});

describe('GraphWindowBody right-click menu and double-click', () => {
  // Node 1 is a hub of 40; 25 are shown.
  const open = async () => {
    cacheEvidenceGraph('tr-menu', { data: {}, ...graphOf(40) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-menu', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));

  it('lists production\'s node items; unported ones are shown but unavailable', async () => {
    await open();
    rightClick({ kind: 'node', id: 3, selection: [3] });
    const menu = screen.getByRole('menu', { name: 'Graph actions' });
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Expand Neighborhood' })).toHaveAttribute('aria-disabled', 'false');
    expect(screen.queryByRole('menuitem', { name: 'Delete Node' })).not.toBeInTheDocument();
    // Groups open as submenus (hover, click or →); Escape closes one level.
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    const edit = screen.getByRole('menu', { name: 'Edit' });
    expect(screen.getByRole('menuitem', { name: 'Delete Node' })).toHaveAttribute('aria-disabled', 'false');
    await userEvent.keyboard('{Escape}');
    expect(edit).not.toBeInTheDocument();
    expect(screen.getByRole('menu', { name: 'Graph actions' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('expand shows the hidden neighbours; collapse hides them again', async () => {
    await open();
    rightClick({ kind: 'node', id: 1, selection: [1] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Expand Neighborhood' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '40');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    rightClick({ kind: 'node', id: 1, selection: [1] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Collapse Neighborhood' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '1');
  });

  it('double-click shows one hidden neighbour past the limit', async () => {
    await open();
    act(() => canvasProps.current.onNodeDoubleClick(1));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '26');
  });

  it('an edge shows production\'s edge information', async () => {
    await open();
    const edgeKey = getGraphStore('graph-1').graph().edges()[0];
    rightClick({ kind: 'edge', id: edgeKey, selection: [] });
    const menu = screen.getByRole('menu', { name: 'Edge Information' });
    expect(menu).toHaveTextContent('Semantic: N/A');
    expect(menu).toHaveTextContent('Financial Flow: No');
  });
});

describe('GraphWindowBody empty window', () => {
  it('says a new graph starts by adding components (no button), and becomes one once something is added', async () => {
    renderGraph();
    expect(screen.getByText('No graph to render')).toBeInTheDocument();
    expect(screen.getByText('Tip:').parentElement).toHaveTextContent('Tip: To create an instant graph, start by adding components from the canvas context menu.');
    expect(screen.queryByRole('button', { name: 'Create new graph' })).not.toBeInTheDocument();
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Add' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Add Node' }));
    // The entity is chosen in a popup first (plain by default).
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '1'));
    expect(screen.queryByText('No graph to render')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Graph Alerts' })).toBeInTheDocument();
    // Kept as a blank graph: here the window prop is fixed, so that is
    // checked through a re-render with the new metadata (and a fresh store).
    cleanup();
    clearGraphStores();
    renderGraph({ metadata: { graphBlank: true } });
    expect(screen.queryByText('No graph to render')).not.toBeInTheDocument();
    expect(screen.getByText('New graph · 0 nodes')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Source ID' })).toHaveAttribute('placeholder', 'Enter source ID');
    // The three folded cards show on the blank graph too, dead (grey).
    ['Merged & Grouped', 'Pinned Evidence', 'Graph Alerts'].forEach((name) => {
      expect(screen.getByRole('region', { name })).toHaveClass('is-dead');
    });
  });

  it('shows no cards before a graph is chosen or created', () => {
    renderGraph();
    expect(screen.queryByRole('region', { name: 'Graph Alerts' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Merged & Grouped' })).not.toBeInTheDocument();
  });

  it('says when a typed window ID matches no Source window', async () => {
    renderGraph();
    await userEvent.type(screen.getByRole('combobox', { name: 'Source ID' }), 'source-9{Enter}');
    expect(await screen.findByText('The selected source window could not be found.')).toBeInTheDocument();
  });
});

describe('GraphWindowBody analysis tools (G2.3)', () => {
  // A chain 1-2-3-4 plus 1-4 weighted 10; all four shown.
  const open = async () => {
    cacheEvidenceGraph('tr-an', {
      data: {},
      nodes: [1, 2, 3, 4].map((id) => ({ id, label: `N${id}`, amount: id * 10 })),
      edges: [{ from: 1, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 4 }, { from: 1, to: 4, weight: 10 }],
    });
    renderGraph({ metadata: { evidence: { traceId: 'tr-an', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const store = () => getGraphStore('graph-1');

  it('Find Shortest Path asks for the mode, highlights the path and reports it', async () => {
    await open();
    rightClick({ kind: 'node', id: '1', selection: ['1', '4'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Paths' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Find Shortest Path' }));
    const dialog = screen.getByRole('dialog', { name: 'Find Shortest Path' });
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Path mode' }), 'weighted');
    await userEvent.click(screen.getByRole('button', { name: 'Find path' }));
    expect(dialog).not.toBeInTheDocument();
    expect(await screen.findByText('Path found. Nodes: 4. Total cost: 3.000.')).toBeInTheDocument();
    expect([...store().getMarkers().path.nodes].sort()).toEqual(['1', '2', '3', '4']);
    expect(JSON.parse(localStorage.getItem('linkx_path_options_v1'))).toMatchObject({ weighted: true, directed: false });
    // Clear Path Highlight (node menu) removes it.
    rightClick({ kind: 'node', id: '1', selection: ['1'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Clear Path Highlight' }));
    expect(store().hasMarkers('path')).toBe(false);
  });

  it('Visualize by Degree changes node styles; Reset Node Styles restores them', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Visualize by Degree' }));
    expect(store().getNode('1')).toMatchObject({ size: 40 });
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Reset Node Styles' }));
    expect(store().getNode('1').size).toBeUndefined();
  });

  it('Reset graph (toolbar): asks, then node styles and highlights back to the defaults; Undo brings them back', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Visualize by Degree' }));
    act(() => store().setMarkers('path', { nodes: ['1'], edges: [] }));
    expect(store().getNode('1')).toMatchObject({ size: 40 });
    await userEvent.click(screen.getByRole('button', { name: 'Reset graph' }));
    const dialog = await screen.findByRole('dialog', { name: /Reset graph/ });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(store().getNode('1').size).toBeUndefined());
    expect(store().hasMarkers('path')).toBe(false);
    expect(store().graph().order).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store().getNode('1')).toMatchObject({ size: 40 });
  });

  it('Filter Elements hides theme lines and remembers the choice on the device', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Filter Elements' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Theme lines' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(JSON.parse(localStorage.getItem('linkx_element_filters_v1'))).toMatchObject({ theme_lines: false, nodes: true });
  });

  it('Cut Points and communities report their result', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Cut Points' }));
    expect(await screen.findByText('No cut points found in the current visible graph.')).toBeInTheDocument();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Detect Communities' }));
    expect(await screen.findByText(/communit(y|ies) detected/)).toBeInTheDocument();
    expect(store().getNode('1').community_id).toBe(1);
  });
});

// A Graph window opened in the workspace, so metadata updates (settings)
// come back to it as in the app.
function LiveGraph({ metadata }) {
  const workspace = useWorkspace();
  workspaceRef = workspace;
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    workspace.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { title: 'Graph 1', metadata });
  }, [metadata, workspace]);
  const item = workspace.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH);
  return item ? <GraphWindowBody windowItem={item} /> : null;
}

describe('GraphWindowBody graph alerts (G2.4)', () => {
  // Node 1 is a hub with 24 shown neighbours: production's high-degree rule.
  const open = async (graph = graphOf(40)) => {
    cacheEvidenceGraph('tr-alerts', { data: {}, ...graph });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-alerts', reportId: 1 } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).not.toHaveAttribute('data-nodes', '0'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const graphWindow = () => workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH);
  const store = () => getGraphStore(graphWindow().id);
  const alertMenu = async (name) => {
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Alert Rules' }));
    await userEvent.click(screen.getByRole('menuitem', { name }));
  };

  it('cycles the whole graph on left-click and opens the picker on right-click', async () => {
    await open();
    const layoutOf = () => graphWindow().metadata.graphSettings?.layout?.type;
    const layout = screen.getByRole('button', { name: 'Layout' });
    await userEvent.click(layout);
    expect(layoutOf()).toBe('hierarchical');
    expect(screen.queryByRole('dialog', { name: 'Graph layout' })).not.toBeInTheDocument();
    fireEvent.contextMenu(layout);
    const dialog = screen.getByRole('dialog', { name: 'Graph layout' });
    const picker = within(dialog);
    expect(layoutOf()).toBe('hierarchical');
    expect(picker.getByRole('button', { name: 'Hierarchical' })).toHaveAttribute('aria-pressed', 'true');
    const scope = picker.getByRole('radiogroup', { name: 'Apply to' });
    const selectedOnly = within(scope).getByRole('radio', { name: 'Selected only' });
    expect(selectedOnly).toBeDisabled();
    expect(within(scope).getByRole('radio', { name: 'Whole graph' })).toBeChecked();
    expect(dialog.firstElementChild).toHaveTextContent('Apply to');
    expect(dialog.firstElementChild.nextElementSibling).toBe(scope);
    expect(within(picker.getByRole('button', { name: 'Concentric default' })).getByText('default', { selector: 'small' })).toBeInTheDocument();
    await userEvent.click(picker.getByRole('button', { name: 'Minimize crossed links' }));
    expect(layoutOf()).toBe('minimize_crossed_links');
    expect(screen.queryByRole('dialog', { name: 'Graph layout' })).not.toBeInTheDocument();
  });

  it('places only a selection without changing the whole graph layout', async () => {
    const moved = [['one', { x: 10, y: 20 }]];
    const layoutSelection = vi.fn(async () => moved);
    const placeNodes = vi.fn();
    canvasApi.current = { layoutSelection, placeNodes };
    await open();
    const ids = store().graph().nodes().slice(0, 2);
    act(() => store().setSelection(ids));
    fireEvent.contextMenu(screen.getByRole('button', { name: 'Layout' }));
    const picker = within(screen.getByRole('dialog', { name: 'Graph layout' }));
    const selectedOnly = picker.getByRole('radio', { name: 'Selected only' });
    const wholeGraph = picker.getByRole('radio', { name: 'Whole graph' });
    expect(selectedOnly).not.toBeChecked();
    await userEvent.click(picker.getByText('Selected only'));
    expect(selectedOnly).toBeChecked();
    expect(wholeGraph).not.toBeChecked();
    await userEvent.click(picker.getByRole('button', { name: 'Grid' }));
    expect(layoutSelection).toHaveBeenCalledWith(ids, 'grid');
    expect(placeNodes).toHaveBeenCalledWith(moved);
    expect(canvasProps.current.settings.layout.type).toBe('concentric');
    const layout = screen.getByRole('button', { name: 'Layout' });
    fireEvent.contextMenu(layout);
    expect(screen.getByRole('radio', { name: 'Selected only' })).toBeChecked();
    act(() => store().setSelection(store().graph().nodes().slice(1, 3)));
    expect(screen.getByRole('radio', { name: 'Selected only' })).toBeChecked();
    act(() => store().setSelection([]));
    expect(screen.getByRole('radio', { name: 'Whole graph' })).toBeChecked();
    act(() => store().setSelection(ids));
    expect(screen.getByRole('radio', { name: 'Whole graph' })).toBeChecked();
  });

  it('the first scan flags the hub, opens the panel and highlights it; a card focuses it in Info', async () => {
    const { subscribeContextTabRequests } = await import('../../../workspace/state/contextTabRequests.js');
    const requested = [];
    const unsubscribe = subscribeContextTabRequests((tab) => requested.push(tab));
    const hub = graphOf(40);
    hub.nodes = hub.nodes.map((node) => ({ ...node, account: `ACC-${node.id}` }));
    await open(hub);
    const panel = await screen.findByRole('region', { name: 'Graph Alerts' });
    // Starts folded, as an alerted node with its count and "!" badge; the
    // summary is its title and status.
    expect(panel).toHaveClass('is-collapsed');
    expect(panel).toHaveClass('is-bubble');
    expect(panel).toHaveTextContent('1 alert · 1 high');
    expect(panel.querySelector('.graph_card_node')).toHaveTextContent('×1');
    expect(panel.querySelector('.graph_card_node_badge')).not.toBeNull();
    // Its themed tooltip: title, summary, severity chips.
    const tip = within(panel).getByRole('tooltip', { hidden: true });
    expect(screen.getByRole('button', { name: 'Expand Graph Alerts' })).toHaveAttribute('aria-describedby', tip.id);
    expect(tip).toHaveTextContent('Graph Alerts');
    expect(tip).toHaveTextContent('1 alert · 1 high');
    expect(tip).toHaveTextContent('1 high');
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    expect(panel).toHaveTextContent('Highly connected');
    // Short card text; production's full text is the tooltip.
    expect(panel).toHaveTextContent('Hub linked to 24 nodes.');
    expect(panel).not.toHaveTextContent('structuring');
    expect(screen.getByRole('button', { name: /label : N1/ }).title).toMatch(/^Connected to 24 other nodes/);
    // Open, it has no fold or close button of its own: × folds it back into
    // the bubble (summary stays), and it is not dragged.
    expect(screen.queryByRole('button', { name: 'Close Graph Alerts' })).not.toBeInTheDocument();
    expect(panel.querySelector('.graph_overlay_fold')).toBeNull();
    // Grouped by severity, with the number that raised it.
    expect(within(panel).getByRole('region', { name: 'High severity' })).toHaveTextContent('24links');
    await userEvent.click(screen.getByRole('button', { name: 'Collapse Graph Alerts' }));
    expect(panel).toHaveClass('is-bubble');
    expect(panel).toHaveClass('is-collapsed');
    expect(panel).toHaveTextContent('1 alert · 1 high');
    expect(screen.queryByRole('combobox', { name: 'Name by' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    expect(panel).not.toHaveClass('is-collapsed');
    expect([...store().getMarkers().alert.nodes]).toEqual(['1']);
    // Name by: any property of the alerted nodes (Auto: the first one).
    expect(screen.getByRole('button', { name: /label : N1/ })).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Name by' }), 'account');
    await userEvent.click(await screen.findByRole('button', { name: /account : ACC-1/ }));
    // A key the flagged node has no value for falls back to Auto, and says so.
    act(() => store().patchNodes([['1', { account: '' }]])); // a data change rescans
    expect(await screen.findByText('No “account” on this node; named automatically.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /label : N1/ })).toBeInTheDocument();
    expect(requested).toEqual(['info']);
    // Escape folds it (the window is the active one).
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel).toHaveClass('is-collapsed');
    unsubscribe();
  });

  it('a clean graph still opens the panel and says so; Run Alert Scan rescans', async () => {
    await open(graphOf(3));
    const panel = await screen.findByRole('region', { name: 'Graph Alerts' });
    expect(panel).toHaveTextContent('No alerts in this graph.');
    await alertMenu('Run Alert Scan');
    expect(screen.getByRole('region', { name: 'Graph Alerts' })).toHaveTextContent('Scanning…');
    // (The summary is also in the bubble's tooltip.)
    expect((await screen.findAllByText('No alerts in this graph.')).length).toBeGreaterThan(0);
  });

  it('Disable Alert Rules clears the highlight and is kept in the window settings', async () => {
    await open();
    await screen.findByRole('region', { name: 'Graph Alerts' });
    await alertMenu('Disable Alert Rules');
    await waitFor(() => expect(store().hasMarkers('alert')).toBe(false));
    expect(screen.getByRole('region', { name: 'Graph Alerts' })).toHaveTextContent('Alert rules are off.');
    // Nothing to show: the folded card is dead and its bubble rechecks
    // instead of opening.
    expect(screen.getByRole('region', { name: 'Graph Alerts' })).toHaveClass('is-dead');
    await userEvent.click(screen.getByRole('button', { name: 'Recheck Graph Alerts' }));
    expect(screen.queryByRole('button', { name: /Rescan/ })).not.toBeInTheDocument();
    expect(graphWindow().metadata.graphSettings.alertRules).toBe(false);
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Alert Rules' }));
    expect(screen.getByRole('menuitem', { name: 'Enable Alert Rules' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Run Alert Scan' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('Configure Alert Rules saves the rules on the device and rescans with them', async () => {
    await open();
    await screen.findByRole('region', { name: 'Graph Alerts' });
    await alertMenu('Configure Alert Rules');
    const field = screen.getByRole('spinbutton', { name: /Minimum degree to alert/ });
    await userEvent.clear(field);
    await userEvent.type(field, '30');
    await userEvent.click(screen.getByRole('button', { name: 'Save rules' }));
    expect(JSON.parse(localStorage.getItem('linkx_alert_rules_v1'))).toMatchObject({ highDegreeMin: 30, heavyEdgePercentile: 95 });
    await waitFor(() => expect(store().hasMarkers('alert')).toBe(false));
  });
});

describe('GraphWindowBody cards: Show only these (owner, 2026-12-04)', () => {
  const open = async () => {
    // Node 1 is the hub of 2..30 (its alert); 31..40 hang off 31, apart from it.
    const graph = graphOf(40);
    graph.edges = graph.edges.map((edge) => (edge.to > 31 ? { from: 31, to: edge.to } : edge.to === 31 ? null : edge)).filter(Boolean);
    cacheEvidenceGraph('tr-only', { data: {}, ...graph });
    renderGraph({ metadata: { evidence: { traceId: 'tr-only', reportId: 1 } } });
    await screen.findByRole('region', { name: 'Graph Alerts' });
    await waitFor(() => expect(screen.getByRole('region', { name: 'Graph Alerts' })).toHaveTextContent('1 alert'));
  };
  const drawn = () => screen.getByTestId('canvas').getAttribute('data-nodes');

  it('the alerts card shows only its entities and their neighbours; pressed again, or Undo, the view comes back; Redo again', async () => {
    await open();
    const before = drawn();
    expect(before).not.toBe('30');
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    // It says what it scans (owner, 2026-12-04).
    expect(screen.getByRole('region', { name: 'Graph Alerts' })).toHaveTextContent('Scans only what is drawn');
    await userEvent.click(screen.getByRole('button', { name: 'Show only these (1)' }));
    // The hub and its 29 neighbours; 31..40 are not connected to it.
    await waitFor(() => expect(drawn()).toBe('30'));
    expect(screen.getByRole('button', { name: 'Show the whole view again' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Show the whole view again' }));
    await waitFor(() => expect(drawn()).toBe(before));

    await userEvent.click(screen.getByRole('button', { name: 'Show only these (1)' }));
    await waitFor(() => expect(drawn()).toBe('30'));
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(drawn()).toBe(before));
    expect(screen.getByRole('button', { name: 'Show only these (1)' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Redo' }));
    await waitFor(() => expect(drawn()).toBe('30'));
    expect(screen.getByRole('button', { name: 'Show the whole view again' })).toBeInTheDocument();
  });
});

describe('GraphWindowBody undo brings the camera back (owner, 2026-12-04)', () => {
  it('one history for the whole graph: edits (add, delete) and view steps (Bring to Front) undo and redo in order, by key too', async () => {
    cacheEvidenceGraph('tr-mixed', { data: {}, ...graphOf(5) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-mixed', reportId: 1 } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    const store = () => getGraphStore(workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH).id);
    const count = () => screen.getByTestId('canvas').getAttribute('data-nodes');
    await waitFor(() => expect(count()).toBe('5'));
    const menu = async (request, group, name) => {
      act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
      await userEvent.click(screen.getByRole('menuitem', { name: group }));
      await userEvent.click(screen.getByRole('menuitem', { name }));
    };
    const key = (shift = false) => fireEvent.keyDown(document, { key: shift ? 'Z' : 'z', code: 'KeyZ', ctrlKey: true, shiftKey: shift });

    await menu({ kind: 'canvas', id: null, selection: [] }, 'Add', 'Add Node');
    // The entity is chosen in a popup first (plain by default).
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(store().graph().order).toBe(6));
    await menu({ kind: 'node', id: '3', selection: ['3'] }, 'Edit', 'Delete Node');
    await waitFor(() => expect(store().graph().order).toBe(5));
    await menu({ kind: 'node', id: '2', selection: ['2'] }, 'Edit', 'Bring to Front');
    await waitFor(() => expect(count()).toBe('2'));

    key(); // Bring to Front undone
    await waitFor(() => expect(count()).toBe('5'));
    expect(store().graph().order).toBe(5);
    key(); // the deletion undone
    await waitFor(() => expect(store().graph().hasNode('3')).toBe(true));
    key(); // the new node undone
    await waitFor(() => expect(store().graph().order).toBe(5));
    expect(store().getSnapshot().history.canUndo).toBe(false);

    key(true); // the new node again
    await waitFor(() => expect(store().graph().order).toBe(6));
    key(true); // deleted again
    await waitFor(() => expect(store().graph().hasNode('3')).toBe(false));
    key(true); // focused again
    await waitFor(() => expect(count()).toBe('2'));
  });

  it('Ctrl+Z undoes and Ctrl+Shift+Z redoes (Cmd too); a typed-in field keeps its own undo', async () => {
    cacheEvidenceGraph('tr-keys', { data: {}, ...graphOf(5) });
    // Opened in the workspace: the window in front.
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-keys', reportId: 1 } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    const count = () => screen.getByTestId('canvas').getAttribute('data-nodes');
    await waitFor(() => expect(count()).toBe('5'));
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveAttribute('data-tooltip', 'Undo (Ctrl+Z)');
    expect(screen.getByRole('button', { name: 'Redo' })).toHaveAttribute('data-tooltip', 'Redo (Ctrl+Shift+Z)');
    // Nothing to undo yet: the key is left to the browser.
    expect(fireEvent.keyDown(document, { key: 'z', code: 'KeyZ', ctrlKey: true })).toBe(true);
    expect(workspaceRef.activeWindowId).toBe(workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH).id);

    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'node', id: '2', selection: ['2'] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Bring to Front' }));
    await waitFor(() => expect(count()).toBe('2'));

    const field = document.createElement('input');
    document.body.appendChild(field);
    fireEvent.keyDown(field, { key: 'z', code: 'KeyZ', ctrlKey: true });
    expect(count()).toBe('2');
    field.remove();

    expect(fireEvent.keyDown(document, { key: 'z', code: 'KeyZ', ctrlKey: true })).toBe(false);
    await waitFor(() => expect(count()).toBe('5'));
    fireEvent.keyDown(document, { key: 'Z', code: 'KeyZ', ctrlKey: true, shiftKey: true });
    await waitFor(() => expect(count()).toBe('2'));
    fireEvent.keyDown(document, { key: 'z', code: 'KeyZ', metaKey: true });
    await waitFor(() => expect(count()).toBe('5'));
  });

  it('uses the Graph shortcuts to select, copy and paste an edge, and fit the graph or selection', async () => {
    const selectAll = vi.fn();
    const select = vi.fn();
    const fit = vi.fn();
    const selectedIds = vi.fn();
    canvasApi.current = { selectAll, select, fit, selectedIds, getCamera: () => ({ position: { x: 90, y: 120 } }) };
    cacheEvidenceGraph('tr-shortcuts', { data: {}, ...graphOf(4) });
    render(
      <NotificationProvider><SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
        <WorkspaceProvider><LiveGraph metadata={{ evidence: { traceId: 'tr-shortcuts', reportId: 1 } }} /></WorkspaceProvider>
      </SessionContext.Provider></NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    const id = workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH).id;
    const store = getGraphStore(id);
    const key = store.graph().edges()[0];
    selectedIds.mockReturnValue({ nodes: [], edges: [key] });
    fireEvent.keyDown(document, { key: 'a', ctrlKey: true });
    expect(selectAll).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: 'c', metaKey: true });
    const copied = JSON.parse(localStorage.getItem(CLIPBOARD_KEY));
    expect(copied.nodes.map((node) => node.id)).toEqual(['1', '2']);
    expect(copied.edges).toHaveLength(1);
    fireEvent.keyDown(document, { key: 'v', ctrlKey: true });
    const pasted = store.graph().nodes().slice(4);
    expect(pasted).toHaveLength(2);
    expect(store.getPosition(pasted[0])).toEqual({ x: 90, y: 120 });
    expect(store.graph().hasDirectedEdge(...pasted)).toBe(true);
    fireEvent.keyDown(document, { key: 'End' });
    fireEvent.keyDown(document, { key: 'End', ctrlKey: true });
    expect(fit.mock.calls).toEqual([[], [[key]]]);
  });

  it('asks before Delete removes selected components and restores them in one undo step', async () => {
    const selectedIds = vi.fn();
    canvasApi.current = { selectedIds, select: vi.fn() };
    cacheEvidenceGraph('tr-delete-selection', { data: {}, ...graphOf(4) });
    render(
      <NotificationProvider><SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
        <WorkspaceProvider><LiveGraph metadata={{ evidence: { traceId: 'tr-delete-selection', reportId: 1 } }} /></WorkspaceProvider>
      </SessionContext.Provider></NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    const id = workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH).id;
    const store = getGraphStore(id);
    const [, key] = store.graph().edges();
    selectedIds.mockReturnValue({ nodes: ['2'], edges: [key] });
    const field = document.createElement('input');
    document.body.appendChild(field);
    expect(fireEvent.keyDown(field, { key: 'Delete' })).toBe(true);
    expect(fireEvent.keyDown(field, { key: 'a', ctrlKey: true })).toBe(true);
    field.remove();

    fireEvent.keyDown(document, { key: 'Delete' });
    const confirmation = await screen.findByRole('dialog', { name: 'Delete selected components?' });
    expect(confirmation).toHaveTextContent('1 item and 2 links');
    expect(store.graph().order).toBe(4);
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(confirmation).not.toBeInTheDocument());
    expect(store.graph().order).toBe(4);

    fireEvent.keyDown(document, { key: 'Delete' });
    const confirmed = await screen.findByRole('dialog', { name: 'Delete selected components?' });
    await userEvent.click(within(confirmed).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(store.graph().order).toBe(3));
    expect(store.graph().size).toBe(1);
    fireEvent.keyDown(document, { key: 'z', ctrlKey: true });
    await waitFor(() => expect(store.graph().order).toBe(4));
    expect(store.graph().size).toBe(3);
  });

  it('one Bring to Front after another; Undo steps back through them to the whole graph', async () => {
    // 1 linked to 2..5, and 5 to 6 and 7.
    const graph = graphOf(5);
    graph.nodes.push({ id: 6, label: 'N6' }, { id: 7, label: 'N7' });
    graph.edges.push({ from: 5, to: 6 }, { from: 5, to: 7 });
    cacheEvidenceGraph('tr-fronts', { data: {}, ...graph });
    renderGraph({ metadata: { evidence: { traceId: 'tr-fronts', reportId: 1 } } });
    const count = () => screen.getByTestId('canvas').getAttribute('data-nodes');
    await waitFor(() => expect(count()).toBe('7'));
    const front = async (id) => {
      act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'node', id, selection: [id] }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Bring to Front' }));
    };
    await front('2');
    await waitFor(() => expect(count()).toBe('2'));
    await front('5');
    await waitFor(() => expect(count()).toBe('4'));
    const store = getGraphStore('graph-1');
    expect([...store.getMarkers().path.nodes]).toEqual(['5']);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(count()).toBe('2'));
    expect([...store.getMarkers().path.nodes]).toEqual(['2']);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(count()).toBe('7'));
    await userEvent.click(screen.getByRole('button', { name: 'Redo' }));
    await waitFor(() => expect(count()).toBe('2'));
  });

  it('Bring to Front for a selection: the selected entities and their neighbours; shapes in it go over everything, in their order', async () => {
    // 1 linked to 2..5, and 5 to 6 and 7.
    const graph = graphOf(5);
    graph.nodes.push({ id: 6, label: 'N6' }, { id: 7, label: 'N7' }, { id: 8, label: 'N8' });
    graph.edges.push({ from: 5, to: 6 }, { from: 5, to: 7 });
    cacheEvidenceGraph('tr-many-fronts', { data: {}, ...graph });
    renderGraph({ metadata: { evidence: { traceId: 'tr-many-fronts', reportId: 1 } } });
    const count = () => screen.getByTestId('canvas').getAttribute('data-nodes');
    await waitFor(() => expect(count()).toBe('8'));
    const store = getGraphStore('graph-1');
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'node', id: '6', selection: ['6', '2'] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Bring to Front' }));
    // 6 with 5, and 2 with 1: four; 8 (alone) and the rest go.
    await waitFor(() => expect(count()).toBe('4'));
    expect([...store.getMarkers().path.nodes].sort()).toEqual(['2', '6']);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(count()).toBe('8'));
    // Shapes: both over everything, the nearer one still nearer; one undo step.
    act(() => {
      store.addNode({ id: 'sa', annotationType: 'shape', shape: 'box', areaWidth: 50, areaHeight: 50, layer: 'back', zOrder: 1 });
      store.addNode({ id: 'sb', annotationType: 'shape', shape: 'box', areaWidth: 50, areaHeight: 50, layer: 'back', zOrder: 5 });
      store.addNode({ id: 'sc', annotationType: 'shape', shape: 'box', areaWidth: 50, areaHeight: 50, layer: 'front', zOrder: 3 });
    });
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'node', id: 'sb', selection: ['sb', 'sa', '1'] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(screen.getByRole('menuitem', { name: 'Send to Back' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Bring to Front' }));
    expect(store.getNode('sa')).toMatchObject({ layer: 'front', zOrder: 4 });
    expect(store.getNode('sb')).toMatchObject({ layer: 'front', zOrder: 5 });
    expect(store.getNode('1').layer).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getNode('sa')).toMatchObject({ layer: 'back', zOrder: 1 });
    expect(store.getNode('sb')).toMatchObject({ layer: 'back', zOrder: 5 });
  });

  afterEach(() => { canvasApi.current = null; });

  it('Bring to Front is undone with the view as it stood, zoom and pan', async () => {
    canvasApi.current = { fit: vi.fn(), select: vi.fn(), focus: vi.fn(), setViewport: vi.fn() };
    cacheEvidenceGraph('tr-camera', { data: {}, ...graphOf(5) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-camera', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    const store = getGraphStore('graph-1');
    const camera = { zoom: 0.8, pan: { x: 12, y: 34 }, width: 600, height: 400 };
    act(() => store.setViewport(camera));
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'node', id: '2', selection: ['2'] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Bring to Front' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    act(() => store.setViewport({ zoom: 2, pan: { x: 0, y: 0 }, width: 600, height: 400 }));
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    await waitFor(() => expect(canvasApi.current.setViewport).toHaveBeenCalledWith(camera));
    expect(store.hasMarkers('path')).toBe(false);
  });
});

describe('GraphWindowBody alerts panel behaviour', () => {
  it('waits for a streamed graph to finish before opening by itself', async () => {
    const store = getGraphStore('graph-1');
    renderGraph({ metadata: { evidence: { traceId: 'tr-stream', reportId: 1 } }, apiFetch: vi.fn(() => new Promise(() => {})) });
    // First chunk: no hub yet. Still loading, so the panel must not use up its auto-open.
    act(() => {
      store.setStatus({ state: 'loading', progressive: true });
      store.replace(graphOf(3));
    });
    await new Promise((resolve) => { setTimeout(resolve, 250); });
    expect(screen.queryByRole('region', { name: 'Graph Alerts' })).not.toBeInTheDocument();
    act(() => {
      store.replace(graphOf(20));
      store.setStatus({ state: 'ready', source: 'evidence' });
    });
    expect(await screen.findByRole('region', { name: 'Graph Alerts' })).toHaveTextContent('1 alert · 1 high');
  });

  it('open, it drags by its header and folds back to the stack; it resizes from its top-left corner and keeps that size while open', async () => {
    cacheEvidenceGraph('tr-drag', { data: {}, ...graphOf(20) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-drag', reportId: 1 } } });
    const panel = await screen.findByRole('region', { name: 'Graph Alerts' });
    const stage = panel.parentElement;
    Object.defineProperty(stage, 'clientWidth', { configurable: true, value: 800 });
    Object.defineProperty(stage, 'clientHeight', { configurable: true, value: 600 });
    Object.defineProperty(panel, 'offsetWidth', { configurable: true, get: () => parseFloat(panel.style.width) || 300 });
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, get: () => parseFloat(panel.style.height) || 380 });
    Object.defineProperty(panel, 'offsetLeft', { configurable: true, get: () => 480 });
    Object.defineProperty(panel, 'offsetTop', { configurable: true, get: () => 200 });
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    const { fireEvent } = await import('@testing-library/react');
    if (!window.PointerEvent) window.PointerEvent = class extends MouseEvent {};
    // The header drags it; folding sends it back to the stack, and the next
    // unfold starts there.
    fireEvent.pointerDown(panel.querySelector('header'), { button: 0, clientX: 600, clientY: 210 });
    fireEvent.pointerMove(document, { clientX: 500, clientY: 260 });
    fireEvent.pointerUp(document);
    expect(panel).toHaveClass('is-moved');
    await userEvent.click(screen.getByRole('button', { name: 'Collapse Graph Alerts' }));
    expect(panel).not.toHaveClass('is-moved');
    expect(panel.style.left).toBe('');
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    expect(panel).not.toHaveClass('is-moved');
    // The top-left grip grows it up and to the left (anchored bottom-right).
    fireEvent.pointerDown(panel.querySelector('.graph_overlay_resize'), { button: 0, clientX: 480, clientY: 200 });
    fireEvent.pointerMove(document, { clientX: 420, clientY: 160 });
    expect(panel.style.width).toBe('360px');
    expect(panel.style.height).toBe('420px');
    // Not below its smallest size, nor past the canvas.
    fireEvent.pointerMove(document, { clientX: 700, clientY: 500 });
    expect(panel.style.width).toBe('240px');
    expect(panel.style.height).toBe('200px');
    fireEvent.pointerMove(document, { clientX: -900, clientY: -900 });
    expect(panel.style.width).toBe('800px');
    expect(panel.style.height).toBe('600px');
    fireEvent.pointerMove(document, { clientX: 420, clientY: 160 });
    fireEvent.pointerUp(document);
    expect(getGraphStore('graph-1').getUi('alertsSize')).toEqual({ width: 360, height: 420 });
    // Kept for the next mount.
    cleanup();
    renderGraph({ metadata: { evidence: { traceId: 'tr-drag', reportId: 1 } } });
    const again = await screen.findByRole('region', { name: 'Graph Alerts' });
    expect(again.style.width).toBe('360px');
    expect(again.style.height).toBe('420px');
    // Folded and opened again: back to its initial size.
    await userEvent.click(screen.getByRole('button', { name: 'Collapse Graph Alerts' }));
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    expect(again.style.width).toBe('');
    expect(again.style.height).toBe('');
    expect(getGraphStore('graph-1').getUi('alertsSize')).toBeNull();
  });
});

describe('GraphWindowBody pinned evidence (G2.4b)', () => {
  // A chain 1-2-3 plus a backend edge e9 (3 → 4); all shown.
  const open = async () => {
    cacheEvidenceGraph('tr-pin', {
      data: {},
      nodes: [1, 2, 3, 4].map((id) => ({ id, label: `N${id}` })),
      edges: [{ from: 1, to: 2 }, { from: 2, to: 3 }, { id: 'e9', from: 3, to: 4 }],
    });
    renderGraph({ metadata: { evidence: { traceId: 'tr-pin', reportId: 1 }, graphSettings: { alertRules: false } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const store = () => getGraphStore('graph-1');
  const evidenceItem = async (request, name) => {
    rightClick(request);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Evidence' }));
    return screen.getByRole('menuitem', { name });
  };

  it('pins the right-clicked node (outlined), then only Unpin applies; unpinning removes it', async () => {
    await open();
    const node = { kind: 'node', id: '2', selection: ['2'] };
    expect(await evidenceItem(node, 'Unpin Evidence')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin Evidence' }));
    expect(getPinnedEvidence().map((item) => `${item.type}:${item.id}`)).toEqual(['node:2']);
    await waitFor(() => expect([...store().getMarkers().pinned.nodes]).toEqual(['2']));
    expect(await evidenceItem(node, 'Pin Evidence')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Unpin Evidence' }));
    expect(getPinnedEvidence()).toEqual([]);
    await waitFor(() => expect(store().hasMarkers('pinned')).toBe(false));
  });

  it('pins a selection with its selected edges, stored by backend edge id', async () => {
    await open();
    rightClick({ kind: 'node', id: '3', selection: ['3', '4'], edgeSelection: ['id:e9'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Evidence' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin Evidence' }));
    expect(getPinnedEvidence().map((item) => `${item.type}:${item.id}`)).toEqual(['edge:e9', 'node:4', 'node:3']);
    await waitFor(() => expect([...store().getMarkers().pinned.edges]).toEqual(['id:e9']));
  });

  it('Show opens the Pinned Evidence card expanded; other graphs are counted; Clear asks first', async () => {
    pinEvidence([{ type: 'node', id: 'elsewhere', data: { label: 'Other graph' } }]);
    await open();
    pinEvidence([{ type: 'node', id: '1', data: { label: 'N1' } }]);
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pinned Evidence' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Show Pinned Evidence' }));
    const card = screen.getByRole('region', { name: 'Pinned Evidence' });
    expect(card).not.toHaveClass('is-collapsed');
    expect(card).toHaveTextContent('1 pinned in this graph');
    expect(card).toHaveTextContent('label : N1');
    expect(card).toHaveTextContent('1 more pinned in other graphs.');
    expect(card).not.toHaveTextContent('Other graph');
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pinned Evidence' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Clear Pinned Evidence' }));
    expect(screen.getByRole('dialog', { name: 'Clear Pinned Evidence' })).toHaveTextContent('Remove all 2 pinned item(s)?');
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(getPinnedEvidence()).toEqual([]);
    expect(await screen.findByText('Cleared 2 pinned item(s).')).toBeInTheDocument();
  });

  it('Show and Clear are unavailable while nothing is pinned', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pinned Evidence' }));
    expect(screen.getByRole('menuitem', { name: 'Show Pinned Evidence' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'Clear Pinned Evidence' })).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('GraphWindowBody Show Pinned Evidence past the limit', () => {
  it('shows pinned nodes the limit hides (and both ends of pinned edges)', async () => {
    // 40 nodes, 25 shown; node 33 and the edge 1 → 38 are pinned.
    const graph = graphOf(40);
    graph.edges = graph.edges.map((edge) => (edge.to === 38 ? { ...edge, id: 'e38' } : edge));
    cacheEvidenceGraph('tr-pin-limit', { data: {}, ...graph });
    pinEvidence([{ type: 'node', id: '33' }, { type: 'edge', id: 'e38' }]);
    renderGraph({ metadata: { evidence: { traceId: 'tr-pin-limit', reportId: 1 }, graphSettings: { alertRules: false } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pinned Evidence' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Show Pinned Evidence' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '27');
    const shown = new Set(canvasProps.current.view.nodeIds);
    expect(shown.has('33') && shown.has('38') && shown.has('1')).toBe(true);
    expect(screen.getByRole('region', { name: 'Pinned Evidence' })).toHaveTextContent('2 pinned in this graph');
  });
});

describe('GraphWindowBody Pinned Evidence card', () => {
  const open = async () => {
    cacheEvidenceGraph('tr-card', { data: {}, ...graphOf(40) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-card', reportId: 1 }, graphSettings: { alertRules: false } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
  };

  it('opens folded once a graph with pinned items has loaded; a card shows a hidden item; × unpins', async () => {
    pinEvidence([{ type: 'node', id: '33' }]);
    await open();
    const card = await screen.findByRole('region', { name: 'Pinned Evidence' });
    expect(card).toHaveClass('is-collapsed');
    expect(card).toHaveTextContent('1 pinned in this graph');
    await userEvent.click(screen.getByRole('button', { name: 'Expand Pinned Evidence' }));
    expect(card).toHaveTextContent('not shown at this limit');
    await userEvent.click(screen.getByRole('button', { name: /^label : N33/ }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '26');
    await userEvent.click(screen.getByRole('button', { name: 'Unpin label : N33' }));
    expect(getPinnedEvidence()).toEqual([]);
    expect(card).toHaveTextContent('None in this graph');
  });

  it('shows dead (grey, folded) without pinned items, and comes alive when something is pinned', async () => {
    await open();
    const card = await screen.findByRole('region', { name: 'Pinned Evidence' });
    expect(card).toHaveClass('is-dead');
    expect(screen.getByRole('button', { name: 'Recheck Pinned Evidence' })).toBeInTheDocument();
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'node', id: '2', selection: ['2'] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Evidence' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin Evidence' }));
    expect(screen.getByRole('region', { name: 'Pinned Evidence' })).toHaveTextContent('1 pinned in this graph');
    expect(screen.getByRole('region', { name: 'Pinned Evidence' })).not.toHaveClass('is-dead');
  });
});

describe('GraphWindowBody saved views (G2.4c)', () => {
  const open = async () => {
    cacheEvidenceGraph('tr-views', { data: {}, ...graphOf(40) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-views', reportId: 1 }, graphSettings: { alertRules: false } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const viewsMenu = async (name) => {
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Views' }));
    return screen.queryByRole('menuitem', { name });
  };

  it('saves the expanded view, and loading it brings back exactly those nodes and settings', async () => {
    await open();
    expect(await viewsMenu('Load View')).not.toBeInTheDocument(); // nothing saved yet
    await userEvent.keyboard('{Escape}{Escape}');
    rightClick({ kind: 'node', id: '1', selection: ['1'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Expand Neighborhood' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '40');
    await userEvent.click(await viewsMenu('Save View'));
    const name = screen.getByRole('textbox', { name: 'View name' });
    expect(name.value).toMatch(/^View \d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
    await userEvent.clear(name);
    await userEvent.type(name, 'Whole hub');
    await userEvent.click(screen.getByRole('button', { name: 'Save view' }));
    expect(await screen.findByText('View “Whole hub” saved.')).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem('linkx_saved_views_v1'));
    expect(stored[0]).toMatchObject({ name: 'Whole hub', scopeId: 'graph_40_39_2073939184', settings: { limitMin: 0, limitMax: 25 } });
    expect(stored[0].visibleNodes).toHaveLength(40);
    // Change the view: collapse the hub, then load the saved view.
    rightClick({ kind: 'node', id: '1', selection: ['1'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Collapse Neighborhood' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '1');
    await userEvent.click(await viewsMenu('Load View'));
    expect(screen.getByRole('combobox', { name: 'Saved view' })).toHaveTextContent('Whole hub');
    await userEvent.click(screen.getByRole('button', { name: 'Load view' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '40'));
    expect(await screen.findByText('View “Whole hub” loaded.')).toBeInTheDocument();
  });

  it('applies a view production saved (its settings keys, its visible nodes)', async () => {
    const ids = Array.from({ length: 40 }, (_, i) => String(i + 1));
    localStorage.setItem('linkx_saved_views_v1', JSON.stringify([{
      name: 'From production',
      scopeId: 'graph_40_39_2073939184',
      visibleNodes: ids.slice(30),
      settings: { limitMin: 30, limitMax: 40, layoutType: 'circle', alertRules: false },
    }]));
    await open();
    await userEvent.click(await viewsMenu('Load View'));
    await userEvent.click(screen.getByRole('button', { name: 'Load view' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '10'));
    expect([...canvasProps.current.view.nodeIds].sort()).toEqual(ids.slice(30).sort());
    const graphWindow = workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH);
    expect(graphWindow.metadata.graphSettings).toMatchObject({ limit: { min: 30, max: 40 }, layout: { type: 'circle' } });
  });

  it('removes saved views of this graph', async () => {
    localStorage.setItem('linkx_saved_views_v1', JSON.stringify([
      { name: 'A', scopeId: 'graph_40_39_2073939184' }, { name: 'B', scopeId: 'graph_40_39_2073939184' },
    ]));
    await open();
    await userEvent.click(await viewsMenu('Remove Saved Views'));
    await userEvent.click(screen.getByRole('checkbox', { name: 'A' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(await screen.findByText('Removed 1 saved view(s).')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('linkx_saved_views_v1')).map((view) => view.name)).toEqual(['B']);
  });
});

describe('GraphWindowBody undo / redo (G2.4d)', () => {
  const open = async (count = 40) => {
    cacheEvidenceGraph('tr-history', { data: {}, ...graphOf(count) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-history', reportId: 1 }, graphSettings: { alertRules: false } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).not.toHaveAttribute('data-nodes', '0'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const store = () => getGraphStore(workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH).id);

  it('the toolbar undoes and redoes an expand and a style change', async () => {
    await open();
    const undo = screen.getByRole('button', { name: 'Undo' });
    const redo = screen.getByRole('button', { name: 'Redo' });
    expect(undo).toBeDisabled();
    expect(redo).toBeDisabled();
    rightClick({ kind: 'node', id: '1', selection: ['1'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Expand Neighborhood' }));
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Visualize by Degree' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '40');
    expect(store().getNode('1').size).toBeDefined();
    await userEvent.click(undo);
    expect(store().getNode('1').size).toBeUndefined();
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '40');
    await userEvent.click(undo);
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25');
    expect(undo).toBeDisabled();
    await userEvent.click(redo);
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '40');
    await userEvent.click(redo);
    expect(store().getNode('1').size).toBeDefined();
    expect(redo).toBeDisabled();
  });

  it('a double-click expand can be undone', async () => {
    await open();
    act(() => canvasProps.current.onNodeDoubleClick('1'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '26');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25');
  });

  it('says once that history is off for graphs above 4,500 entities', async () => {
    await open(2300);
    rightClick({ kind: 'node', id: '1', selection: ['1'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Collapse Neighborhood' }));
    expect(await screen.findByText('Undo and Redo are off for this graph: it holds more than 4,500 entities and links together.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });
});

describe('GraphWindowBody semantic legend', () => {
  it('shows production\'s Relationship Types for NBE once a graph is drawn, and none on an empty window', async () => {
    renderGraph();
    expect(screen.queryByRole('note', { name: 'Relationship Types' })).not.toBeInTheDocument();
    cleanup();
    cacheEvidenceGraph('tr-legend', { data: {}, ...graphOf(3) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-legend', reportId: 1 }, graphSettings: { alertRules: false } } });
    const legend = await screen.findByRole('note', { name: 'Relationship Types' });
    expect(legend).toHaveTextContent('Observed financial transfer');
    expect(legend).toHaveTextContent('Time-ordered sequence (not a transfer)');
    expect(legend).toHaveTextContent('Analytical grouping (shared property)');
    expect(legend).toHaveTextContent('Node flag (property of transaction)');
  });
});

describe('GraphWindowBody overlay cards stay put', () => {
  if (!window.PointerEvent) window.PointerEvent = class extends MouseEvent {};

  it('cards keep their state when the window body remounts (docked <-> floating)', async () => {
    pinEvidence([{ type: 'node', id: '2' }]);
    cacheEvidenceGraph('tr-remount', { data: {}, ...graphOf(20) });
    const metadata = { evidence: { traceId: 'tr-remount', reportId: 1 } };
    renderGraph({ metadata });
    await screen.findByRole('region', { name: 'Pinned Evidence' });
    await screen.findByRole('region', { name: 'Graph Alerts' });
    await userEvent.click(screen.getByRole('button', { name: 'Expand Pinned Evidence' }));
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    // Same window, new body (as a mode switch does); the store is kept.
    cleanup();
    renderGraph({ metadata });
    const pinned = await screen.findByRole('region', { name: 'Pinned Evidence' });
    expect(pinned).not.toHaveClass('is-collapsed');
    expect(pinned).toHaveTextContent('1 pinned in this graph');
    expect(await screen.findByRole('region', { name: 'Graph Alerts' })).not.toHaveClass('is-collapsed'); // open stays open
  });

  it('the card last clicked comes on top, also after a remount', async () => {
    pinEvidence([{ type: 'node', id: '2' }]);
    cacheEvidenceGraph('tr-front', { data: {}, ...graphOf(20) });
    const metadata = { evidence: { traceId: 'tr-front', reportId: 1 } };
    renderGraph({ metadata });
    const pinned = await screen.findByRole('region', { name: 'Pinned Evidence' });
    const alerts = await screen.findByRole('region', { name: 'Graph Alerts' });
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.pointerDown(pinned.querySelector('.graph_overlay_bubble'), { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerUp(document);
    expect(pinned).toHaveClass('is-front');
    expect(alerts).not.toHaveClass('is-front');
    await userEvent.click(screen.getByRole('button', { name: 'Expand Graph Alerts' }));
    expect(alerts).toHaveClass('is-front');
    expect(pinned).not.toHaveClass('is-front');
    cleanup();
    renderGraph({ metadata });
    expect(await screen.findByRole('region', { name: 'Graph Alerts' })).toHaveClass('is-front');
  });
});

describe('GraphWindowBody on-graph components menu', () => {
  const openMenu = () => userEvent.click(screen.getByRole('button', { name: 'On-graph components' }));
  const item = (name) => screen.getByRole('menuitemcheckbox', { name });

  it('lists the components, all shown by default', async () => {
    cacheEvidenceGraph('tr-ov1', { data: {}, ...graphOf(20) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-ov1', reportId: 1 } } });
    await screen.findByRole('note', { name: 'Relationship Types' });
    await openMenu();
    ['Minimap', 'Relationship legend', 'Graph Alerts', 'Pinned Evidence'].forEach((name) => {
      expect(item(name)).toHaveAttribute('aria-checked', 'true');
    });
    expect(canvasProps.current.showMinimap).toBe(true);
  });

  it('hides and shows the legend and the minimap, and remembers it on the device', async () => {
    cacheEvidenceGraph('tr-ov2', { data: {}, ...graphOf(20) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-ov2', reportId: 1 } } });
    await screen.findByRole('note', { name: 'Relationship Types' });
    await openMenu();
    await userEvent.click(item('Relationship legend'));
    await userEvent.click(item('Minimap'));
    expect(screen.queryByRole('note', { name: 'Relationship Types' })).not.toBeInTheDocument();
    expect(canvasProps.current.showMinimap).toBe(false);
    expect(JSON.parse(localStorage.getItem(OVERLAY_PREFS_KEY))).toMatchObject({ legend: false, minimap: false, alerts: true });
    await userEvent.click(item('Relationship legend'));
    expect(screen.getByRole('note', { name: 'Relationship Types' })).toBeInTheDocument();
  });

  it('a hidden card stays hidden after load; turning it on opens it; Run Alert Scan shows it again', async () => {
    localStorage.setItem(OVERLAY_PREFS_KEY, JSON.stringify({ alerts: false }));
    cacheEvidenceGraph('tr-ov3', { data: {}, ...graphOf(20) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-ov3', reportId: 1 } } });
    await screen.findByRole('note', { name: 'Relationship Types' });
    await new Promise((resolve) => { setTimeout(resolve, 250); });
    expect(screen.queryByRole('region', { name: 'Graph Alerts' })).not.toBeInTheDocument();
    await openMenu();
    await userEvent.click(item('Graph Alerts'));
    expect(await screen.findByRole('region', { name: 'Graph Alerts' })).toBeInTheDocument();
    await userEvent.click(item('Graph Alerts'));
    expect(screen.queryByRole('region', { name: 'Graph Alerts' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Alert Rules' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Run Alert Scan' }));
    expect(await screen.findByRole('region', { name: 'Graph Alerts' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(OVERLAY_PREFS_KEY)).alerts).toBe(true);
  });

  it('All hides every component, is mixed when some show, and shows them all again', async () => {
    cacheEvidenceGraph('tr-ov5', { data: {}, ...graphOf(20) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-ov5', reportId: 1 } } });
    await screen.findByRole('note', { name: 'Relationship Types' });
    await openMenu();
    expect(item('All')).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(item('All'));
    expect(item('All')).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByRole('note', { name: 'Relationship Types' })).not.toBeInTheDocument();
    expect(canvasProps.current.showMinimap).toBe(false);
    expect(Object.values(JSON.parse(localStorage.getItem(OVERLAY_PREFS_KEY))).every((on) => on === false)).toBe(true);
    await userEvent.click(item('Minimap'));
    expect(item('All')).toHaveAttribute('aria-checked', 'mixed');
    await userEvent.click(item('All'));
    expect(item('All')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('note', { name: 'Relationship Types' })).toBeInTheDocument();
    // Every card and mark; the grid lines stand apart and stay as they were.
    const { grid, ...together } = JSON.parse(localStorage.getItem(OVERLAY_PREFS_KEY));
    expect(Object.values(together).every((on) => on === true)).toBe(true);
    expect(grid).toBe(false);
    await userEvent.click(item('Grid lines'));
    expect(canvasProps.current.showGrid).toBe(true);
    expect(item('All')).toHaveAttribute('aria-checked', 'true');
  });

  it('closes on Escape', async () => {
    cacheEvidenceGraph('tr-ov4', { data: {}, ...graphOf(5) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-ov4', reportId: 1 } } });
    await screen.findByRole('note', { name: 'Relationship Types' });
    await openMenu();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu', { name: 'On-graph components' })).not.toBeInTheDocument();
  });
});

describe('GraphWindowBody zoom to area', () => {
  it('the toolbar tool puts a drag layer over the canvas until Escape', async () => {
    cacheEvidenceGraph('tr-zoom', { data: {}, ...graphOf(5) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-zoom', reportId: 1 } } });
    await screen.findByRole('note', { name: 'Relationship Types' });
    const tool = screen.getByRole('button', { name: 'Zoom to area' });
    await userEvent.click(tool);
    expect(tool).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Drag a box to zoom into it/)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(tool).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText(/Drag a box to zoom into it/)).not.toBeInTheDocument();
  });

  it('is unavailable on an empty window', () => {
    renderGraph({ metadata: { graphBlank: true } });
    expect(screen.getByRole('button', { name: 'Zoom to area' })).toBeDisabled();
  });
});

describe('GraphWindowBody graph editing (G3.1)', () => {
  // Node 1 linked to 2..5; all shown.
  const open = async () => {
    cacheEvidenceGraph('tr-edit', { data: {}, ...graphOf(5) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-edit', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const choose = async (group, name) => {
    if (group) await userEvent.click(screen.getByRole('menuitem', { name: group }));
    await userEvent.click(screen.getByRole('menuitem', { name }));
  };
  const canvas = () => screen.getByTestId('canvas');

  it('the folded cards stay on a new graph once nodes are added', async () => {
    renderGraph({ metadata: { graphBlank: true, graphSettings: { showLabels: true, performance: false } } });
    expect(screen.getByRole('region', { name: 'Graph Alerts' })).toHaveClass('is-dead');
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await choose('Add', 'Add Node');
    // The entity is chosen in a popup first (plain by default).
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '1'));
    await new Promise((resolve) => { setTimeout(resolve, 250); });
    ['Merged & Grouped', 'Pinned Evidence', 'Graph Alerts'].forEach((name) => {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    });
  });

  it('Add Node on a new graph: one node, named as production when labels are on', async () => {
    renderGraph({ metadata: { graphBlank: true, graphSettings: { showLabels: true, performance: false } } });
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await choose('Add', 'Add Node');
    // The entity is chosen in a popup first (plain by default).
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '1'));
    const [id] = getGraphStore('graph-1').graph().nodes();
    expect(getGraphStore('graph-1').getNode(id).label).toBe(`Node ${id}`);
    // Laid out by hand: no layout of the whole view is due.
    expect(getGraphStore('graph-1').getLayoutSignature()).not.toBe('');
  });

  it('double-clicks (owner, 2026-12-07): the empty canvas adds a node there, a link edits its text on it, a label edits its text', async () => {
    await open();
    const store = getGraphStore('graph-1');
    // The empty canvas: Add Node's popup, placed at that point.
    act(() => canvasProps.current.onCanvasDoubleClick({ position: { x: 40, y: 60 }, x: 10, y: 10 }));
    await userEvent.type(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('textbox', { name: 'Node label' }), 'Shell Co');
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '6'));
    const added = store.graph().nodes().find((id) => store.getNode(id).label === 'Shell Co');
    expect(store.getPosition(added)).toEqual({ x: 40, y: 60 });
    // A double-click on an icon of the popup adds the node with it at once.
    act(() => canvasProps.current.onCanvasDoubleClick({ position: { x: 90, y: 10 }, x: 10, y: 10 }));
    await userEvent.dblClick(within(screen.getByRole('dialog', { name: 'Add Node' })).getByRole('option', { name: 'Bank Account' }));
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '7'));
    expect(screen.queryByRole('dialog', { name: 'Add Node' })).not.toBeInTheDocument();
    const bank = store.graph().nodes().find((id) => store.getNode(id).node_identity === 'Bank Account');
    expect(store.getNode(bank).iconPath).toContain('Bank Account.svg');
    // A link: its label and sub text in a box on it; Enter saves, one undo step.
    const [edgeKey] = store.graph().edges();
    act(() => canvasProps.current.onEdgeDoubleClick(edgeKey, { x: 50, y: 50 }));
    const box = screen.getByRole('dialog', { name: 'Link text' });
    await userEvent.type(within(box).getByRole('textbox', { name: 'Label' }), 'pays');
    await userEvent.type(within(box).getByRole('textbox', { name: 'Sub text' }), '2026-03-04 14:22{Enter}');
    expect(screen.queryByRole('dialog', { name: 'Link text' })).not.toBeInTheDocument();
    expect(store.getEdge(edgeKey)).toMatchObject({ label: 'pays', subLabel: '2026-03-04 14:22' });
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getEdge(edgeKey).subLabel).toBeUndefined();
    // No footer; a reset inside each field puts back what it held (off until changed).
    act(() => canvasProps.current.onEdgeDoubleClick(edgeKey, { x: 50, y: 50 }));
    const again = screen.getByRole('dialog', { name: 'Link text' });
    expect(again).not.toHaveTextContent('Enter saves');
    const reset = within(again).getByRole('button', { name: 'Reset label' });
    expect(reset).toBeDisabled();
    await userEvent.type(within(again).getByRole('textbox', { name: 'Label' }), 'zz');
    expect(within(again).getByRole('textbox', { name: 'Label' })).toHaveValue('zz');
    await userEvent.click(reset);
    // Back to what it held when the box opened (empty: the undo above).
    expect(within(again).getByRole('textbox', { name: 'Label' })).toHaveValue('');
    expect(reset).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    // Escape leaves it as it was.
    act(() => canvasProps.current.onEdgeDoubleClick(edgeKey, { x: 50, y: 50 }));
    await userEvent.type(within(screen.getByRole('dialog', { name: 'Link text' })).getByRole('textbox', { name: 'Label' }), 'x{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Link text' })).not.toBeInTheDocument();
    expect(store.getEdge(edgeKey).label || '').toBe('');
  });

  it('Delete Node removes the node and its links; Undo brings them back', async () => {
    await open();
    rightClick({ kind: 'node', id: '3', selection: ['3'] });
    await choose('Edit', 'Delete Node');
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '4'));
    expect(canvas()).toHaveAttribute('data-edges', '3');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '5'));
    expect(canvas()).toHaveAttribute('data-edges', '4');
  });

  it('Unlink Node removes all of its links', async () => {
    await open();
    rightClick({ kind: 'node', id: '1', selection: ['1'] });
    await choose('Edit', 'Unlink Node');
    await waitFor(() => expect(canvas()).toHaveAttribute('data-edges', '0'));
  });

  it('Link Nodes links each unlinked pair; then the menu offers Unlink Nodes', async () => {
    await open();
    rightClick({ kind: 'node', id: '2', selection: ['2', '3', '4'] });
    await choose('Link Nodes', '→ From the First Selected');
    // In the order selected: 2 → 3, 2 → 4, 3 → 4.
    expect(getGraphStore('graph-1').graph().mapEdges((key, attributes) => `${attributes.from}>${attributes.to}`).filter((pair) => !pair.startsWith('1>') && !pair.endsWith('>1')).sort()).toEqual(['2>3', '2>4', '3>4']);
    await waitFor(() => expect(canvas()).toHaveAttribute('data-edges', '7'));
    rightClick({ kind: 'node', id: '2', selection: ['2', '3', '4'] });
    await choose('Edit', 'Unlink Nodes');
    await waitFor(() => expect(canvas()).toHaveAttribute('data-edges', '4')); // 2-3, 2-4, 3-4 gone; hub links stay
  });

  it('Copy, then Paste on the canvas: copies with the links among them, in production\'s clipboard', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    expect(screen.queryByRole('menuitem', { name: 'Paste' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    rightClick({ kind: 'node', id: '1', selection: ['1', '2'] });
    await choose('Edit', 'Copy Nodes/Edges');
    expect(JSON.parse(localStorage.getItem(CLIPBOARD_KEY)).nodes.map((node) => node.id)).toEqual(['1', '2']);
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await choose(null, 'Paste');
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '7'));
    expect(canvas()).toHaveAttribute('data-edges', '5');
  });

  it('Bring to Front shows only the node and its neighbours, highlighted', async () => {
    await open();
    rightClick({ kind: 'node', id: '2', selection: ['2'] });
    await choose('Edit', 'Bring to Front');
    await waitFor(() => expect(canvas()).toHaveAttribute('data-nodes', '2'));
    const store = getGraphStore('graph-1');
    expect([...store.getMarkers().path.nodes]).toEqual(['2']);
    expect(store.getMarkers().path.edges.size).toBe(1);
  });
});

describe('GraphWindowBody actor profile', () => {
  it('a click on a node shows its profile: a portrait and empty details; the background and Escape close it', async () => {
    cacheEvidenceGraph('tr-profile', { data: {}, ...graphOf(4) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-profile', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    const tap = (target) => act(() => canvasProps.current.onElementTap(target));
    tap({ kind: 'node', id: '2', x: 40, y: 40 });
    const card = screen.getByRole('region', { name: 'Actor profile' });
    expect(within(card).getByRole('img', { name: 'No portrait' })).toBeInTheDocument();
    expect(card).not.toHaveTextContent('N2');
    ['Full name', 'ID', 'Acc No.', 'Tel', 'Address'].forEach((label) => expect(card).toHaveTextContent(label));
    expect(card.querySelectorAll('dd.is-empty')).toHaveLength(5);
    tap(null);
    expect(screen.queryByRole('region', { name: 'Actor profile' })).not.toBeInTheDocument();
    tap({ kind: 'node', id: '3', x: 40, y: 40 });
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Actor profile' })).not.toBeInTheDocument();
  });

  it('several cards (analyst decision 2026-11-18): Ctrl / Shift clicks add, up to 4 (then the oldest makes way), or take one away; a plain click shows one alone; × closes one; they follow the view', async () => {
    cacheEvidenceGraph('tr-profiles', { data: {}, ...graphOf(6) });
    canvasApi.current = { renderedPositionOf: (id) => ({ x: 100 + Number(id), y: 60 }) };
    try {
      renderGraph({ metadata: { evidence: { traceId: 'tr-profiles', reportId: 1 } } });
      await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '6'));
      const tap = (target) => act(() => canvasProps.current.onElementTap(target));
      const cards = () => screen.queryAllByRole('region', { name: 'Actor profile' });
      tap({ kind: 'node', id: '1', x: 40, y: 40 });
      tap({ kind: 'node', id: '2', x: 60, y: 40, adding: true });
      tap({ kind: 'node', id: '3', x: 80, y: 40, adding: true });
      tap({ kind: 'node', id: '4', x: 100, y: 40, adding: true });
      expect(cards()).toHaveLength(4);
      const ids = () => cards().map((card) => card.getAttribute('data-node-id'));
      expect(ids()).toEqual(['1', '2', '3', '4']);
      // A fifth: the oldest (node 1) makes way, first in first out; no notice.
      tap({ kind: 'node', id: '5', x: 120, y: 40, adding: true });
      expect(ids()).toEqual(['2', '3', '4', '5']);
      expect(screen.queryByText(/At most 4 profile cards/)).not.toBeInTheDocument();
      // A sixth: node 2 goes next.
      tap({ kind: 'node', id: '6', x: 140, y: 40, adding: true });
      expect(ids()).toEqual(['3', '4', '5', '6']);
      // Ctrl-click a shown one (node 4): it goes.
      tap({ kind: 'node', id: '4', x: 100, y: 40, adding: true });
      expect(ids()).toEqual(['3', '5', '6']);
      // Node 1 comes back as the newest.
      tap({ kind: 'node', id: '1', x: 40, y: 40, adding: true });
      expect(ids()).toEqual(['3', '5', '6', '1']);
      // × closes one.
      await userEvent.click(within(cards()[0]).getByRole('button', { name: 'Close profile' }));
      expect(ids()).toEqual(['5', '6', '1']);
      // Moving the view: they stay, following their nodes.
      act(() => canvasProps.current.onViewportChange());
      await waitFor(() => expect(cards()).toHaveLength(3));
      // A plain click: that one alone.
      tap({ kind: 'node', id: '6', x: 40, y: 40 });
      expect(cards()).toHaveLength(1);
      tap(null);
      expect(cards()).toHaveLength(0);
    } finally {
      canvasApi.current = null;
    }
  });
});

describe('GraphWindowBody actor profile, configured', () => {
  afterEach(() => {
    localStorage.clear();
    resetProfileSettingsCache();
  });

  it('fills the details from the chosen properties, shows a portrait link, hides unticked details; off, a click shows nothing', async () => {
    cacheEvidenceGraph('tr-profile2', {
      data: {},
      nodes: [{ id: 1, label: 'A', name: 'Abebe Kebede', id_number: '1234 5678', photo: 'https://example.org/a.jpg' }, { id: 2, label: 'B' }],
      edges: [{ from: 1, to: 2 }],
    });
    const profile = {
      enabled: true,
      portraitKey: 'photo',
      fields: [{ key: 'fullName', source: 'name', shown: true }, { key: 'idNumber', source: 'id_number', shown: true }, { key: 'address', source: '', shown: false }],
    };
    // The domain's settings (bank in these tests).
    setProfileSettings('bank', profile);
    renderGraph({ metadata: { evidence: { traceId: 'tr-profile2', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    act(() => canvasProps.current.onElementTap({ kind: 'node', id: '1', x: 40, y: 40 }));
    const card = screen.getByRole('region', { name: 'Actor profile' });
    expect(within(card).getByRole('img', { name: 'Portrait' })).toHaveAttribute('src', 'https://example.org/a.jpg');
    expect(card).toHaveTextContent('Full nameAbebe Kebede');
    expect(card).toHaveTextContent('ID1234 5678');
    expect(card).not.toHaveTextContent('Address');
    // A node without them: the sample portrait and "—".
    act(() => canvasProps.current.onElementTap({ kind: 'node', id: '2', x: 40, y: 40 }));
    expect(within(screen.getByRole('region', { name: 'Actor profile' })).getByRole('img', { name: 'No portrait' })).toBeInTheDocument();
    cleanup();
    act(() => setProfileSettings('bank', { ...profile, enabled: false }));
    renderGraph({ metadata: { evidence: { traceId: 'tr-profile2', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    act(() => canvasProps.current.onElementTap({ kind: 'node', id: '1', x: 40, y: 40 }));
    expect(screen.queryByRole('region', { name: 'Actor profile' })).not.toBeInTheDocument();
    // Another domain keeps its own.
    expect(getProfileSettings('cdr').enabled).toBe(true);
    // On for the domain but off for this graph (Settings ▸ This graph): no card.
    cleanup();
    act(() => setProfileSettings('bank', profile));
    renderGraph({ metadata: { evidence: { traceId: 'tr-profile2', reportId: 1 }, graphSettings: { actorProfile: false } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    act(() => canvasProps.current.onElementTap({ kind: 'node', id: '1', x: 40, y: 40 }));
    expect(screen.queryByRole('region', { name: 'Actor profile' })).not.toBeInTheDocument();
  });
});

describe('GraphWindowBody conditional formatting (i2 benchmark #4)', () => {
  const open = async () => {
    cacheEvidenceGraph('tr-format', {
      data: {},
      nodes: [{ id: 1, label: 'A', risk: 'high' }, { id: 2, label: 'B', risk: 'low' }, { id: 3, label: 'C', risk: 'high' }],
      edges: [{ from: 1, to: 2, amount: 5000 }, { from: 2, to: 3, amount: 10 }],
    });
    // A live window, so applied settings come back to it.
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-format', reportId: 1 } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    await userEvent.click(screen.getByRole('button', { name: 'Conditional formatting' }));
    return screen.getByRole('dialog', { name: 'Conditional formatting' });
  };
  const rules = () => canvasProps.current.settings.formatting.rules;

  it('a node rule: a condition, its match count, a fill; applied to the window settings on Apply, one undo step', async () => {
    const dialog = await open();
    expect(dialog).toHaveTextContent('No rules yet');
    await userEvent.click(within(dialog).getByRole('button', { name: '+ Node rule' }));
    await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Property' }), 'risk');
    await userEvent.type(within(dialog).getByLabelText('Value'), 'high');
    expect(dialog).toHaveTextContent('Matches 2 nodes');
    await userEvent.click(within(dialog).getAllByRole('button', { name: 'Colour #32CD32' })[0]);
    expect(rules()).toEqual([]);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(screen.queryByRole('dialog', { name: 'Conditional formatting' })).not.toBeInTheDocument();
    expect(rules()).toHaveLength(1);
    expect(rules()[0]).toMatchObject({ target: 'node', conditions: [{ key: 'risk', op: 'eq', value: 'high' }], style: { fill: '#32CD32' } });
    expect(screen.getByRole('button', { name: 'Conditional formatting' })).toHaveAttribute('data-tooltip', 'Conditional formatting (1 on)');
    // Listed in the legend.
    expect(screen.getByRole('note', { name: 'Relationship Types' })).toHaveTextContent('FormattingNodes where risk equals high');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(rules()).toEqual([]));
  });

  it('Colour by a property makes one rule per value; a link rule with a number condition; order and on / off', async () => {
    const dialog = await open();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Colour by a property…' }));
    await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Colour by property' }), 'risk');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Make rules' }));
    expect(within(dialog).getByRole('list')).toHaveTextContent('risk = high');
    expect(within(dialog).getByRole('list')).toHaveTextContent('risk = low');
    await userEvent.click(within(dialog).getByRole('button', { name: '+ Link rule' }));
    await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Property' }), 'amount');
    await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Operator' }), 'gt');
    await userEvent.type(within(dialog).getByLabelText('Value'), '1000');
    expect(dialog).toHaveTextContent('Matches 1 link');
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Dashed' }));
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Rule 2 on' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move rule 1 down' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(rules().map((rule) => [rule.target, rule.on, rule.name])).toEqual([
      ['node', false, 'risk = high'],
      ['edge', true, ''],
      ['node', true, 'risk = low'],
    ]);
    expect(rules()[1].style).toEqual({ color: '#e74c3c', lineStyle: 'dashed' });
  });

  it('Select them selects what the rule matches; Escape closes without changes', async () => {
    const dialog = await open();
    await userEvent.click(within(dialog).getByRole('button', { name: '+ Node rule' }));
    await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Property' }), '@type');
    await userEvent.type(within(dialog).getByLabelText('Value'), 'Nodes');
    expect(dialog).toHaveTextContent('Matches 3 nodes');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Conditional formatting' })).not.toBeInTheDocument();
    expect(rules()).toEqual([]);
  });
});

describe('GraphWindowBody domain formatting rules', () => {
  afterEach(() => resetDomainFormattingCache());

  it('apply below the graph\'s own rules, listed read-only in the editor; a graph can turn them off', async () => {
    // The domain's rules (bank in these tests), as the last Configuration save kept them.
    setDomainFormatting('bank', [{ id: 'd1', name: 'High risk', target: 'node', conditions: [{ key: 'risk', op: 'eq', value: 'high' }], style: { fill: '#ff0000', size: 30 } }]);
    cacheEvidenceGraph('tr-domain', { data: {}, nodes: [{ id: 1, label: 'A', risk: 'high' }, { id: 2, label: 'B' }], edges: [{ from: 1, to: 2 }] });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-domain', reportId: 1 }, graphSettings: { formatting: { rules: [{ id: 'g1', target: 'node', style: { fill: '#00ff00' } }] } } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    // The graph's rule first (it wins the fill), the domain's after.
    expect(canvasProps.current.settings.formatting.rules.map((rule) => rule.id)).toEqual(['g1', 'd1']);
    expect(screen.getByRole('note', { name: 'Relationship Types' })).toHaveTextContent('High risk');
    await userEvent.click(screen.getByRole('button', { name: 'Conditional formatting' }));
    const domain = screen.getByRole('region', { name: 'Domain rules' });
    expect(domain).toHaveTextContent('Use domain rules · Banking');
    expect(domain).toHaveTextContent('High risk1');
    await userEvent.click(within(domain).getByRole('checkbox'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(canvasProps.current.settings.formatting.rules.map((rule) => rule.id)).toEqual(['g1']));
    expect(workspaceRef.windows[0].metadata.graphSettings.useDomainRules).toBe(false);
  });

  it('the configuration\'s own rules win over the device copy', async () => {
    setDomainFormatting('bank', [{ id: 'device', target: 'node', style: { fill: '#111111' } }]);
    cacheEvidenceGraph('tr-domain2', { data: {}, ...graphOf(2) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank', formatting_rules: [{ id: 'server', target: 'edge', style: { color: '#222222' } }] } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-domain2', reportId: 1 } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    expect(canvasProps.current.settings.formatting.rules.map((rule) => rule.id)).toEqual(['server']);
  });
});

describe('GraphWindowBody network measures (i2 benchmark #3)', () => {
  it('Analyze ▸ Visualize by Betweenness sizes the drawn nodes by it, reports the top ones, and undoes in one step', async () => {
    cacheEvidenceGraph('tr-measure', {
      data: {},
      nodes: ['h', 'x', 'y', 'z'].map((id) => ({ id, label: `N-${id}` })),
      edges: [{ from: 'h', to: 'x' }, { from: 'h', to: 'y' }, { from: 'h', to: 'z' }],
    });
    renderGraph({ metadata: { evidence: { traceId: 'tr-measure', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    const store = getGraphStore('graph-1');
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Analyze' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Visualize by Betweenness' }));
    await waitFor(() => expect(store.getNode('h').size).toBe(40));
    expect(store.getNode('x').size).toBe(14);
    expect(await screen.findByText(/Betweenness: highest N-h \(1\.000\)\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getNode('h').size).toBeUndefined();
  });
});

describe('GraphWindowBody link aggregation (i2 benchmark #2)', () => {
  const open = async (linkAggregation = { on: true, mode: 'combined', totalKey: 'amount' }) => {
    cacheEvidenceGraph('tr-agg', {
      data: {},
      nodes: [1, 2, 3].map((id) => ({ id, label: `N${id}` })),
      edges: [{ id: 'x1', from: 1, to: 2, amount: 10 }, { id: 'x2', from: 2, to: 1, amount: 5 }, { id: 'x3', from: 2, to: 3 }],
    });
    renderGraph({ metadata: { evidence: { traceId: 'tr-agg', reportId: 1 }, graphSettings: { linkAggregation } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    const store = getGraphStore('graph-1');
    const keyOf = (id) => store.graph().edges().find((key) => store.getEdge(key).id === id);
    return { store, keyOf };
  };
  const rightClickEdge = (id) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'edge', id, selection: [], edgeSelection: [] }));

  it('right-click on an aggregated link: its count, directions and total; Expand / Collapse Links; double-click toggles', async () => {
    const { keyOf } = await open();
    rightClickEdge(keyOf('x1'));
    const menu = screen.getByRole('menu', { name: 'Aggregated Links (2)' });
    expect(menu).toHaveTextContent('Links: 2');
    expect(menu).toHaveTextContent('Directions: 1 → · 1 ←');
    expect(menu).toHaveTextContent('Total amount: 15');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Expand Links (2)' }));
    expect(canvasProps.current.expandedLinks).toEqual(['1<->2']);
    rightClickEdge(keyOf('x2'));
    expect(screen.getByRole('menu', { name: 'Edge Information' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Collapse Links' }));
    expect(canvasProps.current.expandedLinks).toEqual([]);
    act(() => canvasProps.current.onEdgeDoubleClick(keyOf('x2')));
    expect(canvasProps.current.expandedLinks).toEqual(['1<->2']);
    act(() => canvasProps.current.onEdgeDoubleClick(keyOf('x1')));
    expect(canvasProps.current.expandedLinks).toEqual([]);
    // A link on its own has nothing to expand.
    act(() => canvasProps.current.onEdgeDoubleClick(keyOf('x3')));
    expect(canvasProps.current.expandedLinks).toEqual([]);
  });

  it('Customize on an aggregated link changes every link behind it', async () => {
    const { store, keyOf } = await open();
    act(() => canvasProps.current.onEdgeSelection([keyOf('x1')]));
    expect(screen.getByRole('button', { name: 'Customize' })).toHaveAttribute('data-tooltip', 'Customize the selected 2 links');
    await userEvent.click(screen.getByRole('button', { name: 'Customize' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Dashed' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getEdge(keyOf('x1')).edgeStyle).toBe('dashed');
    expect(store.getEdge(keyOf('x2')).edgeStyle).toBe('dashed');
    expect(store.getEdge(keyOf('x3')).edgeStyle).toBeUndefined();
  });

  it('off: links keep their own menu', async () => {
    const { keyOf } = await open({ on: false });
    rightClickEdge(keyOf('x1'));
    expect(screen.getByRole('menu', { name: 'Edge Information' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: /Expand Links/ })).not.toBeInTheDocument();
  });
});

describe('GraphWindowBody Customize popup (replaces the G3.2 adjust boxes)', () => {
  const open = async () => {
    cacheEvidenceGraph('tr-adjust', { data: {}, ...graphOf(4) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-adjust', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    return getGraphStore('graph-1');
  };
  const tap = (target) => act(() => canvasProps.current.onElementTap(target));
  const selectNodes = (store, ids) => act(() => { store.setSelection(ids); });
  const selectEdges = (keys) => act(() => canvasProps.current.onEdgeSelection(keys));
  const customize = () => screen.getByRole('button', { name: 'Customize' });

  it('the toolbar button needs a selection; clicking a node no longer opens a box', async () => {
    const store = await open();
    expect(customize()).toBeDisabled();
    tap({ kind: 'node', id: '2', x: 40, y: 40 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /adjustments/ })).not.toBeInTheDocument();
    selectNodes(store, ['2']);
    expect(customize()).toBeEnabled();
    expect(customize()).toHaveAttribute('data-tooltip', 'Customize the selected 1 node');
  });

  it('options on the left, a preview on the right; nothing changes until Apply, then once (one undo step)', async () => {
    const store = await open();
    selectNodes(store, ['2', '3']);
    await userEvent.click(customize());
    const dialog = screen.getByRole('dialog', { name: 'Customize node' });
    expect(dialog).toHaveTextContent('2 selected');
    expect(screen.getByRole('img', { name: 'Node preview' })).toBeInTheDocument();
    const label = screen.getByRole('textbox', { name: 'Node label' });
    expect(label).toHaveValue('N2');
    await userEvent.clear(label);
    await userEvent.type(label, 'Renamed');
    await userEvent.type(screen.getByRole('textbox', { name: 'Note' }), 'seen twice');
    fireEvent.change(screen.getByRole('slider', { name: 'Node size' }), { target: { value: '25' } });
    await userEvent.click(screen.getByRole('button', { name: 'Colour #DC143C' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Diamond' }));
    // The icons open in a popover from the icon button; Escape closes it
    // (not the popup); picking one closes it.
    await userEvent.click(screen.getByRole('button', { name: 'Choose an icon' }));
    expect(screen.getByRole('dialog', { name: 'Choose an icon' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Choose an icon' })).not.toBeInTheDocument();
    expect(dialog).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Choose an icon' }));
    await userEvent.click(screen.getByRole('option', { name: 'Bank' }));
    expect(screen.queryByRole('dialog', { name: 'Choose an icon' })).not.toBeInTheDocument();
    // The preview follows; the graph does not yet.
    expect(screen.getByRole('img', { name: 'Node preview' }).querySelector('path').style.fill).toBe('#DC143C');
    expect(screen.getByRole('img', { name: 'Node preview' })).toHaveTextContent('Renamed');
    expect(store.getNode('2').label).toBe('N2');
    expect(dialog).toHaveTextContent('6 changes to apply');
    // Held down, the preview shows the current look.
    const stage = screen.getByLabelText(/Preview: hold to compare/);
    expect(dialog).toHaveTextContent('Click and hold on the preview to compare');
    fireEvent.pointerDown(stage);
    expect(dialog).toHaveTextContent('Old look');
    expect(screen.getByRole('img', { name: 'Node preview' })).toHaveTextContent('N2');
    fireEvent.pointerUp(stage);
    expect(screen.getByRole('img', { name: 'Node preview' })).toHaveTextContent('Renamed');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    ['2', '3'].forEach((id) => expect(store.getNode(id)).toMatchObject({
      label: 'Renamed', note: 'seen twice', size: 25, baseColor: '#DC143C', shape: 'diamond', iconPath: '../graph_icons/Bank.svg',
    }));
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getNode('2')).toMatchObject({ label: 'N2' });
    expect(store.getNode('2').baseColor).toBeUndefined();
  });

  it('Cancel, Escape and the backdrop close it without changes; Reset restores the options', async () => {
    const store = await open();
    selectNodes(store, ['1']);
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('button', { name: 'Colour #32CD32' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Colour #32CD32' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(store.getNode('1').baseColor).toBeUndefined();
    await userEvent.click(customize());
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('paints the border alone (the fill stays the theme\'s), and a later fill keeps it', async () => {
    const store = await open();
    selectNodes(store, ['1']);
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('radio', { name: 'Border' }));
    expect(screen.getByRole('radio', { name: 'Border' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Colour #7851A9' }));
    expect(screen.getByRole('radio', { name: 'Border' })).toHaveTextContent('#7851A9');
    expect(screen.getByRole('radio', { name: 'Fill' })).toHaveTextContent('Theme');
    expect(screen.getByRole('img', { name: 'Node preview' }).querySelector('.graph_customize_subject circle').style.stroke).toBe('#7851A9');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getNode('1')).toMatchObject({ borderColor: '#7851A9', color: { background: 'rgba(0,0,0,0)', border: '#7851A9' } });
    expect(store.getNode('1').baseColor).toBeUndefined();
    // Then the fill alone: the border stays.
    await userEvent.click(customize());
    expect(screen.getByRole('radio', { name: 'Border' })).toHaveTextContent('#7851A9');
    await userEvent.click(screen.getByRole('button', { name: 'Colour #32CD32' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getNode('1')).toMatchObject({ baseColor: '#32CD32', color: { background: '#32CD32', border: '#7851A9' } });
    // Auto border: back to the one worked out from the fill.
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('radio', { name: 'Border' }));
    await userEvent.click(screen.getByRole('button', { name: 'Auto' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getNode('1')).toMatchObject({ borderColor: null, color: { background: '#32CD32', border: '#28a428' } });
  });

  it('removes an icon', async () => {
    const store = await open();
    act(() => { store.updateNodes([['2', { shape: 'circularImage', image: '../graph_icons/Bank.svg', iconPath: '../graph_icons/Bank.svg' }]]); });
    selectNodes(store, ['2']);
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('button', { name: 'Remove icon' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getNode('2')).toMatchObject({ shape: 'dot', image: null, iconPath: null });
  });

  it('"link" colour effect colours the neighbours and the links among them', async () => {
    const store = await open();
    selectNodes(store, ['1']);
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('radio', { name: 'Link' }));
    await userEvent.click(screen.getByRole('button', { name: 'Colour #32CD32' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    ['1', '2', '3', '4'].forEach((id) => expect(store.getNode(id).baseColor).toBe('#32CD32'));
    store.graph().forEachEdge((key, attributes) => expect(attributes.__edits.color).toBe('#32CD32'));
  });

  it('customizes the selected links: label, colour, style and width, with a link preview', async () => {
    const store = await open();
    const [key] = store.graph().edges();
    selectEdges([key]);
    await userEvent.click(customize());
    expect(screen.getByRole('dialog', { name: 'Customize link' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Link preview' })).toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: 'Link label' }), 'wire');
    await userEvent.click(screen.getByRole('radio', { name: 'Dotted' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Link width' }), { target: { value: '4' } });
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getEdge(key)).toMatchObject({ label: 'wire', edgeStyle: 'dotted', dashes: [2, 6], width: 4 });
  });

  it('opens Customize link on a new drag link and focuses its label', async () => {
    const store = await open();
    const existing = store.graph().edges();
    selectEdges([existing[0]]);
    act(() => canvasProps.current.onLinkDrag('1', '2'));
    const key = store.graph().edges().find((id) => !existing.includes(id));
    const popup = within(screen.getByRole('dialog', { name: 'Customize link' }));
    const label = popup.getByRole('textbox', { name: 'Link label' });
    expect(label).toHaveFocus();
    await userEvent.keyboard('Transfer');
    await userEvent.type(popup.getByRole('textbox', { name: 'Link sub text' }), 'Invoice 42');
    await userEvent.click(popup.getByRole('button', { name: 'Apply' }));
    expect(store.getEdge(key)).toMatchObject({ from: '1', to: '2', label: 'Transfer', subLabel: 'Invoice 42' });
    expect(store.getEdge(existing[0]).label).not.toBe('Transfer');
  });

  it('a link label\'s plate: the theme\'s, its own colours (shown in the preview), or none; one undo step', async () => {
    const store = await open();
    const [key] = store.graph().edges();
    act(() => store.updateEdges([[key, { label: 'wire' }]]));
    selectEdges([key]);
    await userEvent.click(customize());
    expect(screen.getByRole('radio', { name: 'Theme' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('radio', { name: 'Custom' }));
    // Its own swatches: soft fills for the plate, matching hues for the ring.
    expect(within(screen.getByRole('group', { name: 'Plate colours' })).getAllByRole('button')).toHaveLength(8);
    expect(within(screen.getByRole('group', { name: 'Ring colours' })).getAllByRole('button')).toHaveLength(8);
    fireEvent.change(screen.getByLabelText('Plate colour'), { target: { value: '#fef3c7' } });
    // The picker applies on the next frame.
    await waitFor(() => expect(screen.getByRole('img', { name: 'Link preview' }).querySelector('.graph_customize_plate').style.fill).toBe('#fef3c7'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getEdge(key)).toMatchObject({ labelPlate: 'own', labelPlateFill: '#fef3c7' });
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('radio', { name: 'None' }));
    expect(screen.getByRole('img', { name: 'Link preview' }).querySelector('.graph_customize_plate')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getEdge(key).labelPlate).toBe('none');
    // The label's own colour, and back to the theme's.
    await userEvent.click(customize());
    fireEvent.change(screen.getByLabelText('Label colour'), { target: { value: '#aa0000' } });
    await waitFor(() => expect(screen.getByRole('img', { name: 'Link preview' }).querySelector('.graph_customize_label.is-edge').style.fill).toBe('#aa0000'));
    expect(screen.getByRole('button', { name: "Label colour: the theme's" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getEdge(key).labelColor).toBe('#aa0000');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getEdge(key).labelColor).toBeUndefined();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(store.getEdge(key).labelPlate).toBe('own');
  });

  it('with nodes and links selected, Node / Link tabs switch; Apply covers both', async () => {
    const store = await open();
    const [key] = store.graph().edges();
    selectNodes(store, ['4']);
    selectEdges([key]);
    await userEvent.click(customize());
    await userEvent.click(screen.getByRole('button', { name: 'Colour #00BFFF' }));
    await userEvent.click(screen.getByRole('tab', { name: /Link/ }));
    expect(screen.getByRole('dialog', { name: 'Customize link' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Dashed' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(store.getNode('4').baseColor).toBe('#00BFFF');
    expect(store.getEdge(key).edgeStyle).toBe('dashed');
  });
});

describe('GraphWindowBody annotations (G3.3)', () => {
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const tap = (target) => act(() => canvasProps.current.onElementTap(target));
  const add = async (name, text) => {
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Add' }));
    await userEvent.click(screen.getByRole('menuitem', { name }));
    const field = screen.getByRole('textbox');
    if (text !== undefined) {
      await userEvent.clear(field);
      await userEvent.type(field, text);
    }
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  };
  const blank = () => {
    renderGraph({ metadata: { graphBlank: true } });
    return getGraphStore('graph-1');
  };
  const only = (store) => store.getNode(store.graph().nodes().at(-1));

  it('adds each annotation with production\'s prompt and default text', async () => {
    const store = blank();
    await add('Label');
    expect(only(store)).toMatchObject({ annotationType: 'label', label: 'Label', shape: 'text' });
    expect(store.graph().nodes().at(-1)).toMatch(/^anno_/);
    await add('Comment Box', 'Look here');
    expect(only(store)).toMatchObject({ annotationType: 'comment_box', label: 'Look here', note: 'Look here' });
    await add('Text Block');
    expect(only(store)).toMatchObject({ annotationType: 'text_block', label: 'Analyst note' });
    await add('Event Frame');
    expect(only(store)).toMatchObject({ annotationType: 'event_frame', label: 'Event Frame' });
    await add('OLE Object');
    expect(only(store)).toMatchObject({ annotationType: 'ole_object', label: 'External Object', shape: 'image' });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
  });

  it('Theme Line joins the selected nodes left to right', async () => {
    cacheEvidenceGraph('tr-theme', { data: {}, nodes: [1, 2, 3].map((id) => ({ id, label: `N${id}` })), edges: [] });
    renderGraph({ metadata: { evidence: { traceId: 'tr-theme', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    const store = getGraphStore('graph-1');
    store.setPositions([['1', { x: 50, y: 0 }], ['2', { x: 0, y: 0 }], ['3', { x: 100, y: 0 }]]);
    rightClick({ kind: 'node', id: '1', selection: ['1', '2', '3'] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Theme Line' }));
    const graph = store.graph();
    expect(graph.size).toBe(2);
    expect(graph.edges('2', '1')).toHaveLength(1);
    expect(graph.edges('1', '3')).toHaveLength(1);
    expect(graph.getEdgeAttributes(graph.edges('2', '1')[0])).toMatchObject({ edge_kind: 'theme_line', label: 'Theme' });
  });

  it('an annotation opens its own box; the label box changes text and font', async () => {
    const store = blank();
    await add('Label', 'Hello');
    const id = store.graph().nodes()[0];
    tap({ kind: 'node', id, x: 30, y: 30 });
    expect(screen.getByRole('region', { name: 'Label adjustments' })).toBeInTheDocument();
    const text = screen.getByRole('textbox', { name: 'Label text' });
    await userEvent.clear(text);
    await userEvent.type(text, 'Bye{Enter}');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Font family' }), 'Arial');
    expect(store.getNode(id)).toMatchObject({ label: 'Bye', font: { face: 'Arial', size: 18 } });
  });

  it('the event frame’s popup picks whom it involves on the graph, and gives it a colour and a link', async () => {
    const store = blank();
    await add('Event Frame');
    const frame = store.graph().nodes()[0];
    const entity = act(() => store.addNode({ label: 'Abebe' }, { position: { x: 10, y: 10 } }));
    void entity;
    const person = store.graph().nodes().find((id) => id !== frame);
    tap({ kind: 'node', id: frame, x: 30, y: 30 });
    await userEvent.click(screen.getByRole('button', { name: /Full Informations/ }));
    let popup = screen.getByRole('dialog', { name: 'Event Frame' });
    await userEvent.type(within(popup).getByRole('textbox', { name: 'Place' }), 'Bole');
    // The popup steps aside; a click on an entity picks it, another lets go of it.
    await userEvent.click(within(popup).getByRole('button', { name: 'Pick on the graph' }));
    expect(screen.queryByRole('dialog', { name: 'Event Frame' })).not.toBeInTheDocument();
    tap({ kind: 'node', id: person, x: 10, y: 10 });
    expect(screen.getByText('1 chosen')).toBeInTheDocument();
    tap({ kind: 'node', id: person, x: 10, y: 10 });
    expect(screen.getByText('0 chosen')).toBeInTheDocument();
    tap({ kind: 'node', id: person, x: 10, y: 10 });
    // A click on the frame itself, or on nothing, picks nothing.
    tap({ kind: 'node', id: frame, x: 30, y: 30 });
    tap(null);
    expect(screen.getByText('1 chosen')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    // Back, with them and with what was typed before.
    popup = screen.getByRole('dialog', { name: 'Event Frame' });
    expect(within(popup).getByRole('list', { name: 'Entities involved' })).toHaveTextContent('Abebe');
    expect(within(popup).getByRole('textbox', { name: 'Place' })).toHaveValue('Bole');
    await userEvent.click(within(popup).getByRole('button', { name: 'Colour #DC143C' }));
    await userEvent.type(within(popup).getByRole('textbox', { name: 'Attached link' }), 'example.org/file.pdf');
    expect(store.getNode(frame).eventEntities).toBeUndefined();
    await userEvent.click(within(popup).getByRole('button', { name: 'Apply' }));
    expect(store.getNode(frame)).toMatchObject({ eventEntities: [String(person)], eventPlace: 'Bole', eventColour: '#DC143C', attachmentLink: 'example.org/file.pdf', attachmentName: 'file.pdf' });
  });

  it('the event frame box sets its type and its popup the rest; the note box sets the text', async () => {
    const store = blank();
    await add('Event Frame');
    const frame = store.graph().nodes()[0];
    tap({ kind: 'node', id: frame, x: 30, y: 30 });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Payment' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Meeting' }));
    // One type to an event: the second takes the first's place, and
    // choosing it again lets go of it.
    expect(store.getNode(frame).eventTypes).toEqual(['meeting']);
    expect(screen.getByRole('checkbox', { name: 'Payment' })).not.toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Meeting' }));
    expect(store.getNode(frame).eventTypes).toEqual([]);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Meeting' }));
    // The rest is in its popup: when, where, how sure, from where. Nothing
    // changes until Apply.
    expect(screen.queryByLabelText('Start date')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Place' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Full Informations/ }));
    const popup = screen.getByRole('dialog', { name: 'Event Frame' });
    // A day, then a time of day (none until there is a day).
    const type = (field, value) => act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(field, value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(within(popup).getByLabelText('Start time')).toBeDisabled();
    type(within(popup).getByLabelText('Start date'), '2026-11-15');
    type(within(popup).getByLabelText('Start time'), '09:30');
    // Whom it involves may be written as the analyst knows them.
    await userEvent.type(within(popup).getByRole('textbox', { name: 'Find or write an entity' }), 'An informant{Enter}');
    expect(within(popup).getByRole('list', { name: 'Entities involved' })).toHaveTextContent('An informant');
    await userEvent.type(within(popup).getByRole('textbox', { name: 'Place' }), 'Bole Road');
    await userEvent.click(within(popup).getByRole('radio', { name: 'Unconfirmed' }));
    await userEvent.type(within(popup).getByRole('textbox', { name: 'Source or reference' }), 'Case 12');
    expect(store.getNode(frame).eventPlace).toBeUndefined();
    expect(store.getNode(frame).eventDateTime).toBe('');
    await userEvent.click(within(popup).getByRole('button', { name: 'Apply' }));
    expect(screen.queryByRole('dialog', { name: 'Event Frame' })).not.toBeInTheDocument();
    expect(store.getNode(frame)).toMatchObject({ eventPlace: 'Bole Road', eventStatus: 'unconfirmed', eventSource: 'Case 12', eventEntities: ['An informant'] });
    expect(store.getNode(frame).eventDateTime).toBe(new Date('2026-11-15T09:30').toISOString());
    await userEvent.keyboard('{Escape}');
    await add('Comment Box');
    const comment = store.graph().nodes().at(-1);
    tap({ kind: 'node', id: comment, x: 30, y: 30 });
    expect(screen.getByRole('region', { name: 'Comment Box adjustments' })).toBeInTheDocument();
    await userEvent.type(screen.getByRole('textbox', { name: 'Text' }), ' more');
    await userEvent.tab();
    expect(store.getNode(comment).note).toBe('New comment more');
  });

  it('the object box keeps a link (naming it) and double-click opens it', async () => {
    const store = blank();
    await add('OLE Object');
    const id = store.graph().nodes()[0];
    tap({ kind: 'node', id, x: 30, y: 30 });
    await userEvent.type(screen.getByRole('textbox', { name: 'Attached link' }), 'example.com/files/photo.png{Enter}');
    expect(store.getNode(id)).toMatchObject({ attachmentLink: 'example.com/files/photo.png', attachmentName: 'photo.png' });
    expect(screen.getByRole('img', { name: 'photo.png' })).toHaveAttribute('src', 'https://example.com/files/photo.png');
    const clicks = [];
    const spy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() { clicks.push(this.href); });
    act(() => canvasProps.current.onNodeDoubleClick(id));
    expect(clicks).toEqual(['https://example.com/files/photo.png']);
    spy.mockRestore();
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(store.getNode(id).attachmentLink).toBe('');
  });
});

describe('GraphWindowBody group / ungroup / merge (G3.4)', () => {
  // Node 1 linked to 2..5; all shown.
  const open = async () => {
    cacheEvidenceGraph('tr-group', { data: {}, nodes: [1, 2, 3, 4, 5].map((id) => ({ id, label: `N${id}`, amount: id * 10 })), edges: [2, 3, 4, 5].map((to) => ({ from: 1, to })) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-group', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    return getGraphStore('graph-1');
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const choose = async (group, name) => {
    await userEvent.click(screen.getByRole('menuitem', { name: group }));
    await userEvent.click(screen.getByRole('menuitem', { name }));
  };

  it('Group Nodes, then Ungroup on the group node', async () => {
    const store = await open();
    rightClick({ kind: 'node', id: '2', selection: ['2', '3'] });
    await choose('Edit', 'Group Nodes');
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    const groupId = store.graph().nodes().find((id) => id.startsWith('Group'));
    expect(store.getNode(groupId).members).toHaveLength(2);
    rightClick({ kind: 'node', id: groupId, selection: [groupId] });
    await choose('Edit', 'Ungroup');
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '4');
  });

  it('creates a Group Frame, lays out its members, and removes the frame without changing links', async () => {
    const moved = [['1', { x: 20, y: 30 }], ['2', { x: 40, y: 30 }]];
    const layoutSelection = vi.fn(async () => moved);
    const placeNodes = vi.fn();
    canvasApi.current = { layoutSelection, placeNodes, select: vi.fn() };
    const store = await open();
    const edges = store.graph().edges();
    rightClick({ kind: 'node', id: '1', selection: ['1', '2'] });
    await choose('Edit', 'Create Group Frame…');
    const name = screen.getByRole('textbox', { name: 'Group name' });
    await userEvent.clear(name);
    await userEvent.type(name, 'Accounts under review');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    const id = store.graph().nodes().find((key) => key.startsWith('frame_'));
    expect(store.getNode(id)).toMatchObject({ label: 'Accounts under review', visualGroupMembers: ['1', '2'], annotationType: 'shape' });
    expect(canvasProps.current.view.nodeIds).toContain(id);
    expect(store.getNode('1')).toBeTruthy();
    expect(store.graph().edges()).toEqual(edges);
    act(() => store.setSelection([id, '1']));
    fireEvent.contextMenu(screen.getByRole('button', { name: 'Layout' }));
    const picker = within(screen.getByRole('dialog', { name: 'Graph layout' }));
    await userEvent.click(picker.getByText('Selected only'));
    await userEvent.click(picker.getByRole('button', { name: 'Grid' }));
    expect(layoutSelection).toHaveBeenCalledWith(['1', '2'], 'grid');
    expect(placeNodes).toHaveBeenCalledWith(moved);
    rightClick({ kind: 'node', id, selection: [id] });
    await choose('Group Frame', 'Remove Frame');
    expect(store.getNode(id)).toBeNull();
    expect(store.graph().edges()).toEqual(edges);
  });

  it('Merge Nodes asks which properties and the prefix, then keeps the first node', async () => {
    const store = await open();
    rightClick({ kind: 'node', id: '2', selection: ['2', '3', '4'] });
    await choose('Edit', 'Merge Nodes');
    expect(screen.getByText(/“N2” is kept\. Properties of the others: amount/)).toBeInTheDocument();
    const prefix = screen.getByRole('textbox', { name: /Derived property variable/ });
    await userEvent.clear(prefix);
    await userEvent.type(prefix, 'mx');
    await userEvent.click(screen.getByRole('button', { name: 'Merge' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(store.getNode('2')).toMatchObject({ merged_from: ['3', '4'], merge_count: 3, mx_amount: 30, mx_amount_2: 40 });
  });

  it('Merge needs a prefix', async () => {
    const store = await open();
    rightClick({ kind: 'node', id: '2', selection: ['2', '3'] });
    await choose('Edit', 'Merge Nodes');
    await userEvent.clear(screen.getByRole('textbox', { name: /Derived property variable/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Merge' }));
    expect(store.getNode('3')).not.toBeNull();
    expect(await screen.findByText(/Variable name is required/)).toBeInTheDocument();
  });
});

describe('GraphWindowBody Merged & Grouped card', () => {
  const open = async () => {
    cacheEvidenceGraph('tr-combined', { data: {}, nodes: [1, 2, 3, 4, 5].map((id) => ({ id, label: `N${id}` })), edges: [2, 3, 4, 5].map((to) => ({ from: 1, to })) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-combined', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    return getGraphStore('graph-1');
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const choose = async (group, name) => {
    await userEvent.click(screen.getByRole('menuitem', { name: group }));
    await userEvent.click(screen.getByRole('menuitem', { name }));
  };

  it('shows dead (grey, folded) while nothing is merged or grouped', async () => {
    await open();
    const card = await screen.findByRole('region', { name: 'Merged & Grouped' });
    expect(card).toHaveClass('is-dead');
    expect(card).toHaveTextContent('None in this graph');
  });

  it('opens in front when nodes are grouped or merged, listing each with its members', async () => {
    const store = await open();
    rightClick({ kind: 'node', id: '2', selection: ['2', '3'] });
    await choose('Edit', 'Group Nodes');
    const card = await screen.findByRole('region', { name: 'Merged & Grouped' });
    expect(card).toHaveClass('is-front');
    await userEvent.click(screen.getByRole('button', { name: 'Expand Merged & Grouped' }));
    expect(card).toHaveTextContent('1 grouped');
    expect(card).toHaveTextContent('2 members');
    expect(card).toHaveTextContent('N2, N3');
    // Its inside, listed under the group row; the chevron folds it.
    const members = within(card).getByRole('list', { name: 'Members of Group' });
    expect(within(members).getAllByRole('listitem').map((item) => item.textContent)).toEqual([expect.stringContaining('N2'), expect.stringContaining('N3')]);
    await userEvent.click(within(card).getByRole('button', { name: 'Hide the members of Group' }));
    expect(within(card).queryByRole('list', { name: 'Members of Group' })).not.toBeInTheDocument();
    await userEvent.click(within(card).getByRole('button', { name: 'Show the members of Group' }));
    expect(within(card).getByRole('list', { name: 'Members of Group' })).toBeInTheDocument();
    rightClick({ kind: 'node', id: '4', selection: ['4', '5'] });
    await choose('Edit', 'Merge Nodes');
    await userEvent.click(screen.getByRole('button', { name: 'Merge' }));
    await waitFor(() => expect(card).toHaveTextContent('1 grouped · 1 merged'));
    expect(card).toHaveTextContent('2 nodes merged');
    expect(card).toHaveTextContent('Merged from 5');
    // Ungroup from the card.
    await userEvent.click(screen.getByRole('button', { name: 'Ungroup Group' }));
    await waitFor(() => expect(card).toHaveTextContent('1 merged'));
    expect(store.getNode('2')).not.toBeNull();
  });

  it('can be hidden from the On-graph components menu', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'On-graph components' }));
    expect(screen.getByRole('menuitemcheckbox', { name: 'Merged & Grouped' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('GraphWindowBody edge bundling (G3.5)', () => {
  it('Enable / Disable Edge Bundling and Configure set the window settings', async () => {
    cacheEvidenceGraph('tr-bundle', { data: {}, ...graphOf(4) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-bundle', reportId: 1 } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    const rightClick = () => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    rightClick();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edge Bundling' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Enable Edge Bundling' }));
    await waitFor(() => expect(canvasProps.current.settings.edgeBundling).toBe(true));
    rightClick();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edge Bundling' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Configure Edge Bundling' }));
    const field = screen.getByRole('spinbutton', { name: /Minimum parallel edges/ });
    await userEvent.clear(field);
    await userEvent.type(field, '3');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(canvasProps.current.settings.edgeBundleMin).toBe(3));
    rightClick();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edge Bundling' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Disable Edge Bundling' }));
    await waitFor(() => expect(canvasProps.current.settings.edgeBundling).toBe(false));
  });
});

describe('GraphWindowBody selection tools (G3.6)', () => {
  // 1 linked to 2..5; 5 is a Source Node.
  const open = async () => {
    cacheEvidenceGraph('tr-select', {
      data: {},
      nodes: [1, 2, 3, 4, 5].map((id) => ({ id, label: `N${id}`, city: id % 2 ? 'Addis' : 'Adama', node_identity: id === 5 ? 'Source Node' : 'Entity Node' })),
      edges: [2, 3, 4, 5].map((to) => ({ from: 1, to })),
    });
    renderGraph({ metadata: { evidence: { traceId: 'tr-select', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
  };
  const rightClick = (request) => act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, ...request }));
  const choose = async (name) => {
    await userEvent.click(screen.getByRole('menuitem', { name: 'Select' }));
    await userEvent.click(screen.getByRole('menuitem', { name }));
  };

  it('Hide Node hides it; Show Hidden Nodes (n) brings it back', async () => {
    await open();
    rightClick({ kind: 'node', id: '3', selection: ['3'] });
    await choose('Hide Node');
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await choose('Show Hidden Nodes (1)');
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
  });

  it('Show Hidden Nodes is off while nothing is hidden; Select Link Ends needs selected links', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await userEvent.click(screen.getByRole('menuitem', { name: 'Select' }));
    expect(screen.getByRole('menuitem', { name: 'Show Hidden Nodes' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'Select Link Ends' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem', { name: 'Select All' })).toHaveAttribute('aria-disabled', 'false');
  });

  it('Select by Type lists the drawn types with counts', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await choose('Select by Type…');
    expect(screen.getByRole('checkbox', { name: /Entity Node \(4\)/ })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Source Node \(1\)/ })).toBeInTheDocument();
  });

  it('Select by Property reports how many drawn nodes match', async () => {
    await open();
    rightClick({ kind: 'canvas', id: null, selection: [] });
    await choose('Select by Property…');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Property' }), 'city');
    await userEvent.type(screen.getByRole('textbox', { name: 'Value contains' }), 'addis');
    await userEvent.click(screen.getByRole('button', { name: 'Select' }));
    expect(await screen.findByText('3 node(s) selected.')).toBeInTheDocument();
  });
});

describe('GraphWindowBody timeline filter (i2 benchmark #1)', () => {
  const open = async () => {
    cacheEvidenceGraph('tr-time', {
      data: {},
      nodes: [1, 2, 3, 4].map((id) => ({ id, label: `N${id}`, TRANSACTIONDATE: `2026-03-0${id}` })),
      edges: [{ from: 1, to: 2 }, { from: 3, to: 4 }],
    });
    renderGraph({ metadata: { evidence: { traceId: 'tr-time', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
  };
  if (!window.PointerEvent) window.PointerEvent = class extends MouseEvent {};

  it('is always there, collapsed, at 0.5x; the toolbar button expands it', async () => {
    await open();
    const strip = screen.getByRole('region', { name: 'Timeline' });
    expect(screen.queryByRole('img', { name: /Histogram/ })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Play speed' })).toHaveValue('0.5');
    expect(screen.queryByRole('button', { name: 'Close timeline' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Timeline' }));
    expect(screen.getByRole('img', { name: /Histogram/ })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Date field' })).toHaveValue('TRANSACTIONDATE');
    expect(screen.getByRole('img', { name: /Histogram/ })).toHaveAccessibleName(/by hour/);
    expect(strip.querySelector('.graph_timeline_summary')).toBeNull();
  });

  it('dragging across the bars keeps only that period; Reset shows all again', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Timeline' }));
    const bars = screen.getByRole('img', { name: /Histogram/ });
    bars.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 56, right: 1000, bottom: 56 });
    const { fireEvent } = await import('@testing-library/react');
    const count = bars.querySelectorAll('rect').length; // hourly bars over three days
    fireEvent.pointerDown(bars, { button: 0, clientX: 0 });
    fireEvent.pointerUp(bars, { clientX: Math.floor(1000 / count) * 30 }); // the first ~day
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    expect(screen.getByRole('button', { name: 'Timeline' })).toHaveClass('is-filtering');
    expect(screen.getByRole('status', { name: 'Timeline period' })).toHaveTextContent(/Mar/);
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    expect(screen.queryByRole('status', { name: 'Timeline period' })).not.toBeInTheDocument();
  });

  it('the Timeline layout gives the canvas a chart by the bar’s date and leaves the bar as it was; other layouts give none', async () => {
    const graph = {
      data: {},
      nodes: [1, 2, 3].map((id) => ({ id, label: `N${id}` })),
      edges: [{ from: 1, to: 2, TRANSACTIONDATE: '2026-03-02' }, { from: 2, to: 3, TRANSACTIONDATE: '2026-03-05' }, { from: 1, to: 3 }],
    };
    cacheEvidenceGraph('tr-chart', graph);
    const { unmount } = renderGraph({ metadata: { evidence: { traceId: 'tr-chart', reportId: 1 }, graphSettings: { layout: { type: 'timeline' } } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    await waitFor(() => expect(canvasProps.current.timelineChart?.rows).toHaveLength(3));
    const chart = canvasProps.current.timelineChart;
    expect(chart.key).toBe('TRANSACTIONDATE');
    // Two dated links along time, the third past the end.
    expect(chart.events.size).toBe(3);
    expect(chart.axis.ticks.length).toBeGreaterThan(0);
    expect(chart.axis.undated).not.toBeNull();
    // The bar is not opened for it.
    expect(screen.queryByRole('img', { name: /Histogram/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Layout' })).toHaveAttribute('data-tooltip', 'Layout: Timeline. Click for Concentric. Right-click for options.');
    unmount();

    cacheEvidenceGraph('tr-chart-2', graph);
    renderGraph({ id: 'graph-2', metadata: { evidence: { traceId: 'tr-chart-2', reportId: 1 }, graphSettings: { layout: { type: 'grouped' } } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(canvasProps.current.timelineChart).toBeNull();
    expect(screen.queryByRole('img', { name: /Histogram/ })).not.toBeInTheDocument();
  });

  it('the fold button expands and collapses it to its header', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Expand timeline' }));
    expect(screen.getByRole('img', { name: /Histogram/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Collapse timeline' }));
    expect(screen.queryByRole('img', { name: /Histogram/ })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Date field' })).toBeInTheDocument();
  });

  const openDaily = async (traceId) => {
    cacheEvidenceGraph(traceId, {
      data: {},
      nodes: ['01', '03', '05', '08'].map((day, index) => ({ id: index + 1, label: `N${index + 1}`, TRANSACTIONDATE: `2026-03-${day}` })),
      edges: [{ from: 1, to: 2 }, { from: 3, to: 4 }],
    });
    renderGraph({ metadata: { evidence: { traceId, reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4'));
    await userEvent.click(screen.getByRole('button', { name: 'Timeline' }));
  };

  it('plays at the chosen speed and resets to all dates at the end', async () => {
    await openDaily('tr-play');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Play speed' }), '4');
    expect(screen.getByRole('checkbox', { name: 'Auto reset' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Timeline' })).toHaveClass('is-filtering'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument(), { timeout: 4000 });
    expect(screen.getByRole('button', { name: 'Timeline' })).not.toHaveClass('is-filtering');
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '4');
  });

  it('Slice by changes the bars: daily, weekly, monthly…', async () => {
    await openDaily('tr-slice');
    const bars = () => screen.getByRole('img', { name: /Histogram/ });
    expect(bars()).toHaveAccessibleName(/by day/);
    expect(bars().querySelectorAll('rect')).toHaveLength(8); // 1-8 March
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Slice by' }), 'week');
    expect(bars()).toHaveAccessibleName(/by week/);
    expect(bars().querySelectorAll('rect')).toHaveLength(2); // weeks of 23 Feb and 2 Mar
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Slice by' }), 'quarter');
    expect(bars().querySelectorAll('rect')).toHaveLength(1);
    expect(bars()).toHaveAccessibleName(/by quarter/);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Slice by' }), 'auto');
    expect(bars()).toHaveAccessibleName(/by day/);
  });

  it('Previous / Next step through the dated periods while paused', async () => {
    await openDaily('tr-step');
    const period = () => screen.getByRole('status', { name: 'Timeline period' }).textContent;
    const day = () => Number(period().match(/\b(\d{1,2})\b/)[1]);
    await userEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(day()).toBe(1);
    expect(screen.getByRole('button', { name: 'Previous period' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(day()).toBe(3); // the empty 2 March is skipped
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '1');
    await userEvent.click(screen.getByRole('button', { name: 'Next period' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(day()).toBe(8);
    expect(screen.getByRole('button', { name: 'Next period' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Previous period' }));
    expect(day()).toBe(5);
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument(); // still paused
  });

  it('Rewind / Fast forward jump up to five dated periods, as far as they go', async () => {
    await openDaily('tr-jump');
    const period = () => screen.getByRole('status', { name: 'Timeline period' }).textContent;
    const day = () => Number(period().match(/\b(\d{1,2})\b/)[1]);
    // Dated: 1, 3, 5 and 8 March. From no period, Fast forward passes them all: the last.
    await userEvent.click(screen.getByRole('button', { name: 'Fast forward' }));
    expect(day()).toBe(8);
    expect(screen.getByRole('button', { name: 'Fast forward' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Rewind' }));
    expect(day()).toBe(1);
    expect(screen.getByRole('button', { name: 'Rewind' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Rewind' })).toHaveAttribute('title', 'Rewind: 5 periods back');
    // The player in order: Previous, Rewind, Play, Fast forward, Next.
    expect(within(screen.getByRole('group', { name: 'Timeline player' })).getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual(['Previous period', 'Rewind', 'Play', 'Fast forward', 'Next period']);
  });

  it('Play skips the bars with nothing dated in them', async () => {
    await openDaily('tr-skip');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Play speed' }), '4');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Auto reset' }));
    const periods = [];
    const observer = new MutationObserver(() => {
      const title = screen.queryByRole('status', { name: 'Timeline period' });
      if (title && periods[periods.length - 1] !== title.textContent) periods.push(title.textContent);
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument(), { timeout: 4000 });
    observer.disconnect();
    expect(periods).toHaveLength(4); // 1, 3, 5 and 8 March, not the 8 days between
    expect(periods.map((text) => Number(text.match(/\b(\d{1,2})\b/)[1]))).toEqual([1, 3, 5, 8]);
  });

  it('without Auto reset, Play stops on the last period', async () => {
    await openDaily('tr-noreset');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Play speed' }), '4');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Auto reset' }));
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument(), { timeout: 4000 });
    expect(screen.getByRole('button', { name: 'Timeline' })).toHaveClass('is-filtering');
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '1');
  });

  it('Autoplay starts Play at once and again whenever the timeline is expanded', async () => {
    await openDaily('tr-autoplay');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Autoplay' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    await userEvent.click(screen.getByRole('button', { name: 'Timeline' }));
    await userEvent.click(screen.getByRole('button', { name: 'Timeline' }));
    expect(screen.getByRole('checkbox', { name: 'Autoplay' })).toBeChecked();
    expect(await screen.findByRole('button', { name: 'Pause' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
  });

  it('Play and the expanded strip carry on across a remount (docked <-> floating)', async () => {
    await openDaily('tr-play-remount');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Autoplay' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Timeline' })).toHaveClass('is-filtering'), { timeout: 3000 });
    cleanup();
    renderGraph({ metadata: { evidence: { traceId: 'tr-play-remount', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '1'), { timeout: 3000 });
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Histogram/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('says so when the graph has no dates', async () => {
    cacheEvidenceGraph('tr-nodate', { data: {}, ...graphOf(3) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-nodate', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '3'));
    expect(screen.getByText('No dates found on the shown nodes or links.')).toBeInTheDocument();
  });
});

describe('GraphWindowBody Table window link (i2 benchmark #5)', () => {
  it('publishes what it draws; Open as table opens this graph\'s table once, then focuses it', async () => {
    cacheEvidenceGraph('tr-table', { data: {}, ...graphOf(40) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-table', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
    expect(getGraphState('graph-1').nodeIds).toHaveLength(25);
    expect(getGraphState('graph-1').live).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: 'Open as table' }));
    const tables = () => workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.TABLE);
    expect(tables()).toHaveLength(1);
    expect(tables()[0].metadata.tableGraph).toBe('graph-1');
    // Right-click ▸ Open as ▸ Table: the same table, focused.
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Open as' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Table' }));
    expect(tables()).toHaveLength(1);
    expect(workspaceRef.activeWindowId).toBe(tables()[0].id);
    // Its twin beside it: Open as ▸ Chart opens this graph's Chart window.
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Open as' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Chart' }));
    const charts = workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART);
    expect(charts).toHaveLength(1);
    expect(charts[0].metadata.chartGraph).toBe('graph-1');
    // Open as ▸ New Table / New Chart: another, beside those open, linked to this graph.
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Open as' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'New Table' }));
    expect(tables()).toHaveLength(2);
    expect(tables()[1].metadata.tableGraph).toBe('graph-1');
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Open as' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'New Chart' }));
    expect(workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART)).toHaveLength(2);
    // Five Graph / Chart / Table windows: the limit (one more opened elsewhere if need be). New ones are refused, with the reason.
    const companions = () => workspaceRef.windows.filter((item) => [WORKSPACE_WINDOW_TYPES.GRAPH, WORKSPACE_WINDOW_TYPES.CHART, WORKSPACE_WINDOW_TYPES.TABLE].includes(item.type));
    while (companions().length < 5) act(() => { workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.CHART, { title: 'Other chart', metadata: {} }); });
    const tableCount = tables().length;
    act(() => canvasProps.current.onContextMenu({ x: 20, y: 20, kind: 'canvas', id: null, selection: [] }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Open as' }));
    const newTable = screen.getByRole('menuitem', { name: 'New Table' });
    expect(newTable).toHaveAttribute('aria-disabled', 'true');
    expect(newTable.getAttribute('title')).toMatch(/^Window limit reached: at most 5 Graph, Chart and Table windows \(5 open\)/);
    await userEvent.click(newTable);
    expect(tables()).toHaveLength(tableCount);
    // This graph's own Table is still shown (focused, nothing new).
    expect(screen.getByRole('menuitem', { name: 'Table' })).toHaveAttribute('aria-disabled', 'false');
  });

  it("Open as chart (beside Open as table) opens this graph's Chart window, linked, once", async () => {
    cacheEvidenceGraph('tr-chart', { data: {}, ...graphOf(10) });
    renderGraph({ metadata: { evidence: { traceId: 'tr-chart', reportId: 1 } } });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '10'));
    const charts = () => workspaceRef.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART);
    await userEvent.click(screen.getByRole('button', { name: 'Open as chart' }));
    expect(charts()).toHaveLength(1);
    expect(charts()[0].metadata.chartGraph).toBe('graph-1');
    act(() => workspaceRef.focusWindow('graph-1'));
    await userEvent.click(await screen.findByRole('button', { name: 'Open as chart' }));
    expect(charts()).toHaveLength(1);
    expect(workspaceRef.activeWindowId).toBe(charts()[0].id);
  });
});

describe('GraphWindowBody files (G4.1)', () => {
  const open = async (metadata = { evidence: { traceId: 'tr-files', reportId: 1 } }) => {
    cacheEvidenceGraph('tr-files', { data: {}, ...graphOf(5) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={metadata} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
  };
  const graphWindow = () => workspaceRef.windows.find((entry) => entry.type === WORKSPACE_WINDOW_TYPES.GRAPH);
  const pick = async (file) => {
    await userEvent.upload(screen.getByLabelText('Graph file'), file);
  };

  it('Export ▸ Export JSON downloads what is drawn in production\'s format', async () => {
    await open();
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    const blobs = [];
    const createObjectURL = vi.fn((blob) => { blobs.push(blob); return 'blob:x'; });
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    expect(screen.getByRole('menu', { name: 'Export' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Export JSON' }));
    expect(clicked).toHaveBeenCalled();
    const { readFileText } = await import('../lib/graphFile.js');
    const data = JSON.parse(await readFileText(blobs[0]));
    expect(data.graphData.type).toBe('Graph');
    expect(data.graphData.nodes).toHaveLength(5);
    expect(data.graphData.edges).toHaveLength(4);
    clicked.mockRestore();
  });

  it('Take a snap says so when the canvas cannot capture', async () => {
    await open();
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Take a snap…' }));
    expect(await screen.findByText('The graph is not ready to capture yet.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Take a snap' })).not.toBeInTheDocument();
  });

  it('Take a snap: profile cards only for selected nodes (none selected: the choice is off), at most 4', async () => {
    canvasApi.current = { snapshot: () => 'data:image/png;base64,VIEW', renderedPositionOf: () => ({ x: 40, y: 30 }) };
    try {
      await open();
      await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
      await userEvent.click(screen.getByRole('button', { name: 'Export' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Take a snap…' }));
      let dialog = screen.getByRole('dialog', { name: 'Take a snap' });
      expect(within(dialog).queryByRole('list', { name: 'Show the profiles of' })).not.toBeInTheDocument();
      expect(within(dialog).getByText('Select nodes on the graph to show their profile cards in the picture.')).toBeInTheDocument();
      await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
      const store = getGraphStore(graphWindow().id);
      act(() => store.setSelection(store.graph().nodes()));
      await userEvent.click(screen.getByRole('button', { name: 'Export' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Take a snap…' }));
      dialog = screen.getByRole('dialog', { name: 'Take a snap' });
      const boxes = within(within(dialog).getByRole('list', { name: 'Show the profiles of' })).getAllByRole('checkbox');
      expect(boxes).toHaveLength(5);
      for (const box of boxes.slice(0, 4)) await userEvent.click(box);
      expect(within(dialog).getByText('4 of 4')).toBeInTheDocument();
      expect(boxes[4]).toBeDisabled();
      await userEvent.click(boxes[0]);
      expect(boxes[4]).toBeEnabled();
    } finally {
      canvasApi.current = null;
    }
  });

  it('Take a snap / Print graph: a popup with the A4 page in the NBE frame (landscape), a node\u2019s profile card if wanted', async () => {
    canvasApi.current = { snapshot: () => 'data:image/png;base64,VIEW', renderedPositionOf: () => ({ x: 40, y: 30 }) };
    try {
      await open();
      await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
      const store = getGraphStore(graphWindow().id);
      const [first] = store.graph().nodes();
      act(() => store.setSelection([first]));
      const chartSnaps = await import('../../chart/lib/chartSnaps.js');
      const graphSnap = await import('../lib/graphSnap.js');
      const framed = vi.spyOn(chartSnaps, 'framePicture').mockResolvedValue('data:image/png;base64,PAGE');
      const carded = vi.spyOn(graphSnap, 'withProfileCards').mockResolvedValue('data:image/png;base64,CARD');
      const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
      await userEvent.click(screen.getByRole('button', { name: 'Export' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Take a snap…' }));
      const dialog = screen.getByRole('dialog', { name: 'Take a snap' });
      expect(within(dialog).getByRole('radio', { name: /Landscape/ })).toBeChecked();
      // Download PDF is Print's (a snap is a PNG).
      expect(within(dialog).queryByRole('button', { name: 'Download PDF' })).not.toBeInTheDocument();
      await waitFor(() => expect(within(dialog).getByRole('img', { name: 'The graph on an A4 landscape page' })).toHaveAttribute('src', 'data:image/png;base64,PAGE'));
      expect(framed.mock.calls.at(-1)[0]).toBe('data:image/png;base64,VIEW');
      expect(framed.mock.calls.at(-1)[1]).toMatchObject({ orientation: 'landscape', title: 'LINK ANALYSIS \u00b7 GRAPH SNAP', source: expect.stringMatching(/^Source: .* \u00b7 5 nodes \u00b7 4 links drawn$/) });
      // Cards for the selected nodes only (one here), drawn beside them.
      const cards = within(dialog).getByRole('list', { name: 'Show the profiles of' });
      const [box] = within(cards).getAllByRole('checkbox');
      expect(within(cards).getAllByRole('checkbox')).toHaveLength(1);
      expect(box).not.toBeChecked();
      await userEvent.click(box);
      await waitFor(() => expect(carded).toHaveBeenCalledWith('data:image/png;base64,VIEW', expect.objectContaining({ scale: 3, cards: [expect.objectContaining({ at: { x: 40, y: 30 } })] })));
      expect(framed.mock.calls.at(-1)[0]).toBe('data:image/png;base64,CARD');
      expect(within(dialog).getByText('1 of 4')).toBeInTheDocument();
      // The ticked card is opened on the canvas (behind the popup), so the
      // snap draws it as the canvas lays it out.
      expect(screen.getAllByRole('region', { name: 'Actor profile' }).map((card) => card.getAttribute('data-node-id'))).toEqual([String(first)]);
      await userEvent.click(within(dialog).getByRole('radio', { name: /Portrait/ }));
      await waitFor(() => expect(framed.mock.calls.at(-1)[1].orientation).toBe('portrait'));
      await userEvent.click(within(dialog).getByRole('button', { name: 'Take snap' }));
      await waitFor(() => expect(clicked).toHaveBeenCalledTimes(1), { timeout: 3000 });
      expect(clicked.mock.contexts[0].href).toBe('data:image/png;base64,PAGE');
      expect(screen.queryByRole('dialog', { name: 'Take a snap' })).not.toBeInTheDocument();
      // Closed: the canvas has the cards it had before (none here).
      expect(screen.queryAllByRole('region', { name: 'Actor profile' })).toHaveLength(0);
      // Print graph: the same popup, printing the page.
      const graphFile = await import('../lib/graphFile.js');
      const printed = vi.spyOn(graphFile, 'printImage').mockImplementation(() => {});
      await userEvent.click(screen.getByRole('button', { name: 'Export' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Print graph…' }));
      const print = screen.getByRole('dialog', { name: 'Print graph' });
      await waitFor(() => expect(within(print).getByRole('img', { name: /A4 landscape page/ })).toBeInTheDocument());
      await userEvent.click(within(print).getByRole('button', { name: 'Print' }));
      await waitFor(() => expect(printed).toHaveBeenCalledWith(['data:image/png;base64,PAGE'], { pages: true, orientation: 'landscape' }));
      // Download PDF beside Print: the page as a PDF, nothing printed.
      const pdf = vi.spyOn(chartSnaps, 'pagesToPdf').mockResolvedValue({ output: () => new Blob(['%PDF-1.3']) });
      const blobUrl = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
      URL.createObjectURL = () => 'blob:pdf';
      URL.revokeObjectURL = () => {};
      await userEvent.click(screen.getByRole('button', { name: 'Export' }));
      await userEvent.click(screen.getByRole('menuitem', { name: 'Print graph…' }));
      const keep = screen.getByRole('dialog', { name: 'Print graph' });
      await waitFor(() => expect(within(keep).getByRole('img', { name: /A4 landscape page/ })).toBeInTheDocument());
      await userEvent.click(within(keep).getByRole('button', { name: 'Download PDF' }));
      await waitFor(() => expect(clicked).toHaveBeenCalledTimes(2));
      expect(pdf).toHaveBeenCalledWith(['data:image/png;base64,PAGE'], expect.objectContaining({ orientation: 'landscape' }));
      expect(clicked.mock.contexts[1].download).toMatch(/^LinkxGraph_.*_\d{8}-\d{4}\.pdf$/);
      expect(printed).toHaveBeenCalledTimes(1);
      URL.createObjectURL = blobUrl.create;
      URL.revokeObjectURL = blobUrl.revoke;
      pdf.mockRestore();
      framed.mockRestore();
      carded.mockRestore();
      clicked.mockRestore();
      printed.mockRestore();
    } finally {
      canvasApi.current = null;
    }
  });

  it('Import graph replaces the evidence graph after confirming, and unlinks the window', async () => {
    await open();
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    const file = new File([JSON.stringify({ graphData: { type: 'Graph', nodes: [{ id: 'x', label: 'X' }, { id: 'y' }], edges: [{ from: 'x', to: 'y' }] }, networkOptions: {} })], 'g.json', { type: 'application/json' });
    await pick(file);
    expect(await screen.findByText('Any unsaved progress will be lost. Continue?')).toBeInTheDocument();
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Confirm Replace' })).getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    expect(graphWindow().metadata.evidence).toBeNull();
    expect(graphWindow().metadata.graphBlank).toBe(true);
    expect(getGraphStore(graphWindow().id).getNode('x').label).toBe('X');
    expect(await screen.findByText(/g\.json: 2 nodes, 1 links/)).toBeInTheDocument();
  });

  it('Import graph: cancelling keeps the graph; a bad file is reported', async () => {
    await open();
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    await pick(new File(['{"nodes":[{"id":1}],"edges":[]}'], 'g.json'));
    await userEvent.click(within(await screen.findByRole('dialog', { name: 'Confirm Replace' })).getByText('Cancel'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5');
    await pick(new File(['{"foo": 1}'], 'old.json'));
    await userEvent.click(within(await screen.findByRole('dialog', { name: 'Confirm Replace' })).getByRole('button', { name: 'Continue' }));
    expect(await screen.findByText('This JSON file does not contain a valid graph.')).toBeInTheDocument();
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5');
  });

  it('Import graph into an empty window: no confirmation; positions from our files are kept', async () => {
    await open({});
    const file = new File([JSON.stringify({ graphData: { type: 'Graph', nodes: [{ id: 'a', x: 5, y: 6 }, { id: 'b', x: -5, y: 0 }], edges: [] }, networkOptions: {} })], 'mine.json');
    await pick(file);
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    expect(screen.queryByText('Any unsaved progress will be lost. Continue?')).not.toBeInTheDocument();
    expect(getGraphStore(graphWindow().id).getPosition('a')).toEqual({ x: 5, y: 6 });
  });
});

describe('GraphWindowBody graph report (G4.2)', () => {
  it('Export ▸ Generate report: the cover fields prefilled, findings drafted, then the PDF downloads', async () => {
    cacheEvidenceGraph('tr-report', { data: {}, ...graphOf(5) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-report', reportId: 9, externalReferenceId: 'R-9', domain: 'microfinance', systemRules: ['FUND_FLOW'] } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Generate report…' }));
    const form = screen.getByRole('dialog', { name: 'Generate graph report' });
    expect(within(form).getByLabelText('Analysis Reference ID')).toHaveValue('R-9');
    expect(within(form).getByLabelText('Date & Time of Report').value).toMatch(/^\d\d\/\d\d\/\d\d \d\d:\d\d$/);
    expect(within(form).getByLabelText('Key findings').value).toMatch(/N1 is the most connected entity, linked to 4 others\./);
    // The two layers of flags: the backend's rule, the window's alert rules.
    expect(within(form).getByLabelText('System Flagged Rule')).toHaveValue('FUND_FLOW');
    expect(within(form).getByLabelText('Graph Alert').value).toMatch(/^High-degree: 3\+ links \(high from 8\); Heavy-edge: top 5% of link weights · \d+ alerts? raised$/);
    await userEvent.type(within(form).getByLabelText('Case ID'), 'CASE-14');
    // Identify entities by a column: the untouched draft follows it.
    expect(within(form).getByLabelText('Identify entities by')).toHaveValue('');
    await userEvent.selectOptions(within(form).getByLabelText('Identify entities by'), 'id');
    expect(within(form).getByLabelText('Key findings').value).toMatch(/^1 is the most connected entity/);
    const blobs = [];
    Object.assign(URL, { createObjectURL: vi.fn((blob) => { blobs.push(blob); return 'blob:x'; }), revokeObjectURL: vi.fn() });
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await userEvent.click(within(form).getByRole('button', { name: 'Generate PDF' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Generate graph report' })).not.toBeInTheDocument(), { timeout: 5000 });
    expect(clicked).toHaveBeenCalled();
    expect(blobs[0].type).toBe('application/pdf');
    // The cover names the evidence's own domain, not the active one (bank).
    expect(renderGraphReportPdf.mock.calls.at(-1)[0].cover.domain).toBe('Microfinance');
    // A Graph Report, even of an evidence graph (the analyst may have changed it).
    expect(renderGraphReportPdf.mock.calls.at(-1)[0].kind).toBe('graph');
    expect(renderGraphReportPdf.mock.calls.at(-1)[0].cover.title).toMatch(/^Graph Report · /);
    expect(clicked.mock.contexts.at(-1).download).toMatch(/^LinkxGraph_Report_R-9_\d+\.pdf$/);
    // Measures: no Chart window linked, so the automatic set over the drawn graph.
    expect(reportCharts.calls.at(-1)).toMatchObject({ scope: 'drawn', nameKey: 'id' });
    expect(reportCharts.calls.at(-1).cards).toBeUndefined();
    const measures = renderGraphReportPdf.mock.calls.at(-1)[0].sections.find((section) => section.id === 'measures');
    expect(measures.title).toBe('Measures');
    expect(measures.blocks.find((block) => block.type === 'charts').items.map((item) => item.title)).toEqual(['Degree Centrality']);
    expect(measures.blocks.at(-1).text).toMatch(/^Not charted: Flow In/);
    // Tables: no Table window linked, so the default tables (entities, then relationships).
    const tables = renderGraphReportPdf.mock.calls.at(-1)[0].sections.filter((section) => section.id.startsWith('table-'));
    expect(tables.map((section) => `${section.number} ${section.title}`)).toEqual(['B Table: Entities', 'C Table: Relationships']);
    expect(tables[0].blocks.find((block) => block.type === 'wideTable').head).toEqual(['Label', 'ID', 'Type', 'Links', 'Flags']);
    expect(tables[0].blocks.find((block) => block.type === 'wideTable').rows[0][0]).toBe('N1'); // the most connected first
    clicked.mockRestore();
  });

  it('Generate report takes every linked Chart window\u2019s charts and every linked Table window\u2019s table, filter included', async () => {
    cacheEvidenceGraph('tr-report2', { data: {}, ...graphOf(5) });
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <LiveGraph metadata={{ evidence: { traceId: 'tr-report2', reportId: 9, externalReferenceId: 'R-9' } }} />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    const graphId = workspaceRef.windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH).id;
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.CHART, { id: 'chart-9', title: 'Chart 9', metadata: { chartGraph: graphId, chartState: { scope: 'all', cards: [{ metric: 'pagerank' }] } } });
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.CHART, { id: 'chart-10', title: 'Chart 10', metadata: { chartGraph: graphId, chartState: { scope: 'drawn', cards: [{ metric: 'degree' }] } } });
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.TABLE, { id: 'table-9', title: 'Table 9', metadata: { tableGraph: graphId, tableState: { tab: 'nodes', scope: 'all', sort: { nodes: { key: '@label', dir: 'desc' } }, columns: { nodes: { order: [], hidden: ['@id', '@flags'] } } } } });
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.TABLE, { id: 'table-10', title: 'Table 10', metadata: { tableGraph: graphId, tableState: { tab: 'nodes', scope: 'all', filter: 'N2' } } });
      workspaceRef.focusWindow(graphId);
    });
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Generate report…' }));
    const form = screen.getByRole('dialog', { name: 'Generate graph report' });
    // Every linked window, said in the popup (no choice to make).
    expect(form).toHaveTextContent(/The charts of Chart 9.*, Chart 10.*, with their colours and scope\./);
    expect(form).toHaveTextContent(/The tables of Table 9.*, Table 10.*: their rows, filter, columns and sort\./);
    expect(within(form).getByRole('list', { name: 'Sections in the report' })).toHaveTextContent('Measures (charts)');
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() });
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await userEvent.click(within(form).getByRole('button', { name: 'Generate PDF' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Generate graph report' })).not.toBeInTheDocument(), { timeout: 5000 });
    // The Chart window's cards and scope.
    expect(reportCharts.calls.at(-2)).toMatchObject({ scope: 'all', cards: [expect.objectContaining({ metric: 'pagerank' })] });
    expect(reportCharts.calls.at(-1)).toMatchObject({ scope: 'drawn', cards: [expect.objectContaining({ metric: 'degree' })] });
    const report = renderGraphReportPdf.mock.calls.at(-1)[0];
    // One set per Chart window, each under its title.
    const measureBlocks = report.sections.find((section) => section.id === 'measures').blocks;
    expect(measureBlocks.filter((block) => block.type === 'subheading').map((block) => block.text)).toEqual([expect.stringMatching(/^Chart 9/), expect.stringMatching(/^Chart 10/)]);
    expect(measureBlocks[1].text).toMatch(/^The charts of Chart 9.* \(the analyst's\), over the whole graph\./);
    // Appendix B: Table 9's rows, columns (hidden ones left out) and sort.
    const appendix = report.sections.find((section) => section.id === 'table-b');
    expect(appendix.title).toBe('Table: Nodes');
    const table = appendix.blocks.find((block) => block.type === 'wideTable');
    expect(table.head).toEqual(['Label', 'Type', 'Links']);
    expect(table.rows.map((row) => row[0])).toEqual(['N5', 'N4', 'N3', 'N2', 'N1']);
    // Appendix C: Table 10 with its filter kept.
    const filtered = report.sections.find((section) => section.id === 'table-c');
    expect(filtered.blocks[0].text).toMatch(/filter "N2"/);
    expect(filtered.blocks.find((block) => block.type === 'wideTable').rows.map((row) => row[0])).toEqual(['N2']);
    clicked.mockRestore();
  });
});

describe('GraphWindowBody view only (no graph:create: the Viewer role)', () => {
  it('shows the graph with a View only flag; editing, import, export, layout and history tools are off; zoom stays', async () => {
    const { AuthContext } = await import('../../../auth/authContext.js');
    cacheEvidenceGraph('tr-view', { data: {}, ...graphOf(5) });
    render(
      <NotificationProvider>
        <AuthContext.Provider value={{ hasPermission: (key) => key === 'graph:read' }}>
          <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
            <WorkspaceProvider>
              <Probe />
              <GraphWindowBody windowItem={{ id: 'graph-view', type: WORKSPACE_WINDOW_TYPES.GRAPH, title: 'Graph 1', metadata: { evidence: { traceId: 'tr-view', reportId: 1 } } }} />
            </WorkspaceProvider>
          </SessionContext.Provider>
        </AuthContext.Provider>
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '5'));
    expect(screen.getByText('View only')).toBeInTheDocument();
    for (const name of ['Undo', 'Redo', 'Reset graph', 'Conditional formatting', 'Customize', 'Import graph']) {
      expect(screen.getByRole('button', { name })).toBeDisabled();
    }
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Fit graph' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Layout' })).toBeDisabled();
    // The greyed Layout button says why (owner, 2026-12-24).
    expect(screen.getByRole('button', { name: 'Layout' })).toHaveAttribute('data-tooltip', 'Your account can view this graph, not change or export it.');
    expect(screen.queryByRole('button', { name: 'Export' })).toBeNull();
    expect(screen.queryByRole('form', { name: 'Link to a source' })).not.toBeInTheDocument();
  });
});

describe('relationship tabs of a graph no stream feeds (2026-11-30)', () => {
  it('an evidence graph lists its own relationships, and a tab narrows the view without a request', async () => {
    cacheEvidenceGraph('tr-rel', {
      data: {},
      nodes: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }],
      edges: [{ from: 1, to: 2, rel_type: 'OWNS' }, { from: 2, to: 3, rel_type: 'FUND_FLOW' }, { from: 3, to: 4, rel_type: 'FUND_FLOW' }],
    });
    const apiFetch = vi.fn();
    function OpenGraphWindows() {
      const workspace = useWorkspace();
      workspaceRef = workspace;
      return workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH)
        .map((item) => <GraphWindowBody key={item.id} windowItem={item} />);
    }
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch, configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <OpenGraphWindows />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { id: 'graph-rel', metadata: { evidence: { traceId: 'tr-rel' } } });
    });
    const tabs = await screen.findByRole('tablist', { name: 'Graph relationships' });
    expect(within(tabs).getAllByRole('tab').map((tab) => tab.getAttribute('aria-label'))).toEqual(['All (*)', 'FUND_FLOW', 'OWNS']);
    expect(within(tabs).getByRole('tab', { name: 'FUND_FLOW' })).toHaveAttribute('title', 'FUND_FLOW: 2 links');
    expect(within(tabs).getByRole('tab', { name: 'All (*)' })).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '3'));

    await userEvent.click(within(tabs).getByRole('tab', { name: 'OWNS' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '1'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2');
    expect(within(tabs).getByRole('tab', { name: 'OWNS' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(within(tabs).getByRole('tab', { name: 'All (*)' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '3'));
    expect(apiFetch).not.toHaveBeenCalled();
  });
  it('a relationship beyond the drawing limit is drawn under its tab, and uncoloured tabs take the theme’s colour', async () => {
    // 30 entities in a chain of links without a type; OWNS joins the last two,
    // beyond the first 25 the window draws.
    const nodes = Array.from({ length: 30 }, (_, i) => ({ id: i + 1 }));
    const edges = [...Array.from({ length: 28 }, (_, i) => ({ from: i + 1, to: i + 2 })), { from: 29, to: 30, rel_type: 'OWNS' }];
    cacheEvidenceGraph('tr-far', { data: {}, nodes, edges });
    function OpenGraphWindows() {
      const workspace = useWorkspace();
      workspaceRef = workspace;
      return workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH)
        .map((item) => <GraphWindowBody key={item.id} windowItem={item} />);
    }
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <OpenGraphWindows />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { id: 'graph-far', metadata: { evidence: { traceId: 'tr-far' } } });
    });
    const tabs = await screen.findByRole('tablist', { name: 'Graph relationships' });
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
    const owns = within(tabs).getByRole('tab', { name: 'OWNS' });
    expect(owns.style.getPropertyValue('--chip-bg')).toBe('var(--graph-relationship-tab)');
    expect(within(tabs).getByRole('tab', { name: 'Unspecified' }).style.getPropertyValue('--chip-bg')).toBe('var(--graph-relationship-tab)');
    await userEvent.click(owns);
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '1');
    // The canvas is told to fit the new view (its nodes may lie outside it).
    expect(canvasProps.current.fitKey).toBe('OWNS');
    // The drawn theme-coloured tab is filled with the theme's gradient.
    expect(owns).toHaveClass('is-active', 'is-theme');
  });
  it('a hub-and-spoke evidence graph draws its links under the tab at the first limit (owner’s report 2026-11-30)', async () => {
    // As the Service's: spokes first, their hub after them, isolated entities too.
    const spokes = Array.from({ length: 40 }, (_, i) => ({ id: `s${i + 1}` }));
    const nodes = [...Array.from({ length: 30 }, (_, i) => ({ id: `x${i + 1}` })), ...spokes, { id: 'hub' }];
    const edges = spokes.map((spoke) => ({ from: 'hub', to: spoke.id, label: 'HUB_AND_SPOKE', bgcolor: '#6f42c1', textcolor: '#ffffff' }));
    cacheEvidenceGraph('tr-hub', { data: {}, nodes, edges });
    function OpenGraphWindows() {
      const workspace = useWorkspace();
      workspaceRef = workspace;
      return workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH)
        .map((item) => <GraphWindowBody key={item.id} windowItem={item} />);
    }
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <OpenGraphWindows />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { id: 'graph-hub', metadata: { evidence: { traceId: 'tr-hub' } } });
    });
    const tabs = await screen.findByRole('tablist', { name: 'Graph relationships' });
    // All: the first 25 entities hold no link.
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '0');
    const hub = within(tabs).getByRole('tab', { name: 'HUB_AND_SPOKE' });
    // The Service's colour pair, as a live tab has it.
    expect(hub.style.getPropertyValue('--chip-bg')).toBe('#6f42c1');
    expect(hub).not.toHaveClass('is-theme');
    await userEvent.click(hub);
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-edges', '24'));
    expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '25');
  });
  it('Pinned Evidence says each row’s relationships; a row outside the tab is shown under All (2026-11-30)', async () => {
    cacheEvidenceGraph('tr-pin-rel', {
      data: {},
      nodes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }],
      edges: [{ from: 'a', to: 'b', rel_type: 'OWNS' }, { from: 'c', to: 'd', rel_type: 'FUND_FLOW' }],
    });
    pinEvidence([{ type: 'node', id: 'c' }]);
    function OpenGraphWindows() {
      const workspace = useWorkspace();
      workspaceRef = workspace;
      return workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH)
        .map((item) => <GraphWindowBody key={item.id} windowItem={item} />);
    }
    render(
      <NotificationProvider>
        <SessionContext.Provider value={{ apiFetch: vi.fn(), configuration: { active_domain: 'bank' } }}>
          <WorkspaceProvider>
            <OpenGraphWindows />
          </WorkspaceProvider>
        </SessionContext.Provider>
      </NotificationProvider>,
    );
    act(() => {
      workspaceRef.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, { id: 'graph-pin-rel', metadata: { evidence: { traceId: 'tr-pin-rel' }, graphSettings: { alertRules: false } } });
    });
    const tabs = await screen.findByRole('tablist', { name: 'Graph relationships' });
    await userEvent.click(within(tabs).getByRole('tab', { name: 'OWNS' }));
    await waitFor(() => expect(screen.getByTestId('canvas')).toHaveAttribute('data-nodes', '2'));
    const card = await screen.findByRole('region', { name: 'Pinned Evidence' });
    if (card.classList.contains('is-collapsed')) await userEvent.click(screen.getByRole('button', { name: 'Expand Pinned Evidence' }));
    expect(card.querySelector('.graph_card_row')).toHaveClass('is-outside');
    expect(card).toHaveTextContent('Fund flow');
    await userEvent.click(card.querySelector('.graph_card_row_main'));
    await waitFor(() => expect(within(tabs).getByRole('tab', { name: 'All (*)' })).toHaveAttribute('aria-selected', 'true'));
    await waitFor(() => expect(new Set(canvasProps.current.view.nodeIds).has('c')).toBe(true));
    expect(card.querySelector('.graph_card_row')).not.toHaveClass('is-outside');
  });
});
