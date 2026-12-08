// The Graph canvas's theme, read from the CSS (shared by the on-screen
// canvas and the offscreen report snapshot).

// Theme tokens -> concrete colours (Cytoscape cannot read CSS variables or
// color-mix()). A probe element resolves each token through the cascade.
export const THEME_TOKENS = {
  nodeFill: '--graph-node-fill',
  nodeBorder: '--graph-node-border',
  label: '--graph-label',
  edge: '--graph-edge',
  selected: '--graph-selected',
  // Link sub text (lib/edgeSubText.js).
  subText: '--graph-link-subtext',
  // Link labels' plate and its ring.
  linkLabelBg: '--graph-link-label-bg',
  linkLabelBorder: '--graph-link-label-border',
  // Shapes without colours of their own (lib/graphAreas.js).
  areaFill: '--graph-area-fill',
  areaBorder: '--graph-area-border',
  areaTitle: '--graph-area-title',
  // Geo location halo (lib/graphGeo.js).
  geoLand: '--graph-geo-land',
  geoWater: '--graph-geo-water',
  geoBorder: '--graph-geo-border',
  geoText: '--graph-geo-text',
  geoRoad: '--graph-geo-road',
  geoRoadMajor: '--graph-geo-road-major',
  geoRiver: '--graph-geo-river',
  // The timeline chart (lib/graphTimelineChart.js).
  timelineLine: '--graph-timeline-line',
  timelineTick: '--graph-timeline-tick',
  timelineText: '--graph-timeline-text',
  timelineBand: '--graph-timeline-band',
  timelineGuide: '--graph-timeline-guide',
  timelineGuideText: '--graph-timeline-guide-text',
  // The event frames, by the group of their type (lib/graphAnnotations.js EVENT_GROUPS).
  timelineEvent: '--graph-timeline-event',
  timelineEventCommunication: '--graph-timeline-event-communication',
  timelineEventMoney: '--graph-timeline-event-money',
  timelineEventMovement: '--graph-timeline-event-movement',
  timelineEventEnforcement: '--graph-timeline-event-enforcement',
  timelineEventRecords: '--graph-timeline-event-records',
  // The canvas's own colour (what is drawn on it is ringed with it).
  canvas: '--graph-canvas-bg',
  // Node badge colours (G3.6).
  glyphAlert: '--graph-alert-high',
  glyphPinned: '--graph-pinned',
  glyphFlag: '--graph-node-flag',
  glyphNote: '--graph-muted-text',
  glyphGroup: '--graph-group',
  glyphMerged: '--graph-merged',
};

// A colour as rgb() / rgba(): the browser gives a color-mix() back as
// "color(srgb …)", which Cytoscape does not read. Painted on one pixel and
// read back; left as it is where there is no canvas to paint on.
let pixel = null;
const plainColour = (colour) => {
  if (!colour || /^(rgb|#)/i.test(colour)) return colour;
  try {
    if (pixel === null) pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true }) || false;
    if (!pixel) return colour;
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = colour;
    pixel.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
    return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round(a / 2.55) / 100})`;
  } catch {
    return colour;
  }
};

export const readGraphTheme = (container) => {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  container.appendChild(probe);
  const theme = {};
  Object.entries(THEME_TOKENS).forEach(([name, cssVar]) => {
    probe.style.color = `var(${cssVar})`;
    theme[name] = plainColour(getComputedStyle(probe).color) || '#555555';
  });
  // Light or dark from the canvas background itself, so custom themes work:
  // dark canvases get production's white icons.
  probe.style.color = 'var(--graph-canvas-bg)';
  const rgb = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(getComputedStyle(probe).color);
  theme.mode = rgb && (Number(rgb[1]) * 299 + Number(rgb[2]) * 587 + Number(rgb[3]) * 114) / 1000 < 128 ? 'dark' : 'light';
  const number = (name, fallback) => {
    const value = parseFloat(getComputedStyle(container).getPropertyValue(name));
    return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
  };
  theme.linkLabelBgOpacity = number('--graph-link-label-bg-opacity', 0.92);
  theme.linkLabelBorderOpacity = number('--graph-link-label-border-opacity', 0.55);
  const subTextGap = parseFloat(getComputedStyle(container).getPropertyValue('--graph-link-subtext-gap'));
  theme.subTextGap = Number.isFinite(subTextGap) ? Math.max(0, subTextGap) : undefined;
  theme.subTextSize = parseFloat(getComputedStyle(container).getPropertyValue('--graph-link-subtext-size')) || 8;
  theme.geoRadius = parseFloat(getComputedStyle(container).getPropertyValue('--graph-geo-halo-radius')) || 170;
  const geoOpacity = parseFloat(getComputedStyle(container).getPropertyValue('--graph-geo-halo-opacity'));
  theme.geoOpacity = Number.isFinite(geoOpacity) ? Math.max(0, Math.min(1, geoOpacity)) : 0.45;
  const geoFade = parseFloat(getComputedStyle(container).getPropertyValue('--graph-geo-halo-fade'));
  theme.geoFade = Number.isFinite(geoFade) ? Math.max(0, geoFade) : 260;
  const timelineSelected = parseFloat(getComputedStyle(container).getPropertyValue('--graph-timeline-selected-opacity'));
  theme.timelineSelectedOpacity = Number.isFinite(timelineSelected) ? Math.max(0, Math.min(1, timelineSelected)) : 1;
  probe.remove();
  // A transparent fill keeps production's hollow nodes.
  const alpha = /rgba?\([^)]*,\s*([\d.]+)\)/.exec(theme.nodeFill)?.[1];
  theme.nodeFillOpacity = alpha === undefined ? 1 : Number(alpha);
  return theme;
};

// The canvas background colour (for snapshots).
export const readCanvasBackground = (container) => {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  container.appendChild(probe);
  probe.style.color = 'var(--graph-canvas-bg)';
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color && color !== 'rgba(0, 0, 0, 0)' ? color : '#ffffff';
};

// A node added from the canvas (production getDefaultGraphNodeColor): hollow,
// with the theme's added-node borders.
export const readAddedNodeColor = (container = document.body) => {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  container.appendChild(probe);
  const read = (cssVar, fallback) => {
    probe.style.color = `var(${cssVar})`;
    return getComputedStyle(probe).color || fallback;
  };
  const border = read('--graph-added-node-border', '#777777');
  const hover = read('--graph-added-node-border-hover', '#555555');
  const highlight = read('--graph-added-node-border-highlight', '#333333');
  probe.remove();
  const clear = 'rgba(0,0,0,0)';
  return { background: clear, border, highlight: { background: clear, border: highlight }, hover: { background: clear, border: hover } };
};
