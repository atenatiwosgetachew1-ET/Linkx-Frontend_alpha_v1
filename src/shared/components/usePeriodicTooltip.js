import { useEffect } from 'react';
import { announceTooltip } from './tooltipAnnounce.js';

export const TOOLTIP_ANNOUNCE_INTERVAL = 15_000;
const FIRST_MS = 2_000;
const SHOWN_MS = 4_000;

export function usePeriodicTooltip(ref, { enabled = true, interval = TOOLTIP_ANNOUNCE_INTERVAL, offset = 0 } = {}) {
  useEffect(() => {
    if (!enabled) return undefined;
    const announce = () => announceTooltip(ref.current, SHOWN_MS);
    const first = window.setTimeout(announce, FIRST_MS + offset);
    let repeats;
    const start = window.setTimeout(() => {
      announce();
      repeats = window.setInterval(announce, interval);
    }, interval + offset);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(start);
      window.clearInterval(repeats);
    };
  }, [enabled, interval, offset, ref]);
}
