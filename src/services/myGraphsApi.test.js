import { describe, expect, it, vi } from 'vitest';
import {
  cleanMyGraphName, createMyGraph, fetchMyGraphVersion, fetchMyGraphVersions, listMyGraphs, myGraphConflictOf, myGraphRefusal, renameMyGraph, saveMyGraphVersion,
} from './myGraphsApi.js';

const graph = { nodes: [{ id: 'a' }], edges: [], positions: [['a', { x: 1, y: 2 }]], runSettings: null, view: { graphSettings: { layout: 'cose' } } };
const refusal = (status, data) => Object.assign(new Error('refused'), { status, data });

describe('My graphs: the Service calls (B-67)', () => {
  it('lists with the Service doing the search, sort and paging, and reads usage and limits', async () => {
    const apiFetch = vi.fn().mockResolvedValue({
      data: [{ id: 'g1', name: 'Hub accounts', created_at: '2026-12-01T10:00:00+00:00', updated_at: '2026-12-02T10:00:00+00:00', current_version: 3, counts: { nodes: 12, edges: 20 } }, { name: 'no id' }],
      limit: 50, offset: 0, count: 1, sort: 'name', order: 'asc', usage: { graphs: 1, stored_bytes: 2048 }, limits: { graphs: 200 },
    });
    const page = await listMyGraphs(apiFetch, { q: ' hub ', sort: 'name:asc', offset: 50 });
    const url = apiFetch.mock.calls[0][0];
    expect(url).toContain('/api/v1/graphs/mine?');
    expect(url).toContain('sort=name');
    expect(url).toContain('order=asc');
    expect(url).toContain('offset=50');
    expect(url).toContain('q=hub');
    expect(page.graphs).toEqual([{ id: 'g1', name: 'Hub accounts', createdAt: '2026-12-01T10:00:00+00:00', updatedAt: '2026-12-02T10:00:00+00:00', currentVersion: 3, counts: { nodes: 12, edges: 20 } }]);
    expect(page.count).toBe(1);
    expect(page.usage).toEqual({ graphs: 1, storedBytes: 2048 });
  });

  it('refuses a 200 that is not a list (never "no graphs")', async () => {
    await expect(listMyGraphs(vi.fn().mockResolvedValue({ message: 'ok' }))).rejects.toThrow();
  });

  it('sends only the fields the Service lists, and the note only when there is one', async () => {
    const apiFetch = vi.fn().mockResolvedValue({ id: 'g9', name: 'My  graph', current_version: 1 });
    const saved = await createMyGraph(apiFetch, { name: '  My   graph ', graph, note: '  ' });
    const body = apiFetch.mock.calls[0][1].body;
    expect(Object.keys(body)).toEqual(['name', 'graph']);
    expect(body.name).toBe('My graph');
    expect(Object.keys(body.graph)).toEqual(['nodes', 'edges', 'positions', 'run_settings', 'view']);
    expect(saved).toEqual({ id: 'g9', name: 'My  graph', version: 1 });
  });

  it('says "saved" only for an answer that names the graph or the version', async () => {
    await expect(createMyGraph(vi.fn().mockResolvedValue({ message: 'ok' }), { name: 'x', graph })).rejects.toThrow(/may not have been saved/);
    await expect(saveMyGraphVersion(vi.fn().mockResolvedValue({}), 'g1', { baseVersion: 1, graph })).rejects.toThrow(/may not have been saved/);
  });

  it('saves a version on its base, with a note', async () => {
    const apiFetch = vi.fn().mockResolvedValue({ id: 'g1', name: 'Hub', version: 4, base_version: 3 });
    expect(await saveMyGraphVersion(apiFetch, 'g 1', { baseVersion: 3, graph, note: 'grouped' })).toEqual({ version: 4, name: 'Hub' });
    expect(apiFetch.mock.calls[0][0]).toBe('/api/v1/graphs/mine/g%201/versions');
    expect(apiFetch.mock.calls[0][1].body).toMatchObject({ base_version: 3, note: 'grouped' });
  });

  it('reads the version list and one version with its drawing', async () => {
    const versions = await fetchMyGraphVersions(vi.fn().mockResolvedValue({
      id: 'g1', name: 'Hub', current_version: 2, counts: { nodes: 1, edges: 0 },
      versions: [{ version: 2, kind: 'saved', saved_by: 'a', saved_at: '2026-12-02T10:00:00+00:00', note: 'n', counts: { nodes: 1, edges: 0 } }, { kind: 'saved' }],
    }));
    expect(versions.entry.currentVersion).toBe(2);
    expect(versions.versions).toHaveLength(1);
    const one = await fetchMyGraphVersion(vi.fn().mockResolvedValue({
      id: 'g1', name: 'Hub', version: 2, current_version: 3, nodes: [{ id: 'a' }], edges: [], positions: [['a', { x: 1, y: 2 }]], run_settings: null,
      view: { graphSettings: { layout: 'cose' }, analyst: { pins: [] } },
    }), 'g1', 2);
    expect(one).toMatchObject({ id: 'g1', version: 2, currentVersion: 3 });
    expect(one.drawing.positions).toEqual([['a', { x: 1, y: 2 }]]);
    await expect(fetchMyGraphVersion(vi.fn().mockResolvedValue({ version: 2 }), 'g1', 2)).rejects.toThrow();
  });

  it('renames with a cleaned name', async () => {
    const apiFetch = vi.fn().mockResolvedValue({ id: 'g1', name: 'New', current_version: 1 });
    expect((await renameMyGraph(apiFetch, 'g1', ' New ')).name).toBe('New');
    expect(apiFetch.mock.calls[0][1]).toMatchObject({ method: 'PATCH', body: { name: 'New' } });
    expect(cleanMyGraphName('a'.repeat(200))).toHaveLength(120);
  });

  it('puts the Service’s refusals in plain words', () => {
    expect(myGraphConflictOf(refusal(409, { code: 'version_conflict', current_version: 5, saved_by: 'a' }))).toMatchObject({ currentVersion: 5 });
    expect(myGraphConflictOf(refusal(409, { code: 'graph_limit' }))).toBeNull();
    expect(myGraphRefusal(refusal(409, { code: 'graph_limit', limit: 200 }))).toMatch(/number of saved graphs allowed \(200\)/);
    expect(myGraphRefusal(refusal(413, { code: 'storage_limit', limit: 512 * 1048576 }))).toMatch(/512 MB/);
    expect(myGraphRefusal(refusal(413, { code: 'payload_too_large' }))).toMatch(/larger than a saved graph may be/);
    expect(myGraphRefusal(refusal(429, { code: 'rate_limited' }))).toMatch(/Wait a minute/);
    expect(myGraphRefusal(refusal(404, { code: 'not_found' }))).toMatch(/no longer in My graphs/);
    expect(myGraphRefusal(refusal(403, { permission: 'graph:create' }))).toMatch(/graph:create/);
    expect(myGraphRefusal(refusal(500, {}))).toBe('');
  });
});

