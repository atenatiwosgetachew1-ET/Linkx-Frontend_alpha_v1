// Graph window settings (docs/graph-chart-plan.md §3.1, §5.3).
//
// Production keeps them as a positional 15-element array
// (DEFAULT_GRAPH_IFRAME_SETTINGS, src/App.jsx:39; index map ~14366):
//   [0] limit key  [1] sort  [2] range {min,max}  [3] label group
//   [4] label-by key  [5] edge weight  [6] titles  [7] labels  [8] edit infos
//   [9] physics  [10] layout type  [11] direction  [12] sort method
//   [13] layer mode  [14] layer key
// Here they are a typed object. fromProductionSettings / toProductionSettings
// convert both ways so production exports and saved views keep loading.

import { DEFAULT_LINK_AGGREGATION, normalizeLinkAggregation } from './linkAggregation.js';
import { DEFAULT_FORMATTING, normalizeFormatting } from './conditionalFormatting.js';
import { GEO_DEFAULTS, normalizeGeo } from './graphGeo.js';
import { TIMELINE_SPACINGS } from './graphTimelineChart.js';

// Production limits (A:37-38) plus the G0 benchmark limits (plan §5.3).
export const GRAPH_LIMITS = Object.freeze({
  DEFAULT_VISIBLE: 25, // production default range {0, 25}
  WARNING: 300, // production GRAPH_LIMIT_WARNING_THRESHOLD; confirmed by G0 for canvas
  ABSOLUTE_MAX: 100000, // production GRAPH_LIMIT_HARD_MAX
  CANVAS_HARD_CAP: 2000,
  WEBGL_WARNING: 5000, // also the GPU limit until this computer's benchmark
  WEBGL_HARD_CAP: 20000, // the most a benchmark can give (largest size tested)
  CANVAS_FAST_ABOVE: 300, // pixel ratio 1 above this (canvas)
  // Links drawn above which the zoom restyle waits for the zoom to settle
  // (each restyle goes over every element: links weigh as entities do).
  LINKS_RESTYLE_SETTLED_ABOVE: 1000,
  // Links drawn above which standard drawing uses pixel ratio 1 and leaves
  // link labels out while the view moves (owner, 2026-12-08).
  CANVAS_FAST_LINKS_ABOVE: 1000,
  CANVAS_HIDE_EDGES_ABOVE: 1000, // edges hidden while panning / zooming above this
  PHYSICS_AUTO_OFF_AT: 300, // production AUTO_PHYSICS_NODE_THRESHOLD
  ELK_INTERACTIVE_MAX: 500,
  ELK_MAX: 1000, // above: production's fast layered layout
});

// peacock / grouped: G3.5 i2 #6 (not in production; analyst decision 2026-11-17).
// Grouped reuses layerMode / layerKey: 'by_key' groups by that property, any
// other mode by node type.
export const LAYOUT_TYPES = Object.freeze(['concentric', 'hierarchical', 'layered', 'circle', 'star', 'radial', 'grid', 'spiral', 'peacock', 'grouped', 'minimize_crossed_links', 'timeline']);
// Their names (Settings ▸ Layout, the toolbar's layout switch).
export const LAYOUT_LABELS = Object.freeze({
  concentric: 'Concentric (default)',
  hierarchical: 'Hierarchical',
  layered: 'Layered',
  circle: 'Circle',
  star: 'Star',
  radial: 'Radial',
  grid: 'Grid',
  spiral: 'Spiral',
  // G3.5 i2 #6 (not in production).
  peacock: 'Peacock (hubs and their leaves)',
  grouped: 'Grouped (clusters by type or property)',
  minimize_crossed_links: 'Minimize crossed links',
  // The timeline chart (lib/graphTimelineChart.js; owner, 2026-12-07).
  timeline: 'Timeline (entities on lines, links by date)',
});
export const LAYOUT_SPACING = Object.freeze({ compact: 0.8, standard: 1, wide: 1.5 });
// The node types the Service sends. A graph may hold others (an entity
// type given in Add Node): "Label by property" offers the types the graph
// has (labelTypesOf), these when it has none.
export const LABEL_GROUPS = Object.freeze(['Entity Node', 'Source Node', 'Target Node']);
// An entity without an identity of its own (a plain one, added by hand)
// counts as this one (owner, 2026-12-07).
export const PLAIN_IDENTITY = 'Entity';
// An entity's identity: its node_identity, else PLAIN_IDENTITY. null for
// what is not an entity (annotations and text).
export const identityOf = (node) => {
  if (!node || node.annotationType || String(node.shape || '').toLowerCase() === 'text') return null;
  const own = node.node_identity == null ? '' : String(node.node_identity).trim();
  return own || PLAIN_IDENTITY;
};
// The identities a graph's entities have: the Service's first, then the
// plain one, then the others by name.
export const labelTypesOf = (graph) => {
  const found = new Set();
  graph?.forEachNode?.((id, attributes) => {
    const type = identityOf(attributes);
    if (type) found.add(type);
  });
  if (!found.size) return [...LABEL_GROUPS];
  const rest = [...found].filter((type) => !LABEL_GROUPS.includes(type) && type !== PLAIN_IDENTITY).sort((a, b) => a.localeCompare(b));
  return [...LABEL_GROUPS.filter((type) => found.has(type)), ...(found.has(PLAIN_IDENTITY) ? [PLAIN_IDENTITY] : []), ...rest];
};
export const LAYER_MODES = Object.freeze(['hop_distance', 'node_identity', 'by_key']);

