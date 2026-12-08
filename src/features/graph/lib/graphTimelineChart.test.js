// The timeline chart: entities on lines, links at their dates.
import { describe, expect, it } from 'vitest';

import { applyTimeFilter } from './graphTimeline.js';
import { TIMELINE_CHART, drawTimelineChart, formatEventDate, markKindOf, markLabelOf, timelineChartPlan, timelineKeyOf } from './graphTimelineChart.js';
import { createGraphStore } from './graphStore.js';

const day = (text) => new Date(`${text}T00:00:00`).getTime();
const storeOf = () => {
  const store = createGraphStore();
  store.replace({
    nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }, { id: 'note', annotationType: 'text' }],
    edges: [
      { from: 'C', to: 'B', transactiondate: '2026-11-09', amount: 3 },
      { from: 'A', to: 'B', transactiondate: '2026-11-03', amount: 1 },
      { from: 'B', to: 'C', transactiondate: '2026-11-05', amount: 2 },
      { from: 'A', to: 'D', amount: 4 },
      { from: 'A', to: 'A', transactiondate: '2026-11-04' },
    ],
  });
  return store;
};
const viewOf = (store) => store.searchView({ min: 0, max: 100 });
const edgeOf = (store, view, from, to) => view.edgeIds.find((key) => String(store.graph().source(key)) === from && String(store.graph().target(key)) === to);
const isEntity = (store) => (id) => !store.getNode(id)?.annotationType;