// reports-C gaps 2, 3 and 4 (2026-12-25).
describe('My graphs: a refusal says what was refused', () => {
  it('a 403 names the action at hand and the permission the Service named', () => {
    const forbidden = refusal(403, { code: 'forbidden', permission: 'graph:create' });
    expect(myGraphRefusal(forbidden, 'list')).toBe('Your account may not see My graphs (it lacks the “graph:create” permission).');
    expect(myGraphRefusal(forbidden, 'open')).toBe('Your account may not open saved graphs (it lacks the “graph:create” permission).');
    expect(myGraphRefusal(forbidden, 'rename')).toBe('Your account may not rename saved graphs (it lacks the “graph:create” permission).');
    expect(myGraphRefusal(forbidden, 'delete')).toBe('Your account may not delete saved graphs (it lacks the “graph:create” permission).');
    expect(myGraphRefusal(forbidden, 'versions')).toBe('Your account may not see the versions of saved graphs (it lacks the “graph:create” permission).');
    expect(myGraphRefusal(forbidden)).toBe('Your account may not save graphs (it lacks the “graph:create” permission).');
    expect(myGraphRefusal(refusal(403, { permission: 'graph:read' }), 'list')).toMatch(/“graph:read”/);
  });

  it('a 404 on the list says the list could not be loaded, not that a graph was deleted', () => {
    expect(myGraphRefusal(refusal(404, {}), 'list')).toBe('The Service did not find the My graphs list, so it could not be loaded.');
    expect(myGraphRefusal(refusal(404, { code: 'not_found' }), 'open')).toMatch(/no longer in My graphs/);
  });

  it('keeps the general 403 and 413 notices out: the place that asked says it once', async () => {
    const apiFetch = vi.fn().mockResolvedValue({ id: 'g1', current_version: 1 });
    await createMyGraph(apiFetch, { name: 'A', graph });
    await listMyGraphs(vi.fn().mockResolvedValue({ data: [], count: 0 }));
    expect(apiFetch.mock.calls[0][1]).toMatchObject({ suppressForbiddenHandler: true, suppressPayloadTooLargeHandler: true });
  });
});
