import React, { useEffect, useRef } from 'react';

import { announceTooltip } from '../../../shared/components/tooltipAnnounce.js';

// The graph was loaded while its run was going (owner, 2026-12-04): a small
// dot at the head of the toolbar. While the run goes it sends out ripples
// (and the toolbar's bottom edge carries a passing streak, graph.css
// `.is-run-live`); once the run has finished (`finished`) it holds still.
// Either way its tooltip shows by itself now and then. Clicking it loads the
// graph again; the latest graph in, the dot is gone.
const FIRST_MS = 2000;
const EVERY_MS = 15000;
const SHOWN_MS = 4000;

export default function RunLivePulse({ onReload, finished = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const announce = () => announceTooltip(ref.current, SHOWN_MS);
    const first = window.setTimeout(announce, FIRST_MS);
    const every = window.setInterval(announce, EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      className={`graph_window_run_pulse linkx_tooltip_anchor${finished ? ' is-finished' : ''}`}
      aria-label={finished ? 'Run finished: reload' : 'Run going: reload'}
      data-tooltip-placement="bottom"
      data-tooltip={finished
        ? 'Run finished: the graph here was loaded before the end. Click the dot to load the whole graph (edits made here are lost).'
        : 'Run going: new data is arriving. Click the dot to load it.'}
      onClick={onReload}
    >
      <span className="graph_window_run_pulse_dot" aria-hidden="true" />
    </button>
  );
}
