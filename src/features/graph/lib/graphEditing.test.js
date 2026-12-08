import { describe, expect, it } from 'vitest';

import {
  albumIconPath, brightenColor, buildNodeColor, clampEdgeWidth, darkenColor, edgeBoxValues, edgeColorPatch, edgeStylePatch, edgeWidthPatch, entityTypeOfIcon,
  nodeBorderPatch, nodeBoxValues, nodeColorPatches, nodeFillClearPatch, nodeIconClearPatch, nodeIconPatch, nodeShapePatch,
} from './graphEditing.js';
import { toCyEdge } from './graphElements.js';

describe('adjust box colours (production GA:1807-2075)', () => {
  it('darkens and brightens per channel like production', () => {
    expect(darkenColor('#DC143C', 20)).toBe('#b01030');
    expect(brightenColor('#DC143C', 12)).toBe('#e03053');
    expect(darkenColor('ffffff', 0)).toBe('#ffffff');
  });

  it('builds production\'s node colour object', () => {
    expect(buildNodeColor('DC143C')).toEqual({
      background: '#DC143C',
      border: '#b01030',
      hover: { background: '#e03053', border: '#b01030' },
      highlight: { background: brightenColor('#DC143C', 18), border: '#b01030' },
      focus: { background: brightenColor('#DC143C', 25), border: darkenColor('#DC143C', 25) },
    });
  });

  it('colours the nodes; "link" behaviour adds neighbours and the edges among them', () => {
    const behavior = { a: 'link', b: 'individual' };
    const options = {
      behaviorOf: (id) => behavior[id],
      neighbours: (id) => ({ a: ['c'], b: ['d'] }[id] || []),
      edges: [['e1', 'a', 'c'], ['e2', 'b', 'd'], ['e3', 'a', 'b']],
    };
    const result = nodeColorPatches(['a', 'b'], '#00BFFF', options);
    expect(result.nodes.map(([id]) => id)).toEqual(['a', 'c', 'b']);
    expect(result.nodes[0][1]).toMatchObject({ baseColor: '#00BFFF', color: { background: '#00BFFF' } });
    expect(result.edges.map(([key]) => key)).toEqual(['e1', 'e3']);
    expect(result.edges[0][1]).toMatchObject({ color: { color: '#00BFFF' }, __edits: { color: '#00BFFF' } });
  });
});

describe('adjust box node patches', () => {
  it('reads the box values from a node', () => {
    expect(nodeBoxValues({ label: 'A', color: { background: '#123456' }, shape: 'circularImage', iconPath: 'x.svg' }))
      .toEqual({ label: 'A', note: '', color: '#123456', shape: 'dot', colorBehavior: 'individual', size: 15, fill: '#123456', border: '', icon: 'x.svg' });
    expect(nodeBoxValues({ color: { background: 'rgba(0,0,0,0)' }, shape: 'star' })).toMatchObject({ color: '#000000', shape: 'dot' });
  });

  it('fill and border each on their own (Customize popup)', () => {
    // A border alone keeps the theme fill (a clear background).
    expect(nodeBorderPatch({}, '#112233')).toMatchObject({ borderColor: '#112233', color: { background: 'rgba(0,0,0,0)', border: '#112233', hover: { border: '#112233' } } });
    // On a coloured node it keeps the fill.
    const coloured = { baseColor: '#DC143C', color: buildNodeColor('#DC143C') };
    expect(nodeBorderPatch(coloured, '#112233').color).toMatchObject({ background: '#DC143C', border: '#112233' });
    // Auto: back to the border worked out from the fill, or the theme's.
    expect(nodeBorderPatch(coloured, '')).toEqual({ color: buildNodeColor('#DC143C'), borderColor: null });
    expect(nodeBorderPatch({ color: { background: 'rgba(0,0,0,0)', border: '#112233' }, borderColor: '#112233' }, '')).toEqual({ color: null, borderColor: null });
    // A new fill keeps a border set on its own.
    const patches = nodeColorPatches(['a'], '#32CD32', { behaviorOf: () => 'individual', neighbours: () => [], edges: [], borderOf: () => '#112233' });
    expect(patches.nodes[0][1].color).toMatchObject({ background: '#32CD32', border: '#112233' });
    // Theme fill again, the border kept.
    expect(nodeFillClearPatch({ borderColor: '#112233' })).toMatchObject({ baseColor: null, color: { background: 'rgba(0,0,0,0)', border: '#112233' } });
    expect(nodeFillClearPatch({})).toEqual({ color: null, baseColor: null });
    expect(nodeIconClearPatch({ shape: 'circularImage' })).toEqual({ shape: 'dot', image: null, iconPath: null });
  });

  it('a circle keeps the node\'s icon (production UpdateNodeShape)', () => {
    expect(nodeShapePatch({ iconPath: 'i.svg', size: 22 }, 'dot')).toEqual({ shape: 'circularImage', size: 22, image: 'i.svg', imagePadding: 10, iconPath: 'i.svg' });
    expect(nodeShapePatch({}, 'diamond')).toEqual({ shape: 'diamond', size: 15, iconPath: null });
  });

  it('an album icon names an entity type (Add Node)', () => {
    expect(entityTypeOfIcon(albumIconPath('Person Male 1'))).toBe('Person Male');
    expect(entityTypeOfIcon(albumIconPath('Bank Account'))).toBe('Bank Account');
    expect(entityTypeOfIcon('data:image/png;base64,AAAA')).toBe('');
  });

  it('an icon makes a circular image', () => {
    expect(nodeIconPatch('../graph_icons/Bank.svg')).toEqual({ shape: 'circularImage', image: '../graph_icons/Bank.svg', imagePadding: 10, iconPath: '../graph_icons/Bank.svg' });
  });
});