export const DEFAULT_GRAPH_SETTINGS = Object.freeze({
  limit: Object.freeze({ key: '', sort: 'asc', min: 0, max: GRAPH_LIMITS.DEFAULT_VISIBLE }),
  // Label by property, per node identity (owner, 2026-12-07): byType maps
  // a node type to the property its nodes are labelled by. group / byKey
  // are production's single pair (one type, one property): the first of
  // byType, kept for files and views production can read.
  labels: Object.freeze({ group: '', byKey: '', byType: Object.freeze({}) }),
  edgeWeight: '', // '' (off) | 'default' | property key
  showTitles: false,
  // Link sub text (lib/edgeSubText.js): 'auto' (the links' date) | 'off' | property key.
  edgeSubText: 'auto',
  // Geo location halo (lib/graphGeo.js): { show: 'pointer' | 'selected' | 'off', span: km across }.
  geo: { ...GEO_DEFAULTS },
  showLabels: false,
  editInfos: false, // always disabled in production (A:8521); kept for parity
  physics: false,
  layout: Object.freeze({
    type: 'concentric', direction: 'UD', sortMethod: 'directed', layerMode: 'hop_distance', layerKey: '',
    nodeSpacing: 'standard', routeLinks: false, fixedIds: Object.freeze([]),
    spacing: 'time', hideIdle: false, everyDate: false, rowOrder: Object.freeze([]),
  }),
  // Production creates every Graph window with performance mood ON
  // (setIframePerformanceMood(... [id]: true), src/App.jsx ~13240).
  performance: true,
  // Alert rules on / off (production currentSettings.alertRules, on unless
  // turned off; toggled from the right-click menu).
  alertRules: true,
  // Edge bundling (production currentSettings.edgeBundling, off by default)
  // and its minimum group (production EDGE_BUNDLING_STATE.minGroupSize, 2).
  edgeBundling: false,
  edgeBundleMin: 2,
  // Actor profile card on node click, for this graph (analyst decision
  // 2026-11-16; what it shows is the domain's, Configuration ▸ Rules).
  actorProfile: true,
  // Link aggregation (G3.5 i2 #2, not in production): lib/linkAggregation.js.
  linkAggregation: DEFAULT_LINK_AGGREGATION,
  // Conditional formatting rules (G3.5 i2 #4, not in production):
  // lib/conditionalFormatting.js.
  formatting: DEFAULT_FORMATTING,
  // The domain's formatting rules (Configuration ▸ Rules) apply below this
  // graph's own, unless turned off here.
  useDomainRules: true,
});

// Production's default type for its single pair.
export const DEFAULT_LABEL_TYPE = 'Entity Node';
const LABEL_TYPES_MAX = 60;

// Any labels object -> { group, byKey, byType }. A pair without its entry in
// byType (production's files, earlier settings) becomes that type's entry.
export const normalizeLabels = (input = {}) => {
  const byType = {};
  const source = input?.byType && typeof input.byType === 'object' && !Array.isArray(input.byType) ? input.byType : {};
  Object.entries(source).slice(0, LABEL_TYPES_MAX).forEach(([type, key]) => {
    const name = typeof type === 'string' ? type.trim().slice(0, 60) : '';
    const property = typeof key === 'string' ? key.trim().slice(0, 120) : '';
    if (name && property && name !== '__proto__') byType[name] = property;
  });
  const group = typeof input?.group === 'string' ? input.group.trim().slice(0, 60) : '';
  const byKey = typeof input?.byKey === 'string' ? input.byKey.trim().slice(0, 120) : '';
  if (byKey && !byType[group || DEFAULT_LABEL_TYPE]) byType[group || DEFAULT_LABEL_TYPE] = byKey;
  return { group, byKey, byType };
};

