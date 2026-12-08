// The timeline chart (owner, 2026-12-07; after i2 Analyst's Notebook's
// timeline charts; not in production). A layout of the Graph window: each
// entity sits at the left of a horizontal line of its own, time runs to the
// right, and each dated link is drawn at its date, from its sender's line to
// its receiver's. The same entities and links as in any other layout:
// selecting, Customize, labels, shapes and pictures work as they do there.
//
// The date is the property the timeline bar under the canvas uses
// (lib/graphTimeline.js), and the chart stretches over the period chosen on
// that bar. Links with no date are gathered past the right end. The
// entities' places in the other layouts are not touched: they are back when
// the layout is changed again.

import { EVENT_TYPE_ICONS, eventColourName, eventOwnColour, eventStatusOf, eventTypeOf } from './graphAnnotations.js';
import { GRID_SPACING } from './graphGrid.js';
import { DATE_NAME, chooseUnit, bucketStart, formatBucket, nextBucket, parseTimelineDate, timelineItems, timelineKeys } from './graphTimeline.js';

// Graph units. The lines, the start of time and the marks of the scale fall
// on the grid's lines (lib/graphGrid.js, in graph units) where they can, so
// the grid and the chart do not draw two sets of lines beside each other.
export const TIMELINE_CHART = Object.freeze({
  ROW: 2 * GRID_SPACING, // between two entities' lines
  LEFT: 200, // from the entities to where time begins
  PER_EVENT: 34, // width given to the chart for each dated link
  MIN_WIDTH: 900,
  MAX_WIDTH: 24000,
  GAP: 10, // two links on one line are never nearer than this
  UNDATED_GAP: 160, // from the end of time to the undated links
  UNDATED_STEP: 14,
  MAX_TICKS: 400,
  OUTSIDE: GRID_SPACING, // an entity's own date before or after the chart's time: this far off its ends
  FRAME_ABOVE: 3 * GRID_SPACING, // an event frame sits this far above the first line
  FRAME_LANE: GRID_SPACING, // and one this much higher when another is near
  FRAME_APART: 4 * GRID_SPACING, // "near": closer along time than this
  MAX_MARKS_ALL: 12, // with every date shown
  MAX_LINK_DATES: 3, // a link's other dates drawn, at most (every date shown)
  MAX_MARKS: 3, // an entity's own dates drawn on its line, at most
  EVEN_STEP: GRID_SPACING, // even spacing: the room each link (or moment) gets
});

// How the links are set along the chart: by their true distance in time, or
// in their order with the same room each (i2's "ordered"), so a busy day is
// not a pile and an empty month is not a gap.
export const TIMELINE_SPACINGS = Object.freeze(['time', 'even']);
export const TIMELINE_SPACING_LABELS = Object.freeze({ time: 'By time (true distance)', even: 'Even (same room for each link)' });

const EVEN_UNIT_MS = Object.freeze({ hour: 3600e3, day: 86400e3, week: 7 * 86400e3 });