describe('adjust box edge patches', () => {
  it('reads the box values from an edge', () => {
    expect(edgeBoxValues({ label: 'pays', color: { color: '#00ff00' }, edgeStyle: 'dotted', width: 3 }))
      .toEqual({ label: 'pays', subLabel: '', color: '#00ff00', style: 'dotted', width: 3, plate: 'theme', plateFill: '#FFFFFF', plateRing: '#94A3B8', labelColor: '', subColor: '' });
    expect(edgeBoxValues({ subLabel: '2026-03-04 14:22' }).subLabel).toBe('2026-03-04 14:22');
    expect(edgeBoxValues({})).toEqual({ label: '', subLabel: '', color: '#000000', style: 'solid', width: 1, plate: 'theme', plateFill: '#FFFFFF', plateRing: '#94A3B8', labelColor: '', subColor: '' });
  });

  it('a label plate: the theme\'s, its own colours, or none; drawn so on the canvas', async () => {
    const { labelPlatePatch, labelPlateValues } = await import('./graphEditing.js');
    const { toCyEdge } = await import('./graphElements.js');
    expect(labelPlatePatch('plate', 'own')).toEqual({ labelPlate: 'own' });
    expect(labelPlatePatch('plate', 'theme')).toEqual({ labelPlate: '' });
    expect(labelPlatePatch('plateFill', 'red; x')).toEqual({ labelPlateFill: '#FFFFFF' });
    expect(labelPlatePatch('plateRing', '#123456')).toEqual({ labelPlateRing: '#123456' });
    expect(labelPlateValues({ labelPlate: 'odd' }).plate).toBe('theme');
    const edge = { from: 'a', to: 'b', label: 'pays' };
    expect(toCyEdge('e', { ...edge, labelPlate: 'own', labelPlateFill: '#fef3c7', labelPlateRing: '#b45309' }).data).toMatchObject({ plateFill: '#fef3c7', plateRing: '#b45309' });
    expect(toCyEdge('e', { ...edge, labelPlate: 'none' }).data.plateNone).toBe(1);
    expect(toCyEdge('e', edge).data.plateFill).toBeUndefined();
    expect(toCyEdge('e', { from: 'a', to: 'b', labelPlate: 'none' }).data.plateNone).toBeUndefined();
    // The label's and the sub text's own colours.
    expect(labelPlatePatch('labelColor', '#aa0000')).toEqual({ labelColor: '#aa0000' });
    expect(labelPlatePatch('subColor', '')).toEqual({ subLabelColor: '' });
    expect(toCyEdge('e', { ...edge, labelColor: '#aa0000', subLabelColor: '#0000aa' }, { sub: '2026' }).data).toMatchObject({ labelColor: '#aa0000', subColor: '#0000aa' });
    expect(toCyEdge('e', { ...edge, labelColor: 'url(x)' }).data.labelColor).toBeUndefined();
  });

  it('style, colour and width use production\'s values; width stays 1-6', () => {
    expect(edgeStylePatch({}, 'dashdot')).toEqual({ dashes: [10, 4, 2, 4], edgeStyle: 'dashdot', __edits: { dashes: [10, 4, 2, 4] } });
    expect(edgeStylePatch({}, 'wavy')).toBeNull();
    expect(edgeColorPatch({ __edits: { width: 2 } }, '#abcdef')).toEqual({
      color: { color: '#abcdef', highlight: '#abcdef', hover: '#abcdef', inherit: false },
      baseColor: '#abcdef',
      __edits: { width: 2, color: '#abcdef' },
    });
    expect([clampEdgeWidth(0), clampEdgeWidth(9), clampEdgeWidth('4')]).toEqual([1, 6, 4]);
    expect(edgeWidthPatch({}, 12)).toMatchObject({ width: 6, __edits: { width: 6 } });
  });

  it('edits win over the semantic styling when drawn, and labels are drawn', () => {
    const semantic = { from: 'a', to: 'b', financial_flow: false, directed_display: false, label: 'Shared' };
    const plain = toCyEdge('k', semantic);
    expect(plain.data).toMatchObject({ lineStyle: 'dashed', label: 'Shared' });
    const edited = toCyEdge('k', { ...semantic, __edits: { dashes: false, width: 5, color: '#ff0000' } });
    expect(edited.data).toMatchObject({ lineStyle: 'solid', width: 5, color: '#ff0000' });
    expect(toCyEdge('k', { from: 'a', to: 'b' }).data.label).toBeUndefined();
  });
});

