import cytoscape from 'cytoscape';
import { describe, expect, it, vi } from 'vitest';

import { createGraphStore } from './graphStore.js';
import { bindVisualGroupDrag, fitVisualGroups, visualGroupNode } from './graphVisualGroups.js';

describe('Group frames', () => {
  it('fits members and moves the unlocked ones together', () => {
    const cy = cytoscape({
      headless: true,
      styleEnabled: true,
      layout: { name: 'preset' },
      elements: [
        { data: { id: 'a' }, position: { x: 0, y: 0 } },
        { data: { id: 'b' }, position: { x: 100, y: 0 }, locked: true },
        { data: { id: 'frame', visualGroupMembers: ['a', 'b'] } },
      ],
    });
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => {});
    try {
      fitVisualGroups(cy);
      const frame = cy.getElementById('frame');
      const initial = { ...frame.position() };
      expect(frame.data('areaWidth')).toBeGreaterThan(100);
      const recordMove = vi.fn(() => true);
      const store = { setPositions: vi.fn() };
      const drag = bindVisualGroupDrag(cy, { canMove: () => true, recordMove, store, movePhysics: vi.fn() });
      frame.emit('grab');
      frame.position({ x: initial.x + 60, y: initial.y + 20 });
      frame.emit('drag');
      expect(recordMove).not.toHaveBeenCalled();
      expect(store.setPositions).not.toHaveBeenCalled();
      drag.settle(frame);
      expect(cy.getElementById('a').position()).toEqual({ x: 60, y: 20 });
      expect(cy.getElementById('b').position()).toEqual({ x: 100, y: 0 });
      expect(store.setPositions).toHaveBeenNthCalledWith(1, [['frame', initial], ['a', { x: 0, y: 0 }]]);
      expect(store.setPositions).toHaveBeenCalledWith([['a', { x: 60, y: 20 }]]);
      expect(recordMove).toHaveBeenCalledTimes(1);
      drag.dispose();
    } finally {
      vi.unstubAllGlobals();
      cy.destroy();
    }
  });

  it('copies visible members and remaps their frame and link on paste', () => {
    const store = createGraphStore();
    store.addNode({ id: 'a' }, { position: { x: 0, y: 0 } });
    store.addNode({ id: 'b' }, { position: { x: 100, y: 0 } });
    store.addNode({ id: 'c' }, { position: { x: 200, y: 0 } });
    store.addEdge('a', 'b');
    const frame = store.addNode(visualGroupNode('Example', ['a', 'b', 'c']));
    const clip = store.copyNodes([frame], { visibleIds: [frame, 'a', 'b'] });
    const [copy, a, b] = store.pasteNodes(clip, { position: { x: 300, y: 100 } });
    expect(store.getNode(copy).visualGroupMembers).toEqual([a, b]);
    expect(store.getPosition(a)).toEqual({ x: 300, y: 100 });
    expect(store.getPosition(b)).toEqual({ x: 400, y: 100 });
    expect(store.graph().hasDirectedEdge(a, b)).toBe(true);
    expect(store.getNode(frame).visualGroupMembers).toEqual(['a', 'b', 'c']);
  });
});
