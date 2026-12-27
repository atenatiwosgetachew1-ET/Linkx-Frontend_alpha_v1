import React, { useCallback, useEffect, useRef, useState } from 'react';

import { useNoticeHistory } from '../../shared/notifications/useNoticeHistory.js';
import { useWorkspaceLockState } from '../../shared/session/workspaceLock.js';

// The notification list (owner, 2026-12-26): a bell at the foot of the
// launcher with the number of notices not seen yet, and a panel listing the
// notices and messages shown in this tab, newest first (the last 50). Kept in
// memory only: cleared on sign-out, for another account, and when the tab
// closes. Personal, so every account has it.
export const BELL_ICON = 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0';

const LEVEL_WORD = { success: 'Done', info: 'Information', warning: 'Warning', error: 'Error' };

const clock = (at) => {
  try {
    return new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

export default function NoticeCenter({ owner, renderIcon, onOpened }) {
  const { entries, unseen, seenSeq, markSeen, remove, clear } = useNoticeHistory();
  const { locked } = useWorkspaceLockState();
  const [open, setOpen] = useState(false);
  // What was new when the panel opened stays marked while it is open.
  const [newAbove, setNewAbove] = useState(0);
  const wrapRef = useRef(null);
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  // Another account, or signing out: the list starts empty.
  useEffect(() => {
    clear();
    return () => clear();
  }, [owner, clear]);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    setNewAbove(seenSeq);
    markSeen();
    setOpen(true);
    onOpened?.();
  };

  // Seen while it is open: what arrives meanwhile is not counted as new.
  useEffect(() => {
    if (open && unseen) markSeen();
  }, [open, unseen, markSeen]);

  useEffect(() => {
    if (locked) setOpen(false);
  }, [locked]);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.focus();
    const onPointer = (event) => {
      if (!wrapRef.current?.contains(event.target)) close();
    };
    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, [open, close]);

  const label = unseen ? `Notifications: ${unseen} new` : 'Notifications';

  return (
    <div className="workspace_notices" ref={wrapRef}>
      <button
        ref={buttonRef}
        className="workspace_launcher_button workspace_notices_button linkx_tooltip_anchor"
        type="button"
        data-tooltip={label}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={toggle}
      >
        {renderIcon(BELL_ICON)}
        <span className="workspace_launcher_label">Notifications</span>
        {unseen > 0 ? (
          <>
            <span className="workspace_launcher_badge_dot is-item is-notices" aria-hidden="true" />
            <span className="workspace_launcher_count is-notices" aria-hidden="true">{unseen > 99 ? '99+' : unseen}</span>
          </>
        ) : null}
      </button>
      {open ? (
        <div
          ref={panelRef}
          className="workspace_notices_panel"
          role="dialog"
          aria-label="Notifications"
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              close(true);
            }
          }}
        >
          <header className="workspace_notices_head">
            <strong>Notifications</strong>
            <span className="workspace_notices_total">{entries.length}</span>
            <button
              type="button"
              className="workspace_notices_clear"
              disabled={!entries.length}
              title={entries.length ? 'Remove every notification from the list' : 'Nothing to clear'}
              onClick={clear}
            >
              Clear all
            </button>
          </header>
          {entries.length ? (
            <ul className="workspace_notices_list">
              {entries.map((entry) => (
                <li key={entry.id} className={'workspace_notices_item is-' + entry.level + (entry.seq > newAbove ? ' is-new' : '')}>
                  <i className="workspace_notices_mark" aria-hidden="true" />
                  <div className="workspace_notices_text">
                    <strong>{entry.title}</strong>
                    <p>{entry.message}</p>
                    <small>{[LEVEL_WORD[entry.level], entry.source, clock(entry.at)].filter(Boolean).join(' · ')}</small>
                  </div>
                  <button
                    type="button"
                    className="workspace_notices_remove"
                    aria-label={'Remove ' + entry.title}
                    title="Remove from the list"
                    onClick={() => remove(entry.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="workspace_notices_empty" role="status">No notifications yet.</p>
          )}
          <p className="workspace_notices_hint">The last 50, in this tab only. Signing out or closing the tab clears them.</p>
        </div>
      ) : null}
    </div>
  );
}
