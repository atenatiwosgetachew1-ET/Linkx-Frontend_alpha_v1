// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { myGraphOf, myGraphVersionsKept, myGraphsUsage, offersMyGraphs } from './myGraphs.js';

describe('My graphs: a Graph window and its entry (B-67)', () => {
  it('reads the entry a window is tied to', () => {
    expect(myGraphOf({ metadata: { myGraph: { id: 'g1', name: 'Hub', version: 3 } } })).toEqual({ id: 'g1', name: 'Hub', version: 3 });
    expect(myGraphOf({ metadata: { myGraph: null } })).toBeNull();
    expect(myGraphOf({ metadata: {} })).toBeNull();
  });

  it('is not offered where evidence or an alert has its own save', () => {
    expect(offersMyGraphs({ id: 'w1', metadata: { graphBlank: true } })).toBe(true);
    expect(offersMyGraphs({ id: 'w1', metadata: { evidence: { traceId: 't1', reportId: 7 } } })).toBe(true); // a system report's graph
    expect(offersMyGraphs({ id: 'w1', metadata: { evidence: { traceId: 't1', reportId: 7, versioned: true } } })).toBe(false);
    expect(offersMyGraphs({ id: 'w1', metadata: { alert: { id: 1 }, evidence: { traceId: 't1' } } })).toBe(false);
  });

  it('says how much is used, with the limits when the Service gives them', () => {
    expect(myGraphsUsage({ graphs: 12, storedBytes: 3 * 1048576 }, { graphs: 200, stored_bytes: 512 * 1048576 })).toBe('12 of 200 graphs kept · 3 MB of 512 MB used');
    expect(myGraphsUsage({ graphs: 1, storedBytes: 2048 }, null)).toBe('1 graphs kept · under 1 MB used');
    expect(myGraphsUsage(null, null)).toBe('');
    expect(myGraphVersionsKept({ versions_kept: 20 })).toBe(20);
    expect(myGraphVersionsKept({})).toBeNull();
  });
});

describe('My graphs: the Table and Chart windows linked to a graph (owner, 2026-12-03)', () => {
  it('keeps the linked windows’ settings, not their data, flat and within the window limit', async () => {
    const { companionsOf, MAX_COMPANIONS } = await import('./myGraphs.js');
    const windows = [
      { id: 'g', type: 'graph', metadata: {} },
      { id: 't1', type: 'table', metadata: { tableGraph: 'g', tableState: { tab: 'links', sort: { links: { key: '@amount', dir: 'desc' } }, rows: ['never kept'] } } },
      { id: 'c1', type: 'chart', metadata: { chartGraph: 'g', chartState: { v: 2, mode: 'manual', cards: [{ id: 'a', metric: 'degree' }] } } },
      { id: 'c2', type: 'chart', metadata: { chartGraph: 'other' } },
      { id: 't2', type: 'table', metadata: { tableGraph: 'g' } },
    ];
    const kept = companionsOf(windows, 'g');
    expect(kept.tables).toEqual([{ tab: 'links', sort: { links: { key: '@amount', dir: 'desc' } } }, {}]);
    expect(kept.charts).toEqual([{ v: 2, mode: 'manual', cards: [{ id: 'a', metric: 'degree' }] }]);
    expect(MAX_COMPANIONS).toBe(4); // Graph, Chart and Table: 5 at a time
    const many = Array.from({ length: 6 }, (_, n) => ({ id: `t${n}`, type: 'table', metadata: { tableGraph: 'g' } }));
    expect(companionsOf(many, 'g').tables).toHaveLength(4);
  });

  it('reads them back from a saved version, cleaned and capped, apart from the view', async () => {
    const { companionsFromView } = await import('./myGraphs.js');
    const { readVersionDrawing } = await import('../../../services/evidenceVersionsApi.js');
    const drawing = readVersionDrawing({ version: 2, view: { graphSearch: 'x', tables: [{ tab: 'links', junk: 1 }], charts: [{ mode: 'auto' }] } });
    expect(drawing.view).toEqual({ graphSearch: 'x' }); // not window metadata
    expect(companionsFromView(drawing.linked)).toEqual([{ type: 'table', state: { tab: 'links' } }, { type: 'chart', state: { mode: 'auto' } }]);
    expect(companionsFromView(undefined)).toEqual([]);
    expect(companionsFromView({ tables: Array(9).fill({}) })).toHaveLength(4);
  });
});
