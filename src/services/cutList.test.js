import { describe, expect, it } from 'vitest';

import { cutCountNote, cutListNote, isCutList } from './cutList.js';

describe('a cut list says so (F-014)', () => {
  it('only when the Service counted more than it sent', () => {
    expect(isCutList({ loaded: 50, total: 312 })).toBe(true);
    expect(isCutList({ loaded: 50, total: 50 })).toBe(false);
    expect(isCutList({ loaded: 50, total: null })).toBe(false);
    expect(cutListNote({ loaded: 50, total: 1312 }, 'tasks')).toBe('Showing the latest 50 of 1,312 tasks.');
    expect(cutListNote({ loaded: 12, total: 12 }, 'tasks')).toBe('');
    expect(cutCountNote({ loaded: 50, total: 80 }, 'alerts')).toBe('Counted from the latest 50 of 80 alerts.');
  });
});
