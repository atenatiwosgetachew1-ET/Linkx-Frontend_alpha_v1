// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetch = vi.fn();
const notify = vi.fn();
const requestConfirmation = vi.fn();
const workspace = { windows: [], openWindow: vi.fn(), focusWindow: vi.fn(), updateWindowMetadata: vi.fn() };
vi.mock('../../../shared/session/useSession.js', () => ({ useSession: () => ({ apiFetch }) }));
vi.mock('../../../shared/notifications/useNotifications.js', () => ({ useNotifications: () => ({ notify, requestConfirmation }) }));
vi.mock('../../../workspace/hooks/useWorkspace.js', () => ({ useWorkspace: () => workspace }));

const { default: MyGraphsTab } = await import('./MyGraphsTab.jsx');

const entry = (id, name, version = 2) => ({ id, name, created_at: '2026-12-01T10:00:00+00:00', updated_at: '2026-12-02T10:00:00+00:00', current_version: version, counts: { nodes: 12, edges: 20 } });
const list = (graphs) => ({ data: graphs, limit: 50, offset: 0, count: graphs.length, usage: { graphs: graphs.length, stored_bytes: 2 * 1048576 }, limits: { graphs: 200, stored_bytes: 512 * 1048576 } });
const serve = (graphs) => apiFetch.mockImplementation(async (path, options = {}) => {
  if (options.method === 'DELETE') return null;
  if (options.method === 'PATCH') return entry('g1', options.body.name);
  if (/\/versions\/\d+$/.test(path)) return { id: 'g1', name: 'Hub accounts', version: Number(path.split('/').pop()), current_version: 2, nodes: [{ id: 'a', label: 'A' }], edges: [], positions: [['a', { x: 1, y: 2 }]], run_settings: null, view: { analyst: { pins: [] } } };
  if (path.endsWith('/versions')) return { ...entry('g1', 'Hub accounts'), limits: { versions_kept: 20 }, versions: [{ version: 2, kind: 'saved', saved_at: '2026-12-02T10:00:00+00:00', note: 'Hubs grouped', counts: { nodes: 12, edges: 20 } }, { version: 1, kind: 'saved', saved_at: '2026-12-01T10:00:00+00:00', note: '', counts: { nodes: 10, edges: 18 } }] };
  return list(graphs);
});

beforeEach(() => {
  apiFetch.mockReset();
  notify.mockReset();
  requestConfirmation.mockReset();
  workspace.windows = [];
  workspace.openWindow.mockReset();
  workspace.focusWindow.mockReset();
  workspace.updateWindowMetadata.mockReset();
});
afterEach(cleanup);

// A row opens the graph's popup, as the other tabs' records do (owner,
// 2026-12-03); its actions are in the popup's footer.
const popupFor = async (name) => {
  fireEvent.click(await screen.findByText(name));
  return screen.findByRole('dialog', { name });
};

