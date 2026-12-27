// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook } from '@testing-library/react';

let shared = null;
const shareActivity = vi.fn();
vi.mock('./activityShare.js', () => ({
  shareActivity: (...args) => shareActivity(...args),
  onSharedActivity: (handler) => {
    shared = handler;
    return () => { shared = null; };
  },
}));

const { useIdleTimeout } = await import('./useIdleTimeout.js');

const callbacks = () => ({ onWarn: vi.fn(), onLock: vi.fn(), onTimeout: vi.fn() });
const run = (props) => renderHook((current) => useIdleTimeout(current), { initialProps: { enabled: true, warningMs: 8000, lockMs: 12000, timeoutMs: 20000, ownerId: '7', ...props } });

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  shareActivity.mockClear();
});

// Owner, 2026-12-26: activity in any tab of the same user counts for all of
// that user's tabs (manual 04:23, 04:126).
describe('idle clock across this user’s tabs', () => {
  it('a background tab does not lock while the user works in another tab', () => {
    const cb = callbacks();
    run(cb);
    for (let second = 0; second < 30; second += 3) {
      vi.advanceTimersByTime(3000);
      shared({ owner: '7', at: Date.now() });
    }
    expect(cb.onWarn).not.toHaveBeenCalled();
    expect(cb.onLock).not.toHaveBeenCalled();
  });

  it('another user’s tabs do not count', () => {
    const cb = callbacks();
    run(cb);
    for (let second = 0; second < 15; second += 3) {
      vi.advanceTimersByTime(3000);
      shared({ owner: '8', at: Date.now() });
    }
    expect(cb.onLock).toHaveBeenCalled();
  });

  it('a locked tab does not sign out while the user works elsewhere', () => {
    const cb = callbacks();
    run({ ...cb, isLocked: true });
    for (let second = 0; second < 40; second += 3) {
      vi.advanceTimersByTime(3000);
      shared({ owner: '7', at: Date.now() });
    }
    expect(cb.onTimeout).not.toHaveBeenCalled();
  });

  it('without the user working anywhere, it warns, locks and signs out as before', () => {
    const cb = callbacks();
    const view = run(cb);
    vi.advanceTimersByTime(15000);
    expect(cb.onWarn).toHaveBeenCalledTimes(1);
    expect(cb.onLock).toHaveBeenCalled();
    view.rerender({ enabled: true, warningMs: 8000, lockMs: 12000, timeoutMs: 20000, ownerId: '7', isLocked: true, ...cb });
    vi.advanceTimersByTime(10000);
    expect(cb.onTimeout).toHaveBeenCalled();
  });

  it('tells the other tabs only the user id and the time, at most every 2 s; not from the lock screen', () => {
    const view = run(callbacks());
    window.dispatchEvent(new Event('mousemove'));
    window.dispatchEvent(new Event('keydown'));
    expect(shareActivity).toHaveBeenCalledTimes(1);
    expect(shareActivity).toHaveBeenCalledWith('7', expect.any(Number));
    vi.advanceTimersByTime(2500);
    window.dispatchEvent(new Event('mousedown'));
    expect(shareActivity).toHaveBeenCalledTimes(2);
    view.rerender({ enabled: true, warningMs: 8000, lockMs: 12000, timeoutMs: 20000, ownerId: '7', isLocked: true });
    vi.advanceTimersByTime(2500);
    window.dispatchEvent(new Event('mousemove'));
    expect(shareActivity).toHaveBeenCalledTimes(2);
  });
});
