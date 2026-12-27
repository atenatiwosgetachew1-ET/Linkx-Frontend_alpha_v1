import { describe, expect, it } from 'vitest';

import { CHART_FAILED, chartErrorText } from './chartErrors.js';

describe('chartErrorText', () => {
  it('keeps the measures\' own refusals; a worker crash in plain words', () => {
    expect(chartErrorText(new Error('Betweenness Centrality is limited to 5,000 entities; this scope has 5,001. Draw fewer, or choose Selected.'))).toMatch(/^Betweenness Centrality is limited/);
    expect(chartErrorText(new Error('Layout worker failed.'))).toBe(CHART_FAILED);
    expect(chartErrorText(new Error('Uncaught TypeError: x is not a function'))).toBe(CHART_FAILED);
    expect(chartErrorText(null)).toBe('The chart could not be computed.');
  });
});
