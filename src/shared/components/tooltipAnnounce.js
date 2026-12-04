// Shows an anchor's tooltip by itself for a while, without a hover
// (owner, 2026-12-04: the Graph window's "run going" signal). The shared
// TooltipLayer does the drawing; it never takes over a tooltip the person is
// looking at, and never shows one for an anchor that is not on screen.
export const TOOLTIP_ANNOUNCE_EVENT = 'linkx:tooltip-announce';

export const announceTooltip = (anchor, ms = 4000) => {
  if (!anchor || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(TOOLTIP_ANNOUNCE_EVENT, { detail: { anchor, ms } }));
};
