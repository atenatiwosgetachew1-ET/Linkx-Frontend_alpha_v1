// Production graph payload (vis-network shaped) -> Cytoscape elements and
// stylesheet. Pure, so it is unit-tested without a browser.
//
// Production defaults (graphs_basic.html ~1433-1650): nodes are "dot" radius
// 15 with a transparent fill and a #555 border (dark #3e5775), labels #111
// (dark #8fa4bd); edges black (dark #485360) with an arrow at the target.
// "Default-looking" colours from the backend (white / transparent / the
// default greys) follow the theme, as production rewrites them in dark mode;
// real colours are kept. Theme colours come from --graph-* tokens.

import { aggregateLinks } from './linkAggregation.js';
import { formatFor, lockedStyles } from './conditionalFormatting.js';
import { nodeTypeOf } from './graphAnalysis.js';
import { EDGE_STYLES, albumIconPath, labelPlateValues } from './graphEditing.js';
import { subTextKey, subTextOf } from './edgeSubText.js';
import { edgeTitle, edgeWidthsFor, nodeTitle, resolveEdgeStyle } from './graphModel.js';
import { GRAPH_LIMITS, identityOf } from './graphSettings.js';
import { iconForTheme, resolveIconUrl } from './graphIcons.js';
import { eventColourName, eventIconDataUri, eventOwnColour, eventTypeOf, keepsLabel, modernDocumentIcon } from './graphAnnotations.js';
import { geoOf, townOf } from './graphGeo.js';
import { glyphImage, glyphLayout, nodeGlyphs } from './graphGlyphs.js';
import { areaColors, areaLook, areaShape, areaTypeOf } from './graphAreas.js';
import { isVisualGroup, visualGroupIds } from './graphVisualGroups.js';

// vis-network shapes -> Cytoscape shapes.
const SHAPES = {
  dot: 'ellipse', circle: 'ellipse', ellipse: 'ellipse', text: 'ellipse', icon: 'ellipse',
  image: 'ellipse', circularImage: 'ellipse',
  box: 'round-rectangle', square: 'rectangle', database: 'barrel',
  diamond: 'diamond', triangle: 'triangle', triangleDown: 'vee', star: 'star', hexagon: 'hexagon',
};
const DEFAULT_SIZE = 15; // vis radius
const DEFAULT_IMAGE_SIZE = 25; // vis image nodes
const DEFAULT_FONT_SIZE = 16;

// vis "box" nodes hold their label, sized to it with `margin` around; the
// text is measured approximately (no canvas here).
const boxSizeFor = (label, fontSize, margin) => {
  const lines = String(label).split('\n');
  const longest = Math.max(...lines.map((line) => line.length), 1);
  return {
    width: Math.round(longest * fontSize * 0.56 + 2 * margin),
    height: Math.round(lines.length * fontSize * 1.25 + 2 * margin),
  };
};