describe('the timeline chart', () => {
  it('uses the date property asked for when the view has it, else the first it offers', () => {
    const store = storeOf();
    const view = viewOf(store);
    expect(timelineKeyOf(store.graph(), view, '')).toBe('transactiondate');
    expect(timelineKeyOf(store.graph(), view, 'opened')).toBe('transactiondate');
    expect(timelineKeyOf(store.graph(), { nodeIds: [], edgeIds: [] }, 'transactiondate')).toBe('');
  });

  it('gives each entity a line, in the order they are first seen; what is not an entity gets none', () => {
    const store = storeOf();
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'transactiondate', isEntity: isEntity(store) });
    // A and B on the 3rd (A first: its order in the graph), C on the 5th, D never.
    expect(plan.rows.map((row) => String(row.id))).toEqual(['A', 'B', 'C', 'D']);
    expect(plan.rows.map((row) => row.y)).toEqual([0, 1, 2, 3].map((index) => index * TIMELINE_CHART.ROW));
    expect(plan.positions[plan.rows[2].id]).toEqual({ x: 0, y: 2 * TIMELINE_CHART.ROW });
    expect(Object.keys(plan.positions)).toHaveLength(4);
  });

  it('places each dated link along time, the undated past the end, and leaves a link to itself alone', () => {
    const store = storeOf();
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'transactiondate', isEntity: isEntity(store) });
    const first = plan.events.get(edgeOf(store, view, 'A', 'B'));
    const second = plan.events.get(edgeOf(store, view, 'B', 'C'));
    const third = plan.events.get(edgeOf(store, view, 'C', 'B'));
    expect(first).toBe(plan.axis.x0);
    expect(third).toBe(plan.axis.x1);
    // The 5th is a third of the way from the 3rd to the 9th.
    expect(second).toBeCloseTo(plan.axis.x0 + (plan.axis.x1 - plan.axis.x0) / 3);
    const undated = plan.events.get(edgeOf(store, view, 'A', 'D'));
    expect(undated).toBe(plan.axis.x1 + TIMELINE_CHART.UNDATED_GAP);
    expect(plan.axis.undated).toEqual({ x0: undated, x1: undated });
    expect(plan.events.has(edgeOf(store, view, 'A', 'A'))).toBe(false);
    expect(plan.events.size).toBe(4);
    expect(plan.axis).toMatchObject({ min: day('2026-11-03'), max: day('2026-11-09'), unit: 'day' });
    // A mark for each day of the period.
    expect(plan.axis.ticks).toHaveLength(7);
    expect(plan.axis.ticks[0].x).toBe(plan.axis.x0);
    // Each mark on a line of the grid (50 graph units), and each entity's line too.
    plan.axis.ticks.forEach((tick) => expect(tick.x % 50).toBeCloseTo(0));
    plan.rows.forEach((row) => expect(row.y % 50).toBe(0));
  });

  it('sets two links on one line at the same moment side by side', () => {
    const store = createGraphStore();
    store.replace({
      nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
      edges: [
        { from: 'A', to: 'B', when_date: '2026-11-03' },
        { from: 'A', to: 'C', when_date: '2026-11-03' },
        { from: 'B', to: 'C', when_date: '2026-11-30' },
      ],
    });
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'when_date' });
    const xs = view.edgeIds.map((key) => plan.events.get(key)).sort((a, b) => a - b);
    expect(xs[1] - xs[0]).toBe(TIMELINE_CHART.GAP);
  });

  it('stretches over the period chosen on the bar and keeps the lines’ order', () => {
    const store = storeOf();
    const base = viewOf(store);
    const period = { key: 'transactiondate', from: day('2026-11-04'), to: day('2026-11-10') };
    const view = applyTimeFilter(store.graph(), base, period);
    const plan = timelineChartPlan(store.graph(), view, { key: 'transactiondate', from: period.from, to: period.to, orderView: base, isEntity: isEntity(store) });
    expect(plan.axis).toMatchObject({ min: period.from, max: period.to });
    // The link of the 3rd is outside the period; that of the 5th is a sixth
    // of the way along.
    expect(plan.events.has(edgeOf(store, base, 'A', 'B'))).toBe(false);
    expect(plan.events.get(edgeOf(store, view, 'B', 'C'))).toBeCloseTo(plan.axis.x0 + (plan.axis.x1 - plan.axis.x0) / 6);
    // A is still above B, as over every period.
    const order = plan.rows.map((row) => String(row.id));
    expect(order.indexOf('B')).toBeLessThan(order.indexOf('C'));
    // A different period is a different chart to fit.
    expect(plan.signature).not.toBe(timelineChartPlan(store.graph(), base, { key: 'transactiondate', isEntity: isEntity(store) }).signature);
  });

  it('with no dates at all, still gives the lines and gathers every link as undated', () => {
    const store = createGraphStore();
    store.replace({ nodes: [{ id: 'A' }, { id: 'B' }], edges: [{ from: 'A', to: 'B' }] });
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: '' });
    expect(plan.rows).toHaveLength(2);
    expect(plan.axis.ticks).toEqual([]);
    expect(plan.axis.x1).toBe(plan.axis.x0);
    expect(plan.events.get(view.edgeIds[0])).toBe(plan.axis.x0 + TIMELINE_CHART.UNDATED_GAP);
  });

  it('draws a line for each entity that is drawn, the scale’s marks and its dates', () => {
    const store = storeOf();
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'transactiondate', isEntity: isEntity(store) });
    const calls = { moveTo: 0, rects: 0, texts: [] };
    const ctx = new Proxy({}, {
      get: (_, name) => (name === 'moveTo' ? () => { calls.moveTo += 1; } : name === 'fillRect' ? () => { calls.rects += 1; } : name === 'fillText' ? (text) => calls.texts.push(text) : () => {}),
      set: () => true,
    });
    const hidden = plan.rows[3].id;
    drawTimelineChart(ctx, plan, {
      rowY: (id) => (id === hidden ? null : plan.positions[id].y),
      toPx: (point) => ({ x: point.x + 20, y: point.y + 60 }),
      unit: 1,
      clip: { width: 4000, height: 800 },
      theme: {},
    });
    // 3 lines (one entity is not drawn) and the scale's own line; 7 marks
    // and the scale's band.
    expect(calls.moveTo).toBe(3 + 1);
    expect(calls.rects).toBe(7 + 1);
    expect(calls.texts.length).toBeGreaterThan(1);
    expect(calls.texts).toContain('No date');
  });

  it('evenly spaced, gives each moment the same room in its order, with a mark where a new day begins', () => {
    const store = createGraphStore();
    store.replace({
      nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }],
      edges: [
        { from: 'A', to: 'B', when_date: '2026-11-03' },
        // The same moment on other lines shares the step; on a line already
        // used it takes the next.
        { from: 'C', to: 'D', when_date: '2026-11-03' },
        { from: 'A', to: 'C', when_date: '2026-11-03' },
        { from: 'B', to: 'C', when_date: '2026-11-04' },
        { from: 'A', to: 'D', when_date: '2026-12-30' },
        { from: 'B', to: 'D' },
      ],
    });
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'when_date', spacing: 'even' });
    const step = TIMELINE_CHART.EVEN_STEP;
    const at = (from, to) => plan.events.get(edgeOf(store, view, from, to));
    expect(plan.spacing).toBe('even');
    expect(at('A', 'B')).toBe(plan.axis.x0 + step / 2);
    expect(at('C', 'D')).toBe(at('A', 'B'));
    expect(at('A', 'C')).toBe(at('A', 'B') + step);
    expect(at('B', 'C')).toBe(at('A', 'B') + 2 * step);
    // Eight weeks later, one step on.
    expect(at('A', 'D')).toBe(at('A', 'B') + 3 * step);
    expect(plan.axis.x1).toBe(plan.axis.x0 + 4 * step);
    expect(at('B', 'D')).toBe(plan.axis.x1 + TIMELINE_CHART.UNDATED_GAP);
    // Marks only where there are links, at the start of their step.
    expect(plan.axis.ticks[0].x).toBe(plan.axis.x0);
    expect(plan.axis.ticks.length).toBeLessThanOrEqual(4);
    expect(plan.dates.get(edgeOf(store, view, 'A', 'D'))).toBe(day('2026-12-30'));
    expect(plan.dates.has(edgeOf(store, view, 'B', 'D'))).toBe(false);
    // Another spacing is another chart to fit.
    expect(plan.signature).not.toBe(timelineChartPlan(store.graph(), view, { key: 'when_date' }).signature);
  });

  it('names a moment by its day, with the time when it has one', () => {
    expect(formatEventDate(day('2026-11-03'))).toMatch(/2026/);
    expect(formatEventDate(day('2026-11-03'))).not.toMatch(/:/);
    expect(formatEventDate(new Date('2026-11-03T14:05:00').getTime())).toMatch(/:05/);
  });

  it('over the graph, keeps the names at the left once the entities are out of sight and shows the pointed link’s date', () => {
    const store = storeOf();
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'transactiondate', isEntity: isEntity(store) });
    const run = (shift, extra = {}) => {
      const calls = { moveTo: 0, texts: [] };
      const ctx = new Proxy({}, {
        get: (_, name) => (name === 'moveTo' ? () => { calls.moveTo += 1; } : name === 'fillText' ? (text) => calls.texts.push(text) : name === 'measureText' ? (text) => ({ width: String(text).length * 6 }) : () => {}),
        set: () => true,
      });
      drawTimelineChart(ctx, plan, {
        part: 'front',
        rowY: (id) => plan.positions[id].y,
        nameOf: (id) => `Party ${id}`,
        toPx: (point) => ({ x: point.x + shift, y: point.y + 60 }),
        unit: 1,
        clip: { width: 800, height: 800 },
        theme: {},
        ...extra,
      });
      return calls;
    };
    // Entities in sight: no names, no lines (those are behind the graph).
    const seen = run(20);
    expect(seen.texts.some((text) => text.startsWith('Party'))).toBe(false);
    expect(seen.moveTo).toBe(1);
    // Panned along: every line's name is kept.
    const panned = run(-400);
    expect(panned.texts.filter((text) => text.startsWith('Party'))).toHaveLength(4);
    // The link under the pointer: its date, and a guide.
    const hovered = run(20, { hover: { x: plan.axis.x0 + 100, y: 0, label: '5 Nov 2026' } });
    expect(hovered.texts).toContain('5 Nov 2026');
    // The selected links keep theirs.
    const selected = run(20, { selected: [{ x: plan.axis.x0 + 50, y: 0, label: '4 Nov 2026' }], hover: { x: plan.axis.x0 + 100, y: 0, label: '5 Nov 2026' } });
    expect(selected.texts).toEqual(expect.arrayContaining(['4 Nov 2026', '5 Nov 2026']));
  });

  it('puts the lines in the order the analyst gave, the rest after by date, and leaves idle entities out when asked', () => {
    const store = storeOf();
    const view = viewOf(store);
    const options = { key: 'transactiondate', isEntity: isEntity(store) };
    const ordered = timelineChartPlan(store.graph(), view, { ...options, order: ['C', 'A'] });
    expect(ordered.rows.map((row) => String(row.id))).toEqual(['C', 'A', 'B', 'D']);
    // The same chart to fit: only the lines changed places.
    expect(ordered.signature).toBe(timelineChartPlan(store.graph(), view, options).signature);
    // Every entity has a link here; with only the 9th's, A and D have none.
    expect(timelineChartPlan(store.graph(), view, { ...options, hideIdle: true }).idle.size).toBe(0);
    const all = { ...view, edgeIds: [edgeOf(store, view, 'C', 'B')] };
    const plan = timelineChartPlan(store.graph(), all, { ...options, hideIdle: true });
    expect(plan.rows.map((row) => String(row.id)).sort()).toEqual(['B', 'C']);
    expect([...plan.idle].map(String).sort()).toEqual(['A', 'D']);
  });

  it('marks an entity’s own dates on its line: in the chart’s time at their place, outside it just off its ends', () => {
    const store = createGraphStore();
    store.replace({
      nodes: [{ id: 'A', opened_date: '2026-11-06', name: 'x' }, { id: 'B', opened_date: '2019-04-02', closed_date: '2027-01-01' }, { id: 'C' }],
      edges: [
        { from: 'A', to: 'B', when_date: '2026-11-03' },
        { from: 'B', to: 'C', when_date: '2026-11-09' },
      ],
    });
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'when_date' });
    const of = (id, key) => plan.marks.find((mark) => String(mark.id) === id && mark.key === key);
    expect(plan.marks).toHaveLength(3);
    // The 6th is half way from the 3rd to the 9th.
    expect(of('A', 'opened_date').x).toBeCloseTo((plan.axis.x0 + plan.axis.x1) / 2);
    expect(of('B', 'opened_date').x).toBe(plan.axis.x0 - TIMELINE_CHART.OUTSIDE);
    expect(of('B', 'closed_date').x).toBe(plan.axis.x1 + TIMELINE_CHART.OUTSIDE);
    // Evenly spaced: between the steps of the links before and after it.
    const even = timelineChartPlan(store.graph(), view, { key: 'when_date', spacing: 'even' });
    expect(even.marks.find((mark) => String(mark.id) === 'A').x).toBe(even.axis.x0 + TIMELINE_CHART.EVEN_STEP);
  });

  it('reads what an entity’s date says from its property’s name', () => {
    expect(['opened_date', 'registrationDate', 'created_at'].map(markKindOf)).toEqual(['start', 'start', 'start']);
    expect(['closed_date', 'expiry_date', 'date_of_death'].map(markKindOf)).toEqual(['end', 'end', 'end']);
    expect(['date_of_birth', 'dob'].map(markKindOf)).toEqual(['birth', 'birth']);
    expect(markKindOf('review_date')).toBe('date');
    expect(markLabelOf('opened_date')).toBe('Opened');
    expect(markLabelOf('dateOfBirth')).toBe('Of birth');
    expect(markLabelOf('date')).toBe('Date');
  });

  it('sets each dated event frame above the lines at its date, apart from one near it, and draws its marker and flag', () => {
    const store = createGraphStore();
    store.replace({
      nodes: [
        { id: 'A', opened_date: '2026-11-04' }, { id: 'B' },
        { id: 'meet', annotationType: 'event_frame', label: 'Board meeting', eventDateTime: new Date('2026-11-06T10:30:00').toISOString(), eventTypes: ['meeting', 'payment'], eventEntities: ['B', 'An informant'] },
        { id: 'near', annotationType: 'event_frame', label: 'Call', eventDateTime: '2026-11-06', eventEndDateTime: '2026-11-08', eventStatus: 'unconfirmed', eventTypes: [], eventEntities: ['Someone not on the graph'] },
        { id: 'undated', annotationType: 'event_frame', label: 'Later', eventDateTime: '', eventTypes: [] },
      ],
      edges: [
        { from: 'A', to: 'B', when_date: '2026-11-03' },
        { from: 'B', to: 'A', when_date: '2026-11-09' },
      ],
    });
    const view = viewOf(store);
    const plan = timelineChartPlan(store.graph(), view, { key: 'when_date', isEntity: isEntity(store) });
    expect(plan.rows).toHaveLength(2);
    expect(plan.frames.map((frame) => String(frame.id))).toEqual(['near', 'meet']);
    const [near, meet] = plan.frames;
    // The 6th is half way; the meeting a little after it, on a lane of its own.
    expect(near.x).toBeCloseTo((plan.axis.x0 + plan.axis.x1) / 2);
    expect(meet.x).toBeGreaterThan(near.x);
    expect([near.lane, meet.lane]).toEqual([0, 1]);
    expect(plan.framePlaces[near.id]).toEqual({ x: near.x, y: -TIMELINE_CHART.FRAME_ABOVE });
    expect(plan.framePlaces[meet.id].y).toBe(-TIMELINE_CHART.FRAME_ABOVE - TIMELINE_CHART.FRAME_LANE);
    expect(plan.framePlaces.undated).toBeUndefined();
    // One that lasts runs to its end; one with no end has none.
    expect(near).toMatchObject({ endMs: day('2026-11-08'), status: 'unconfirmed' });
    expect(near.endX).toBeGreaterThan(near.x);
    expect(meet).toMatchObject({ endMs: null, endX: null, status: 'confirmed' });
    // The entities of the graph it involves (a name written by hand is
    // none); none is all of them.
    expect([...meet.only]).toEqual(['B']);
    expect(near.only).toBeNull();
    expect(plan.marks[0]).toMatchObject({ kind: 'start', key: 'opened_date' });

    const texts = [];
    const ctx = new Proxy({}, {
      get: (_, name) => (name === 'fillText' ? (text) => texts.push(text) : name === 'measureText' ? (text) => ({ width: String(text).length * 6 }) : () => {}),
      set: () => true,
    });
    drawTimelineChart(ctx, plan, {
      rowY: (id) => (plan.positions[id] || plan.framePlaces[id])?.y ?? null,
      toPx: (point) => ({ x: point.x + 20, y: point.y + 400 }),
      unit: 1,
      clip: { width: 4000, height: 900 },
      theme: {},
    });
    expect(texts.some((text) => text.startsWith('Board meeting · '))).toBe(true);
    expect(texts.some((text) => text.startsWith('Call · ') && text.includes(' → ') && text.endsWith(' · unconfirmed'))).toBe(true);
    expect(texts.some((text) => text.startsWith('Opened · '))).toBe(true);
  });

  it('with every date shown, sets a link’s other dates on its sender’s line and all of an entity’s', () => {
    const store = createGraphStore();
    store.replace({
      nodes: [{ id: 'A', a_date: '2026-11-04', b_date: '2026-11-05', c_date: '2026-11-06', d_date: '2026-11-07' }, { id: 'B' }],
      edges: [
        { from: 'A', to: 'B', when_date: '2026-11-03', value_date: '2026-11-06' },
        { from: 'B', to: 'A', when_date: '2026-11-09', value_date: '2026-11-09' },
      ],
    });
    const view = viewOf(store);
    const plain = timelineChartPlan(store.graph(), view, { key: 'when_date' });
    expect(plain.linkDates).toEqual([]);
    expect(plain.marks).toHaveLength(TIMELINE_CHART.MAX_MARKS);
    const plan = timelineChartPlan(store.graph(), view, { key: 'when_date', everyDate: true });
    expect(plan.marks).toHaveLength(4);
    // The first link's value date, half way along, tied to the link at the
    // start; the second's is its own date, so nothing more is drawn.
    expect(plan.linkDates).toHaveLength(1);
    expect(plan.linkDates[0]).toMatchObject({ key: 'value_date', eventX: plan.axis.x0 });
    expect(String(plan.linkDates[0].id)).toBe('A');
    expect(plan.linkDates[0].x).toBeCloseTo((plan.axis.x0 + plan.axis.x1) / 2);
  });

  it('gives an event frame its own colour when it has one', () => {
    const store = createGraphStore();
    store.replace({
      nodes: [{ id: 'A' }, { id: 'B' },
        { id: 'own', annotationType: 'event_frame', eventDateTime: '2026-11-05', eventTypes: ['payment'], eventColour: '#112233' },
        { id: 'bad', annotationType: 'event_frame', eventDateTime: '2026-11-06', eventTypes: ['payment'], eventColour: 'red' }],
      edges: [{ from: 'A', to: 'B', when_date: '2026-11-03' }, { from: 'B', to: 'A', when_date: '2026-11-09' }],
    });
    const plan = timelineChartPlan(store.graph(), viewOf(store), { key: 'when_date', isEntity: isEntity(store) });
    expect(plan.frames.map((frame) => frame.colour)).toEqual(['#112233', '']);
  });
});
