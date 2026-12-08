import Graph from 'graphology';
import { describe, expect, it } from 'vitest';

import { drawEdgeSubTexts, formatSubText, subTextKey, subTextOf } from './edgeSubText.js';
import { buildElements, labelFor, toCyEdge, toCyNode } from './graphElements.js';
import { labelTypesOf, normalizeGraphSettings, withLabelKey } from './graphSettings.js';
import { createGraphStore } from './graphStore.js';

describe('link sub text', () => {
  it('writes dates short and keeps other values, shortened', () => {
    expect(formatSubText('2026-03-04T14:22:09Z')).toBe('2026-03-04 14:22');
    expect(formatSubText('2026-03-04')).toBe('2026-03-04');
    expect(formatSubText('Wire transfer')).toBe('Wire transfer');
    expect(formatSubText('x'.repeat(60))).toHaveLength(40);
    expect(formatSubText(null)).toBe('');
    expect(formatSubText({ a: 1 })).toBe('');
    // A number is a date only under a key named like one.
    expect(formatSubText(1500, 'AMOUNT')).toBe('1500');
    expect(formatSubText(1772634120, 'TX_DATE')).toMatch(/^2026-03-0\d/);
  });

  it('auto takes the date property most links carry; off and a chosen key are kept', () => {
    const graph = new Graph({ multi: true });
    ['a', 'b'].forEach((id) => graph.addNode(id));
    graph.addEdgeWithKey('e1', 'a', 'b', { TRANSACTIONDATE: '2026-03-04 10:00', AMOUNT: 5 });
    graph.addEdgeWithKey('e2', 'b', 'a', { TRANSACTIONDATE: '2026-03-05 11:30', AMOUNT: 7 });
    const view = { nodeIds: ['a', 'b'], edgeIds: ['e1', 'e2'] };
    expect(subTextKey(graph, view, 'auto')).toBe('TRANSACTIONDATE');
    expect(subTextKey(graph, view, 'off')).toBe('');
    expect(subTextKey(graph, view, 'AMOUNT')).toBe('AMOUNT');
    expect(subTextKey(graph, { nodeIds: [], edgeIds: [] }, 'auto')).toBe('');
  });

  it("a link's own sub text wins over the property", () => {
    expect(subTextOf({ TX: '2026-03-04 10:00' }, 'TX')).toBe('2026-03-04 10:00');
    expect(subTextOf({ TX: '2026-03-04 10:00', subLabel: ' by hand ' }, 'TX')).toBe('by hand');
    expect(subTextOf({ subLabel: 'by hand' }, '')).toBe('by hand');
    expect(subTextOf({}, '')).toBe('');
  });

  it('reaches the drawn link, not a line that stands for several', () => {
    expect(toCyEdge('e', { from: 'a', to: 'b', label: 'pays' }, { sub: '2026-03-04' }).data.sub).toBe('2026-03-04');
    expect(toCyEdge('e', { from: 'a', to: 'b' }).data).not.toHaveProperty('sub');
    const store = createGraphStore();
    store.replace({
      nodes: [{ id: 'a' }, { id: 'b' }],
      edges: [{ id: 1, from: 'a', to: 'b', TRANSACTIONDATE: '2026-03-04 10:00' }, { id: 2, from: 'a', to: 'b', TRANSACTIONDATE: '2026-03-05 10:00' }],
    });
    const view = { nodeIds: ['a', 'b'], edgeIds: store.graph().edges(), viewKey: 'v' };
    expect(buildElements(store, view, { edgeSubText: 'auto' }).edges.map((edge) => edge.data.sub)).toEqual(['2026-03-04 10:00', '2026-03-05 10:00']);
    expect(buildElements(store, view, { edgeSubText: 'off' }).edges.every((edge) => !edge.data.sub)).toBe(true);
    const bundled = buildElements(store, view, { edgeSubText: 'auto', edgeBundling: true });
    expect(bundled.edges).toHaveLength(1);
    expect(bundled.edges[0].data).not.toHaveProperty('sub');
  });

  it('draws under the label, on the middle without one, and not when too small', () => {
    const calls = [];
    const ctx = { save() {}, restore() {}, fillText: (text, x, y) => calls.push([text, x, y]) };
    const edge = (data, middle = { x: 10, y: 20 }, visible = true) => ({ data: (key) => data[key], visible: () => visible, midpoint: () => middle });
    const toPx = (point) => ({ x: point.x * 2, y: point.y * 2 });
    const edges = [edge({ sub: 'A', label: 'pays' }), edge({ sub: 'B' }), edge({ sub: 'C' }, { x: 10, y: 20 }, false), edge({ sub: 'D' }, { x: NaN, y: 0 })];
    expect(drawEdgeSubTexts(ctx, edges, { toPx, unit: 2, size: 8 })).toBe(2);
    // Clear of the label's plate: a gap of 5 by default, a theme's own when given.
    expect(calls).toEqual([['A', 20, 40 + (5 + 5 + 4) * 2], ['B', 20, 40]]);
    calls.length = 0;
    drawEdgeSubTexts(ctx, [edge({ sub: 'A', label: 'pays' })], { toPx, unit: 2, size: 8, gap: 8 });
    expect(calls).toEqual([['A', 20, 40 + (5 + 8 + 4) * 2]]);
    // Its own colour when it has one.
    const styles = [];
    const painted = { save() {}, restore() {}, set fillStyle(value) { styles.push(value); }, fillText() {} };
    drawEdgeSubTexts(painted, [edge({ sub: 'A', subColor: '#0000aa' }), edge({ sub: 'B' })], { toPx, unit: 2, size: 8, color: '#555' });
    expect(styles.slice(-2)).toEqual(['#0000aa', '#555']);
    expect(drawEdgeSubTexts(ctx, edges, { toPx, unit: 0.5, size: 8 })).toBe(0);
    // Outside what is seen: skipped.
    expect(drawEdgeSubTexts(ctx, [edge({ sub: 'far' }, { x: 5000, y: 0 })], { toPx, unit: 2, size: 8, clip: { width: 300, height: 200 } })).toBe(0);
  });
});

