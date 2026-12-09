import { describe, expect, it } from 'vitest';
import cytoscape from 'cytoscape';

import { linkDetour, updateLinkRoutes } from './graphRouting.js';
import { placeLayers } from './layouts.js';

describe('layout clearance', () => {
  it('routes around an obstruction and leaves clear links alone', () => {
    const source = { x: 0, y: 0 };
    const target = { x: 100, y: 0 };
    const box = { x1: 40, y1: -10, x2: 60, y2: 20 };
    expect(linkDetour(source, target, [box])).toEqual([{ x: 40, y: -10 }, { x: 60, y: -10 }]);
    expect(linkDetour(source, target, [{ ...box, y1: 5 }])).toBeNull();
  });

  it('makes room for labels within and between layers', () => {
    const info = { first: { width: 200, height: 240 }, second: { width: 200 }, next: { height: 240 } };
    const { first, second, next } = placeLayers([['first', 'second'], ['next']], 3, 'UD', info, 'compact');
    expect(second.x - first.x).toBeGreaterThan(200);
    expect(next.y - first.y).toBeGreaterThan(240);
  });

  it('updates the renderer when an obstacle moves away', () => {
    const cy = cytoscape({
      headless: true,
      styleEnabled: true,
      layout: { name: 'preset' },
      elements: [
        { data: { id: 'a' }, position: { x: 0, y: 0 } },
        { data: { id: 'b' }, position: { x: 150, y: 0 } },
        { data: { id: 'obstacle' }, position: { x: 75, y: 0 } },
        { data: { id: 'link', source: 'a', target: 'b' } },
      ],
    });
    try {
      updateLinkRoutes(cy, true);
      expect(cy.getElementById('link').data('routeWeights').split(' ')).toHaveLength(2);
      cy.getElementById('obstacle').position({ x: 75, y: 80 });
      updateLinkRoutes(cy, true);
      expect(cy.getElementById('link').data('routeWeights')).toBeUndefined();
    } finally {
      cy.destroy();
    }
  });
});