describe('edge bundling (production GA:4461 applyEdgeBundlingLite)', () => {
  const entries = [
    ['k3', { id: 'e3', from: 'a', to: 'b', label: 'PAYS' }],
    ['k1', { id: 'e1', from: 'b', to: 'a', label: 'PAYS' }],
    ['k2', { id: 'e2', from: 'a', to: 'b' }],
    ['t1', { id: 't1', from: 'a', to: 'b', edge_kind: 'theme_line', label: 'Theme' }],
    ['k9', { id: 'e9', from: 'b', to: 'c', label: 'CALLS' }],
  ];

  it('draws parallel edges (either direction) as the first by id, labelled with the count', async () => {
    const { bundleEdges } = await import('./graphElements.js');
    const { primary, hidden } = bundleEdges(entries, 2);
    expect([...primary.keys()]).toEqual(['k1']);
    expect(primary.get('k1')).toEqual({ label: 'PAYS x3', width: 3, color: '#4b5563' });
    expect([...hidden].sort()).toEqual(['k2', 'k3']);
  });

  it('theme lines bundle apart; a higher minimum leaves smaller groups alone', async () => {
    const { bundleEdges } = await import('./graphElements.js');
    expect(bundleEdges(entries, 4).primary.size).toBe(0);
    const twoThemes = bundleEdges([...entries, ['t2', { id: 't2', from: 'b', to: 'a', edge_kind: 'theme_line' }]], 2);
    expect(twoThemes.primary.get('t1').label).toBe('Theme x2');
  });

  it('buildElements hides the bundled edges only when bundling is on', async () => {
    const { buildElements } = await import('./graphElements.js');
    const { createGraphStore } = await import('./graphStore.js');
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ id: 1, from: 'a', to: 'b', label: 'X' }, { id: 2, from: 'b', to: 'a', label: 'X' }] });
    const view = store.visibleView({ max: 10 });
    expect(buildElements(store, view).edges).toHaveLength(2);
    const bundled = buildElements(store, view, { edgeBundling: true }).edges;
    expect(bundled).toHaveLength(1);
    expect(bundled[0].data).toMatchObject({ label: 'X x2', color: '#4b5563' });
  });
});