describe('plain nodes and both-way links', () => {
  it('a plain circle gets the dot; icons, annotations and other shapes keep theirs', () => {
    const plain = toCyNode('a', {}).data;
    expect(plain).toMatchObject({ plain: 1, imageSize: '40%' });
    expect(plain.image).toContain('Dot.svg');
    expect(toCyNode('a', { image: 'Person' }).data).not.toHaveProperty('plain');
    expect(toCyNode('a', { shape: 'box', label: 'x' }).data).not.toHaveProperty('image');
    expect(toCyNode('a', { shape: 'text', label: 'x' }).data).not.toHaveProperty('image');
    expect(toCyNode('a', { annotationType: 'label' }).data).not.toHaveProperty('image');
    expect(toCyNode('a', {}, { plainDot: false }).data).not.toHaveProperty('image');
  });

  it("vis 'to, from' draws an arrow at each end", () => {
    expect(toCyEdge('e', { from: 'a', to: 'b', arrows: 'to, from' }).data.bothWays).toBe(1);
    expect(toCyEdge('e', { from: 'a', to: 'b', arrows: 'to' }).data).not.toHaveProperty('bothWays');
    expect(toCyEdge('e', { from: 'a', to: 'b' }).data).not.toHaveProperty('bothWays');
  });

  it('Link Nodes follows the order of selection', () => {
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], edges: [] });
    const ends = () => store.graph().mapEdges((key, attributes) => `${attributes.from}>${attributes.to}:${attributes.arrows}`).sort();
    store.linkNodes(['c', 'a']);
    expect(ends()).toEqual(['c>a:to']);
    store.linkNodes(['c', 'b'], { direction: 'from' });
    expect(ends()).toEqual(['b>c:to', 'c>a:to']);
    store.linkNodes(['a', 'b'], { direction: 'both' });
    expect(ends()).toEqual(['a>b:to, from', 'b>c:to', 'c>a:to']);
  });
});

