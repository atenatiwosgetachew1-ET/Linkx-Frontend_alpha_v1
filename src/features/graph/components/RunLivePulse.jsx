import React, { useRef } from 'react';

import { usePeriodicTooltip } from '../../../shared/components/usePeriodicTooltip.js';

// The graph was loaded while its run was going (owner, 2026-12-04): a small
// dot at the head of the toolbar. While the run goes it sends out ripples
// (and the toolbar's bottom edge carries a passing streak, graph.css
// `.is-run-live`); once the run has finished (`finished`) it holds still.
// Either way its tooltip shows by itself now and then. Clicking it loads the
// graph again; the latest graph in, the dot is gone.
export default function RunLivePulse({ onReload, finished = false }) {
  const ref = useRef(null);
  usePeriodicTooltip(ref);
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
