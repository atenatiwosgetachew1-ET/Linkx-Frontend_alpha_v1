import { describe, expect, it } from 'vitest';

import { ARRANGE_ACTIONS, arrangeNodes, isArrangeAction } from './graphArrange.js';

const nodes = [['a', { x: 0, y: 10 }], ['b', { x: 100, y: 50 }], ['c', { x: 40, y: 90 }]];
const placesOf = (entries) => Object.fromEntries(entries);

describe('alignment', () => {
  it('left, centre and right move along x only; top, middle and bottom along y only', () => {
    expect(placesOf(arrangeNodes('align_left', nodes))).toEqual({ b: { x: 0, y: 50 }, c: { x: 0, y: 90 } });
    expect(placesOf(arrangeNodes('align_right', nodes))).toEqual({ a: { x: 100, y: 10 }, c: { x: 100, y: 90 } });
    expect(placesOf(arrangeNodes('align_center', nodes))).toEqual({ a: { x: 50, y: 10 }, b: { x: 50, y: 50 }, c: { x: 50, y: 90 } });
    expect(placesOf(arrangeNodes('align_top', nodes))).toEqual({ b: { x: 100, y: 10 }, c: { x: 40, y: 10 } });
    expect(placesOf(arrangeNodes('align_bottom', nodes))).toEqual({ a: { x: 0, y: 90 }, b: { x: 100, y: 90 } });
    expect(placesOf(arrangeNodes('align_middle', nodes))).toEqual({ a: { x: 0, y: 50 }, c: { x: 40, y: 50 } });
  });

  it('needs two entities; one already in line is not moved', () => {
    expect(arrangeNodes('align_left', nodes.slice(0, 1))).toEqual([]);
    expect(arrangeNodes('align_left', [['a', { x: 5, y: 0 }], ['b', { x: 5, y: 9 }]])).toEqual([]);
  });
});

describe('align to grid', () => {
  it('moves each entity to the nearest crossing of the fine lines, in the ruler’s unit; one is enough', () => {
    expect(placesOf(arrangeNodes('align_grid', nodes))).toEqual({ a: { x: 0, y: 0 }, c: { x: 50, y: 100 } });
    expect(placesOf(arrangeNodes('align_grid', [['a', { x: 13, y: 35 }]], { unit: 'in' }))).toEqual({ a: { x: 24, y: 24 } });
  });
});

describe('spacing', () => {
  it('keeps the two outermost and spreads the rest evenly, in the order they stand', () => {
    expect(placesOf(arrangeNodes('space_horizontal', nodes))).toEqual({ c: { x: 50, y: 90 } });
    const four = [['a', { x: 0, y: 0 }], ['b', { x: 10, y: 300 }], ['c', { x: 20, y: 30 }], ['d', { x: 30, y: 40 }]];
    expect(placesOf(arrangeNodes('space_vertical', four))).toEqual({ c: { x: 20, y: 100 }, d: { x: 30, y: 200 } });
  });

  it('needs three entities', () => {
    expect(arrangeNodes('space_horizontal', nodes.slice(0, 2))).toEqual([]);
  });
});

describe('what it accepts', () => {
  it('knows its actions and leaves out entities without a place', () => {
    expect(isArrangeAction('align_left')).toBe(true);
    expect(isArrangeAction('toString')).toBe(false);
    expect(Object.keys(ARRANGE_ACTIONS)).toHaveLength(9);
    expect(arrangeNodes('delete', nodes)).toEqual([]);
    expect(placesOf(arrangeNodes('align_left', [...nodes, ['d', null], ['e', { x: NaN, y: 1 }]]))).toEqual({ b: { x: 0, y: 50 }, c: { x: 0, y: 90 } });
  });
});
