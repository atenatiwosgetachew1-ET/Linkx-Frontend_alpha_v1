import { describe, expect, it } from 'vitest';

import { markedFileName } from './exportMarking.js';

describe('a data file says CONFIDENTIAL in its name (F-013)', () => {
  it('before the extension, once', () => {
    expect(markedFileName('LinkxTable_Graph-1_nodes_20261203-0900.csv')).toBe('LinkxTable_Graph-1_nodes_20261203-0900_CONFIDENTIAL.csv');
    expect(markedFileName('a_CONFIDENTIAL.json')).toBe('a_CONFIDENTIAL.json');
    expect(markedFileName('log')).toBe('log_CONFIDENTIAL');
  });
});
