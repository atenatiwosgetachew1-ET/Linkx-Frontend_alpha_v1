import { describe, expect, it } from 'vitest';

import { applyRelationshipFilter, linkRelationship, relationshipNodes, relationshipsOf } from './graphAnalysis.js';
import { createGraphStore } from './graphStore.js';

const graphWith = () => {
  const store = createGraphStore();
  store.replace({
    nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'note', annotationType: 'label', label: 'Mine' }],
    edges: [
      { id: 'e1', from: 'a', to: 'b', rel_type: 'OWNS', color: '#aa0000' },
      { id: 'e2', from: 'b', to: 'c', rel_type: 'FUND_FLOW' },
      { id: 'e3', from: 'c', to: 'd', rel_type: 'FUND_FLOW' },
      { id: 'e4', from: 'a', to: 'd' },
      { id: 't1', from: 'a', to: 'b', edge_kind: 'theme_line' },
    ],
  });
  return store.graph();
};
const fullView = (graph) => ({ nodeIds: graph.nodes(), edgeIds: graph.edges() });

describe('a graph’s own relationships (2026-11-30)', () => {
  it('lists the types of the links it holds, most links first, without theme lines', () => {
    const graph = graphWith();
    expect(relationshipsOf(graph)).toEqual([
      { type: 'FUND_FLOW', count: 2, bgcolor: undefined },
      { type: 'OWNS', count: 1, bgcolor: '#aa0000' },
      { type: 'Unspecified', count: 1, bgcolor: undefined },
    ]);
    expect(linkRelationship({ label: ' calls ' })).toBe('calls');
  });

  it('narrows the view to one type: its links, the entities they join, and the analyst’s notes', () => {
    const graph = graphWith();
    const view = fullView(graph);
    expect(applyRelationshipFilter(graph, view, '*')).toBe(view);
    expect(applyRelationshipFilter(graph, view, null)).toBe(view);
    expect(relationshipNodes(graph, 'FUND_FLOW')).toEqual(['c', 'b', 'd', 'note']);
    const flow = applyRelationshipFilter(graph, view, 'FUND_FLOW');
    expect(flow.nodeIds.sort()).toEqual(['b', 'c', 'd', 'note']);
    expect(flow.edgeIds.map((id) => graph.getEdgeAttribute(id, 'rel_type')).sort()).toEqual(['FUND_FLOW', 'FUND_FLOW']);
    // The theme line a–b stays only with both of its ends.
    const owns = applyRelationshipFilter(graph, view, 'OWNS');
    expect(owns.nodeIds.sort()).toEqual(['a', 'b', 'note']);
    expect(owns.edgeIds).toHaveLength(2);
  });
});

describe('a relationship tab under a drawing limit (2026-11-30)', () => {
  // 30 spokes listed before their hub, as the Service's hub-and-spoke evidence.
  const hubGraph = () => {
    const store = createGraphStore();
    const spokes = Array.from({ length: 30 }, (_, i) => ({ id: `s${i + 1}` }));
    store.replace({
      nodes: [...spokes, { id: 'hub' }, { id: 'alone' }],
      edges: spokes.map((spoke, i) => ({ id: `h${i}`, from: 'hub', to: spoke.id, label: 'HUB_AND_SPOKE', bgcolor: '#6f42c1', textcolor: '#ffffff' })),
    });
    return store;
  };

  it('takes the best-linked entity first, then outwards, so links are drawn at any limit', () => {
    const store = hubGraph();
    const order = relationshipNodes(store.graph(), 'HUB_AND_SPOKE');
    expect(order[0]).toBe('hub');
    expect(order).toHaveLength(31);
    expect(order).not.toContain('alone');
    const view = store.searchView({ min: 0, max: 25, only: order });
    expect(view.nodeIds).toHaveLength(25);
    expect(view.nodeIds).toContain('hub');
    const drawn = applyRelationshipFilter(store.graph(), view, 'HUB_AND_SPOKE');
    expect(drawn.nodeIds).toHaveLength(25);
    expect(drawn.edgeIds).toHaveLength(24);
  });

  it('takes the Service’s colour pair from the links', () => {
    expect(relationshipsOf(hubGraph().graph())).toEqual([{ type: 'HUB_AND_SPOKE', count: 30, bgcolor: '#6f42c1', textcolor: '#ffffff' }]);
  });
});

