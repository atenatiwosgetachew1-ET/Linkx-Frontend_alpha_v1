// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../services/graphApi.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchGraph: vi.fn(async () => ({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }], partial: false, runSettings: null })),
}));

import { fetchGraph } from '../../../services/graphApi.js';
import { disposeGraphStore, getGraphStore } from '../../graph/lib/graphStore.js';
import { getCachedEvidenceGraph, clearEvidenceGraphs } from './evidenceGraphs.js';
import { getGraphForRestore } from '../../graph/lib/graphRestore.js';
import { readVersionDrawing, runSettingsBody, versionTooLargeMessage } from '../../../services/evidenceVersionsApi.js';
import { importRunSettings } from '../../../shared/runSettings.js';
import {
  evidenceCloseWarning, evidenceOpenMetadata, evidenceVersionOf, evidenceWindowState, getEvidenceVersionsSnapshot, keepMyEvidence, loadEvidenceVersions,
  resetEvidenceVersions, revertEvidenceToOriginal, saveEvidenceWindow, settleEvidenceWindow, takeTheirEvidence, versionedEvidenceId,
} from './evidenceVersions.js';

const windowOf = (metadata = {}) => ({
  id: 'graph-1', type: 'graph',
  metadata: { evidence: { traceId: 'trace-1', reportId: 31, externalReferenceId: 'EV-1', versioned: true }, ...metadata },
});
const conflict = () => Object.assign(new Error('conflict'), { status: 409, data: { code: 'version_conflict', current_version: 5, saved_by: 'ben' } });

// A Service keeping the versions of evidence 31.
const service = ({ current = 0, failSave = null } = {}) => {
  let version = current;
  const posts = [];
  const apiFetch = vi.fn(async (path, options = {}) => {
    if (options.method === 'POST') {
      posts.push(options.body);
      if (failSave) throw failSave();
      version += 1;
      return { version, kind: options.body.from_version === 0 ? 'reverted' : 'modified', saved_by: 'ana', saved_at: '2026-11-27T10:00:00Z' };
    }
    return { current_version: version, versions: [{ version: 0, kind: 'original', counts: { nodes: 2, edges: 1 } }] };
  });
  return { apiFetch, posts };
};

const loaded = (windowItem) => {
  const store = getGraphStore(windowItem.id);
  store.replace({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] });
  store.setStatus({ state: 'ready', source: 'evidence' });
  return store;
};

