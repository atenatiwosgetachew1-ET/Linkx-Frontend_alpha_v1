import { describe, expect, it } from 'vitest';
import { parseJsonExact } from './parseJsonExact.js';

describe('parseJsonExact', () => {
  it('keeps a long whole number as its text, and leaves the others as numbers', () => {
    const parsed = parseJsonExact('{"id": 1000123456789012345, "amount": 1250.5, "count": 12, "name": "9007199254740993", "list": [9007199254740993]}');
    expect(parsed).toEqual({ id: '1000123456789012345', amount: 1250.5, count: 12, name: '9007199254740993', list: ['9007199254740993'] });
  });

  it('throws on text that is not JSON, like JSON.parse', () => {
    expect(() => parseJsonExact('{nope')).toThrow();
  });
});
