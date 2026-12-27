import { useEffect, useRef } from 'react';

import { onSharedActivity, shareActivity } from './activityShare.js';

const DEFAULT_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
// Activity is told to the other tabs at most this often.
const SHARE_EVERY_MS = 2000;

export function useIdleTimeout({
  enabled = true,
  warningMs = 12 * 60 * 1000,
  lockMs = 15 * 60 * 1000,
  timeoutMs = 30 * 60 * 1000,
  isLocked = false,
  // Changing it restarts the idle clock (production idleResetSeq: unlock,
  // logout and a fresh session start counting from now).
  resetKey = 0,
  // The signed-in user's id (activityShare.js): activity in any of this
  // user's tabs counts here too (owner, 2026-12-26). '' keeps this tab alone.
  ownerId = '',
  onWarn,
  onLock,
  onTimeout,
}) {
  const lastActivityRef = useRef(Date.now());
  const hasWarnedRef = useRef(false);
  const lastSharedRef = useRef(0);
  // Keep latest callbacks without re-subscribing listeners on every render.
  const callbacksRef = useRef({ onWarn, onLock, onTimeout });
  callbacksRef.current = { onWarn, onLock, onTimeout };

  useEffect(() => {
    if (!enabled) return undefined;
    // Unlocked (or reset): count from now, otherwise the time spent locked
    // re-locks the workspace on the next tick.
    if (!isLocked) {
      lastActivityRef.current = Date.now();
      hasWarnedRef.current = false;
    }

    const handleActivity = () => {
      // Moving the mouse over the lock screen is not activity.
      if (isLocked) return;
      const now = Date.now();
      lastActivityRef.current = now;
      hasWarnedRef.current = false;
      if (ownerId && now - lastSharedRef.current >= SHARE_EVERY_MS) {
        lastSharedRef.current = now;
        shareActivity(ownerId, now);
      }
    };

    // The same user working in another tab: this one counts from there,
    // locked or not, so it neither locks nor signs out meanwhile. Each tab
    // still warns, locks and signs out by the newest activity of them all.
    const leaveShare = ownerId
      ? onSharedActivity(({ owner, at }) => {
        if (owner !== ownerId) return;
        const now = Date.now();
        // A time from the future (another clock) counts as now.
        const when = Math.min(at, now);
        if (when <= lastActivityRef.current) return;
        lastActivityRef.current = when;
        hasWarnedRef.current = false;
      })
      : () => {};

    DEFAULT_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, { passive: true });
    });

    const intervalId = setInterval(() => {
      const now = Date.now();
      const elapsed = now - lastActivityRef.current;

      if (!isLocked) {
        if (elapsed >= warningMs && !hasWarnedRef.current) {
          hasWarnedRef.current = true;
          callbacksRef.current.onWarn?.();
        }
        if (elapsed >= lockMs) {
          callbacksRef.current.onLock?.();
        }
      } else {
        if (elapsed >= timeoutMs) {
          callbacksRef.current.onTimeout?.();
        }
      }
    }, 5000);

    return () => {
      DEFAULT_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });
      leaveShare();
      clearInterval(intervalId);
    };
  }, [enabled, isLocked, warningMs, lockMs, timeoutMs, resetKey, ownerId]);
}
