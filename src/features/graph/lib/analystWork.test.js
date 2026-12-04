// @vitest-environment jsdom
import Graph from 'graphology';
import { beforeEach, describe, expect, it } from 'vitest';

import { analystWorkSignature, applyAnalystWork, collectAnalystWork, readAnalystWork } from './analystWork.js';
import { getPinnedEvidence, pinEvidence, resetPinnedEvidenceCache } from './pinnedEvidence.js';
import { graphScope, savedViewsFor, storeSavedView } from './savedViews.js';

// Invented ids only. Owner decision 2026-12-03: pins and saved views travel
// with the graph (the JSON file; an evidence version, B-66).
const makeGraph = () => {
  const graph = new Graph({ multi: true });
  ['a', 'b', 'c'].forEach((id) => graph.addNode(id, { label: id.toUpperCase() }));
  graph.addEdgeWithKey('id:e1', 'a', 'b', { id: 'e1' });
  return graph;
};

beforeEach(() => {
  localStorage.clear();
  resetPinnedEvidenceCache();
});

describe('analyst work travels with the graph', () => {
  it('collects this graph\'s pins and saved views, and only those', () => {
    const graph = makeGraph();
    pinEvidence([{ type: 'node', id: 'a', data: {} }, { type: 'edge', id: 'e1', data: {} }, { type: 'node', id: 'elsewhere', data: {} }]);
    storeSavedView(graphScope(graph), { name: 'Hub', graphSettings: { showLabels: true }, positions: { a: [1, 2] } });
    storeSavedView('graph_other', { name: 'Not mine' });
    const work = collectAnalystWork(graph);
    expect(work.pins.map((pin) => `${pin.type}:${pin.id}`).sort()).toEqual(['edge:e1', 'node:a']);
    expect(work.savedViews.map((view) => view.name)).toEqual(['Hub']);
    expect(work.savedViews[0].scopeId).toBeUndefined();
    // The JSON file holds what is drawn: pins on the rest stay out.
    expect(collectAnalystWork(graph, { nodeIds: new Set(['b']), edgeKeys: new Set() }).pins).toEqual([]);
    expect(analystWorkSignature(graph)).toBe('edge:e1,node:a|Hub');
  });

  it('puts them on another device: pins for what is in the graph, views under its scope, the reader\'s own kept', () => {
    const graph = makeGraph();
    storeSavedView(graphScope(graph), { name: 'Hub', note: 'mine' });
    const added = applyAnalystWork(graph, {
      pins: [{ type: 'node', id: 'a' }, { type: 'edge', id: 'e1' }, { type: 'node', id: 'gone' }],
      savedViews: [{ name: 'Ring', positions: { a: [0, 0] } }, { name: 'Hub', note: 'theirs' }],
    });
    expect(added).toEqual({ pins: 2, views: 1 });
    expect(getPinnedEvidence().map((item) => item.id).sort()).toEqual(['a', 'e1']);
    const views = savedViewsFor(graphScope(graph));
    expect(views.map((view) => view.name).sort()).toEqual(['Hub', 'Ring']);
    expect(views.find((view) => view.name === 'Hub').note).toBe('mine');
    // Again: nothing is added twice.
    expect(applyAnalystWork(graph, { pins: [{ type: 'node', id: 'a' }], savedViews: [{ name: 'Ring' }] })).toEqual({ pins: 0, views: 0 });
  });

  it('reads untrusted input plainly: bad entries dropped, prototype keys never kept', () => {
    const read = readAnalystWork(JSON.parse('{"pins":[{"type":"node","id":"a"},{"type":"x","id":"b"},{"type":"node"},"text",{"type":"node","id":"a"}],"savedViews":[{"name":"V","__proto__":{"polluted":1},"constructor":2},{"name":""},7]}'));
    expect(read.pins).toEqual([{ type: 'node', id: 'a', pinnedAt: '' }]);
    expect(read.savedViews).toHaveLength(1);
    expect(read.savedViews[0].constructor).toBe(Object);
    expect({}.polluted).toBeUndefined();
    expect(readAnalystWork(null)).toEqual({ pins: [], savedViews: [] });
  });
});
