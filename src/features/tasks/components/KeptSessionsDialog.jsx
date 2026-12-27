import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

import { useCan } from '../../../auth/useCan.js';
import ConfirmTitle from '../../../shared/components/ConfirmTitle.jsx';

// Shown each time the Tasks window's Kept tab is opened with runs in it
// (analyst decision 2026-11-24): they have finished, but each still uses an
// analysis session.
export default function KeptSessionsDialog({ kept, usage, onClose }) {
  const can = useCan();
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const one = kept === 1;
  return createPortal(
    <div
      className="linkx_confirm_overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="linkx_confirm_box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tasks-kept-title"
        aria-describedby="tasks-kept-body"
      >
        <div className="linkx_confirm_header">
          <ConfirmTitle id="tasks-kept-title" icon="session">{one ? 'This run is using a session' : 'These runs are using sessions'}</ConfirmTitle>
          <button className="linkx_confirm_close" type="button" aria-label="Close" onClick={onClose}>✕</button>
        </div>
        <div id="tasks-kept-body" className="linkx_confirm_body">
          <strong>{one ? '1 finished run keeps' : `${kept} finished runs keep`} {kept} of your {usage.limit} analysis sessions</strong> open, so {one ? 'its graph' : 'their graphs'} can
          still be shown and saved ({Math.min(usage.used, usage.limit)} of {usage.limit} sessions in use now).
          {/* Saving is offered only to accounts that may save evidence; Release
              session is in each task's details, not here (2026-12-25). */}
          {can('evidence:create')
            ? ` To free ${one ? 'it' : 'them'}, save ${one ? 'the run' : 'each run'} as evidence with its graph, or select ${one ? 'the task' : 'each task'} and press Release session in its details.`
            : ` To free ${one ? 'it' : 'them'}, select ${one ? 'the task' : 'each task'} and press Release session in its details.`}
        </div>
        <div className="linkx_confirm_footer">
          <button type="button" className="linkx_confirm_btn_ok" autoFocus onClick={onClose}>Got it</button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
