// Link labels left out while the view moves.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { hideLinkLabelsWhileMoving } from './graphCanvasSpeed.js';

const fakeCy = (renderer) => {
  const handlers = {};
  return {
    renderer: () => renderer,
    on: (name, handler) => { handlers[name] = handler; },
    off: (name) => { delete handlers[name]; },
    destroyed: () => false,
    forceRender: vi.fn(),
    move: () => handlers.viewport?.(),
    handlers,
  };
};
const edge = { isEdge: () => true };
const node = { isEdge: () => false };

describe('link labels while moving', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('leaves out link labels while the view moves, brings them back once still, and undoes', () => {
    const original = vi.fn(() => true);
    const renderer = { eleTextBiggerThanMin: original };
    const cy = fakeCy(renderer);
    const undo = hideLinkLabelsWhileMoving(cy, { settleMs: 100 });
    expect(renderer.eleTextBiggerThanMin(edge, 1)).toBe(true);
    cy.move();
    expect(renderer.eleTextBiggerThanMin(edge, 1)).toBe(false);
    // Entities keep their labels.
    expect(renderer.eleTextBiggerThanMin(node, 1)).toBe(true);
    vi.advanceTimersByTime(60);
    cy.move();
    vi.advanceTimersByTime(60);
    expect(renderer.eleTextBiggerThanMin(edge, 1)).toBe(false);
    vi.advanceTimersByTime(60);
    expect(renderer.eleTextBiggerThanMin(edge, 1)).toBe(true);
    expect(cy.forceRender).toHaveBeenCalledTimes(1);
    undo();
    expect(renderer.eleTextBiggerThanMin).toBe(original);
    expect(cy.handlers.viewport).toBeUndefined();
  });

  it('changes nothing where the renderer has no such test (GPU drawing)', () => {
    const cy = fakeCy({});
    const undo = hideLinkLabelsWhileMoving(cy);
    expect(cy.handlers.viewport).toBeUndefined();
    undo();
  });
});
