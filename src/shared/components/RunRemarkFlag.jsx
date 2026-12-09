import React, { useRef } from 'react';
import { TOOLTIP_ANNOUNCE_INTERVAL, usePeriodicTooltip } from './usePeriodicTooltip.js';

// What the data's runs were made with, beside a window's other flags: shown
// for an override and for what was not recorded (shared/runSettings.js).
export default function RunRemarkFlag({ remark, iconOnly = false, announce = false, announcementOffset = 0 }) {
  const ref = useRef(null);
  usePeriodicTooltip(ref, {
    enabled: Boolean(remark?.marked && iconOnly && announce),
    interval: TOOLTIP_ANNOUNCE_INTERVAL * 2,
    offset: announcementOffset,
  });
  if (!remark?.marked) return null;
  return (
    <span ref={ref} className={`graph_window_flag linkx_tooltip_anchor${remark.kind === 'overridden' ? ' is-warning' : ''}${iconOnly ? ' is-warning-icon' : ''}`}
      role="note" tabIndex={iconOnly ? 0 : undefined} aria-label={iconOnly ? remark.label : undefined}
      data-tooltip-placement="bottom" data-tooltip={remark.text}>
      {iconOnly ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M10.6 4.7a1.6 1.6 0 0 1 2.8 0l8 13.5A1.6 1.6 0 0 1 20 20.6H4a1.6 1.6 0 0 1-1.4-2.4z" />
          <path className="graph_run_warning_mark" d="M12 9.4v4.7m0 2.7v.1" />
        </svg>
      ) : remark.label}
    </span>
  );
}
