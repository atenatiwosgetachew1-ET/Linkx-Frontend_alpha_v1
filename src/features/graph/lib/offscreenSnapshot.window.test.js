import { describe, expect, it } from 'vitest';

import { createGraphStore } from './graphStore.js';
import { windowView } from './offscreenSnapshot.js';

describe('offscreen snapshot · the picture as a Graph window draws it', () => {
  const storeOf = () => {
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], edges: [{ id: 'e1', from: 'a', to: 'b' }, { id: 'e2', from: 'b', to: 'c' }] });
    return store;
  };

  it('takes the window’s entities and the links among them when all are placed', () => {
    const store = storeOf();
    store.setPositions([['a', { x: 0, y: 0 }], ['b', { x: 10, y: 5 }]]);
    const edgeIds = store.graph().edges();
    const view = windowView(store, { nodeIds: ['a', 'b', 'gone'], edgeIds });
    expect(view.nodeIds).toEqual(['a', 'b']);
    expect(view.edgeIds).toHaveLength(1);
  });

  it('is not used when an entity has no position (the default picture is drawn)', () => {
    const store = storeOf();
    store.setPositions([['a', { x: 0, y: 0 }]]);
    expect(windowView(store, { nodeIds: ['a', 'b'], edgeIds: [] })).toBeNull();
    expect(windowView(store, { nodeIds: [], edgeIds: [] })).toBeNull();
  });
});