describe('evidence versions (B-53)', () => {
  afterEach(() => { resetEvidenceVersions(); disposeGraphStore('graph-1'); clearEvidenceGraphs(); fetchGraph.mockClear(); });

  it('ties only Service evidence windows, not System reports or STR alerts', () => {
    expect(versionedEvidenceId(windowOf())).toBe('31');
    expect(versionedEvidenceId({ id: 'g', metadata: { evidence: { traceId: 't', reportId: 1 } } })).toBe('');
    expect(versionedEvidenceId(windowOf({ alert: { id: 'a1' } }))).toBe('');
  });

  it('a change counts once saved, as the next version, and asks before closing until then', async () => {
    const { apiFetch, posts } = service();
    const windowItem = windowOf();
    await loadEvidenceVersions(apiFetch, 31);
    const store = loaded(windowItem);
    settleEvidenceWindow(windowItem);
    expect(evidenceWindowState(windowItem).dirty).toBe(false);
    expect(evidenceCloseWarning(windowItem)).toBeNull();
    // A search alone is no change (owner, 2026-12-01).
    expect(evidenceWindowState({ ...windowItem, metadata: { ...windowItem.metadata, graphSearch: { text: 'a' } } }).dirty).toBe(false);
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], edges: [{ from: 'a', to: 'b' }] });
    expect(evidenceWindowState(windowItem).dirty).toBe(true);
    expect(evidenceCloseWarning(windowItem)).toEqual({ reference: 'EV-1' });
    // The view counts too (formatting, filters), but not a search (owner,
    // 2026-12-01): it is neither a change nor saved.
    const result = await saveEvidenceWindow(apiFetch, { ...windowItem, metadata: { ...windowItem.metadata, graphSearch: 'x', graphElementFilters: { hidden: ['b'] } } });
    expect(result).toMatchObject({ ok: true, message: 'EV-1: saved as version 1.' });
    expect(posts[0]).toMatchObject({ base_version: 0, graph: { view: { graphElementFilters: { hidden: ['b'] } } } });
    expect(posts[0].graph.view).not.toHaveProperty('graphSearch');
    expect(posts[0].graph.nodes.map((node) => node.id)).toEqual(['a', 'b', 'c']);
    // The Service takes run_settings as an object or null, never a list.
    const sent = posts[0].graph.run_settings;
    expect(sent === null || (typeof sent === 'object' && !Array.isArray(sent) && Array.isArray(sent.runs))).toBe(true);
    expect(getCachedEvidenceGraph('trace-1').nodes).toHaveLength(3);
    expect(evidenceVersionOf({ id: 31 }, getEvidenceVersionsSnapshot())).toEqual({ version: 1, modified: true });
  });

  it('back to the original and nothing else: the Service copies the original itself', async () => {
    const { apiFetch, posts } = service({ current: 2 });
    const windowItem = windowOf();
    await loadEvidenceVersions(apiFetch, 31);
    loaded(windowItem);
    settleEvidenceWindow(windowItem);
    const undo = vi.fn();
    const reverted = await revertEvidenceToOriginal(apiFetch, windowItem, { beforeDraw: undo });
    expect(reverted.ok).toBe(true);
    expect(undo).toHaveBeenCalled();
    expect(fetchGraph.mock.calls[0][1]).toMatchObject({ id: 'evidence', trace_id: 'trace-1', version: 0 });
    expect(evidenceWindowState(windowItem)).toMatchObject({ dirty: true, revertedOnly: true });
    const saved = await saveEvidenceWindow(apiFetch, windowItem);
    expect(saved.message).toBe('EV-1: saved as version 3, back to the original.');
    expect(posts[0]).toEqual({ base_version: 2, from_version: 0, note: '' });
    expect(evidenceWindowState(windowItem).dirty).toBe(false);
  });

  it('saved by someone else meanwhile: Keep mine saves over theirs, Take theirs draws theirs', async () => {
    const failing = service({ failSave: conflict });
    const windowItem = windowOf();
    await loadEvidenceVersions(failing.apiFetch, 31);
    const store = loaded(windowItem);
    settleEvidenceWindow(windowItem);
    store.replace({ nodes: [{ id: 'z' }], edges: [] });
    const refused = await saveEvidenceWindow(failing.apiFetch, windowItem);
    expect(refused).toMatchObject({ ok: false, conflict: { currentVersion: 5, savedBy: 'ben' } });
    expect(evidenceWindowState(windowItem).conflict).toMatchObject({ currentVersion: 5 });
    const ok = service({ current: 5 });
    const kept = await keepMyEvidence(ok.apiFetch, windowItem);
    expect(kept.ok).toBe(true);
    expect(ok.posts[0].base_version).toBe(5);
    // Again refused: this time theirs is taken.
    store.replace({ nodes: [{ id: 'y' }], edges: [] });
    await saveEvidenceWindow(failing.apiFetch, windowItem);
    const taken = await takeTheirEvidence(failing.apiFetch, windowItem);
    expect(taken.ok).toBe(true);
    expect(store.getSnapshot().nodes).toBe(2);
    expect(evidenceWindowState(windowItem)).toMatchObject({ dirty: false, conflict: null, baseVersion: 5 });
  });

  it('within the Service\u2019s limits, told before sending; an archived original cannot be gone back to', async () => {
    const posts = [];
    const apiFetch = vi.fn(async (path, options = {}) => {
      if (options.method === 'POST') { posts.push(options.body); return { version: 1 }; }
      return { current_version: 0, versions: [], limits: { nodes: 2, edges: 10, bytes: 1048576 } };
    });
    const windowItem = windowOf();
    await loadEvidenceVersions(apiFetch, 31);
    const store = loaded(windowItem);
    settleEvidenceWindow(windowItem);
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], edges: [] });
    const result = await saveEvidenceWindow(apiFetch, windowItem);
    expect(result).toMatchObject({ ok: false });
    expect(result.message).toMatch(/3 entities, more than the 2 a version may hold/);
    expect(posts).toHaveLength(0);
    fetchGraph.mockRejectedValueOnce(Object.assign(new Error('gone'), { status: 410, data: { code: 'graph_archived' } }));
    const reverted = await revertEvidenceToOriginal(apiFetch, windowItem);
    expect(reverted).toEqual({ ok: false, message: expect.stringMatching(/archived \(older than 180 days\)/) });
  });

  it('run settings go as { runs } and come back as the window keeps them', () => {
    const entries = [{ id: 'run-1', settings: null }];
    const body = runSettingsBody(entries);
    expect(body).toEqual({ runs: [{ id: 'run-1', settings_used: null }] });
    expect(runSettingsBody([])).toBeNull();
    expect(readVersionDrawing({ results: { version: 2, view: { graphSearch: 'x' }, run_settings: body } }).runSettings).toEqual(importRunSettings(body.runs));
    expect(readVersionDrawing({ results: { version: 2, view: { graphSearch: 'x' }, run_settings: [1] } }).runSettings).toBeNull();
  });

  it('a saved version opens as it was saved: positions and view, as the Service answers it', () => {
    const data = { results: { version: 2, kind: 'modified', positions: [['a', { x: 1, y: 2 }], ['b', { x: 'no', y: 0 }]], run_settings: null, view: { graphSearch: 'x', other: 1 } } };
    expect(readVersionDrawing(data)).toEqual({ version: 2, positions: [['a', { x: 1, y: 2 }]], runSettings: null, view: { graphSearch: 'x' } });
    // The original, and one made by going back to it: nothing to restore.
    expect(readVersionDrawing({ results: { version: 0 } })).toBeNull();
    expect(readVersionDrawing({ results: { version: 3, kind: 'reverted', positions: null, view: null } })).toBeNull();
    // Run settings alone are kept (2026-12-25).
    const alone = runSettingsBody([{ id: 'run-1', settings: null }]);
    expect(readVersionDrawing({ results: { version: 1, positions: null, view: null, run_settings: alone } }).runSettings).toEqual(importRunSettings(alone.runs));
    const graph = { data, nodes: [{ id: 'a' }], edges: [], runSettings: [] };
    expect(evidenceOpenMetadata('trace-1', graph)).toEqual({ graphSearch: 'x', graphRestore: 'evidence:trace-1:2' });
    expect(getGraphForRestore('evidence:trace-1:2')).toMatchObject({ nodes: [{ id: 'a' }], positions: [['a', { x: 1, y: 2 }]] });
    expect(evidenceOpenMetadata('trace-1', { data: null, nodes: [], edges: [] })).toEqual({});
  });

  it('refused for size by the Service: says which limit; an archived original is not fetched', async () => {
    expect(versionTooLargeMessage({ status: 413, data: { code: 'graph_too_large', limits: { nodes: 20000, edges: 50000 } } })).toMatch(/20,000 entities and 50,000 links/);
    expect(versionTooLargeMessage({ status: 413, data: { message: 'payload_too_large', max_bytes: 16777216 } })).toMatch(/16 MB/);
    expect(versionTooLargeMessage({ status: 400 })).toBe('');
    const apiFetch = vi.fn(async () => ({ current_version: 1, versions: [{ version: 1, kind: 'modified' }, { version: 0, kind: 'original', archived: true }] }));
    const windowItem = windowOf();
    await loadEvidenceVersions(apiFetch, 31);
    loaded(windowItem);
    settleEvidenceWindow(windowItem);
    const reverted = await revertEvidenceToOriginal(apiFetch, windowItem);
    expect(reverted.ok).toBe(false);
    expect(fetchGraph).not.toHaveBeenCalled();
  });

  it('a Service without versions: the window works as before', async () => {
    const apiFetch = vi.fn(async () => { throw Object.assign(new Error('nf'), { status: 404, data: null }); });
    await loadEvidenceVersions(apiFetch, 31);
    expect(getEvidenceVersionsSnapshot().records['31'].state).toBe('missing');
    expect(evidenceWindowState(windowOf())).toBeNull();
    expect(evidenceVersionOf({ id: 31, currentVersion: 0 }, getEvidenceVersionsSnapshot())).toEqual({ version: 0, modified: false });
  });
});
