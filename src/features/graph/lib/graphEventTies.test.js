// An event frame's ties to the entities it involves.
import { describe, expect, it } from 'vitest';

import { drawEventTies } from './graphEventTies.js';

const frameOf = (involves, { selected = false, group = 'money' } = {}) => ({
  position: () => ({ x: 0, y: 0 }),
  data: (name) => ({ involves, eventGroup: group }[name]),
  selected: () => selected,
});

describe('event ties', () => {
  it('draws a line and a ring for each involved entity that is drawn, in the group’s colour, stronger when selected', () => {
    const calls = { lines: 0, rings: 0, widths: [], colours: [] };
    const ctx = new Proxy({}, {
      get: (_, name) => (name === 'lineTo' ? () => { calls.lines += 1; } : name === 'arc' ? () => { calls.rings += 1; } : () => {}),
      set: (_, name, value) => {
        if (name === 'lineWidth') calls.widths.push(value);
        if (name === 'strokeStyle') calls.colours.push(value);
        return true;
      },
    });
    const drawn = { A: { position: { x: 100, y: 0 }, size: 40, selected: false }, B: { position: { x: 0, y: 100 }, size: 40, selected: true } };
    drawEventTies(ctx, [frameOf(['A', 'B', 'gone', 'An informant'])], {
      entityOf: (id) => drawn[id] || null,
      toPx: (point) => point,
      unit: 1,
      theme: { timelineEvent: 'plain', timelineEventMoney: 'gold' },
    });
    expect(calls.lines).toBe(2);
    expect(calls.rings).toBe(2);
    expect(calls.colours).toEqual(['gold']);
    // B is selected: its tie is the wider.
    expect(calls.widths[1]).toBeGreaterThan(calls.widths[0]);
  });
});
