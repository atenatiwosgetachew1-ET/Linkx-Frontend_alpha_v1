// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { forgetTokenDeadline, isTokenEnded, noteTokenReceived, readTokenSubject, tokenDeadline } from './tokenLifetime.js';

// A token the Service issued at `iat` for `seconds` (its clock, in seconds).
const jwt = (iat, seconds, more = {}) => `h.${btoa(JSON.stringify({ iat, exp: iat + seconds, sub: '7', ...more }))}.sig${iat}`;

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-29T10:00:00Z'));
});
afterEach(() => vi.useRealTimers());

describe('how long a token holds, on this computer’s clock', () => {
  it('counts the token’s own length from its arrival, whatever the Service’s clock says', () => {
    // The Service's clock is two hours ahead of this computer's.
    const serverNow = Math.floor(Date.now() / 1000) + 7200;
    const token = jwt(serverNow, 1800);
    noteTokenReceived(token);
    expect(tokenDeadline(token)).toBe(Date.now() + 1800 * 1000);
    expect(isTokenEnded(token)).toBe(false);
    vi.advanceTimersByTime(1801 * 1000);
    expect(isTokenEnded(token)).toBe(true);
  });

  it('a token two hours "old" by a clock that runs ahead is not ended on arrival', () => {
    const serverNow = Math.floor(Date.now() / 1000) - 7200;
    const token = jwt(serverNow, 1800);
    noteTokenReceived(token);
    expect(isTokenEnded(token)).toBe(false);
  });

  it('reads `exp` for a token whose arrival was not noted, and for another token', () => {
    const now = Math.floor(Date.now() / 1000);
    noteTokenReceived(jwt(now, 1800));
    const other = jwt(now - 4000, 1800);
    expect(isTokenEnded(other)).toBe(true);
    forgetTokenDeadline();
    expect(tokenDeadline(jwt(now, 60))).toBe((now + 60) * 1000);
  });

  it('unknown is not ended; the subject is read for a renewed token', () => {
    expect(isTokenEnded('not-a-token')).toBe(false);
    expect(isTokenEnded('')).toBe(false);
    expect(readTokenSubject(jwt(1, 2))).toBe('7');
    expect(readTokenSubject('x')).toBe('');
  });
});
