// Link labels left out while the view pans or zooms (owner, 2026-12-08):
// on a drawing with many links, text is much of what each frame of a move
// costs, and nobody reads it while the view moves. They are back once the
// view has been still for `settleMs`.
//
// Cytoscape has a switch of its own for links while moving
// (hideEdgesOnViewport), none for their labels: this wraps its standard
// renderer's test of whether an element's text is big enough to draw, on
// this instance only. Where that test is not there (GPU drawing, or a
// Cytoscape that no longer has it), nothing is changed.
// Returns the undo.
export const hideLinkLabelsWhileMoving = (cy, { settleMs = 150 } = {}) => {
  const renderer = cy.renderer?.();
  const test = renderer?.eleTextBiggerThanMin;
  if (typeof test !== 'function') return () => {};
  let moving = false;
  let timer = 0;
  renderer.eleTextBiggerThanMin = function eleTextBiggerThanMin(ele, ...rest) {
    if (moving && ele?.isEdge?.()) return false;
    return test.call(this, ele, ...rest);
  };
  const settled = () => {
    moving = false;
    if (!cy.destroyed()) cy.forceRender?.();
  };
  const moved = () => {
    moving = true;
    clearTimeout(timer);
    timer = setTimeout(settled, settleMs);
  };
  cy.on('viewport', moved);
  return () => {
    clearTimeout(timer);
    if (renderer.eleTextBiggerThanMin !== test) renderer.eleTextBiggerThanMin = test;
    if (!cy.destroyed()) cy.off('viewport', moved);
  };
};
