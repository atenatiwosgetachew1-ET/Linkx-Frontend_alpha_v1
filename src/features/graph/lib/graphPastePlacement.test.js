import { describe, expect, it } from 'vitest';

import { shapeNode } from './graphAreas.js';
import { pasteBoundsAt, placePastedNodes } from './graphPastePlacement.js';
import { visualGroupNode } from './graphVisualGroups.js';

const disjoint = (a, b) => a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2;

describe('paste placement', () => {
  it('reflows overlapping components and clears an existing shape and another item', () => {
    const nodes = [
      { id: 'a', x: 0, y: 0, label: 'A long entity label' },
      { ...shapeNode({ label: 'Review area' }), id: 'b', x: 0, y: 0 },
      { id: 'c', x: 0, y: 0, shape: 'text', label: 'Check the documents' },
    ];
    const wanted = { x: 0, y: 0 };
    const existing = [{ x1: -140, x2: 140, y1: -100, y2: 100 }, { x1: 155, x2: 240, y1: -80, y2: 80 }];
    const labels = { showLabels: true };
    const positions = placePastedNodes(nodes, wanted, existing, labels);
    const boxes = nodes.map((node, i) => pasteBoundsAt(node, positions[i], labels));
    boxes.forEach((box, i) => {
      expect(existing.every((obstacle) => disjoint(box, obstacle))).toBe(true);
      expect(boxes.slice(0, i).every((other) => disjoint(box, other))).toBe(true);
    });
  });

  it('keeps clean offsets and reserves space for the frame around its members', () => {
    const nodes = [{ ...visualGroupNode('Group frame', ['a', 'b']), id: 'frame' },
      { id: 'a', x: 0, y: 0 }, { id: 'b', x: 100, y: 0 }];
    const existing = [{ x1: -20, x2: 15, y1: -68, y2: -45 }];
    const [frame, a, b] = placePastedNodes(nodes, { x: 0, y: 0 }, existing);
    expect(b.x - a.x).toBe(100);
    expect(b.y).toBe(a.y);
    expect(frame).toEqual({ x: a.x + 50, y: a.y - 9 });
    expect(a).not.toEqual({ x: 0, y: 0 });
  });
});
