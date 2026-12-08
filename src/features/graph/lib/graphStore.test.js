import { describe, expect, it } from 'vitest';

import { createGraphStore } from './graphStore.js';

describe('graphStore dataVersion', () => {
  it('moves with the data, not with a highlight (markers)', () => {
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ id: 'e', from: 'a', to: 'b' }] });
    const first = store.getSnapshot();
    store.setMarkers('path', { nodes: ['a'], edges: ['e'] });
    const marked = store.getSnapshot();
    expect(marked.version).toBeGreaterThan(first.version);
    expect(marked.dataVersion).toBe(first.dataVersion);
    store.updateNodes([['a', { label: 'Abebe' }]]);
    expect(store.getSnapshot().dataVersion).toBeGreaterThan(marked.dataVersion);
  });

  it('stays for showing / hiding nodes (reveal, expand, hide, show) and the undo state', () => {
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], edges: [{ id: 'e', from: 'a', to: 'b' }, { id: 'f', from: 'b', to: 'c' }] });
    const start = store.getSnapshot();
    store.revealNodes(['c'], { viewKey: 'v', visibleIds: ['a', 'b'] });
    store.expandNode('b', { viewKey: 'v', visibleIds: ['a', 'b'] });
    store.hideNodes(['a'], { viewKey: 'v', visibleIds: ['a', 'b', 'c'] });
    store.showHidden('v');
    store.recordHistory({});
    const now = store.getSnapshot();
    expect(now.version).toBeGreaterThan(start.version);
    expect(now.dataVersion).toBe(start.dataVersion);
  });
});

describe('edits and the drawing limit', () => {
  const graphOf = (count) => ({ nodes: Array.from({ length: count }, (_, i) => ({ id: i + 1 })), edges: [] });
  const viewOf = (store, key, requested, cap) => {
    const plain = Math.min(requested, cap, store.editedCap(key) ?? cap);
    store.setDrawingCap(plain);
    return store.applyVisibility({ nodeIds: Array.from({ length: plain }, (_, i) => String(i + 1)), edgeIds: [], searched: false }, key, cap).nodeIds;
  };

  it('a higher limit keeps them exactly; a lower one draws fewer plain nodes, and they come back', () => {
    const store = createGraphStore();
    graphOf(40).nodes.forEach((node) => store.graph().addNode(String(node.id), node));
    expect(viewOf(store, 'v', 30, 10)).toHaveLength(10);
    store.hideNodes(['3'], { viewKey: 'v', visibleIds: viewOf(store, 'v', 30, 10) });
    store.revealNodes(['35'], { viewKey: 'v', visibleIds: viewOf(store, 'v', 30, 10), cap: 10 });
    const kept = viewOf(store, 'v', 30, 10);
    expect(kept).not.toContain('3');
    expect(kept).toContain('35');
    expect(viewOf(store, 'v', 30, 20)).toEqual(kept);
    const fewer = viewOf(store, 'v', 30, 4);
    expect(fewer).toHaveLength(4);
    expect(fewer).toContain('35');
    expect(viewOf(store, 'v', 30, 20)).toEqual(kept);
    // Without edits the new limit applies.
    expect(viewOf(store, 'other', 30, 20)).toHaveLength(20);
  });

  it('a lower limit made of added nodes only is still respected', () => {
    const store = createGraphStore();
    graphOf(40).nodes.forEach((node) => store.graph().addNode(String(node.id), node));
    store.restoreVisibility('v', ['1', '2'], Array.from({ length: 30 }, (_, i) => String(i + 5)), { cap: 30 });
    expect(store.applyVisibility({ nodeIds: ['1', '2'], edgeIds: [] }, 'v', 12).nodeIds).toHaveLength(12);
    expect(store.applyVisibility({ nodeIds: ['1', '2'], edgeIds: [] }, 'v', 30).nodeIds).toHaveLength(30);
  });
});

describe('view steps in the history (owner, 2026-12-04)', () => {
  // A graph past the size undo copies: 5 000 nodes, no links.
  const big = () => ({ nodes: Array.from({ length: 5000 }, (_, i) => ({ id: i + 1 })), edges: [] });
  const drawn = (store) => store.applyVisibility({ nodeIds: ['1', '2', '3', '4'], edgeIds: [], searched: false }, 'v').nodeIds;

  it('are kept at any graph size, one focus after another, and step back and forth', () => {
    const store = createGraphStore();
    store.replace(big());
    expect(store.recordHistory({})).toBe(false);
    store.setViewport({ zoom: 1, pan: { x: 0, y: 0 } });

    expect(store.recordViewHistory({})).toBe(true);
    store.restoreVisibility('v', ['1', '2', '3', '4'], ['1', '2']);
    store.setMarkers('path', { nodes: ['1'], edges: [] });
    store.setViewport({ zoom: 2, pan: { x: 5, y: 5 } });
    store.recordViewHistory({});
    store.restoreVisibility('v', ['1', '2', '3', '4'], ['3']);
    store.setMarkers('path', { nodes: ['3'], edges: [] });
    expect(drawn(store)).toEqual(['3']);
    const dataVersion = store.getSnapshot().dataVersion;

    const back = store.undo({});
    expect(drawn(store)).toEqual(['1', '2']);
    expect([...store.getMarkers().path.nodes]).toEqual(['1']);
    expect(back.viewport).toMatchObject({ zoom: 2 });
    expect(store.undo({}).viewport).toMatchObject({ zoom: 1 });
    expect(drawn(store)).toEqual(['1', '2', '3', '4']);
    expect(store.getSnapshot().history.canUndo).toBe(false);

    store.redo({});
    expect(drawn(store)).toEqual(['1', '2']);
    store.redo({});
    expect(drawn(store)).toEqual(['3']);
    // Only the view moved: the graph was not copied or replaced.
    expect(store.getSnapshot().dataVersion).toBe(dataVersion);
    expect(store.graph().order).toBe(5000);
  });
});

describe('properties of an entity made by hand', () => {
  it('takes a property away, and says when there was none', async () => {
    const { createGraphStore } = await import('./graphStore.js');
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'A', city: 'Adama' }], edges: [] });
    expect(store.removeNodeProperty('A', 'city')).toBe(true);
    expect('city' in store.getNode('A')).toBe(false);
    expect(store.removeNodeProperty('A', 'city')).toBe(false);
    expect(store.removeNodeProperty('missing', 'city')).toBe(false);
  });
});
