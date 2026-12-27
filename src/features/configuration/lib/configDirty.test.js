import { afterEach, describe, expect, it, vi } from 'vitest';

import { isConfigDirty, resetConfigDirty, setConfigDirty, subscribeConfigDirty } from './configDirty.js';

afterEach(() => resetConfigDirty());

describe('configDirty', () => {
  it('tracks parts by key and answers for all or a prefix', () => {
    expect(isConfigDirty()).toBe(false);
    setConfigDirty('domains:mapping', true);
    expect(isConfigDirty()).toBe(true);
    expect(isConfigDirty('domains:')).toBe(true);
    expect(isConfigDirty('window')).toBe(false);
    setConfigDirty('domains:mapping', false);
    expect(isConfigDirty()).toBe(false);
  });

  it('tells listeners only on a change, and reset clears everything', () => {
    const fn = vi.fn();
    const stop = subscribeConfigDirty(fn);
    setConfigDirty('window', true);
    setConfigDirty('window', true);
    expect(fn).toHaveBeenCalledTimes(1);
    resetConfigDirty();
    expect(isConfigDirty()).toBe(false);
    expect(fn).toHaveBeenCalledTimes(2);
    stop();
    setConfigDirty('window', true);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
