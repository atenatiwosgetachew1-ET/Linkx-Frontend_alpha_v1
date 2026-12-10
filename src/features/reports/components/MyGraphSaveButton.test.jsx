// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthContext } from '../../../auth/authContext.js';
import { disposeGraphStore, getGraphStore } from '../../graph/lib/graphStore.js';

const apiFetch = vi.fn();
const notify = vi.fn();
const requestConfirmation = vi.fn();
const updateWindowMetadata = vi.fn();
const workspace = { updateWindowMetadata, windows: [] };
vi.mock('../../../shared/session/useSession.js', () => ({ useSession: () => ({ apiFetch }) }));
vi.mock('../../../shared/notifications/useNotifications.js', () => ({ useNotifications: () => ({ notify, requestConfirmation }) }));
vi.mock('../../../workspace/hooks/useWorkspace.js', () => ({ useWorkspace: () => workspace }));

const { default: MyGraphSaveButton } = await import('./MyGraphSaveButton.jsx');

const drawn = (id, metadata = {}) => {
  const store = getGraphStore(id);
  store.replace({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] });
  store.setStatus({ state: 'ready', source: 'import' });
  return { id, title: 'Graph 1', customTitle: '', metadata };
};
const show = (windowItem, permissions = ['graph:create'], sourceAnalysisActive = false) => {
  const stageRef = React.createRef();
  return render(
    <AuthContext.Provider value={{ hasPermission: (key) => permissions.includes(key) }}>
      <div className="graph_window_toolbar">
        <MyGraphSaveButton windowItem={windowItem} stageRef={stageRef} sourceAnalysisActive={sourceAnalysisActive} />
      </div>
      <div className="graph_window_stage" ref={stageRef} />
    </AuthContext.Provider>,
  );
};
const openPopup = () => fireEvent.click(screen.getByRole('button', { name: /^Save to My graphs/ }));

beforeEach(() => {
  apiFetch.mockReset();
  notify.mockReset();
  requestConfirmation.mockReset();
  updateWindowMetadata.mockReset();
  workspace.windows = [];
});
afterEach(() => {
  cleanup();
  ['w1', 'w2', 'w3', 'w4'].forEach(disposeGraphStore);
});

