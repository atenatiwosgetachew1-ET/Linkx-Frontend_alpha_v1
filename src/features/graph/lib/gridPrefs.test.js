// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_GRID_PREFS, GRID_PREFS_KEY, getGridPrefs, normalizeGridPrefs, resetGridPrefsCache, setGridPref, subscribeGridPrefs } from './gridPrefs.js';

beforeEach(() => {
  localStorage.clear();
  resetGridPrefsCache();
});

describe('grid choices', () => {
  it('start as graph units, without snapping; what cannot be read is the default', () => {
    expect(getGridPrefs()).toEqual(DEFAULT_GRID_PREFS);
    expect(normalizeGridPrefs({ unit: 'miles', snap: 'yes' })).toEqual(DEFAULT_GRID_PREFS);
    expect(normalizeGridPrefs({ unit: 'cm', snap: true })).toEqual({ unit: 'cm', snap: true });
  });

  it('are kept on the device and told to every window, only when they change', () => {
    const listener = vi.fn();
    const stop = subscribeGridPrefs(listener);
    setGridPref('unit', 'in');
    setGridPref('snap', true);
    setGridPref('snap', true);
    setGridPref('unit', 'miles'); // not a unit: stays inches
    expect(getGridPrefs()).toEqual({ unit: 'in', snap: true });
    expect(JSON.parse(localStorage.getItem(GRID_PREFS_KEY))).toEqual({ unit: 'in', snap: true });
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    resetGridPrefsCache();
    expect(getGridPrefs()).toEqual({ unit: 'in', snap: true });
  });
});
