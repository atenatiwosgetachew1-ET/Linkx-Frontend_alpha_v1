// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PREFERENCE_OWNERS_KEY, getPreferenceOwner, setPreferenceOwner, subscribePreferenceOwner, userPreference } from './preferenceOwner.js';
import { GRAPH_DEFAULTS_LEGACY_KEY, forgetGraphDefaults, getGraphDefaults, graphDefaultsKey, setGraphDefaults } from '../../features/graph/lib/graphDefaults.js';
import { TABLE_DEFAULTS_LEGACY_KEY, forgetTableDefaults, getTableDefaults, setTableDefaults } from '../../features/table/lib/tableDefaults.js';
import { CHART_DEFAULTS_LEGACY_KEY, forgetChartDefaults, getChartDefaults, subscribeChartDefaults } from '../../features/chart/lib/chartDefaults.js';
import { OVERLAY_PREFS_KEY, getOverlayPrefs, resetOverlayPrefsCache } from '../../features/graph/lib/overlayPrefs.js';
import { ICON_SETS_LEGACY_KEY, createIconSet, forgetIconSets, getIconSets } from '../../features/graph/lib/iconSets.js';

afterEach(() => {
  setPreferenceOwner('');
  localStorage.clear();
  forgetGraphDefaults();
  forgetTableDefaults();
  forgetChartDefaults();
  resetOverlayPrefsCache();
  forgetIconSets();
  vi.restoreAllMocks();
});

describe('per-user preferences', () => {
  it('keeps each account\'s defaults and icon sets apart, and reloads them when the account changes', () => {
    setPreferenceOwner('1|ana');
    setGraphDefaults({ limit: { max: 120 } });
    setTableDefaults({ tab: 'links' });
    createIconSet({ name: 'Ana set' });
    expect(graphDefaultsKey()).toBe('linkx.graph.defaults.v2|1|ana');
    expect(JSON.parse(localStorage.getItem('linkx.graph.defaults.v2|1|ana')).limit.max).toBe(120);

    setPreferenceOwner('2|ben');
    expect(getGraphDefaults().limit.max).toBe(25);
    expect(getTableDefaults().tab).toBe('nodes');
    expect(getIconSets().sets).toEqual([]);

    setPreferenceOwner('1|ana');
    expect(getGraphDefaults().limit.max).toBe(120);
    expect(getTableDefaults().tab).toBe('links');
    expect(getIconSets().sets.map((set) => set.name)).toEqual(['Ana set']);
  });

  it('lets the first account that reads them adopt the old browser-wide values, once', () => {
    localStorage.setItem(GRAPH_DEFAULTS_LEGACY_KEY, JSON.stringify({ limit: { max: 77 } }));
    localStorage.setItem(TABLE_DEFAULTS_LEGACY_KEY, JSON.stringify({ tab: 'links' }));
    localStorage.setItem(CHART_DEFAULTS_LEGACY_KEY, JSON.stringify({ scope: 'all' }));
    localStorage.setItem(OVERLAY_PREFS_KEY, JSON.stringify({ legend: false }));
    localStorage.setItem(ICON_SETS_LEGACY_KEY, JSON.stringify({ sets: [{ name: 'Old set', icons: [] }] }));

    setPreferenceOwner('1|ana');
    expect(getGraphDefaults().limit.max).toBe(77);
    expect(getTableDefaults().tab).toBe('links');
    expect(getChartDefaults().scope).toBe('all');
    expect(getOverlayPrefs().legend).toBe(false);
    expect(getIconSets().sets.map((set) => set.name)).toEqual(['Old set']);
    [GRAPH_DEFAULTS_LEGACY_KEY, TABLE_DEFAULTS_LEGACY_KEY, CHART_DEFAULTS_LEGACY_KEY, OVERLAY_PREFS_KEY, ICON_SETS_LEGACY_KEY]
      .forEach((key) => expect(localStorage.getItem(key)).toBeNull());
    expect(localStorage.getItem('linkx.graph.icon_sets.v2|1|ana')).not.toBeNull();

    // Nothing goes over to a second account.
    setPreferenceOwner('2|ben');
    expect(getGraphDefaults().limit.max).toBe(25);
    expect(getOverlayPrefs().legend).toBe(true);
    expect(getIconSets().sets).toEqual([]);
  });

  it('tells the stores\' listeners when the account changes (after the render, when deferred)', async () => {
    const listener = vi.fn();
    const stop = subscribeChartDefaults(listener);
    const owners = vi.fn();
    const stopOwners = subscribePreferenceOwner(owners);
    setPreferenceOwner('1|ana', { defer: true });
    expect(getPreferenceOwner()).toBe('1|ana');
    expect(listener).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(owners).toHaveBeenCalledTimes(1);
    stop();
    stopOwners();
  });

  it('says when the browser would not keep a change', () => {
    setPreferenceOwner('1|ana');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    expect(setGraphDefaults({ limit: { max: 50 } })).toBe(false);
    // Held for this visit.
    expect(getGraphDefaults().limit.max).toBe(50);
    expect(setTableDefaults({ tab: 'links' })).toBe(false);
  });

  it('keeps the newest 20 accounts only, and forgets the values of the others', () => {
    const pref = userPreference('linkx.test.thing.v2', '');
    for (let index = 1; index <= 21; index += 1) {
      vi.spyOn(Date, 'now').mockReturnValue(1000 + index);
      setPreferenceOwner(`${index}|user${index}`);
      pref.write('x');
    }
    vi.spyOn(Date, 'now').mockReturnValue(5000);
    setPreferenceOwner('22|user22');
    const owners = JSON.parse(localStorage.getItem(PREFERENCE_OWNERS_KEY));
    expect(Object.keys(owners)).toHaveLength(20);
    expect(owners['1|user1']).toBeUndefined();
    expect(localStorage.getItem('linkx.test.thing.v2|1|user1')).toBeNull();
    expect(localStorage.getItem('linkx.test.thing.v2|2|user2')).toBeNull();
    expect(localStorage.getItem('linkx.test.thing.v2|3|user3')).toBe('x');
  });
});
