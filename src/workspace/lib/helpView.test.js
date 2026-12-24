// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { HELP_VIEW_KEY, readHelpView, saveHelpView } from './helpView.js';

afterEach(() => localStorage.clear());

describe('Help’s pinned topics, kept per user (2026-12-24)', () => {
  it('keeps each user’s pins apart, ids only', () => {
    saveHelpView('ana', { pinned: ['graph'] });
    saveHelpView('ben', { pinned: ['users'] });
    expect(readHelpView('ana')).toEqual({ pinned: ['graph'] });
    expect(readHelpView('ben')).toEqual({ pinned: ['users'] });
    expect(readHelpView('')).toEqual({ pinned: [] });
  });

  it('keeps the newest 20 users only, and survives a broken value', () => {
    for (let index = 0; index < 25; index += 1) saveHelpView(`user${index}`, { pinned: [] });
    expect(Object.keys(JSON.parse(localStorage.getItem(HELP_VIEW_KEY)))).toHaveLength(20);
    localStorage.setItem(HELP_VIEW_KEY, 'not json');
    expect(readHelpView('user24')).toEqual({ pinned: [] });
  });
});