// The labels with `type` labelled by `key` ('' : by the node's own label
// again). The pair follows: the first type that has a property.
export const withLabelKey = (labels, type, key) => {
  const byType = { ...normalizeLabels(labels).byType };
  const name = String(type || '').trim();
  if (name) {
    if (key) byType[name] = String(key);
    else delete byType[name];
  }
  const [first] = Object.entries(byType);
  return { group: first ? first[0] : '', byKey: first ? first[1] : '', byType };
};

const clampInt = (value, min, max) => Math.max(min, Math.min(max, Math.floor(Number(value) || 0)));

// Production normalizeGraphLimitRange (A:515): object, [min, max] or a count.
export const normalizeLimitRange = (value, fallbackMax = GRAPH_LIMITS.DEFAULT_VISIBLE) => {
  const top = GRAPH_LIMITS.ABSOLUTE_MAX;
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const min = clampInt(value.min ?? 0, 0, top - 1);
    const max = clampInt(value.max ?? fallbackMax, 1, top);
    return { min, max: Math.max(min + 1, max) };
  }
  if (Array.isArray(value) && value.length >= 2) {
    const min = clampInt(value[0], 0, top - 1);
    const max = clampInt(value[1], 1, top);
    return { min, max: Math.max(min + 1, max) };
  }
  const count = clampInt(value, 1, top) || clampInt(fallbackMax, 1, top);
  return { min: 0, max: count };
};

const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const text = (value, maxLength = 120) => (typeof value === 'string' ? value.trim().slice(0, maxLength) : '');
const bool = (value) => value === true || value === 'true';

// Any partial / untrusted object -> complete, valid settings.
export const normalizeGraphSettings = (input = {}) => {
  const d = DEFAULT_GRAPH_SETTINGS;
  const range = normalizeLimitRange({ min: input.limit?.min ?? d.limit.min, max: input.limit?.max ?? d.limit.max });
  const layoutType = input.layout?.type === 'default' ? 'concentric' : input.layout?.type;
  return {
    limit: { key: text(input.limit?.key), sort: input.limit?.sort === 'desc' ? 'desc' : 'asc', min: range.min, max: range.max },
    labels: normalizeLabels(input.labels),
    edgeWeight: text(input.edgeWeight),
    showTitles: bool(input.showTitles),
    edgeSubText: text(input.edgeSubText) || d.edgeSubText,
    geo: normalizeGeo(input.geo),
    showLabels: bool(input.showLabels),
    editInfos: false,
    physics: bool(input.physics),
    layout: {
      type: oneOf(layoutType, LAYOUT_TYPES, d.layout.type),
      direction: input.layout?.direction === 'LR' ? 'LR' : 'UD',
      sortMethod: input.layout?.sortMethod === 'hubsize' ? 'hubsize' : 'directed',
      layerMode: oneOf(input.layout?.layerMode, LAYER_MODES, d.layout.layerMode),
      layerKey: text(input.layout?.layerKey),
      nodeSpacing: oneOf(input.layout?.nodeSpacing, Object.keys(LAYOUT_SPACING), 'standard'),
      routeLinks: bool(input.layout?.routeLinks),
      fixedIds: Array.isArray(input.layout?.fixedIds)
        ? [...new Set(input.layout.fixedIds.slice(0, GRAPH_LIMITS.WEBGL_HARD_CAP).filter((id) => typeof id === 'string'))]
        : [],
      // The timeline chart: links by true time, or evenly (lib/graphTimelineChart.js).
      spacing: oneOf(input.layout?.spacing, TIMELINE_SPACINGS, d.layout.spacing),
      // Entities with no link on the chart get no line.
      hideIdle: bool(input.layout?.hideIdle),
      // The links' other dates are drawn too, and all of an entity's.
      everyDate: bool(input.layout?.everyDate),
      // The lines as the analyst ordered them (entity ids; the rest follow by date).
      rowOrder: Array.isArray(input.layout?.rowOrder) ? input.layout.rowOrder.slice(0, GRAPH_LIMITS.WEBGL_HARD_CAP).map(String) : [],
    },
    performance: input.performance === undefined ? d.performance : bool(input.performance),
    alertRules: input.alertRules === undefined ? d.alertRules : bool(input.alertRules),
    edgeBundling: input.edgeBundling === undefined ? d.edgeBundling : bool(input.edgeBundling),
    edgeBundleMin: Math.max(2, parseInt(input.edgeBundleMin, 10) || d.edgeBundleMin),
    actorProfile: input.actorProfile === undefined ? d.actorProfile : bool(input.actorProfile),
    linkAggregation: normalizeLinkAggregation(input.linkAggregation),
    formatting: normalizeFormatting(input.formatting),
    useDomainRules: input.useDomainRules === undefined ? d.useDomainRules : bool(input.useDomainRules),
  };
};

