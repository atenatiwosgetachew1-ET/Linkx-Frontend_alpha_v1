// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

import { RELEASE_SEEN_BASE, RELEASE_SEEN_KEEP, hasSeenRelease, markReleaseSeen, resetReleaseSeenForTests, releaseStamp } from './releaseNotes.js';

afterEach(() => {
  localStorage.clear();
  resetReleaseSeenForTests();
});

// Coverage D gap 18 (2026-12-26): the What's new marks stay bounded.
describe('What’s new seen marks', () => {
  it('are kept per account, the newest few versions only', () => {
    ['1.0.0', '1.1.0', '1.1.3', '1.2.0', '1.2.1', '1.2.2', '1.10.0'].forEach((version) => markReleaseSeen(version, '1|ana'));
    resetReleaseSeenForTests();
    const kept = JSON.parse(localStorage.getItem(`${RELEASE_SEEN_BASE}|1|ana`));
    expect(kept).toHaveLength(RELEASE_SEEN_KEEP);
    expect(kept[0]).toBe('1.10.0');
    expect(hasSeenRelease('1.2.2', '1|ana')).toBe(true);
    expect(hasSeenRelease('1.0.0', '1|ana')).toBe(false);
    expect(hasSeenRelease('1.2.2', '2|ben')).toBe(false);
  });

  it('take the old one-key-per-version marks over once, and remove them', () => {
    localStorage.setItem('linkx_release_seen:1.2.0:1|ana', '1');
    localStorage.setItem('linkx_release_seen:1.1.3:1|ana', '1');
    localStorage.setItem('linkx_release_seen:preview:1.3.0:2|ben', '1');
    expect(hasSeenRelease('1.2.0', '1|ana')).toBe(true);
    expect(hasSeenRelease('preview:1.3.0', '2|ben')).toBe(true);
    expect(Object.keys(localStorage).filter((key) => key.startsWith('linkx_release_seen:'))).toEqual([]);
  });
});

describe('the What\'s new pill (2026-12-27)', () => {
  it('holds the version and release date only', () => {
    expect(releaseStamp('1.2.3', '2026-12-27')).toBe('Version 1.2.3 · Released 27 December 2026');
    expect(releaseStamp('1.2.0')).toBe('Version 1.2.0');
    expect(releaseStamp('1.2.0', 'soon')).toBe('Version 1.2.0');
  });
});
