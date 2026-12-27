import React, { useRef } from 'react';
import { createPortal } from 'react-dom';

import ConfirmTitle from '../../shared/components/ConfirmTitle.jsx';
import { WORKSPACE_WINDOW_LABELS } from '../state/workspaceTypes.js';
import { planRestore, windowOutcome } from '../lib/workspaceCopy.js';
import { useDialogFocusTrap } from '../lib/useDialogFocusTrap.js';
import { useWorkspaceLockState } from '../../shared/session/workspaceLock.js';

const STATES = {
  full: { label: 'Comes back', mark: 'M5 12l5 5L20 7' },
  partial: { label: 'Comes back in part', mark: 'M6 12h12' },
  lost: { label: 'Cannot come back', mark: 'M6 6l12 12M18 6L6 18' },
};
const Mark = ({ d, className }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={d} /></svg>
);

// Asked after a reload or a sign-in when a last workspace is kept (compact:
// analyst decision 2026-11-24), laid out as the confirmation box (header
// with its line, a sentence, then the windows, the same footer).
// No × : it has no third answer. Each window's pill says in its tooltip what
// comes back of it. Both answers are explicit: Escape and a click outside do
// nothing. iconPaths: { [window type]: path }.
// plan: planRestore's answer for this account now (workspace B gap 6,
// 2026-12-26): only the windows that will open are marked as coming back;
// those that will not (no permission, no free analysis session, over a
// window limit) are listed apart, each with its reason.
function RestoreWorkspaceDialogShown({ copy, plan = null, iconPaths = {}, busy = false, onRestore, onFresh }) {
  const dialogRef = useRef(null);
  // The keyboard stays in the question (workspace B gap 18).
  useDialogFocusTrap(dialogRef);
  const count = copy.windows.length;
  const { opens, refused } = plan || planRestore(copy);
  const when = new Date(copy.savedAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return createPortal(
    <div className="linkx_confirm_overlay" role="presentation">
      <section ref={dialogRef} className="linkx_confirm_box workspace_restore" role="dialog" aria-modal="true" aria-labelledby="workspace-restore-title" aria-describedby="workspace-restore-body">
        <div className="linkx_confirm_header">
          <ConfirmTitle id="workspace-restore-title" icon="restore">Restore your last workspace?</ConfirmTitle>
        </div>
        <div id="workspace-restore-body" className="linkx_confirm_body workspace_restore_body">
          <p className="workspace_restore_lead">
            You left {count === 1 ? '1 window' : `${count} windows`} open ({when}). Point at one to see what comes back of it.
          </p>
          {opens.length ? (
          <ul className="workspace_restore_list" aria-label="Windows">
          {opens.map((item) => {
            const { state, note } = windowOutcome(item, copy);
            const tooltip = `${STATES[state].label}. ${note}`;
            return (
              <li key={item.id}>
                {/* In the tab order, so the keyboard reaches the tooltip. */}
                <span
                  className={`workspace_restore_pill is-${state} linkx_tooltip_anchor`}
                  role="note"
                  tabIndex={0}
                  data-tooltip={tooltip}
                  aria-label={`${WORKSPACE_WINDOW_LABELS[item.type]}${item.customTitle ? `, ${item.customTitle}` : ''}. ${tooltip}`}
                >
                  <Mark className="workspace_restore_icon" d={iconPaths[item.type] || ''} />
                  <span className="workspace_restore_name">
                    <strong>{WORKSPACE_WINDOW_LABELS[item.type]}</strong>
                    {item.customTitle ? <small>{item.customTitle}</small> : null}
                  </span>
                  <Mark className="workspace_restore_mark" d={STATES[state].mark} />
                </span>
              </li>
            );
          })}
          </ul>
          ) : null}
          {refused.length ? (
            <>
              <p className="workspace_restore_lead" id="workspace-restore-refused">Will not open now:</p>
              <ul className="workspace_restore_list" aria-labelledby="workspace-restore-refused">
                {refused.map(({ item, reason }) => (
                  <li key={item.id}>
                    <span
                      className="workspace_restore_pill is-lost linkx_tooltip_anchor"
                      role="note"
                      tabIndex={0}
                      data-tooltip={`Will not open. ${reason}`}
                      aria-label={`${WORKSPACE_WINDOW_LABELS[item.type]}${item.customTitle ? `, ${item.customTitle}` : ''}. Will not open. ${reason}`}
                    >
                      <Mark className="workspace_restore_icon" d={iconPaths[item.type] || ''} />
                      <span className="workspace_restore_name">
                        <strong>{WORKSPACE_WINDOW_LABELS[item.type]}{item.customTitle ? `, ${item.customTitle}` : ''}</strong>
                        <small>{reason}</small>
                      </span>
                      <Mark className="workspace_restore_mark" d={STATES.lost.mark} />
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <div className="linkx_confirm_footer">
          <button type="button" className="linkx_confirm_btn_cancel" disabled={busy} onClick={onFresh}>Start fresh</button>
          <button type="button" className="linkx_confirm_btn_ok" autoFocus disabled={busy} onClick={onRestore}>{busy ? 'Restoring…' : 'Restore'}</button>
        </div>
      </section>
    </div>,
    document.body,
  );
}

// While the lock screen is up the dialog is held, keys included, and comes
// back as it was on unlock (owner, 2026-12-26: the lock lets nothing else be used).
export default function RestoreWorkspaceDialog(props) {
  const { locked } = useWorkspaceLockState();
  return locked ? null : <RestoreWorkspaceDialogShown {...props} />;
}