// Production array (or index-keyed object) -> typed settings.
export const fromProductionSettings = (value) => {
  const source = Array.isArray(value)
    ? value
    : (value && typeof value === 'object' ? Array.from({ length: 15 }, (_, i) => value[i]) : []);
  const at = (i) => source[i];
  return normalizeGraphSettings({
    limit: { key: at(0), sort: at(1), ...normalizeLimitRange(at(2) ?? { min: 0, max: GRAPH_LIMITS.DEFAULT_VISIBLE }) },
    labels: { group: at(3), byKey: at(4) },
    edgeWeight: at(5),
    showTitles: at(6),
    showLabels: at(7),
    physics: at(9),
    layout: { type: at(10), direction: at(11), sortMethod: at(12), layerMode: at(13), layerKey: at(14) },
  });
};

// Typed settings -> production array (for JSON exports production can read).
export const toProductionSettings = (settings) => {
  const s = normalizeGraphSettings(settings);
  return [
    s.limit.key,
    s.limit.sort,
    { min: s.limit.min, max: s.limit.max },
    s.labels.group,
    s.labels.byKey,
    s.edgeWeight,
    s.showTitles,
    s.showLabels,
    false,
    s.physics,
    s.layout.type,
    s.layout.direction,
    s.layout.sortMethod,
    s.layout.layerMode,
    s.layout.layerKey,
  ];
};

// Production performance mood (A:12959-12993, GA:8476-8485): turning it on
// forces edge weight, titles, labels and physics off; physics also goes off and
// hierarchical becomes layered once PHYSICS_AUTO_OFF_AT nodes are visible.
export const applyPerformancePolicy = (settings, visibleCount = 0) => {
  const s = normalizeGraphSettings(settings);
  const large = visibleCount >= GRAPH_LIMITS.PHYSICS_AUTO_OFF_AT;
  const forced = s.performance;
  return {
    ...s,
    edgeWeight: forced ? '' : s.edgeWeight,
    showTitles: forced ? false : s.showTitles,
    showLabels: forced ? false : s.showLabels,
    physics: s.physics && !forced && !large && s.layout.type !== 'minimize_crossed_links',
    layout: { ...s.layout, type: large && s.layout.type === 'hierarchical' ? 'layered' : s.layout.type },
  };
};

// Positions are reused while the layout settings stay the same (GraphCanvas).
export const layoutSignatureOf = (layout = DEFAULT_GRAPH_SETTINGS.layout) => {
  const { type, direction, sortMethod, layerMode, layerKey, nodeSpacing } = layout;
  const signature = [type, direction, sortMethod, layerMode, layerKey];
  if (nodeSpacing && nodeSpacing !== 'standard') signature.push(nodeSpacing);
  return JSON.stringify(signature);
};

// Which plain view expand / collapse edits belong to: the limit and the
// search (GraphWindowBody). Not the renderer's cap: turning the GPU on or off
// or a new benchmark must not drop them (graphStore keeps the cap they were
// made under).
export const viewKeyOf = (limit, search) => JSON.stringify([limit, search || null]);

// Visible-node cap for a renderer (plan §5.3). With the GPU it is this
// computer's (gpuBenchmark.js getGpuLimits).
export const visibleCapFor = (renderer, gpuLimits) => (
  renderer === 'webgl' ? gpuLimits?.cap ?? GRAPH_LIMITS.WEBGL_WARNING : GRAPH_LIMITS.CANVAS_HARD_CAP
);
// From how many shown nodes "may be slow" is said.
export const warnAtFor = (renderer, gpuLimits) => (renderer === 'webgl' && gpuLimits ? gpuLimits.warnAt : GRAPH_LIMITS.WARNING);
