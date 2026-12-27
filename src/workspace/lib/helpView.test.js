// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { HELP_VIEW_KEY, LEGACY_HELP_VIEW_KEY, readHelpView, saveHelpView } from './helpView.js';
import { setPreferenceOwner } from '../../shared/session/preferenceOwner.js';

afterEach(() => {
  setPreferenceOwner('');
  localStorage.clear();
});

describe('Help’s pinned topics, kept per user (2026-12-24; per-user key 2026-12-26)', () => {
  it('keeps each account’s pins apart under its own key, ids only', () => {
    setPreferenceOwner('1|ana');
    saveHelpView({ pinned: ['graph', 7] });
    setPreferenceOwner('2|ana');
    saveHelpView({ pinned: ['users'] });
    expect(readHelpView()).toEqual({ pinned: ['users'] });
    setPreferenceOwner('1|ana');
    expect(readHelpView()).toEqual({ pinned: ['graph'] });
    expect(JSON.parse(localStorage.getItem(`${HELP_VIEW_KEY}|1|ana`))).toEqual({ pinned: ['graph'] });
    setPreferenceOwner('');
    expect(readHelpView()).toEqual({ pinned: [] });
  });

  it('takes the old value kept by user name over once, and removes it', () => {
    localStorage.setItem(LEGACY_HELP_VIEW_KEY, JSON.stringify({ ana: { pinned: ['graph'], at: 1 }, ben: { pinned: ['tasks'], at: 2 } }));
    setPreferenceOwner('1|ana');
    expect(readHelpView('ana')).toEqual({ pinned: ['graph'] });
    expect(JSON.parse(localStorage.getItem(LEGACY_HELP_VIEW_KEY))).toEqual({ ben: { pinned: ['tasks'], at: 2 } });
    // Another account with the same name does not get them again.
    setPreferenceOwner('9|ana');
    expect(readHelpView('ana')).toEqual({ pinned: [] });
    setPreferenceOwner('2|ben');
    expect(readHelpView('ben')).toEqual({ pinned: ['tasks'] });
    expect(localStorage.getItem(LEGACY_HELP_VIEW_KEY)).toBeNull();
  });

  it('survives a broken value', () => {
    setPreferenceOwner('1|ana');
    localStorage.setItem(`${HELP_VIEW_KEY}|1|ana`, 'not json');
    expect(readHelpView('ana')).toEqual({ pinned: [] });
  });
});