describe('Save to My graphs in a Graph window (B-67)', () => {
  it('opens a popup to name the graph, saves it and ties the window to it', async () => {
    apiFetch.mockResolvedValue({ id: 'g1', name: 'Hub accounts', current_version: 1 });
    show(drawn('w1', { graphBlank: true }));
    openPopup();
    const dialog = screen.getByRole('dialog', { name: 'Save to My graphs' });
    expect(dialog).toHaveTextContent('It is not evidence, and no evidence record is changed.');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Hub accounts' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(updateWindowMetadata).toHaveBeenCalledWith('w1', { metadata: { myGraph: { id: 'g1', name: 'Hub accounts', version: 1 } }, customTitle: 'Hub accounts' }));
    const [path, options] = apiFetch.mock.calls[0];
    expect(path).toBe('/api/v1/graphs/mine');
    expect(options.body.name).toBe('Hub accounts');
    expect(options.body.graph.nodes).toHaveLength(2);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('saves the settings of its linked Table and Chart windows with it (owner, 2026-12-03)', async () => {
    apiFetch.mockResolvedValue({ id: 'g1', name: 'Hub accounts', current_version: 1 });
    workspace.windows = [
      { id: 't1', type: 'table', metadata: { tableGraph: 'w1', tableState: { tab: 'links' } } },
      { id: 'c1', type: 'chart', metadata: { chartGraph: 'w1', chartState: { mode: 'manual', cards: [] } } },
      { id: 'c2', type: 'chart', metadata: { chartGraph: 'w9' } },
    ];
    show(drawn('w1', { graphBlank: true }));
    openPopup();
    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Hub accounts' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(apiFetch).toHaveBeenCalled());
    const { view } = apiFetch.mock.calls[0][1].body.graph;
    expect(view.tables).toEqual([{ tab: 'links' }]);
    expect(view.charts).toEqual([{ mode: 'manual', cards: [] }]);
  });

  it('can save a graph built by hand, which was never loaded (owner’s live check)', () => {
    const store = getGraphStore('w1');
    store.replace({ nodes: [{ id: 'a' }], edges: [] });
    show({ id: 'w1', title: 'Graph 1', customTitle: '', metadata: { graphBlank: true } });
    expect(store.getStatus().state).toBe('idle');
    expect(screen.getByRole('button', { name: 'Save to My graphs' })).toBeEnabled();
  });

  it('is greyed out while there is nothing on the graph', () => {
    getGraphStore('w1');
    show({ id: 'w1', title: 'Graph 1', customTitle: '', metadata: { graphBlank: true } });
    expect(screen.getByRole('button', { name: 'Save to My graphs' })).toBeDisabled();
  });

  it('allows saving a loaded snapshot during a run and blocks an incomplete fetch', async () => {
    apiFetch.mockResolvedValue({ id: 'g1', name: 'Run snapshot', current_version: 1 });
    const windowItem = drawn('w1');
    const store = getGraphStore('w1');
    store.setStatus({ state: 'ready', source: 'relationship', midRun: true });
    show(windowItem, ['graph:create'], true);
    openPopup();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('The source analysis is still running.');
    expect(dialog.closest('.graph_window_stage')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Run snapshot' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(apiFetch).toHaveBeenCalledTimes(1);
    store.setStatus({ state: 'ready', source: 'relationship', midRun: true, partial: true });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save to My graphs' })).toBeDisabled());
  });

  it('saves the next version of the graph the window is tied to', async () => {
    apiFetch.mockResolvedValue({ id: 'g1', name: 'Hub accounts', version: 4, base_version: 3 });
    show(drawn('w2', { graphBlank: true, myGraph: { id: 'g1', name: 'Hub accounts', version: 3 } }));
    openPopup();
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
    expect(screen.getByRole('dialog')).toHaveTextContent('Saved as version 4 of this graph.');
    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'Hubs grouped' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(updateWindowMetadata).toHaveBeenCalledWith('w2', { metadata: { myGraph: { id: 'g1', name: 'Hub accounts', version: 4 } }, customTitle: 'Hub accounts' }));
    expect(apiFetch.mock.calls[0][0]).toBe('/api/v1/graphs/mine/g1/versions');
    expect(apiFetch.mock.calls[0][1].body).toMatchObject({ base_version: 3, note: 'Hubs grouped' });
  });

  it('can save a tied graph as a new one instead', async () => {
    apiFetch.mockResolvedValue({ id: 'g2', name: 'Hub accounts (copy)', current_version: 1 });
    show(drawn('w2', { graphBlank: true, myGraph: { id: 'g1', name: 'Hub accounts', version: 3 } }));
    openPopup();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Save as a new graph instead' }));
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Hub accounts (copy)');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(apiFetch).toHaveBeenCalledWith('/api/v1/graphs/mine', expect.objectContaining({ method: 'POST' })));
  });

  it('asks before saving over a version saved elsewhere in the meantime', async () => {
    apiFetch
      .mockRejectedValueOnce(Object.assign(new Error('conflict'), { status: 409, data: { code: 'version_conflict', current_version: 5 } }))
      .mockResolvedValueOnce({ id: 'g1', name: 'Hub accounts', version: 6 });
    requestConfirmation.mockResolvedValue(true);
    show(drawn('w3', { graphBlank: true, myGraph: { id: 'g1', name: 'Hub accounts', version: 3 } }));
    openPopup();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(apiFetch).toHaveBeenCalledTimes(2));
    expect(requestConfirmation).toHaveBeenCalledWith(expect.objectContaining({ title: 'Saved elsewhere' }));
    expect(apiFetch.mock.calls[1][1].body.base_version).toBe(5);
  });

  it('is not shown without graph:create, nor where evidence or an alert has its own save', () => {
    const { unmount } = show(drawn('w4', { graphBlank: true }), ['graph:read']);
    expect(screen.queryByRole('button', { name: /^Save to My graphs/ })).toBeNull();
    unmount();
    const evidence = show({ id: 'w4', title: 'Graph', metadata: { evidence: { traceId: 't1', reportId: 7, versioned: true } } });
    expect(screen.queryByRole('button', { name: /^Save to My graphs/ })).toBeNull();
    evidence.unmount();
    show({ id: 'w4', title: 'Graph', metadata: { alert: { id: 1 }, evidence: { traceId: 't1' } } });
    expect(screen.queryByRole('button', { name: /^Save to My graphs/ })).toBeNull();
  });
});
