import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import ConfirmTitle from '../../shared/components/ConfirmTitle.jsx';
import { endSignOutFromLock, setSigningOut, useWorkspaceLockState } from '../../shared/session/workspaceLock.js';

// Asked on Sign out when something would be lost (lib/leaveReasons.js).
// Escape / backdrop click stay signed in.
// running: a run with a seat is going; it is kept or stopped, as chosen.
// While the lock screen is up it is held (owner, 2026-12-26: nothing else is
// usable there), unless Sign out was pressed on the lock screen itself: then
// it shows over the lock screen.
export default function SignOutDialog({ reasons, remembered, running = 0, onSignOut, onStopAndSignOut, onCancel }) {
  const { locked, signOutFromLock } = useWorkspaceLockState();
  const held = locked && !signOutFromLock;
  const cancel = () => {
    endSignOutFromLock();
    onCancel();
  };
  const cancelRef = useRef(cancel);
  cancelRef.current = cancel;

  useEffect(() => {
    if (held) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      cancelRef.current();
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [held]);

  if (held) return null;
  // Stopping the runs takes a moment before the sign-out: said meanwhile
  // (SessionLifecycle shows "Signing out…").
  const stopAndSignOut = () => {
    setSigningOut('stop');
    onStopAndSignOut();
  };

  return createPortal(
    <div className={`linkx_confirm_overlay${locked ? ' is-over-lock' : ''}`} role="presentation" onClick={(event) => { if (event.target === event.currentTarget) cancel(); }}>
      <section className="linkx_confirm_box" role="dialog" aria-modal="true" aria-labelledby="workspace-signout-title" aria-describedby="workspace-signout-body">
        <div className="linkx_confirm_header">
          <ConfirmTitle id="workspace-signout-title" icon="signOut">Sign out now?</ConfirmTitle>
          <button className="linkx_confirm_close" type="button" aria-label="Stay signed in" onClick={cancel}>✕</button>
        </div>
        <div id="workspace-signout-body" className="linkx_confirm_body">
          <ul className="workspace_leave_reasons">{reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          {remembered ? <p>Your windows can be restored when you sign in again.</p> : null}
        </div>
        <div className="linkx_confirm_footer">
          {running ? (
            <button type="button" className="linkx_confirm_btn_cancel" onClick={stopAndSignOut}>Stop it and sign out</button>
          ) : null}
          <button type="button" className="linkx_confirm_btn_cancel" onClick={onSignOut}>{running ? 'Keep running and sign out' : 'Sign out anyway'}</button>
          <button type="button" className="linkx_confirm_btn_ok" autoFocus onClick={cancel}>Stay</button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