const token = (value) => String(value || '').replace(/\s+/g, '').toLowerCase();
const WHITE_LIKE = new Set(['#fff', '#ffffff', 'rgb(255,255,255)', 'rgba(255,255,255,1)', 'white']);
const BLACK_LIKE = new Set(['#000', '#000000', 'rgb(0,0,0)', 'rgba(0,0,0,1)', 'black']);
const TRANSPARENT = new Set(['transparent', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.0)']);
const DEFAULT_BORDERS = new Set(['', '#555', '#333', '#111', '#777', '#777777']);

// Production isLightDefaultNodeColor (GB ~1490).
export const isDefaultNodeColor = (color) => {
  if (!color) return true;
  if (typeof color === 'string') return WHITE_LIKE.has(token(color)) || TRANSPARENT.has(token(color));
  const background = token(color.background);
  const defaultBackground = !background || WHITE_LIKE.has(background) || TRANSPARENT.has(background);
  return defaultBackground && DEFAULT_BORDERS.has(token(color.border));
};

// Production isLightDefaultEdgeColor: unset or black-like.
export const isDefaultEdgeColor = (color) => {
  if (!color) return true;
  const value = typeof color === 'string' ? color : (color.color || '');
  return !value || BLACK_LIKE.has(token(value));
};

const nodeColors = (color) => {
  if (isDefaultNodeColor(color)) return { fill: null, border: null };
  if (typeof color === 'string') return { fill: color, border: color };
  // A clear fill with a border of its own (Customize ▸ border alone) keeps
  // the theme's fill.
  const clear = TRANSPARENT.has(token(color.background));
  return { fill: clear ? null : color.background || null, border: color.border || (clear ? null : color.background) || null };
};

// Label by property (production labelNodesWith, GA:8311: the nodes of one
// node_identity, "Entity Node" when none, take their label from `byKey`).
// Here each node identity has its own property (`byType`, owner 2026-12-07);
// without byType the single pair applies as in production.
// An entity without an identity counts as "Entity" (identityOf); annotations
// and text keep their own text.
export const labelFor = (node, { byKey = '', group = '', byType = null } = {}) => {
  const identity = identityOf(node);
  const key = !identity ? '' : byType
    ? (Object.prototype.hasOwnProperty.call(byType, identity) ? byType[identity] : '')
    : (byKey && identity === (String(group || '').trim() || 'Entity Node') ? byKey : '');
  if (key && node[key] != null) return String(node[key]);
  return node?.label == null ? '' : String(node.label);
};

// vis-network draws a circularImage's icon inside the circle with
// `imagePadding` (production 10 px) on each side.
const DEFAULT_IMAGE_PADDING = 10;

// A plain node (a circle with no icon of its own) is drawn with a dot in
// its middle (owner, 2026-12-07): the icon set's "Dot", so it follows the
// theme as the other built-in icons do. Annotations and text stay as they are.
export const PLAIN_ICON = 'Dot';
const PLAIN_ICON_SIZE = '40%';
const PLAIN_SHAPES = new Set(['', 'dot', 'circle', 'ellipse', 'circularimage']);
const isPlain = (node) => !keepsLabel(node) && PLAIN_SHAPES.has(String(node?.shape || '').toLowerCase());

// A shape or an image (lib/graphAreas.js): its own width and height, its
// layer, a title along a shape's top, a picture stretched over an image.
const toCyArea = (id, node, type) => {
  const look = areaLook(node);
  const colors = areaColors(node);
  const font = node?.font && typeof node.font === 'object' ? node.font : {};
  const picture = type === 'image' ? resolveIconUrl(node?.image) : '';
  return {
    group: 'nodes',
    data: {
      id,
      // Cytoscape draws nothing of it: the title and picture are data for
      // lib/graphAreaDrawing.js.
      label: '',
      // To Cytoscape it is its bounding rectangle, whatever its outline:
      // that is what a click finds in either drawing mode (GPU drawing
      // cannot find an undrawn outline of another kind).
      shape: 'rectangle',
      ...(type === 'shape' ? { areaShape: areaShape(node?.shape).value } : {}),
      // The shorter side (border widths are kept within it).
      diameter: Math.min(look.width, look.height),
      area: type,
      ...(isVisualGroup(node) ? { visualGroupMembers: visualGroupIds(node) } : {}),
      areaWidth: look.width,
      areaHeight: look.height,
      areaOpacity: look.opacity,
      layer: look.layer,
      z: look.zOrder,
      fontSize: Number(font.size) > 0 ? Number(font.size) : 14,
      ...(type === 'shape' && node?.label != null && String(node.label) ? { areaTitle: String(node.label) } : {}),
      ...(font.face ? { fontFamily: String(font.face) } : {}),
      ...(font.color ? { fontColor: String(font.color) } : {}),
      ...(colors.fill ? { fill: colors.fill } : {}),
      ...(colors.border ? { border: colors.border } : {}),
      ...(picture ? { areaSrc: picture } : {}),
    },
  };
};

// `showLabels` follows production's "Show labels" setting (off by default).
// `iconMode` 'dark' swaps built-in icons for their white version.
export const toCyNode = (id, node, { showLabels = false, labels = {}, iconMode = 'light', plainDot = true, geo = false } = {}) => {
  const areaType = areaTypeOf(node);
  if (areaType) return toCyArea(id, node, areaType);
  const colors = nodeColors(node?.color);
  // An attached document saved with the old icon shows the polished one.
  const ownIconUrl = resolveIconUrl(node?.annotationType === 'ole_object' ? modernDocumentIcon(node?.image) || node?.iconPath : node?.image || node?.iconPath);
  const plain = !ownIconUrl && plainDot && isPlain(node);
  const iconUrl = plain ? resolveIconUrl(albumIconPath(PLAIN_ICON)) : ownIconUrl;
  const image = iconUrl ? iconForTheme(iconUrl, iconMode) : '';
  const size = Number(node?.size);
  const imageOnly = node?.shape === 'image';
  const diameter = (Number.isFinite(size) && size > 0 ? size : (imageOnly ? DEFAULT_IMAGE_SIZE : DEFAULT_SIZE)) * 2;
  const padding = Number.isFinite(Number(node?.imagePadding)) ? Number(node.imagePadding) : DEFAULT_IMAGE_PADDING;
  const label = labelFor(node, labels);
  // Production getNodeRenderLabel: annotations and text nodes keep theirs.
  const shownLabel = showLabels || keepsLabel(node) ? label : '';
  const font = node?.font && typeof node.font === 'object' ? node.font : {};
  const fontSize = Number(font.size) > 0 ? Number(font.size) : DEFAULT_FONT_SIZE;
  const textOnly = node?.shape === 'text';
  const boxed = node?.shape === 'box' && shownLabel !== '';
  const box = boxed ? boxSizeFor(shownLabel, fontSize, Number.isFinite(Number(node?.margin)) ? Number(node.margin) : 5) : null;
  // A text label is clicked anywhere on its words (owner, 2026-12-04): its
  // node is sized to the text, not a square of one letter.
  const textBox = textOnly ? boxSizeFor(shownLabel || ' ', fontSize, 2) : null;
  const borderPx = Number(node?.borderWidth);
  // An event frame with a type is drawn as that type's pill: its picture,
  // then its title, in the colour of the type's group.
  const eventType = box && node?.annotationType === 'event_frame' ? eventTypeOf(node) : null;
  // The entities an event frame involves (lib/graphEventTies.js draws its ties to them).
  const involves = node?.annotationType === 'event_frame' && Array.isArray(node.eventEntities) ? node.eventEntities.map(String) : [];
  // Where it is, when its properties say (lib/graphGeo.js).
  const located = geo ? geoOf(node) : null;
  return {
    group: 'nodes',
    data: {
      ...(located ? { geo: 1, lat: located.lat, lon: located.lon, town: townOf(node) } : {}),
      id,
      label: shownLabel,
      shape: SHAPES[node?.shape] || 'ellipse',
      diameter,
      ...(font.size ? { fontSize } : {}),
      ...(font.face ? { fontFamily: String(font.face) } : {}),
      ...(font.color ? { fontColor: String(font.color) } : {}),
      ...(textBox ? { textOnly: 1, textWidth: textBox.width, textHeight: textBox.height } : {}),
      ...(box ? { boxed: 1, boxWidth: box.width, boxHeight: box.height } : {}),
      ...(involves.length ? { involves } : {}),
      ...(node?.annotationType === 'event_frame' && eventOwnColour(node) ? { eventColour: eventOwnColour(node) } : {}),
      ...(eventType ? { eventType: eventType.value, eventGroup: eventType.group, boxWidth: box.width + EVENT_PILL.ICON + EVENT_PILL.PAD, boxHeight: Math.max(box.height, EVENT_PILL.ICON + 8) } : {}),
      ...(Number.isFinite(borderPx) && borderPx >= 0 && node?.annotationType ? { borderPx } : {}),
      // A label, note, event frame or document: its alert flag fits it.
      ...(node?.annotationType ? { annotation: 1 } : {}),
      ...(colors.fill ? { fill: colors.fill } : {}),
      ...(colors.border ? { border: colors.border } : {}),
      ...(image ? {
        image,
        // Icon size inside the node: production padding, never below 30 %.
        imageSize: plain ? PLAIN_ICON_SIZE : imageOnly ? '100%' : `${Math.round(Math.max(0.3, (diameter - 2 * padding) / diameter) * 100)}%`,
        ...(imageOnly && !plain ? { imageOnly: 1 } : {}),
        ...(plain ? { plain: 1 } : {}),
      } : {}),
    },
  };
};

// An event frame's pill (graph units): the picture's size, and the room
// added around it and at the pill's round ends.
const EVENT_PILL = Object.freeze({ ICON: 16, PAD: 14 });

const DASH_STYLE = (dashes) => {
  if (!dashes) return 'solid';
  return dashes[0] <= 2 ? 'dotted' : 'dashed';
};

// vis `arrows`: 'to, from' (or { from }) draws an arrow at each end.
const arrowsBothWays = (arrows) => (typeof arrows === 'string'
  ? /\bfrom\b/.test(arrows) && /\bto\b/.test(arrows)
  : Boolean(arrows && typeof arrows === 'object' && arrows.from && arrows.from.enabled !== false && arrows.to !== false && arrows.to?.enabled !== false));

export const toCyEdge = (key, edge, { isCdr = false, width = null, title = '', sub = '' } = {}) => {
  const style = resolveEdgeStyle(edge, { isCdr });
  if (width != null) style.width = width;
  let color = style.semantic === 'node_flag' ? style.color : (isDefaultEdgeColor(edge?.color) ? null : style.color);
  // Edits from the edge adjust box win (production MODIFIED_EDGES).
  const edits = edge?.__edits;
  if (edits) {
    if (edits.width != null) style.width = Number(edits.width);
    if (edits.dashes !== undefined) style.dashes = edits.dashes;
    if (edits.color) color = edits.color;
    if (edits.arrow === false) style.arrow = false;
  }
  // Production drew edge labels (vis font size 10).
  const label = edge?.label == null ? '' : String(edge.label);
  // Its plate: the theme's, its own colours, or none; its label's and sub
  // text's colours (Customize ▸ Link).
  const plate = labelPlateValues(edge);
  return {
    group: 'edges',
    data: {
      id: key,
      source: edge.from,
      target: edge.to,
      width: Math.max(0.5, Math.min(12, style.width)),
      lineStyle: DASH_STYLE(style.dashes),
      dashPattern: style.dashes || [6, 3],
      arrow: style.arrow ? 'triangle' : 'none',
      ...(color ? { color } : {}),
      ...(title ? { title } : {}),
      ...(label ? { label } : {}),
      ...(label && plate.plate === 'none' ? { plateNone: 1 } : {}),
      ...(label && plate.plate === 'own' ? { plateFill: plate.plateFill, plateRing: plate.plateRing } : {}),
      ...(label && plate.labelColor ? { labelColor: plate.labelColor } : {}),
      ...(sub ? { sub } : {}),
      ...(sub && plate.subColor ? { subColor: plate.subColor } : {}),
      ...(style.arrow && arrowsBothWays(edge?.arrows) ? { bothWays: 1 } : {}),
      ...(edits?.curve ? { curve: Number(edits.curve) } : {}),
      ...(style.semantic ? { semantic: style.semantic } : {}),
    },
  };
};

// Production marker overlays (GA:2642 applyNodeStateDecorations, GA:2682
// applyEdgeStateDecorations), first match wins. Node border widths are
// on-screen pixels (see zoomedWidths); `glow` is vis's coloured shadow.
export const MARKER_STYLES = {
  path: { border: '#f97316', borderPx: 3.5, glow: 'rgb(249,115,22)', edge: '#f97316', edgeWidth: 3.4 },
  traversal: { fill: '#dc2626', border: '#7e22ce', borderPx: 3.6, glow: 'rgb(126,34,206)', edge: '#dc2626', edgeWidth: 3.6 },
  alert: { border: '#dc2626', borderPx: 3.2, glow: 'rgb(220,38,38)', edge: '#dc2626', edgeWidth: 3.1 },
  pinned: { border: '#f59e0b', borderPx: 3.2, glow: 'rgb(245,158,11)', edge: '#f59e0b', edgeWidth: 3.1 },
};
const MARKER_ORDER = ['path', 'traversal', 'alert', 'pinned'];
export const markerFor = (markers, group, id) => {
  if (!markers) return null;
  return MARKER_ORDER.find((kind) => markers[kind]?.[group]?.has(id)) || null;
};

// The visible view -> Cytoscape elements (positions from the store).
// `edgeWeight`: production weight mode ('' as loaded, 'default', key).
// `showTitles`: hover titles (production "Show titles").
// Production applyEdgeBundlingLite (GA:4461): parallel edges between the
// same two nodes (either direction; theme lines apart) are drawn as one,
// once there are `min` or more: the first by id, labelled "<label> xN",
// width 1 + log2(N + 1) within 1.5-6, grey #4b5563; the others are hidden.
// -> Map(primary key -> { label, width, color }) and the hidden keys
export const bundleEdges = (entries, min = 2) => {
  const groups = new Map();
  entries.forEach(([key, edge]) => {
    const [a, b] = [String(edge.from), String(edge.to)];
    const pair = a <= b ? `${a}<->${b}` : `${b}<->${a}`;
    const group = `${String(edge?.edge_kind || '').toLowerCase() === 'theme_line' ? 'theme' : 'pair'}::${pair}`;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push([key, edge]);
  });
  const primary = new Map();
  const hidden = new Set();
  const threshold = Math.max(2, parseInt(min, 10) || 2);
  groups.forEach((members) => {
    if (members.length < threshold) return;
    members.sort(([ka, a], [kb, b]) => String(a.id ?? ka).localeCompare(String(b.id ?? kb), undefined, { numeric: true }));
    const [[firstKey, first], ...rest] = members;
    primary.set(firstKey, {
      label: `${first.label || 'link'} x${members.length}`,
      width: Math.max(1.5, Math.min(6, 1 + Math.log2(members.length + 1))),
      color: '#4b5563',
    });
    rest.forEach(([key]) => hidden.add(key));
  });
  return { primary, hidden };
};

/* ── Conditional formatting (G3.5 i2 #4) ─────────────────────────────── */

// What rules read besides properties: node type, degree in the view, alert
// and pinned highlights. Degree is counted only when a rule asks for it.
export const formattingContext = (store, view, markers) => {
  let degrees = null;
  return {
    typeOf: nodeTypeOf,
    degree: (id) => {
      if (!degrees) {
        degrees = new Map();
        view.edgeIds.forEach((key) => {
          const edge = store.getEdge(key);
          if (!edge) return;
          [String(edge.from), String(edge.to)].forEach((end) => degrees.set(end, (degrees.get(end) || 0) + 1));
        });
      }
      return degrees.get(String(id)) || 0;
    },
    alerted: (kind, id) => Boolean(markers?.alert?.[kind === 'node' ? 'nodes' : 'edges']?.has(String(id))),
    pinned: (kind, id) => Boolean(markers?.pinned?.[kind === 'node' ? 'nodes' : 'edges']?.has(String(id))),
  };
};

const applyNodeFormat = (element, format, iconMode) => {
  if (!format) return;
  const { style } = format;
  const data = element.data;
  data.formatted = format.rules.join(' ');
  if (style.hide) {
    data.ruleHidden = 1;
    return;
  }
  if (style.fill) data.fill = style.fill;
  if (style.border) data.border = style.border;
  else if (style.fill && !data.border) data.border = style.fill;
  if (style.labelColor) data.fontColor = style.labelColor;
  if (style.shape) data.shape = SHAPES[style.shape] || data.shape;
  if (style.size) {
    data.diameter = style.size * 2;
    if (data.boxed) delete data.boxed;
  }
  if (style.icon) {
    const url = resolveIconUrl(style.icon);
    if (url) {
      data.image = iconForTheme(url, iconMode);
      data.imageSize = `${Math.round(Math.max(0.3, (data.diameter - 20) / data.diameter) * 100)}%`;
    }
  }
};

const applyEdgeFormat = (element, format) => {
  if (!format) return;
  const { style } = format;
  const data = element.data;
  data.formatted = format.rules.join(' ');
  if (style.hide) {
    data.ruleHidden = 1;
    return;
  }
  if (style.color) data.color = style.color;
  if (style.width) data.width = style.width;
  if (style.lineStyle) {
    const dashes = EDGE_STYLES.find((entry) => entry.value === style.lineStyle)?.dashes || false;
    data.lineStyle = DASH_STYLE(dashes);
    data.dashPattern = dashes || [6, 3];
  }
};

export const buildElements = (store, view, {
  showLabels = false, labels = {}, isCdr = false, iconMode = 'light', edgeWeight = '', showTitles = false, edgeBundling = false, edgeBundleMin = 2,
  glyphColors = null,
  // Link aggregation ({ on, mode, totalKey, expanded }); on, it replaces
  // edge bundling.
  aggregation = null,
  // Conditional formatting rules (lib/conditionalFormatting.js).
  formatting = null,
  // Link sub text: 'auto' | 'off' | property key (lib/edgeSubText.js).
  edgeSubText = 'off',
  // Geo location (lib/graphGeo.js): entities with coordinates carry them.
  geo = false,
} = {}) => {
  const markers = store.getMarkers?.(view.viewKey);
  const rules = formatting?.rules?.filter((rule) => rule.on) || [];
  const formatCtx = rules.length ? formattingContext(store, view, markers) : null;
  // Node badges (G3.6): `glyphColors` { alert, pinned, flag, note, group,
  // merged } turns them on. Flagged: an end of a production NODE_FLAG edge.
  const flagged = new Set();
  if (glyphColors) {
    view.edgeIds.forEach((key) => {
      const edge = store.getEdge(key);
      if (edge?.edge_semantic === 'NODE_FLAG') {
        flagged.add(String(edge.from));
        flagged.add(String(edge.to));
      }
    });
  }
  // Too small to see on large views, and an image per node costs there.
  const plainDot = view.nodeIds.length <= GRAPH_LIMITS.CANVAS_FAST_ABOVE;
  const nodes = view.nodeIds.map((id) => {
    const node = store.getNode(id);
    const element = toCyNode(id, node, { showLabels, labels, iconMode, plainDot, geo });
    if (showTitles) element.data.title = nodeTitle(node);
    const marker = markerFor(markers, 'nodes', id);
    if (marker) element.data.marker = marker;
    if (glyphColors) {
      const kinds = nodeGlyphs(node, { alert: Boolean(markers?.alert?.nodes?.has(id)), pinned: Boolean(markers?.pinned?.nodes?.has(id)), flagged: flagged.has(id) });
      if (kinds.length) {
        element.data.glyphs = kinds.map((kind) => glyphImage(kind, glyphColors[kind] || '#64748b'));
        element.data.glyphKinds = kinds;
      }
    }
    if (rules.length) applyNodeFormat(element, formatFor(rules, 'node', id, node, formatCtx, lockedStyles('node', node)), iconMode);
    const position = store.getPosition(id);
    return position ? { ...element, position } : element;
  });
  const edgeEntries = view.edgeIds.map((key) => [key, store.getEdge(key)]);
  const widths = edgeWidthsFor(edgeEntries, edgeWeight, (id) => store.getNode(id));
  const bundles = aggregation?.on
    ? aggregateLinks(edgeEntries, aggregation)
    : edgeBundling ? bundleEdges(edgeEntries, edgeBundleMin) : null;
  const subKey = subTextKey(store.graph(), view, edgeSubText);
  const edges = edgeEntries.filter(([key]) => !bundles?.hidden.has(key)).map(([key, edge]) => {
    const element = toCyEdge(key, edge, {
      isCdr,
      sub: subTextOf(edge, subKey),
      width: widths ? widths.get(key) : null,
      title: showTitles
        ? edgeTitle(edge, store.getNode(edge.from), store.getNode(edge.to), { isCdr, semanticTooltip: resolveEdgeStyle(edge, { isCdr }).tooltip })
        : '',
    });
    // Rules after the edits (which they leave alone), before the bundling
    // and the markers.
    if (rules.length) applyEdgeFormat(element, formatFor(rules, 'edge', key, edge, formatCtx, lockedStyles('edge', edge)));
    // Bundled after the weights and edits, before the markers (production
    // order in renderVisibleGraphBatch).
    const bundle = bundles?.primary.get(key);
    if (bundle) {
      Object.assign(element.data, bundle, aggregation?.on ? {} : { bundled: 1 });
      // One line for several links: no single link's sub text.
      delete element.data.sub;
    }
    // vis curvedCW: bowed by `roundness` of its length, clockwise.
    if (element.data.curve) {
      const a = store.getPosition(edge.from);
      const b = store.getPosition(edge.to);
      const length = a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
      element.data.curveDistance = Math.round(element.data.curve * length) || 20;
    }
    const marker = markerFor(markers, 'edges', key);
    if (marker) {
      element.data.marker = marker;
      element.data.color = MARKER_STYLES[marker].edge;
      element.data.width = Math.max(element.data.width, MARKER_STYLES[marker].edgeWidth);
    }
    return element;
  });
  return { nodes, edges };
};

// Bezier edges keep parallel edges apart and draw arrows correctly; above
// the canvas comfort limit straight edges are used for speed (parallel edges
// then overlap, which only matters when zoomed in on large views).
export const edgeCurveFor = (visibleCount) => (visibleCount > GRAPH_LIMITS.CANVAS_FAST_ABOVE ? 'straight' : 'bezier');

// vis-network keeps node borders at a constant on-screen width
// (borderWidth / view.scale: 1.3 px, 2 px selected, never wider than the
// node) and edges at least 0.3 px on screen (max(width, 0.3 / scale)). That
// is why production nodes stay crisp black rings when zoomed out; widths
// here follow the current zoom the same way.
export const NODE_BORDER_PX = 1.3;
export const NODE_BORDER_SELECTED_PX = 2;
export const EDGE_MIN_PX = 0.3;
export const zoomedWidths = (zoom = 1) => {
  const scale = zoom > 0 ? zoom : 1;
  return {
    border: (ele) => Math.min(ele.data('diameter') || 30, NODE_BORDER_PX / scale),
    borderSelected: (ele) => Math.min(ele.data('diameter') || 30, NODE_BORDER_SELECTED_PX / scale),
    edge: (ele) => Math.max(ele.data('width') || 1, EDGE_MIN_PX / scale),
    marker: (ele) => Math.min(ele.data('diameter') || 30, (MARKER_STYLES[ele.data('marker')]?.borderPx || NODE_BORDER_PX) / scale),
  };
};

// `theme` holds resolved colours (see readGraphTheme in GraphCanvas).
export const buildStylesheet = (theme, { curve = 'bezier', zoom = 1 } = {}) => {
  const widths = zoomedWidths(zoom);
  // Node badge layers for the current zoom (the icon, if any, comes first).
  const badgeLayers = (ele, iconValue, badgeValue) => {
    const boxes = glyphLayout(ele.data('diameter') || 30, ele.data('glyphs').length, zoom);
    return [...(ele.data('image') ? [iconValue] : []), ...boxes.map(badgeValue)];
  };
  return [
  {
    // Core: no grey fills from Cytoscape's defaults (texture background,
    // press highlight, selection box) — theme colours instead.
    selector: 'core',
    style: {
      'outside-texture-bg-opacity': 0,
      'active-bg-color': theme.selected,
      'active-bg-opacity': 0.12,
      'active-bg-size': 24,
      'selection-box-color': theme.selected,
      'selection-box-opacity': 0.12,
      'selection-box-border-color': theme.selected,
      'selection-box-border-width': 1,
    },
  },
  {
    selector: 'node',
    style: {
      shape: 'data(shape)',
      width: 'data(diameter)',
      height: 'data(diameter)',
      'background-color': theme.nodeFill,
      'background-opacity': theme.nodeFillOpacity,
      'border-width': widths.border,
      'border-color': theme.nodeBorder,
      label: 'data(label)',
      color: theme.label,
      'font-size': 16,
      'text-valign': 'bottom',
      'text-margin-y': 5,
      'min-zoomed-font-size': 7,
    },
  },
  { selector: 'node[fill]', style: { 'background-color': 'data(fill)', 'background-opacity': 1 } },
  { selector: 'node[border]', style: { 'border-color': 'data(border)' } },
  {
    selector: 'node[image]',
    style: {
      'background-image': 'data(image)',
      'background-fit': 'none',
      'background-width': 'data(imageSize)',
      'background-height': 'data(imageSize)',
      'background-clip': 'node',
      'background-image-containment': 'inside',
    },
  },
  // vis "image" shape: the icon alone, no circle.
  { selector: 'node[imageOnly]', style: { 'background-opacity': 0, 'border-width': 0 } },
  // Node badges (G3.6): the icon (if any) as the first layer, then one
  // layer per badge, placed in the top-right corner, drawn over the edge.
  {
    selector: 'node[glyphs]',
    style: {
      'background-image': (ele) => [...(ele.data('image') ? [ele.data('image')] : []), ...ele.data('glyphs')],
      'background-fit': (ele) => badgeLayers(ele, 'none', () => 'none'),
      'background-width': (ele) => badgeLayers(ele, ele.data('imageSize'), (box) => `${box.size}px`),
      'background-height': (ele) => badgeLayers(ele, ele.data('imageSize'), (box) => `${box.size}px`),
      'background-position-x': (ele) => badgeLayers(ele, '50%', (box) => `${box.x}px`),
      'background-position-y': (ele) => badgeLayers(ele, '50%', (box) => `${box.y}px`),
      'background-clip': (ele) => badgeLayers(ele, 'node', () => 'none'),
      'background-image-containment': (ele) => badgeLayers(ele, 'inside', () => 'over'),
      'background-image-opacity': (ele) => badgeLayers(ele, 1, (box) => (box.visible ? 1 : 0)),
      'background-image-smoothing': (ele) => badgeLayers(ele, 'yes', () => 'yes'),
    },
  },
  // Node fonts (annotations: production font size / face / colour).
  { selector: 'node[fontSize]', style: { 'font-size': 'data(fontSize)' } },
  { selector: 'node[fontFamily]', style: { 'font-family': 'data(fontFamily)' } },
  { selector: 'node[fontColor]', style: { color: 'data(fontColor)' } },
  { selector: 'node[borderPx]', style: { 'border-width': (ele) => ele.data('borderPx') / (zoom > 0 ? zoom : 1) } },
  // vis "text": the label alone, at the node's place.
  {
    selector: 'node[textOnly]',
    style: { 'background-opacity': 0, 'border-width': 0, 'text-valign': 'center', 'text-halign': 'center', 'text-margin-y': 0, 'text-wrap': 'wrap', width: 'data(textWidth)', height: 'data(textHeight)' },
  },
  // vis "box": the label inside, the box sized to it.
  {
    selector: 'node[boxed]',
    style: { width: 'data(boxWidth)', height: 'data(boxHeight)', 'text-valign': 'center', 'text-halign': 'center', 'text-margin-y': 0, 'text-wrap': 'wrap' },
  },
  // An event frame with a type (lib/graphAnnotations.js): a pill in the
  // colour of the type's group, the type's picture at its left and its
  // title after it, both in the canvas's colour.
  {
    selector: 'node[eventType]',
    style: {
      shape: 'round-rectangle',
      'corner-radius': (ele) => ele.data('boxHeight') / 2,
      'background-color': (ele) => ele.data('eventColour') || theme[eventColourName(ele.data('eventGroup'))] || theme.timelineEvent || theme.nodeBorder,
      'background-opacity': 1,
      'border-width': 0,
      color: theme.canvas || theme.label,
      'font-weight': 600,
      'background-image': (ele) => eventIconDataUri(ele.data('eventType'), theme.canvas || '#ffffff'),
      'background-fit': 'none',
      'background-width': EVENT_PILL.ICON,
      'background-height': EVENT_PILL.ICON,
      'background-position-x': EVENT_PILL.PAD / 2 + 2,
      'background-position-y': '50%',
      'background-clip': 'none',
      'text-margin-x': (EVENT_PILL.ICON + 2) / 2,
    },
  },
  // Shapes and images (lib/graphAreas.js): nodes of their own size, behind
  // the entities and links or over them, in their order among themselves.
  // Cytoscape only holds them (to select, drag and measure): they are drawn
  // by lib/graphAreaDrawing.js, sharp at any size in either drawing mode.
  {
    selector: 'node[area]',
    style: { width: 'data(areaWidth)', height: 'data(areaHeight)', 'background-opacity': 0, 'border-width': 0, 'z-index': 'data(z)' },
  },
  { selector: 'node[area][layer = "back"]', style: { 'z-compound-depth': 'bottom' } },
  { selector: 'node[area][layer = "front"]', style: { 'z-compound-depth': 'top' } },
  { selector: 'node[visualGroupHidden]', style: { display: 'none' } },
  {
    selector: 'edge',
    style: {
      'curve-style': curve,
      width: widths.edge,
      'line-color': theme.edge,
      'line-style': 'data(lineStyle)',
      'line-dash-pattern': 'data(dashPattern)',
      'target-arrow-shape': 'data(arrow)',
      'target-arrow-color': theme.edge,
      'arrow-scale': 0.8,
    },
  },
  { selector: 'edge[color]', style: { 'line-color': 'data(color)', 'target-arrow-color': 'data(color)' } },
  // Conditional formatting: hidden by a rule (a hidden node takes its links).
  { selector: 'node[ruleHidden], edge[ruleHidden]', style: { display: 'none' } },
  // Link aggregation: combined links both ways get an arrow at each end.
  {
    selector: 'edge[bothWays]',
    style: { 'source-arrow-shape': 'triangle', 'source-arrow-color': (ele) => ele.data('color') || theme.edge },
  },
  // Theme lines (vis smooth curvedCW).
  {
    selector: 'edge[curveDistance]',
    style: { 'curve-style': 'unbundled-bezier', 'control-point-distances': 'data(curveDistance)', 'control-point-weights': 0.5 },
  },
  {
    selector: 'edge[routeWeights]',
    style: { 'curve-style': 'segments', 'edge-distances': 'node-position', 'segment-distances': 'data(routeDistances)', 'segment-weights': 'data(routeWeights)' },
  },
  // The timeline chart (lib/graphTimelineChart.js): a link with a place
  // along time (`tlx`, from its ends, which sit at the left of their lines)
  // is drawn straight from its sender's line to its receiver's, there.
  // An entity with no link on the chart, when those are left out.
  { selector: 'node[tlIdle]', style: { display: 'none' } },
  {
    selector: 'edge[tlx]',
    style: {
      'curve-style': 'straight',
      'source-endpoint': (ele) => `${ele.data('tlx')}px 0px`,
      'target-endpoint': (ele) => `${ele.data('tlx')}px 0px`,
    },
  },
  // Edge labels: vis font size 10 along the edge's middle, not drawn below
  // 5 px on screen (vis drawThreshold). Thin and slightly faded, without
  // production's stroke, which drew heavy here (analyst decision 2026-11-15).
  {
    selector: 'edge[label]',
    style: {
      label: 'data(label)',
      'font-size': 10,
      'font-weight': 300,
      color: theme.label,
      'text-opacity': 0.8,
      'min-zoomed-font-size': 5,
      // On a small plate, ringed faintly (owner, 2026-12-08): readable over
      // lines and entities, told apart from its neighbours, and a click on
      // it picks the link (and a double-click edits it).
      'text-background-color': theme.linkLabelBg || theme.canvas || '#ffffff',
      'text-background-opacity': theme.linkLabelBgOpacity ?? 0.92,
      'text-background-shape': 'round-rectangle',
      'text-background-padding': 2,
      'text-border-color': theme.linkLabelBorder || theme.edge || '#94a3b8',
      'text-border-opacity': theme.linkLabelBorderOpacity ?? 0.55,
      'text-border-width': 0.6,
      'text-events': 'yes',
    },
  },
  // Link aggregation: the count label a little bolder (after edge[label]).
  { selector: 'edge[aggregated]', style: { 'font-weight': 600, 'text-opacity': 1 } },
  // Marker overlays (MARKER_STYLES); the glow stands in for vis's shadow.
  {
    selector: 'node[marker]',
    style: { 'border-width': widths.marker, 'underlay-opacity': 0.3, 'underlay-padding': 5, 'underlay-shape': 'ellipse' },
  },
  ...Object.entries(MARKER_STYLES).map(([kind, marker]) => ({
    selector: `node[marker = "${kind}"]`,
    style: {
      'border-color': marker.border,
      'underlay-color': marker.glow,
      ...(marker.fill ? { 'background-color': marker.fill, 'background-opacity': 1 } : {}),
    },
  })),
  // Flagged labels, notes, event frames and documents (owner, 2026-12-08):
  // the flag fits each, not an entity's thick ring and round glow. A note
  // or an event pill: a thin ring and a glow of its own outline; words
  // alone (a label, a text entity): the words in the flag's colour, no box;
  // a shape or an image: its own outline (lib/graphAreaDrawing.js).
  {
    selector: 'node[marker][annotation]',
    style: { 'border-width': widths.border, 'underlay-padding': 3, 'underlay-shape': 'round-rectangle', 'underlay-corner-radius': 4 },
  },
  { selector: 'node[marker][eventType]', style: { 'underlay-corner-radius': (ele) => ele.data('boxHeight') / 2 + 3 } },
  { selector: 'node[marker][textOnly]', style: { 'border-width': 0, 'underlay-opacity': 0 } },
  ...Object.entries(MARKER_STYLES).map(([kind, marker]) => ({ selector: `node[marker = "${kind}"][textOnly]`, style: { color: marker.border } })),
  { selector: 'node[marker][area]', style: { 'border-width': 0, 'underlay-opacity': 0 } },
  { selector: 'node[marker][imageOnly]', style: { 'background-opacity': 0, 'border-width': 0 } },
  { selector: 'node:selected', style: { 'border-width': widths.borderSelected, 'border-color': theme.selected } },
  { selector: 'node[area]:selected', style: { 'border-width': 0 } },
  // A selected text label shows in the selection colour (it has no border).
  { selector: 'node[textOnly]:selected', style: { 'border-width': 0, color: theme.selected } },
  { selector: 'edge:selected', style: { 'line-color': theme.selected, 'target-arrow-color': theme.selected } },
  // A link's own plate (Customize ▸ Link), or none.
  { selector: 'edge[label][plateFill]', style: { 'text-background-color': 'data(plateFill)', 'text-background-opacity': 1, 'text-border-color': 'data(plateRing)', 'text-border-opacity': 1 } },
  { selector: 'edge[label][plateNone]', style: { 'text-background-opacity': 0, 'text-border-opacity': 0 } },
  { selector: 'edge[labelColor]', style: { color: 'data(labelColor)', 'text-opacity': 1 } },
  // A selected link's label: its plate ringed in the selection colour.
  { selector: 'edge[label]:selected', style: { 'text-border-color': theme.selected, 'text-border-opacity': 1, 'text-border-width': 1 } },
  ];
};
