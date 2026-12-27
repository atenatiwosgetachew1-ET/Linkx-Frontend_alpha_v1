import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import ConfirmTitle from '../../shared/components/ConfirmTitle.jsx';
import { useDialogFocusTrap } from '../lib/useDialogFocusTrap.js';
import { useWorkspaceLockState } from '../../shared/session/workspaceLock.js';

// Asked when a Source window is closed and its completed run was not saved
// (analyst decision 2026-11-24): closing ends the session its graph is read
// from. Escape / backdrop click keep the window (never lose a graph by
// accident). canSave false (no evidence:create, 2026-12-24): nothing can keep
// the graph, so the dialog only asks whether to close and lose it.
function SaveBeforeCloseDialogShown({ windowTitle, taskTitle, canSave = true, onSave, onClose, onCancel }) {
  const dialogRef = useRef(null);
  // The keyboard stays in the question (workspace B gap 18, 2026-12-26).
  useDialogFocusTrap(dialogRef);
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [onCancel]);

  return createPortal(
    <div
      className="linkx_confirm_overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        ref={dialogRef}
        className="linkx_confirm_box workspace_close_analysis_dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-save-before-close-title"
        aria-describedby="workspace-save-before-close-body"
      >
        <div className="linkx_confirm_header">
          <ConfirmTitle id="workspace-save-before-close-title" icon={canSave ? 'save' : 'warning'}>{canSave ? 'Save this run first?' : 'Close and lose this run’s graph?'}</ConfirmTitle>
          <button className="linkx_confirm_close" type="button" aria-label="Keep the window open" onClick={onCancel}>✕</button>
        </div>
        <div id="workspace-save-before-close-body" className="linkx_confirm_body">
          {canSave ? (
            <>
              <strong>{taskTitle || 'The analysis'}</strong> in {windowTitle || 'this Source window'} is not saved as evidence.
              Once the window is closed, its graph can no longer be shown or saved. The task itself stays in Tasks.
            </>
          ) : (
            <>
              The Service has not said it keeps the graph of <strong>{taskTitle || 'the analysis'}</strong> in {windowTitle || 'this Source window'}, and your account cannot save it as evidence.
              Once the window is closed, the graph is lost unless the Service kept it. The task itself stays in Tasks.
            </>
          )}
        </div>
        <div className="linkx_confirm_footer">
          <button type="button" className="linkx_confirm_btn_cancel" autoFocus={!canSave} onClick={onCancel}>Cancel</button>
          {canSave ? (
            <>
              <button type="button" className="linkx_confirm_btn_cancel" onClick={onClose}>Close without saving</button>
              <button type="button" className="linkx_confirm_btn_ok" autoFocus onClick={onSave}>Save as evidence</button>
            </>
          ) : (
            <button type="button" className="linkx_confirm_btn_ok" onClick={onClose}>Close anyway</button>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}

// While the lock screen is up the dialog is held, keys included, and comes
// back as it was on unlock (owner, 2026-12-26: the lock lets nothing else be used).
export default function SaveBeforeCloseDialog(props) {
  const { locked } = useWorkspaceLockState();
  return locked ? null : <SaveBeforeCloseDialogShown {...props} />;
}
