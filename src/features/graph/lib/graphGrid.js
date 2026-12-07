// The Graph window's grid lines (owner, 2026-12-07; i2's chart grid): a
// reference grid behind the graph that moves and scales with it. Fine lines
// every GRID_SPACING graph units, a stronger line every GRID_MAJOR_EVERY of
// them. Zoomed out, lines that would crowd are dropped (each step becomes
// GRID_MAJOR_EVERY of the last), so the grid stays readable at any zoom.
// Inside each fine cell run fainter sub lines (owner, 2026-12-07), while
// there is room for them on screen.

export const GRID_SPACING = 50; // graph units between fine lines at zoom 1
export const GRID_MAJOR_EVERY = 5; // fine cells per strong line
export const GRID_MIN_CELL_PX = 12; // fine lines never closer than this on screen
export const GRID_MIN_SUB_PX = 3.5; // sub lines closer than this are not drawn

// What the ruler measures in (owner, 2026-12-07). A graph unit is one screen
// pixel at 100% zoom, which is 1/96 inch, so centimetres and inches are as a
// print at 100% would measure. Each unit has its own lines, so the numbered
// ones fall on round values: `fine` is the distance between fine lines in
// that unit, `every` how many of them make a strong line, `sub` how many
// sub cells a fine cell holds (5 graph units, 1 mm, 1/16 inch).
export const GRID_UNITS = Object.freeze([
  { id: 'units', label: 'Graph units', short: '', perUnit: 1, fine: GRID_SPACING, every: GRID_MAJOR_EVERY, sub: 10 },
  { id: 'cm', label: 'Centimetres', short: 'cm', perUnit: 96 / 2.54, fine: 1, every: 5, sub: 10 },
  { id: 'in', label: 'Inches', short: 'in', perUnit: 96, fine: 0.25, every: 4, sub: 4 },
]);
export const gridUnit = (id) => GRID_UNITS.find((unit) => unit.id === id) || GRID_UNITS[0];

// The distance between fine lines at 100% zoom, in graph units: what
// entities snap to (it does not change with the zoom).
export const gridStep = (unitId) => {
  const unit = gridUnit(unitId);
  return unit.fine * unit.perUnit;
};

// The nearest crossing of two fine lines.
export const snapToGrid = (position, unitId) => {
  const step = gridStep(unitId);
  const near = (value) => (Number.isFinite(value) ? Math.round(value / step) * step || 0 : 0);
  return { x: near(position?.x), y: near(position?.y) };
};

// Where the lines fall on screen for a view ({ zoom, pan: { x, y } }, as
// Cytoscape gives it): the fine and strong cell sizes in pixels and the
// offset of the graph's origin, which every line is measured from; the sub
// cell's size too.
export const gridGeometry = ({ zoom, pan } = {}, unitId) => {
  const scale = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  const unit = gridUnit(unitId);
  let step = unit.fine * unit.perUnit; // graph units
  let inUnit = unit.fine; // the same, in the ruler's unit
  // Zoomed out, the lines that were dropped are the sub lines of the new
  // fine cells.
  let subEvery = unit.sub;
  while (step * scale < GRID_MIN_CELL_PX) {
    step *= unit.every;
    inUnit *= unit.every;
    subEvery = unit.every;
  }
  const cell = step * scale;
  const major = cell * unit.every;
  const sub = cell / subEvery >= GRID_MIN_SUB_PX ? cell / subEvery : 0;
  const wrap = (value, size) => {
    const offset = (Number.isFinite(value) ? value : 0) % size;
    return offset < 0 ? offset + size : offset;
  };
  return {
    step,
    inUnit,
    every: unit.every,
    cell,
    major,
    // The sub cell's size in pixels; 0 while they would crowd.
    sub,
    // Within one strong cell, so both sets of lines stay in step.
    x: wrap(pan?.x, major),
    y: wrap(pan?.y, major),
  };
};

// The ruler along the top of the grid: one mark per fine line across `width`
// pixels, each with where it is on screen (`x`) and in the graph (`value`,
// in the ruler's unit, from the graph's origin); the strong lines carry the
// numbers.
export const rulerMarks = (view, width, unitId) => {
  const grid = gridGeometry(view, unitId);
  const span = Number.isFinite(width) && width > 0 ? width : 0;
  const panX = Number.isFinite(view?.pan?.x) ? view.pan.x : 0;
  const marks = [];
  // The first fine line at or after the left edge.
  const first = Math.ceil(-panX / grid.cell - 1e-9) || 0; // never -0
  for (let index = first; panX + index * grid.cell <= span; index += 1) {
    // Rounded: quarter inches and the like must not show as 0.7500000001.
    marks.push({ x: panX + index * grid.cell, value: Number((index * grid.inUnit).toFixed(6)), major: index % grid.every === 0 });
  }
  return marks;
};

// 1,500 -> "1.5k", 2,000,000 -> "2M": the ruler is small.
export const rulerLabel = (value) => {
  const size = Math.abs(value);
  const short = (number, unit) => `${Number((value / number).toFixed(1))}${unit}`;
  if (size >= 1e6) return short(1e6, 'M');
  if (size >= 1e3) return short(1e3, 'k');
  return String(value);
};