describe('Label by property: for nodes of type', () => {
  it("offers the graph's own node types, the Service's first; the Service's three when it has none", () => {
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'a', node_identity: 'Person' }, { id: 'b', node_identity: 'Target Node' }, { id: 'c', node_identity: 'Bank Account' }, { id: 'd' }], edges: [] });
    // The one without an identity counts as "Entity"; a text label is not an entity.
    store.addNode({ id: 't', shape: 'text', annotationType: 'label', label: 'note' });
    expect(labelTypesOf(store.graph())).toEqual(['Target Node', 'Entity', 'Bank Account', 'Person']);
    const empty = createGraphStore();
    expect(labelTypesOf(empty.graph())).toEqual(['Entity Node', 'Source Node', 'Target Node']);
    empty.replace({ nodes: [{ id: 'a' }], edges: [] });
    expect(labelTypesOf(empty.graph())).toEqual(['Entity']);
  });

  it('labels the nodes of any chosen type, and keeps that type in the settings', () => {
    expect(labelFor({ label: 'n', node_identity: 'Person', NAME: 'Abel' }, { byKey: 'NAME', group: 'Person' })).toBe('Abel');
    expect(labelFor({ label: 'n', node_identity: 'Bank Account', NAME: 'x' }, { byKey: 'NAME', group: 'Person' })).toBe('n');
    // None chosen: production's Entity Node.
    expect(labelFor({ label: 'n', node_identity: 'Entity Node', NAME: 'Abel' }, { byKey: 'NAME' })).toBe('Abel');
    expect(normalizeGraphSettings({ labels: { group: 'Person', byKey: 'NAME' } }).labels).toEqual({ group: 'Person', byKey: 'NAME', byType: { Person: 'NAME' } });
  });

  it('each node identity has its own property; the single pair follows the first', () => {
    let labels = withLabelKey(normalizeGraphSettings({}).labels, 'Person', 'NAME');
    labels = withLabelKey(labels, 'Bank Account', 'ACCOUNT_NO');
    expect(labels).toEqual({ group: 'Person', byKey: 'NAME', byType: { Person: 'NAME', 'Bank Account': 'ACCOUNT_NO' } });
    const person = { label: 'n1', node_identity: 'Person', NAME: 'Abel', ACCOUNT_NO: '1' };
    const account = { label: 'n2', node_identity: 'Bank Account', NAME: 'x', ACCOUNT_NO: '1000-22' };
    const other = { label: 'n3', node_identity: 'Phone', NAME: 'x' };
    expect([person, account, other, { label: 'n4', NAME: 'x' }].map((node) => labelFor(node, labels))).toEqual(['Abel', '1000-22', 'n3', 'n4']);
    // Without an identity: "Entity". Annotations keep their text.
    const plain = withLabelKey(labels, 'Entity', 'NAME');
    expect(labelFor({ label: 'n4', NAME: 'Sara' }, plain)).toBe('Sara');
    expect(labelFor({ label: 'a note', annotationType: 'comment_box', NAME: 'x' }, plain)).toBe('a note');
    // Back to the node's own label for one identity: the pair moves on.
    expect(withLabelKey(labels, 'Person', '')).toEqual({ group: 'Bank Account', byKey: 'ACCOUNT_NO', byType: { 'Bank Account': 'ACCOUNT_NO' } });
    expect(withLabelKey(withLabelKey(labels, 'Person', ''), 'Bank Account', '')).toEqual({ group: '', byKey: '', byType: {} });
    // Production's pair alone (a file, an older view): that type's property.
    expect(normalizeGraphSettings({ labels: { byKey: 'NAME' } }).labels.byType).toEqual({ 'Entity Node': 'NAME' });
    // Kept through the settings as they are saved.
    expect(normalizeGraphSettings({ labels }).labels).toEqual(labels);
  });
});