describe('Reports ▸ My graphs (B-67)', () => {
  it('keeps its sort per Reports window across a tab switch (2026-12-25)', async () => {
    serve([entry('g1', 'Hub accounts')]);
    const first = render(<MyGraphsTab windowId="w-keep" />);
    await screen.findByText('Hub accounts');
    const sortSelect = screen.getByRole('combobox', { name: 'Sort' });
    const other = [...sortSelect.options].map((option) => option.value)[1];
    fireEvent.change(sortSelect, { target: { value: other } });
    first.unmount();
    render(<MyGraphsTab windowId="w-keep" />);
    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveValue(other);
  });

  it('lists the account’s graphs, says they are not evidence, and how much is used', async () => {
    serve([entry('g1', 'Hub accounts'), entry('g2', 'Circular flow', 1)]);
    render(<MyGraphsTab />);
    expect(await screen.findByText('Hub accounts')).toBeInTheDocument();
    expect(screen.getByText('Circular flow')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent('Your own graphs, not evidence.');
    expect(screen.queryByRole('button', { name: 'Open' })).toBeNull(); // no actions on the rows
    expect(screen.getByText(/Showing 1 to 2 of 2 · 2 of 200 graphs kept · 2 MB of 512 MB used/)).toBeInTheDocument();
  });

  it('says so when nothing is saved yet, and shows a refused list as an error, not as empty', async () => {
    serve([]);
    const { unmount } = render(<MyGraphsTab />);
    expect(await screen.findByText('No graphs saved yet')).toBeInTheDocument();
    unmount();
    apiFetch.mockReset();
    apiFetch.mockResolvedValue({ message: 'ok' });
    render(<MyGraphsTab />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load My graphs');
  });

  it('opens a graph in a Graph window tied to its entry, drawn as it was saved', async () => {
    serve([entry('g1', 'Hub accounts')]);
    render(<MyGraphsTab />);
    fireEvent.click(within(await popupFor('Hub accounts')).getByRole('button', { name: 'Open' }));
    await waitFor(() => expect(workspace.openWindow).toHaveBeenCalled());
    const [type, options] = workspace.openWindow.mock.calls[0];
    expect(type).toBe('graph');
    expect(options.customTitle).toBe('Hub accounts');
    expect(options.metadata.myGraph).toEqual({ id: 'g1', name: 'Hub accounts', version: 2 });
    expect(options.metadata.graphRestore).toMatch(/^mine:g1:2:/);
    expect(options.metadata.graphAnalystWork).toEqual({ pins: [] });
  });

  it('goes to the window already showing it instead of opening another', async () => {
    workspace.windows = [{ id: 'w7', type: 'graph', metadata: { myGraph: { id: 'g1', name: 'Hub accounts', version: 2 } } }];
    serve([entry('g1', 'Hub accounts')]);
    render(<MyGraphsTab />);
    fireEvent.click(within(await popupFor('Hub accounts')).getByRole('button', { name: 'Open' }));
    expect(workspace.focusWindow).toHaveBeenCalledWith('w7');
    expect(workspace.openWindow).not.toHaveBeenCalled();
  });

  it('shows the versions and opens an older one, said as such', async () => {
    serve([entry('g1', 'Hub accounts')]);
    render(<MyGraphsTab />);
    fireEvent.click(within(await popupFor('Hub accounts')).getByRole('button', { name: 'Versions' }));
    const versions = await screen.findByRole('list', { name: 'Versions of Hub accounts' });
    expect(within(versions).getByText('Hubs grouped')).toBeInTheDocument();
    expect(within(versions).getByText('The Service keeps the newest 20 versions of a graph.')).toBeInTheDocument();
    fireEvent.click(within(versions).getByRole('button', { name: 'Open this version' }));
    await waitFor(() => expect(workspace.openWindow).toHaveBeenCalled());
    expect(workspace.openWindow.mock.calls[0][1].customTitle).toBe('Hub accounts (version 1)');
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ title: 'An older version' }));
  });

  it('renames in the popup', async () => {
    serve([entry('g1', 'Hub accounts')]);
    render(<MyGraphsTab />);
    fireEvent.click(within(await popupFor('Hub accounts')).getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'New name' }), { target: { value: '  Hub accounts, second pass ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save name' }));
    await waitFor(() => expect(apiFetch).toHaveBeenCalledWith('/api/v1/graphs/mine/g1', expect.objectContaining({ method: 'PATCH', body: { name: 'Hub accounts, second pass' } })));
  });

  it('deletes only after asking, and unties a window showing it', async () => {
    workspace.windows = [{ id: 'w7', type: 'graph', metadata: { myGraph: { id: 'g1', name: 'Hub accounts', version: 2 } } }];
    serve([entry('g1', 'Hub accounts')]);
    requestConfirmation.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(<MyGraphsTab />);
    fireEvent.click(within(await popupFor('Hub accounts')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(requestConfirmation).toHaveBeenCalledTimes(1));
    expect(apiFetch).not.toHaveBeenCalledWith('/api/v1/graphs/mine/g1', expect.objectContaining({ method: 'DELETE' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(apiFetch).toHaveBeenCalledWith('/api/v1/graphs/mine/g1', expect.objectContaining({ method: 'DELETE' })));
    await waitFor(() => expect(workspace.updateWindowMetadata).toHaveBeenCalledWith('w7', { metadata: { myGraph: null } }));
    expect(screen.queryByRole('dialog')).toBeNull(); // the popup closes with it
  });
});

// reports-C gaps 3, 6, 7, 8 and 12 (2026-12-25).
describe('Reports ▸ My graphs: refusals, counts and greyed controls', () => {
  const refused = (status, data) => Object.assign(new Error('refused'), { status, data });

  it('a refused list (403) shows Access denied, saying the list was refused, not a save', async () => {
    apiFetch.mockRejectedValue(refused(403, { code: 'forbidden', permission: 'graph:create' }));
    render(<MyGraphsTab />);
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(alert).toHaveTextContent('Your account may not see My graphs (it lacks the “graph:create” permission).');
    expect(alert).not.toHaveTextContent('save');
  });

  it('a 404 on the list says the list could not be loaded', async () => {
    apiFetch.mockRejectedValue(refused(404, {}));
    render(<MyGraphsTab />);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not load My graphs');
    expect(alert).toHaveTextContent('The Service did not find the My graphs list, so it could not be loaded.');
  });

  it('says nothing of an older version when no window opened (the window limit)', async () => {
    serve([entry('g1', 'Hub accounts')]);
    workspace.openWindow.mockReturnValue(false);
    render(<MyGraphsTab />);
    fireEvent.click(within(await popupFor('Hub accounts')).getByRole('button', { name: 'Versions' }));
    const versions = await screen.findByRole('list', { name: 'Versions of Hub accounts' });
    fireEvent.click(within(versions).getByRole('button', { name: 'Open this version' }));
    await waitFor(() => expect(workspace.openWindow).toHaveBeenCalled());
    expect(notify).not.toHaveBeenCalledWith(expect.objectContaining({ title: 'An older version' }));
  });

  it('counts the versions the Service keeps, not the newest version number', async () => {
    serve([entry('g1', 'Hub accounts', 25)]);
    requestConfirmation.mockResolvedValue(false);
    render(<MyGraphsTab />);
    const popup = await popupFor('Hub accounts');
    // The versions answer lists 2 kept versions.
    await waitFor(() => expect(within(popup).getByText('Versions saved').previousSibling).toHaveTextContent('2'));
    fireEvent.click(within(popup).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(requestConfirmation).toHaveBeenCalled());
    expect(requestConfirmation.mock.calls[0][0].message).toContain('all 2 of its versions');
    expect(requestConfirmation.mock.calls[0][0].message).not.toContain('25');
  });

  it('says why a control is greyed', async () => {
    serve([entry('g1', 'Hub accounts')]);
    render(<MyGraphsTab />);
    expect(await screen.findByText('Hub accounts')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: /Refresh/ })).toBeEnabled());
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('data-tooltip', 'Previous page: this is the first page.');
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute('data-tooltip', 'Next page: this is the last page.');
    const popup = await popupFor('Hub accounts');
    fireEvent.click(within(popup).getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'New name' }), { target: { value: '   ' } });
    const save = screen.getByRole('button', { name: 'Save name' });
    expect(save).toBeDisabled();
    expect(save).toHaveAttribute('title', 'Type a name first.');
  });

  it('greys Refresh while the list loads, and says so', async () => {
    apiFetch.mockReturnValue(new Promise(() => {}));
    render(<MyGraphsTab />);
    const refresh = await screen.findByRole('button', { name: /Refresh/ });
    await waitFor(() => expect(refresh).toBeDisabled());
    expect(refresh).toHaveAttribute('title', 'Wait: the list is loading.');
  });
});