// What an entity's own date says, from its property's name: when it began
// (opened, registered, created…), when it ended (closed, expired…), a birth,
// or simply a date. Each is drawn with a shape of its own.
export const MARK_KINDS = Object.freeze(['start', 'end', 'birth', 'date']);
const MARK_NAMES = [
  ['birth', /(birth|born|dob)/i],
  ['end', /(clos|end|expir|terminat|dissol|cancel|until|death|died|deceas|revok|suspend)/i],
  ['start', /(open|start|creat|regist|incorporat|establish|issu|join|begin|found|onboard|since)/i],
];
export const markKindOf = (name) => MARK_NAMES.find(([, pattern]) => pattern.test(name))?.[0] || 'date';
// "opened_date" -> "Opened", "dateOfBirth" -> "Of birth": the property's
// name without the word that only says it is a date.
export const markLabelOf = (name) => {
  const words = String(name)
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .split(/[\s_\-.]+/)
    .filter((word) => word && !/^(date|datetime|time|timestamp|at|on|dt)$/i.test(word));
  const text = (words.length ? words.join(' ') : String(name)).toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// The entities of the graph an event frame involves, as a Set of their ids;
// null when it names none (a name written by hand is no entity): it then
// concerns every line.
const involvedOf = (graph, names) => {
  const known = (Array.isArray(names) ? names : []).map(String).filter((id) => graph.hasNode(id));
  return known.length ? new Set(known) : null;
};

// A link's moment in words: the day, and the time when it has one.
export const formatEventDate = (ms) => {
  const date = new Date(ms);
  const day = date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  if (!date.getHours() && !date.getMinutes() && !date.getSeconds()) return day;
  return `${day}, ${date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
};

// The date property a chart is drawn by: the one asked for when the view
// has it, else the first the view offers ('' when it has no dates).
export const timelineKeyOf = (graph, view, wanted = '') => {
  const keys = timelineKeys(graph, view);
  return wanted && keys.some((entry) => entry.key === wanted) ? wanted : keys[0]?.key || '';
};

// Where everything goes.
//   view: what is shown (after the timeline bar's period);
//   key: the date property; from / to: the period chosen on the bar (ms,
//   null: from the first shown link to the last);
//   orderView: the view the lines are ordered by (every period of it: an
//   entity keeps its place among the others when the period changes);
//   isEntity(id): false for what gets no line (shapes, images, notes);
//   spacing: 'time' | 'even' (TIMELINE_SPACINGS);
//   order: entity ids in the order the analyst put their lines (those not
//   named follow, by when they are first seen);
//   hideIdle: entities with no link on the chart get no line;
//   everyDate: the links' other dates are drawn too, and all of an entity's.
// -> {
//   signature,                       changes when the chart must be fitted again
//   rows: [{ id, y }],               the lines, top to bottom
//   positions: { id: { x: 0, y } },  the entities
//   events: Map(edgeKey -> x),       the links' places along time (undated too)
//   dates: Map(edgeKey -> ms),       the dated links' moments
//   marks: [{ id, x, ms, key, kind }],  the entities' own dates, on their lines (kind: MARK_KINDS)
//   idle: Set(id),                   the entities left out (hideIdle)
//   linkDates: [{ edgeKey, id, x, eventX, ms, key }],  the links' other dates, on
//                                    their sender's line (everyDate)
//   frames: [{ id, x, ms, endMs, endX, label, types, status, only, lane }],  the dated
//                                    event frames (endMs / endX: null unless it lasts;
//                                    only: Set of the entity ids it involves, null: all)
//   framePlaces: { id: { x, y } },   where each sits: above the lines, at its date
//   axis: { x0, x1, min, max, unit, ticks: [{ x, label }], undated: { x0, x1 } | null, end }
// }
export const timelineChartPlan = (graph, view, { key = '', from = null, to = null, orderView = view, isEntity = () => true, spacing = 'time', order = [], hideIdle = false, everyDate = false } = {}) => {
  const C = TIMELINE_CHART;
  // When each entity is first seen, over every period: its own date or its
  // earliest link's.
  const all = timelineItems(graph, orderView, key);
  const firstSeen = new Map(all.nodes);
  all.edges.forEach((ms, edgeKey) => {
    [graph.source(edgeKey), graph.target(edgeKey)].forEach((id) => {
      if (!firstSeen.has(id) || ms < firstSeen.get(id)) firstSeen.set(id, ms);
    });
  });
  const entities = new Set(view.nodeIds.filter((id) => isEntity(id)));

  // The links shown, by date.
  const shown = timelineItems(graph, view, key).edges;
  const dated = [];
  const undated = [];
  const busy = new Set();
  view.edgeIds.forEach((edgeKey) => {
    const source = graph.source(edgeKey);
    const target = graph.target(edgeKey);
    // A link to itself, or to what has no line, stays as it is drawn.
    if (source === target || !entities.has(source) || !entities.has(target)) return;
    busy.add(source);
    busy.add(target);
    if (shown.has(edgeKey)) dated.push({ edgeKey, ms: shown.get(edgeKey), source, target });
    else undated.push(edgeKey);
  });
  dated.sort((a, b) => a.ms - b.ms);

  // The lines: as the analyst ordered them, then by when first seen.
  const idle = new Set(hideIdle ? [...entities].filter((id) => !busy.has(id)) : []);
  const rank = new Map(order.map((id, index) => [String(id), index]));
  const rows = view.nodeIds
    .filter((id) => entities.has(id) && !idle.has(id))
    .map((id, index) => ({ id, index, rank: rank.has(String(id)) ? rank.get(String(id)) : Infinity, first: firstSeen.has(id) ? firstSeen.get(id) : Infinity }))
    .sort((a, b) => (a.rank === b.rank ? 0 : a.rank - b.rank) || a.first - b.first || a.index - b.index)
    .map(({ id }, index) => ({ id, y: index * C.ROW }));
  const positions = {};
  rows.forEach((row) => {
    positions[row.id] = { x: 0, y: row.y };
  });

  let min = from;
  let max = to;
  if (dated.length) {
    if (min == null) min = dated[0].ms;
    if (max == null) max = dated[dated.length - 1].ms;
  }
  const even = spacing === 'even';
  // Evenly spaced, the chart runs from the first shown link to the last.
  if (even && dated.length) {
    min = dated[0].ms;
    max = dated[dated.length - 1].ms;
  }
  const timed = min != null && max != null;
  const events = new Map();
  const dates = new Map(dated.map((entry) => [entry.edgeKey, entry.ms]));
  const ticks = [];
  const unit = timed ? chooseUnit(min, max) : 'day';
  let width = 0;
  let end = C.LEFT;
  // Where a moment that is no link's falls (an entity's own date).
  let placeOf = () => null;

  if (even) {
    // Each moment takes the next step; links of one moment share it unless
    // they meet on a line. A mark of the scale where a new day (hour,
    // month…) begins.
    let slot = -1;
    let slotMs = null;
    let slotRows = new Set();
    let bucket = null;
    dated.forEach(({ edgeKey, ms, source, target }) => {
      if (ms !== slotMs || slotRows.has(source) || slotRows.has(target)) {
        slot += 1;
        slotMs = ms;
        slotRows = new Set();
        const start = bucketStart(ms, unit);
        if (start !== bucket) {
          bucket = start;
          ticks.push({ x: C.LEFT + slot * C.EVEN_STEP, label: formatBucket(start, unit) });
        }
      }
      slotRows.add(source);
      slotRows.add(target);
      events.set(edgeKey, C.LEFT + (slot + 0.5) * C.EVEN_STEP);
    });
    width = (slot + 1) * C.EVEN_STEP;
    end = C.LEFT + width;
    // Between the steps of the moments before it and after it.
    const moments = [...new Set(dated.map((entry) => entry.ms))];
    const stepOf = new Map();
    dated.forEach(({ edgeKey, ms }) => {
      if (!stepOf.has(ms)) stepOf.set(ms, events.get(edgeKey) - C.EVEN_STEP / 2);
    });
    placeOf = (ms) => {
      const next = moments.find((moment) => moment >= ms);
      return next === undefined ? end : stepOf.get(next);
    };
  } else {
    width = timed ? Math.min(C.MAX_WIDTH, Math.max(C.MIN_WIDTH, dated.length * C.PER_EVENT)) : 0;
    // Hours, days and weeks are all as long as each other: time starts at
    // the first mark and each takes a whole number of grid cells, so every
    // mark is on a grid line. Months, quarters and years are not.
    const each = EVEN_UNIT_MS[unit];
    const origin = timed && each ? bucketStart(min, unit) : min;
    const span = timed ? Math.max(1, max - origin) : 1;
    if (timed && each && span >= each) {
      const cells = Math.max(1, Math.round(width / (span / each) / GRID_SPACING));
      const aligned = cells * GRID_SPACING * (span / each);
      if (aligned <= C.MAX_WIDTH) width = aligned;
    }
    const xOf = (ms) => C.LEFT + (Math.min(Math.max(ms, min), max) - origin) / span * width;
    // Two links on a line at the same moment are set side by side.
    const lastOn = new Map();
    end = C.LEFT + width;
    dated.forEach(({ edgeKey, ms, source, target }) => {
      let x = xOf(ms);
      const taken = Math.max(lastOn.get(source) ?? -Infinity, lastOn.get(target) ?? -Infinity);
      if (x - taken < C.GAP) x = taken + C.GAP;
      lastOn.set(source, x);
      lastOn.set(target, x);
      events.set(edgeKey, x);
      if (x > end) end = x;
    });
    placeOf = (ms) => C.LEFT + (ms - origin) / span * width;
    // The scale: a mark at the start of each hour, day, week, month or
    // year, as the period is long.
    if (timed) {
      for (let start = bucketStart(min, unit); start <= max && ticks.length < C.MAX_TICKS; start = nextBucket(start, unit)) {
        if (start >= min) ticks.push({ x: xOf(start), label: formatBucket(start, unit) });
      }
    }
  }
  const undatedFrom = end + C.UNDATED_GAP;
  undated.forEach((edgeKey, index) => events.set(edgeKey, undatedFrom + index * C.UNDATED_STEP));
  const undatedZone = undated.length ? { x0: undatedFrom, x1: undatedFrom + (undated.length - 1) * C.UNDATED_STEP } : null;

  // The entities' own dates (opened, registered, born…): marks on their
  // lines; one before or after the chart's time sits just off its end.
  const xAt = (ms) => (ms < min ? C.LEFT - C.OUTSIDE : ms > max ? end + C.OUTSIDE : placeOf(ms));
  const marks = [];
  if (timed) {
    rows.forEach((row) => {
      const attributes = graph.getNodeAttributes(row.id) || {};
      let count = 0;
      Object.keys(attributes).forEach((name) => {
        if (count >= (everyDate ? C.MAX_MARKS_ALL : C.MAX_MARKS) || !DATE_NAME.test(name)) return;
        const ms = parseTimelineDate(attributes[name], { numeric: true });
        if (ms == null) return;
        count += 1;
        marks.push({ id: row.id, x: xAt(ms), ms, key: name, kind: markKindOf(name) });
      });
    });
  }

  // Every date shown: a link's dates other than the one it is placed by
  // (a value date beside a transaction date), on its sender's line.
  const linkDates = [];
  if (everyDate && timed) {
    dated.forEach(({ edgeKey, ms: placed, source }) => {
      const attributes = graph.getEdgeAttributes(edgeKey) || {};
      let count = 0;
      Object.keys(attributes).forEach((name) => {
        if (count >= C.MAX_LINK_DATES || name === key || !DATE_NAME.test(name)) return;
        const ms = parseTimelineDate(attributes[name], { numeric: true });
        if (ms == null || ms === placed) return;
        count += 1;
        linkDates.push({ edgeKey, id: source, x: xAt(ms), eventX: events.get(edgeKey), ms, key: name });
      });
    });
  }

  // The event frames that have a date (Add ▸ Event Frame): each above the
  // lines at its date, a marker running down through every line from it.
  // Two that are near along time sit at different heights.
  const frames = [];
  const framePlaces = {};
  if (timed) {
    const lanes = [];
    view.nodeIds
      .map((id) => ({ id, attributes: graph.getNodeAttributes(id) || {} }))
      .filter(({ attributes }) => attributes.annotationType === 'event_frame')
      .map(({ id, attributes }) => ({
        id,
        ms: parseTimelineDate(attributes.eventDateTime),
        endMs: parseTimelineDate(attributes.eventEndDateTime),
        label: String(attributes.label || '').trim(),
        types: Array.isArray(attributes.eventTypes) ? attributes.eventTypes.map(String) : [],
        status: eventStatusOf(attributes),
        // A colour of its own, instead of its group's.
        colour: eventOwnColour(attributes),
        // The entities of the graph it involves (none: all of them).
        only: involvedOf(graph, attributes.eventEntities),
      }))
      .filter((frame) => frame.ms != null)
      .sort((a, b) => a.ms - b.ms)
      .forEach((frame) => {
        const x = xAt(frame.ms);
        let lane = lanes.findIndex((last) => x - last >= C.FRAME_APART);
        if (lane < 0) lane = lanes.length;
        lanes[lane] = x;
        // One that lasts: to where it ends (an end not after the start is left out).
        const lasts = frame.endMs != null && frame.endMs > frame.ms;
        frames.push({ ...frame, endMs: lasts ? frame.endMs : null, endX: lasts ? xAt(frame.endMs) : null, x, lane });
        framePlaces[frame.id] = { x, y: -C.FRAME_ABOVE - lane * C.FRAME_LANE };
      });
  }

  return {
    signature: [key, min, max, rows.length, dated.length, undated.length, even ? 'even' : 'time', frames.length].join('|'),
    marks,
    linkDates,
    idle,
    frames,
    framePlaces,
    key,
    spacing: even ? 'even' : 'time',
    rows,
    positions,
    events,
    dates,
    axis: { x0: C.LEFT, x1: C.LEFT + width, min, max, unit, ticks, undated: undatedZone, end: undatedZone ? undatedZone.x1 : end },
  };
};

/* ── Drawing ────────────────────────────────────────────────────────── */

const FONT = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const NAME_MAX = 180; // the widest a kept name is drawn (screen pixels)

// Text cut to a width, with "…".
const fitText = (ctx, text, max) => {
  if (ctx.measureText(text).width <= max) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > max) cut = cut.slice(0, -1);
  return `${cut}…`;
};

// A rounded box's path.
const roundedBox = (ctx, x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
};

// An entity's own date, by what it says: a triangle pointing along time
// where it began, a square where it ended, a circle for a birth, a diamond
// for any other date.
const markPath = (ctx, kind, x, y, half) => {
  ctx.beginPath();
  if (kind === 'start') {
    ctx.moveTo(x - half * 0.8, y - half);
    ctx.lineTo(x + half, y);
    ctx.lineTo(x - half * 0.8, y + half);
  } else if (kind === 'end') {
    ctx.rect(x - half * 0.8, y - half * 0.8, half * 1.6, half * 1.6);
  } else if (kind === 'birth') {
    ctx.arc(x, y, half * 0.9, 0, Math.PI * 2);
  } else {
    ctx.moveTo(x, y - half);
    ctx.lineTo(x + half, y);
    ctx.lineTo(x, y + half);
    ctx.lineTo(x - half, y);
  }
  ctx.closePath();
};

// The small picture of an event type (lib/graphAnnotations.js
// EVENT_TYPE_ICONS, the same as in the Event Frame's box), around (cx, cy);
// p: the context's pixels per screen pixel. Not drawn where the browser
// has no Path2D.
const eventIcon = (ctx, type, cx, cy, p) => {
  if (typeof Path2D !== 'function') return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(p, p);
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(EVENT_TYPE_ICONS[type] || EVENT_TYPE_ICONS['']));
  ctx.restore();
};

// An event frame's colour: that of its type's group, else the plain event
// colour.
const eventColour = (theme, types) => theme[eventColourName(eventTypeOf({ eventTypes: types })?.group)] || theme.timelineEvent;

// Draws the chart's own parts.
//   part 'back' (behind the graph): each entity's line, the marks of the
//   scale down the canvas, the entities' own dates and the event frames'
//   markers;
//   part 'front' (over the graph): the entities' names kept at the left edge
//   once the entities are out of sight, the scale along the top with each
//   event frame's flag under it, and the date of the link under the pointer;
//   part 'all': both, for a picture.
//   plan: timelineChartPlan(); rowY(id): where that entity is now (graph
//   units; null when it is not drawn); nameOf(id): its name (for the kept
//   names); toPx: a graph point to the context's pixels; unit: pixels per
//   graph unit; pixel: the context's pixels per screen pixel;
//   clip: { width, height } of the context;
//   hover: { x, y, label } the link under the pointer (graph units: its
//   place along time and its upper line), or null;
//   selected: the same for each selected link (not the one under the pointer);
//   isSelected(id): whether that event frame is selected (its marker is stronger);
//   theme: timelineLine, timelineTick, timelineText, timelineBand,
//   timelineGuide, timelineGuideText, timelineSelectedOpacity (0 to 1),
//   canvas (the canvas's own colour), timelineEvent and timelineEvent<Group>.
export const drawTimelineChart = (ctx, plan, { rowY, nameOf = null, toPx, unit, pixel = 1, clip, hover = null, selected = [], isSelected = () => false, part = 'all', theme = {} }) => {
  const { axis } = plan;
  const band = 22 * pixel;
  const left = toPx({ x: axis.x0, y: 0 }).x;
  const right = toPx({ x: axis.end, y: 0 }).x;
  const back = part !== 'front';
  const front = part !== 'back';
  ctx.save();

  // The marks of the scale that are in sight, with a label where there is
  // room for it.
  const marks = [];
  const labels = [];
  let lastLabel = -Infinity;
  axis.ticks.forEach((tick) => {
    // Not rounded to a pixel: the grid's lines are not either, and a mark
    // a pixel beside its grid line shows as two lines.
    const x = toPx({ x: tick.x, y: 0 }).x;
    if (x < -1 || x > clip.width + 1) return;
    marks.push(x);
    if (x - lastLabel >= 84 * pixel) {
      labels.push({ x, text: tick.label });
      lastLabel = x;
    }
  });

  // The event frames in sight: where each is now, and its colour.
  const frames = (plan.frames || []).map((frame) => ({
    ...frame,
    px: toPx({ x: frame.x, y: 0 }).x,
    endPx: frame.endX == null ? null : toPx({ x: frame.endX, y: 0 }).x,
    y: rowY(frame.id) ?? plan.framePlaces[frame.id].y,
    colour: frame.colour || eventColour(theme, frame.types),
  }));

  if (back) {
    // The marks, down the whole canvas.
    // Each from its place to one pixel right of it, as the grid draws its own.
    ctx.fillStyle = theme.timelineTick;
    marks.forEach((x) => ctx.fillRect(x, band, pixel, clip.height - band));

    // Each entity's line, from the entity to the end of the chart.
    ctx.strokeStyle = theme.timelineLine;
    ctx.lineWidth = Math.max(pixel, 1.2 * unit);
    ctx.beginPath();
    plan.rows.forEach((row) => {
      const at = rowY(row.id);
      if (at == null) return;
      const point = toPx({ x: 0, y: at });
      if (point.y < band - 2 || point.y > clip.height + 2) return;
      const from = Math.max(0, point.x);
      const to = Math.min(clip.width, right + 40 * unit);
      if (to <= from) return;
      // Half a pixel down: on the grid's line, which runs under the place.
      ctx.moveTo(from, point.y + pixel / 2);
      ctx.lineTo(to, point.y + pixel / 2);
    });
    ctx.stroke();

    // The event frames' markers: from each frame down through every line,
    // a soft band with a firm line in it and a bead where it meets a line.
    if (frames.length) {
      const lines = plan.rows.map((row) => ({ id: String(row.id), y: rowY(row.id) })).filter((line) => line.y != null);
      frames.forEach((frame) => {
        // Through every line, or only down to the last of those it involves
        // (none of them shown: a stub above the lines).
        const ys = (frame.only ? lines.filter((line) => frame.only.has(line.id)) : lines).map((line) => line.y);
        const lowest = ys.length
          ? Math.max(...ys) + (frame.only ? TIMELINE_CHART.ROW / 5 : TIMELINE_CHART.ROW / 2)
          : (lines.length ? Math.min(...lines.map((line) => line.y)) : 0) - TIMELINE_CHART.ROW / 2;
        const x = frame.px;
        const top = Math.max(band, toPx({ x: 0, y: frame.y }).y);
        const bottom = Math.min(clip.height, toPx({ x: 0, y: lowest }).y);
        if (bottom <= top) return;
        const strong = isSelected(frame.id);
        ctx.fillStyle = frame.colour;
        // One that lasts: its time shaded, to a thin line where it ends.
        if (frame.endPx != null && frame.endPx > 0 && x < clip.width) {
          const from = Math.max(0, x);
          const to = Math.min(clip.width, frame.endPx);
          ctx.globalAlpha = strong ? 0.16 : 0.08;
          ctx.fillRect(from, top, to - from, bottom - top);
          ctx.globalAlpha = 0.45;
          if (frame.endPx <= clip.width) ctx.fillRect(frame.endPx - pixel / 2, top, pixel, bottom - top);
        }
        if (x < -4 * pixel || x > clip.width + 4 * pixel) {
          ctx.globalAlpha = 1;
          return;
        }
        ctx.globalAlpha = strong ? 0.22 : 0.1;
        ctx.fillRect(x - 3 * pixel, top, 7 * pixel, bottom - top);
        ctx.globalAlpha = strong ? 1 : 0.75;
        // Not confirmed: its line is broken.
        if (frame.status === 'confirmed') ctx.fillRect(x - pixel / 2, top, 2 * pixel, bottom - top);
        else for (let y = top; y < bottom; y += 9 * pixel) ctx.fillRect(x - pixel / 2, y, 2 * pixel, Math.min(5 * pixel, bottom - y));
        ys.forEach((y) => {
          const at = toPx({ x: 0, y }).y;
          if (at < top || at > bottom) return;
          ctx.globalAlpha = 1;
          ctx.fillStyle = theme.canvas;
          ctx.beginPath();
          ctx.arc(x + pixel / 2, at, 4 * pixel, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = frame.colour;
          ctx.beginPath();
          ctx.arc(x + pixel / 2, at, 2.4 * pixel, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      });
    }

    // The links' other dates (every date shown): a short bar on the
    // sender's line at that date, joined to the link by a thin bracket over
    // the line; named when there is room to read it.
    if (plan.linkDates?.length) {
      const rise = 6 * pixel;
      ctx.font = `${9 * pixel}px ${FONT}`;
      ctx.textBaseline = 'bottom';
      ctx.textAlign = 'left';
      plan.linkDates.forEach((date) => {
        const at = rowY(date.id);
        if (at == null) return;
        const point = toPx({ x: date.x, y: at });
        const link = toPx({ x: date.eventX, y: at });
        if (point.y < band || point.y > clip.height + rise) return;
        if (Math.max(point.x, link.x) < 0 || Math.min(point.x, link.x) > clip.width) return;
        ctx.strokeStyle = theme.timelineText;
        ctx.lineWidth = pixel;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(point.x, point.y - rise);
        ctx.lineTo(link.x, point.y - rise);
        ctx.lineTo(link.x, point.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = theme.timelineText;
        ctx.fillRect(point.x - pixel, point.y - rise, 2 * pixel, rise * 2);
        if (unit >= 0.9 * pixel) ctx.fillText(`${markLabelOf(date.key)} · ${formatEventDate(date.ms)}`, point.x + 4 * pixel, point.y - rise - pixel);
      });
    }

    // The entities' own dates, each with the shape of what it says, ringed
    // in the canvas's colour so it stands off its line; named when there is
    // room to read it.
    const half = Math.max(3.5 * pixel, 6 * unit);
    ctx.font = `${10 * pixel}px ${FONT}`;
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    (plan.marks || []).forEach((mark) => {
      const at = rowY(mark.id);
      if (at == null) return;
      const point = toPx({ x: mark.x, y: at });
      if (point.x < -half || point.x > clip.width + half || point.y < band || point.y > clip.height + half) return;
      markPath(ctx, mark.kind, point.x, point.y, half);
      ctx.strokeStyle = theme.canvas;
      ctx.lineWidth = 3 * pixel;
      ctx.stroke();
      ctx.fillStyle = theme.timelineGuide;
      ctx.fill();
      if (unit >= 0.6 * pixel) {
        ctx.fillStyle = theme.timelineText;
        ctx.fillText(`${markLabelOf(mark.key)} · ${formatEventDate(mark.ms)}`, point.x + half + 2 * pixel, point.y - half);
      }
    });
  }

  if (front) {
    // The entities' names, kept at the left edge once the entities
    // themselves are out of sight, so each line is still known.
    if (nameOf && toPx({ x: 0, y: 0 }).x < 0) {
      ctx.font = `${11 * pixel}px ${FONT}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      const names = [];
      let widest = 0;
      plan.rows.forEach((row) => {
        const at = rowY(row.id);
        if (at == null) return;
        const y = toPx({ x: 0, y: at }).y;
        if (y < band || y > clip.height + 8 * pixel) return;
        const text = fitText(ctx, String(nameOf(row.id) ?? row.id).split('\n')[0], NAME_MAX * pixel);
        widest = Math.max(widest, ctx.measureText(text).width);
        names.push({ y, text });
      });
      if (names.length) {
        const width = widest + 16 * pixel;
        ctx.fillStyle = theme.timelineBand;
        ctx.fillRect(0, band, width, clip.height - band);
        ctx.strokeStyle = theme.timelineTick;
        ctx.lineWidth = pixel;
        ctx.beginPath();
        ctx.moveTo(Math.round(width) + 0.5, band);
        ctx.lineTo(Math.round(width) + 0.5, clip.height);
        ctx.stroke();
        ctx.fillStyle = theme.timelineText;
        // Not two names on each other when the chart is zoomed far out.
        let lastY = -Infinity;
        names.forEach((name) => {
          if (name.y - lastY < 13 * pixel) return;
          ctx.fillText(name.text, 8 * pixel, name.y);
          lastY = name.y;
        });
      }
    }

    // The scale, kept at the top of what is seen.
    ctx.fillStyle = theme.timelineBand;
    ctx.fillRect(0, 0, clip.width, band);
    ctx.strokeStyle = theme.timelineTick;
    ctx.lineWidth = pixel;
    ctx.beginPath();
    ctx.moveTo(Math.max(0, left), band + 0.5);
    ctx.lineTo(Math.min(clip.width, right), band + 0.5);
    ctx.stroke();
    ctx.fillStyle = theme.timelineText;
    ctx.font = `${11 * pixel}px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    labels.forEach((label) => ctx.fillText(label.text, label.x + 4 * pixel, band / 2));
    if (axis.undated) {
      const x = toPx({ x: axis.undated.x0, y: 0 }).x;
      if (x < clip.width && x > lastLabel + 84 * pixel) ctx.fillText('No date', x - 4 * pixel, band / 2);
    }
    if (!axis.ticks.length && !axis.undated) ctx.fillText('No dated links to place', Math.max(8 * pixel, left), band / 2);

    // Each event frame's flag, hung under the scale at its date: the
    // picture of its type, its name and its moment. One that would lie
    // on another hangs lower; one near the right edge opens to the left.
    if (frames.length) {
      const height = 18 * pixel;
      const laneEnds = [];
      ctx.font = `600 ${11 * pixel}px ${FONT}`;
      ctx.textBaseline = 'middle';
      frames
        .filter((frame) => frame.px >= 0 && frame.px <= clip.width)
        .sort((a, b) => a.px - b.px)
        .forEach((frame) => {
          // The picture of its type (one to an event).
          const icons = [eventTypeOf({ eventTypes: frame.types })?.value || ''];
          const text = `${frame.label || 'Event'} · ${formatEventDate(frame.ms)}${frame.endMs == null ? '' : ` → ${formatEventDate(frame.endMs)}`}${frame.status === 'confirmed' ? '' : ` · ${frame.status}`}`;
          const width = 6 * pixel + icons.length * 15 * pixel + ctx.measureText(text).width + 8 * pixel;
          const flipped = frame.px + width > clip.width && frame.px - width >= 0;
          const from = flipped ? frame.px - width : frame.px;
          let lane = laneEnds.findIndex((endAt) => from >= endAt + 4 * pixel);
          if (lane < 0) lane = laneEnds.length;
          laneEnds[lane] = from + width;
          const top = band + 3 * pixel + lane * (height + 3 * pixel);
          // The pole it hangs on.
          ctx.fillStyle = frame.colour;
          ctx.fillRect(frame.px - pixel / 2, band, 2 * pixel, top + height - band);
          roundedBox(ctx, from, top, width, height, 4 * pixel);
          ctx.fill();
          ctx.strokeStyle = theme.timelineGuideText;
          ctx.lineWidth = pixel;
          ctx.stroke();
          icons.forEach((type, index) => eventIcon(ctx, type, from + (12 + index * 15) * pixel, top + height / 2, pixel));
          ctx.fillStyle = theme.timelineGuideText;
          ctx.textAlign = 'left';
          ctx.fillText(text, from + (6 + icons.length * 15) * pixel, top + height / 2 + pixel / 2);
        });
    }

    // The selected links (at the theme's strength), then the link under the
    // pointer: a guide from each up to the scale, and its date there.
    const tag = (mark, strength) => {
      const at = toPx({ x: mark.x, y: mark.y });
      const x = at.x;
      if (x < 0 || x > clip.width) return;
      ctx.globalAlpha = strength;
      ctx.fillStyle = theme.timelineGuide;
      for (let y = band; y < Math.max(band, at.y); y += 6 * pixel) ctx.fillRect(x, y, pixel, Math.min(3 * pixel, at.y - y));
      ctx.font = `600 ${11 * pixel}px ${FONT}`;
      ctx.textBaseline = 'middle';
      const width = ctx.measureText(mark.label).width + 12 * pixel;
      const from = Math.min(Math.max(0, x - width / 2), Math.max(0, clip.width - width));
      ctx.fillRect(from, 2 * pixel, width, band - 4 * pixel);
      // An edge in the text's colour, so one date over another is told apart.
      ctx.strokeStyle = theme.timelineGuideText;
      ctx.lineWidth = pixel;
      ctx.strokeRect(from + pixel / 2, 2.5 * pixel, width - pixel, band - 5 * pixel);
      ctx.fillStyle = theme.timelineGuideText;
      ctx.textAlign = 'center';
      ctx.fillText(mark.label, from + width / 2, band / 2);
      ctx.globalAlpha = 1;
    };
    selected.forEach((mark) => tag(mark, theme.timelineSelectedOpacity ?? 1));
    if (hover) tag(hover, 1);
  }
  ctx.restore();
};
