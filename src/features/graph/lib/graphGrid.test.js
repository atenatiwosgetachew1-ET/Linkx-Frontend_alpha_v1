import { describe, expect, it } from 'vitest';

import { GRID_MAJOR_EVERY, GRID_MIN_CELL_PX, GRID_SPACING, gridGeometry, gridStep, rulerLabel, rulerMarks, snapToGrid } from './graphGrid.js';

describe('gridGeometry', () => {
  it('at zoom 1 a fine cell is the spacing and a strong one is five of them', () => {
    expect(gridGeometry({ zoom: 1, pan: { x: 0, y: 0 } })).toEqual({ step: GRID_SPACING, inUnit: 50, every: 5, cell: 50, major: 250, sub: 5, x: 0, y: 0 });
  });

  it('sub lines divide each fine cell, and are left out while they would crowd', () => {
    // Graph units: ten sub cells of 5; centimetres: millimetres; inches: sixteenths.
    expect(gridGeometry({ zoom: 1, pan: { x: 0, y: 0 } }, 'cm').sub).toBeCloseTo((96 / 2.54) / 10);
    expect(gridGeometry({ zoom: 1, pan: { x: 0, y: 0 } }, 'in').sub).toBe(6);
    expect(gridGeometry({ zoom: 2, pan: { x: 0, y: 0 } }).sub).toBe(10);
    // 2.5 px apart: too close.
    expect(gridGeometry({ zoom: 0.5, pan: { x: 0, y: 0 } }).sub).toBe(0);
    // Zoomed out a level: the dropped fine lines are the sub lines, while there is room.
    expect(gridGeometry({ zoom: 0.2, pan: { x: 0, y: 0 } })).toMatchObject({ cell: 50, sub: 10 });
    expect(gridGeometry({ zoom: 0.1, pan: { x: 0, y: 0 } })).toMatchObject({ cell: 25, sub: 5 });
    expect(gridGeometry({ zoom: 0.06, pan: { x: 0, y: 0 } })).toMatchObject({ cell: 15, sub: 0 });
  });

  it('scales with the zoom', () => {
    const grid = gridGeometry({ zoom: 2, pan: { x: 0, y: 0 } });
    expect(grid.cell).toBe(100);
    expect(grid.major).toBe(500);
  });

  it('follows the pan, measured from the graph’s origin, also when it is negative', () => {
    expect(gridGeometry({ zoom: 1, pan: { x: 30, y: 260 } })).toMatchObject({ x: 30, y: 10 });
    expect(gridGeometry({ zoom: 1, pan: { x: -30, y: -510 } })).toMatchObject({ x: 220, y: 240 });
  });

  it('zoomed out, drops lines that would crowd: what were strong lines become the fine ones', () => {
    const grid = gridGeometry({ zoom: 0.1, pan: { x: 0, y: 0 } });
    expect(grid.step).toBe(GRID_SPACING * GRID_MAJOR_EVERY);
    expect(grid.cell).toBe(25);
    expect(grid.cell).toBeGreaterThanOrEqual(GRID_MIN_CELL_PX);
    const far = gridGeometry({ zoom: 0.001, pan: { x: 0, y: 0 } });
    expect(far.cell).toBeGreaterThanOrEqual(GRID_MIN_CELL_PX);
  });

  it('a view it cannot read is drawn as zoom 1 at the origin', () => {
    expect(gridGeometry()).toMatchObject({ cell: 50, x: 0, y: 0 });
    expect(gridGeometry({ zoom: 0, pan: null })).toMatchObject({ cell: 50, x: 0, y: 0 });
    expect(gridGeometry({ zoom: NaN, pan: { x: NaN, y: 5 } })).toMatchObject({ cell: 50, x: 0, y: 5 });
  });
});

describe('the ruler', () => {
  it('marks every fine line across the width; the strong ones are numbered from the graph’s origin', () => {
    const marks = rulerMarks({ zoom: 1, pan: { x: 100, y: 0 } }, 400);
    expect(marks.map((mark) => mark.x)).toEqual([0, 50, 100, 150, 200, 250, 300, 350, 400]);
    expect(marks.map((mark) => mark.value)).toEqual([-100, -50, 0, 50, 100, 150, 200, 250, 300]);
    expect(marks.filter((mark) => mark.major).map((mark) => mark.value)).toEqual([0, 250]);
  });

  it('follows the zoom and the coarser steps of a far view', () => {
    expect(rulerMarks({ zoom: 2, pan: { x: 0, y: 0 } }, 250).map((mark) => [mark.x, mark.value])).toEqual([[0, 0], [100, 50], [200, 100]]);
    const far = rulerMarks({ zoom: 0.1, pan: { x: 0, y: 0 } }, 100);
    expect(far.map((mark) => mark.value)).toEqual([0, 250, 500, 750, 1000]);
    expect(far.filter((mark) => mark.major).map((mark) => mark.value)).toEqual([0]);
  });

  it('has no marks without a width', () => {
    expect(rulerMarks({ zoom: 1, pan: { x: 0, y: 0 } }, 0).map((mark) => mark.x)).toEqual([0]);
    expect(rulerMarks({ zoom: 1, pan: { x: 10, y: 0 } }, NaN)).toEqual([]);
  });

  it('writes large numbers short', () => {
    expect([0, 250, -750, 1000, 1250, -2500, 1500000].map(rulerLabel)).toEqual(['0', '250', '-750', '1k', '1.3k', '-2.5k', '1.5M']);
  });
});

describe('units', () => {
  it('centimetres: a line each centimetre, numbered every five', () => {
    const marks = rulerMarks({ zoom: 1, pan: { x: 0, y: 0 } }, 200, 'cm');
    expect(marks.map((mark) => mark.value)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(marks[1].x).toBeCloseTo(96 / 2.54, 6);
    expect(marks.filter((mark) => mark.major).map((mark) => mark.value)).toEqual([0, 5]);
  });

  it('inches: a line each quarter, numbered at each inch', () => {
    const marks = rulerMarks({ zoom: 1, pan: { x: 0, y: 0 } }, 100, 'in');
    expect(marks.map((mark) => mark.value)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(marks.map((mark) => mark.x)).toEqual([0, 24, 48, 72, 96]);
    expect(marks.filter((mark) => mark.major).map((mark) => mark.value)).toEqual([0, 1]);
  });

  it('an unknown unit is graph units', () => {
    expect(gridGeometry({ zoom: 1, pan: { x: 0, y: 0 } }, 'miles').step).toBe(GRID_SPACING);
  });

  it('entities snap to the nearest crossing of the fine lines, whatever the zoom', () => {
    expect(gridStep()).toBe(50);
    expect(gridStep('in')).toBe(24);
    expect(snapToGrid({ x: 74, y: -26 })).toEqual({ x: 50, y: -50 });
    expect(snapToGrid({ x: 76, y: 24 })).toEqual({ x: 100, y: 0 });
    expect(snapToGrid({ x: 13, y: 35 }, 'in')).toEqual({ x: 24, y: 24 });
    expect(snapToGrid({ x: NaN }, 'units')).toEqual({ x: 0, y: 0 });
  });
});
