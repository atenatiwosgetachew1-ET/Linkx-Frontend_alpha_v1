// The demo's large timeline graph: invented, the same on every run, and
// every event type it names is one Linkx knows.
import { describe, expect, it } from 'vitest';

import { EVENT_TYPES } from '../../features/graph/lib/graphAnnotations.js';
import { DEMO_TIMELINE_SIZE, demoTimelineGraph } from './demoData.js';

describe('demo timeline graph', () => {
  it('is the same on every run, with its entities, links and event frames', () => {
    const graph = demoTimelineGraph();
    expect(demoTimelineGraph()).toEqual(graph);
    const frames = graph.nodes.filter((node) => node.annotationType === 'event_frame');
    expect(graph.nodes).toHaveLength(DEMO_TIMELINE_SIZE.entities + DEMO_TIMELINE_SIZE.events);
    expect(graph.edges).toHaveLength(DEMO_TIMELINE_SIZE.links);
    expect(frames).toHaveLength(DEMO_TIMELINE_SIZE.events);
    const known = new Set(EVENT_TYPES.map((type) => type.value));
    frames.forEach((frame) => expect(known.has(frame.eventTypes[0])).toBe(true));
    const ids = new Set(graph.nodes.map((node) => node.id));
    graph.edges.forEach((edge) => {
      expect(ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to).toBe(true);
      expect(edge.transactiondate).toMatch(/^2026-\d\d-\d\d \d\d:\d\d$/);
    });
    expect(graph.edges.filter((edge) => edge.value_date).length).toBeGreaterThan(400);
  });
});
