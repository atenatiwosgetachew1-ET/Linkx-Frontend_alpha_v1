import { describe, expect, it } from 'vitest';

import { isUnreadableAnswer, readListAnswer } from './listAnswer.js';

// Quality audit F-007 (2026-12-03): only a list-shaped answer is a list.
describe('readListAnswer', () => {
  it('reads a list with its total, an empty one included', () => {
    expect(readListAnswer({ data: [{ id: 1 }], count: 120, limit: 50 })).toEqual({ rows: [{ id: 1 }], count: 120 });
    expect(readListAnswer({ data: [], count: 0 })).toEqual({ rows: [], count: 0 });
  });

  it('refuses anything else instead of reading it as empty', () => {
    const bad = [null, '', '<html>Gateway Time-out</html>', [], {}, { data: [] }, { data: 'x', count: 1 }, { data: [], count: null }, { data: [], count: 'abc' }, { data: [], count: -1 }, { success: false }, { message: 'failed!' }];
    bad.forEach((answer) => {
      let thrown = null;
      try { readListAnswer(answer); } catch (error) { thrown = error; }
      expect(isUnreadableAnswer(thrown), JSON.stringify(answer)).toBe(true);
    });
  });
});
