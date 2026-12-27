// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { loadAnalystNote, resetAnalystNote, setAnalystNoteText } from './analystNote.js';
import { leaveReasons } from './leaveReasons.js';

describe('leaveReasons: STR results not sent (2026-12-25)', () => {
  it('names extracted STR results that would be lost', () => {
    expect(leaveReasons({ strUnsent: 1 })).toEqual(['1 STR alert has extracted results that were not sent: they will be lost.']);
    expect(leaveReasons({ strUnsent: 3 })).toEqual(['3 STR alerts have extracted results that were not sent: they will be lost.']);
    expect(leaveReasons({})).toEqual([]);
  });
});

describe('leaveReasons: unsaved Configuration (2026-12-25)', () => {
  it('names unsaved Configuration changes', () => {
    expect(leaveReasons({ configUnsaved: true })).toEqual(['Configuration has changes that are not saved: they will be lost.']);
    expect(leaveReasons({ configUnsaved: false })).toEqual([]);
  });
});

describe('leaveReasons: Analyst note kept in this tab only (2026-12-26)', () => {
  const TAB_ONLY = 'The Analyst note is kept in this tab only: reloading, closing the tab or signing out loses it.';
  afterEach(() => { resetAnalystNote(); sessionStorage.clear(); });

  it('names it when asked', () => {
    expect(leaveReasons({ noteTabOnly: true })).toEqual([TAB_ONLY]);
    expect(leaveReasons({ noteTabOnly: false })).toEqual([]);
  });

  it('reads the note when not told: text kept by the tab only counts, an empty note does not', () => {
    loadAnalystNote('user:a'); // no Service: kept in this tab
    expect(leaveReasons({})).toEqual([]);
    setAnalystNoteText('call the branch');
    expect(leaveReasons({})).toEqual([TAB_ONLY]);
    resetAnalystNote(); // signed out: cleared, nothing left to lose
    expect(leaveReasons({})).toEqual([]);
    expect(sessionStorage.getItem('linkx_analyst_note')).toBeNull();
  });
});
