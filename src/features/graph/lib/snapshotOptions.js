// The offscreen snapshot's options (lib/offscreenSnapshot.js draws it): kept
// apart so that code needing only the names and defaults does not load the
// drawing library with it (quality audit F-018, 2026-12-03: Cytoscape was in
// the first download through the alert runtime).
import { GRAPH_LIMITS, LAYOUT_LABELS, LAYOUT_TYPES } from './graphSettings.js';

export const ORDER_BY_DEGREE = '__degree';
// The layout options are the Graph window's (Settings ▸ Layout): layout,
// flow (hierarchical / layered), level order (hierarchical), layers by
// (layered) and group by (grouped), with their property.
export const SNAPSHOT_DEFAULTS = Object.freeze({
  order: ORDER_BY_DEGREE,
  direction: 'desc',
  layout: 'concentric',
  flow: 'UD',
  sortMethod: 'directed',
  layerMode: 'hop_distance',
  layerKey: '',
  amount: 250,
});
export const SNAPSHOT_MAX_NODES = GRAPH_LIMITS.CANVAS_HARD_CAP;
export const SNAPSHOT_LAYOUTS = Object.freeze(LAYOUT_TYPES.map((id) => ({
  id,
  label: id === 'concentric' ? 'Concentric' : LAYOUT_LABELS[id],
})));
