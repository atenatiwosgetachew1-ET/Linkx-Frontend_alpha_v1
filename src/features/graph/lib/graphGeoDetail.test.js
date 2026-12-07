// The detailed map inside a geo location halo: which level and cells a halo
// asks for, and what a cell file holds.
import { describe, expect, it } from 'vitest';

import { decodeCell, detailCells, detailLevel, detailShown, readDetailIndex } from './graphGeoDetail.js';

const index = readDetailIndex({
  credit: '© OpenStreetMap contributors',
  levels: [
    { id: 'street', cell: 0.1, scale: 1e5, below: 40, cells: ['387_90', '388_90', '387_89'] },
    { id: 'country', cell: 4, scale: 1e4, below: null, cells: ['9_2', '9_1'] },
    { id: 'district', cell: 1, scale: 1e5, below: 400, cells: ['38_9', '38_8', '39_9'] },
  ],
});
const addis = { lat: 9.0165, lon: 38.7546 };

describe('the index of the detailed map', () => {
  it('is read widest level first; nothing readable is no map', () => {
    expect(index.levels.map((level) => level.id)).toEqual(['country', 'district', 'street']);
    expect(index.credit).toBe('© OpenStreetMap contributors');
    expect(readDetailIndex(null)).toBeNull();
    expect(readDetailIndex({ levels: [{ id: 'street' }] })).toBeNull();
  });

  it('gives the finest level a halo is narrow enough for', () => {
    expect(detailLevel(index, 5).id).toBe('street');
    expect(detailLevel(index, 40).id).toBe('district');
    expect(detailLevel(index, 399).id).toBe('district');
    expect(detailLevel(index, 400).id).toBe('country');
    expect(detailLevel(index, 20000).id).toBe('country');
    expect(detailLevel(null, 5)).toBeNull();
  });

  it('asks only for the cells around the place, and only those there are', () => {
    // 2 km across in central Addis Ababa: one street cell.
    expect(detailCells(detailLevel(index, 2), addis, 2)).toEqual([{ column: 387, row: 90 }]);
    // 20 km: its neighbours too, of those in the index.
    expect(detailCells(detailLevel(index, 20), addis, 20)).toEqual([{ column: 387, row: 89 }, { column: 387, row: 90 }, { column: 388, row: 90 }]);
    // The whole globe: the cells there are, not a walk over the world.
    expect(detailCells(detailLevel(index, 20000), addis, 20000)).toEqual([{ column: 9, row: 1 }, { column: 9, row: 2 }]);
    // Nowhere near: none.
    expect(detailCells(detailLevel(index, 2), { lat: 48.85, lon: 2.35 }, 2)).toEqual([]);
  });
});

describe('a cell of the detailed map', () => {
  it('unpacks steps from the cell’s corner into places on the globe', () => {
    const level = index.levels[2];
    const cell = decodeCell({
      r: [[5, 'Churchill Avenue', [5000, 1000, 100, 200, -50, 300]]],
      t: [[[0, 0, 10, 10]]],
      w: [[0, 'Akaki', [9000, 9000, 500, 500]]],
      p: [[[100, 100, 200, 0, 0, 200], [150, 150, 50, 0, 0, 50]]],
      n: [[0, 'Addis Ababa', 5243, 3581]],
    }, level, 387, 90);
    const road = cell.roads[0];
    expect(road.weight).toBe(5);
    expect(road.name).toBe('Churchill Avenue');
    expect(Array.from(road.points).map((value) => Number(value.toFixed(4)))).toEqual([38.75, 9.01, 38.751, 9.012, 38.7505, 9.015]);
    expect(road.box.map((value) => Number(value.toFixed(4)))).toEqual([38.75, 9.01, 38.751, 9.015]);
    expect(cell.rail).toHaveLength(1);
    expect(cell.rivers[0]).toMatchObject({ kind: 0, name: 'Akaki' });
    expect(cell.waters[0].rings).toHaveLength(2);
    expect(cell.places[0].name).toBe('Addis Ababa');
    expect(cell.places[0].lon).toBeCloseTo(38.75243);
    expect(cell.places[0].lat).toBeCloseTo(9.03581);
    // A file with nothing in it is an empty cell.
    expect(decodeCell({}, level, 0, 0)).toEqual({ roads: [], rail: [], rivers: [], waters: [], places: [] });
  });
});

describe('what a halo shows at its width', () => {
  it('shows more as it narrows', () => {
    expect(detailShown(2)).toMatchObject({ roads: 7, roadNames: 7, places: 5, streams: true });
    expect(detailShown(30)).toMatchObject({ roads: 5, places: 4, streams: false });
    expect(detailShown(300)).toMatchObject({ roads: 3, places: 1 });
    expect(detailShown(1500)).toMatchObject({ roads: 1, roadNames: -1, places: 0 });
    expect(detailShown(10000)).toMatchObject({ roads: -1, places: -1, rivers: false });
  });
});
