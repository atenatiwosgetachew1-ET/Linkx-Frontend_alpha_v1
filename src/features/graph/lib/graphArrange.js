// Alignment and Spacing of the selected entities (owner, 2026-12-07; after
// i2 Analyst's Notebook's Align and Space evenly). Pure: positions in,
// positions out. Entities are placed by their centres.

import { snapToGrid } from './graphGrid.js';

// action -> { label, axis moved, how }
export const ARRANGE_ACTIONS = Object.freeze({
  // i2's three first (its wording): onto one horizontal line, onto one
  // vertical line (the middle of where they stand), onto the grid.
  align_middle: { group: 'align', label: 'Align Horizontally', axis: 'y', to: 'middle' },
  align_center: { group: 'align', label: 'Align Vertically', axis: 'x', to: 'middle' },
  align_grid: { group: 'align', label: 'Align to Grid', to: 'grid', min: 1 },
  // Then onto the outermost entity's line.
  align_left: { group: 'align', label: 'Align Left', axis: 'x', to: 'min' },
  align_right: { group: 'align', label: 'Align Right', axis: 'x', to: 'max' },
  align_top: { group: 'align', label: 'Align Top', axis: 'y', to: 'min' },
  align_bottom: { group: 'align', label: 'Align Bottom', axis: 'y', to: 'max' },
  space_horizontal: { group: 'space', label: 'Space Evenly Horizontally', axis: 'x' },
  space_vertical: { group: 'space', label: 'Space Evenly Vertically', axis: 'y' },
});
export const ARRANGE_MIN = Object.freeze({ align: 2, space: 3 });
// How many entities an action needs.
export const arrangeMin = (action) => ARRANGE_ACTIONS[action]?.min ?? ARRANGE_MIN[ARRANGE_ACTIONS[action]?.group] ?? Infinity;

export const isArrangeAction = (action) => Object.hasOwn(ARRANGE_ACTIONS, action);

// entries: [[id, { x, y }]] -> the entries that move, with their new place.
// Align: all take the least, the greatest or the middle (of the two) value
// on the axis; the other axis is kept. Space: the two outermost stay, the
// others are spread between them at equal steps, in the order they stand.
// Align to Grid: each goes to the nearest crossing of the grid's fine lines
// (`unit`: the ruler's unit, which sets where those lines are).
export const arrangeNodes = (action, entries, { unit } = {}) => {
  const rule = ARRANGE_ACTIONS[action];
  const placed = (entries || []).filter(([, at]) => Number.isFinite(at?.x) && Number.isFinite(at?.y));
  if (!rule || placed.length < arrangeMin(action)) return [];
  const { axis } = rule;
  const values = placed.map(([, at]) => at[axis]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  let next;
  if (rule.to === 'grid') {
    next = placed.map(([id, at]) => [id, snapToGrid(at, unit)]);
  } else if (rule.group === 'align') {
    const target = rule.to === 'min' ? min : rule.to === 'max' ? max : (min + max) / 2;
    next = placed.map(([id, at]) => [id, { ...at, [axis]: target }]);
  } else {
    // Stable for equal values: the order given.
    const ordered = placed.map((entry, index) => ({ entry, index })).sort((a, b) => a.entry[1][axis] - b.entry[1][axis] || a.index - b.index);
    const gap = (max - min) / (ordered.length - 1);
    next = ordered.map(({ entry: [id, at] }, position) => [id, { ...at, [axis]: min + gap * position }]);
  }
  const before = new Map(placed);
  return next.filter(([id, at]) => at.x !== before.get(id).x || at.y !== before.get(id).y);
};
