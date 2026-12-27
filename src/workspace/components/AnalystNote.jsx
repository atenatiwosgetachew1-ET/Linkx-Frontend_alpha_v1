import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import ConfirmTitle from '../../shared/components/ConfirmTitle.jsx';
import {
  NOTE_PLACES,
  NOTE_SYNC,
  NOTE_WORD_LIMIT,
  analystNoteClearHint,
  clearAnalystNote,
  closeAnalystNote,
  countWords,
  isAnalystNoteEditable,
  keepThisAnalystNote,
  placeBox,
  retryAnalystNote,
  setAnalystNoteBox,
  setAnalystNoteText,
  takeOtherAnalystNote,
  useAnalystNote,
} from '../lib/analystNote.js';

// What the footer says of where the text is: [label, tone, tooltip].
const syncLine = (note) => {
  if (note.place === NOTE_PLACES.TAB) return ['Kept in this tab only', 'muted', 'The Service does not keep this note: it is gone when the page reloads, the tab closes or you sign out.'];
  if (note.place === NOTE_PLACES.LOADING) return ['Loading…', 'muted', ''];
  if (note.sync === NOTE_SYNC.UNREAD) return ['Not loaded, retrying', 'warn', 'The Service could not be reached. The note can be edited once it is loaded.'];
  if (note.sync === NOTE_SYNC.FAILED) return ['Not saved, retrying', 'warn', 'The Service could not save it. Your text stays here.'];
  if (note.sync === NOTE_SYNC.PENDING || note.sync === NOTE_SYNC.SAVING) return ['Saving…', 'muted', ''];
  if (note.sync === NOTE_SYNC.CONFLICT) return ['Changed elsewhere', 'warn', ''];
  const until = note.expiresAt ? new Date(note.expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';
  return ['Saved', 'muted', `Kept privately for you by the Service${until ? `, until ${until} unless changed again` : ', 30 days after its last change'}.`];
};

const STEP = 16;
const KEY_STEPS = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };

// The Analyst note (lib/analystNote.js): a sticky note over every window and
// the launcher, under confirmations, notifications and the lock screen.
// Dragged by its bar, resized by its folded corner, cleared after asking.
export default function AnalystNote() {
  const note = useAnalystNote();
  const [live, setLive] = useState(null);
  const [cut, setCut] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [, setViewport] = useState(0);
  const gestureRef = useRef(null);

  useEffect(() => {
    const onResize = () => setViewport((value) => value + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!note.open) return null;
  const box = placeBox(live || note.box);
  const words = countWords(note.text);
  const editable = isAnalystNoteEditable(note);
  const [syncLabel, syncTone, syncTooltip] = syncLine(note);
  const canRetry = note.sync === NOTE_SYNC.FAILED || note.sync === NOTE_SYNC.UNREAD;
  const clearBlock = analystNoteClearHint(note);

  const startGesture = (kind) => (event) => {
    if (event.button !== 0 || event.target.closest('button:not(.analyst_note_fold)')) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    gestureRef.current = { kind, startX: event.clientX, startY: event.clientY, box };
  };
  const moveGesture = (event) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    setLive(gesture.kind === 'move'
      ? { ...gesture.box, x: gesture.box.x + dx, y: gesture.box.y + dy }
      : { ...gesture.box, width: gesture.box.width + dx, height: gesture.box.height + dy });
  };
  const endGesture = () => {
    if (!gestureRef.current) return;
    gestureRef.current = null;
    if (live) setAnalystNoteBox(placeBox(live));
    setLive(null);
  };
  const onKeyStep = (kind) => (event) => {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    setAnalystNoteBox(placeBox(kind === 'move'
      ? { ...box, x: box.x + step[0], y: box.y + step[1] }
      : { ...box, width: box.width + step[0], height: box.height + step[1] }));
  };
  const gestureHandlers = (kind) => ({
    onPointerDown: startGesture(kind),
    onPointerMove: moveGesture,
    onPointerUp: endGesture,
    onPointerCancel: endGesture,
    onKeyDown: onKeyStep(kind),
  });

  return createPortal(
    <>
      <section
        className={'analyst_note' + (live ? ' is-moving' : '')}
        role="region"
        aria-label="Analyst note"
        style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      >
        <div className="analyst_note_bar" tabIndex={0} aria-label="Move the note (arrow keys)" title="Drag to move" {...gestureHandlers('move')}>
          <span className="analyst_note_title">Analyst note</span>
          <button
            type="button"
            className="analyst_note_icon linkx_tooltip_anchor"
            aria-label="Clear the note"
            data-tooltip={clearBlock || 'Clear'}
            disabled={Boolean(clearBlock)}
            onClick={() => setConfirming(true)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
          </button>
          <button type="button" className="analyst_note_icon linkx_tooltip_anchor" aria-label="Close the note" data-tooltip="Close" onClick={closeAnalystNote}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17" /></svg>
          </button>
        </div>
        {note.sync === NOTE_SYNC.CONFLICT ? (
          <div className="analyst_note_conflict" role="alert">
            <span>Changed in another tab or on another computer. Which one do you keep?</span>
            <span className="analyst_note_conflict_actions">
              <button type="button" onClick={keepThisAnalystNote}>This one</button>
              <button type="button" onClick={takeOtherAnalystNote}>The other</button>
            </span>
          </div>
        ) : null}
        <textarea
          className="analyst_note_text"
          aria-label="Note text"
          placeholder={note.place === NOTE_PLACES.LOADING ? 'Loading your note…' : 'Jot down a remark…'}
          spellCheck
          readOnly={!editable}
          aria-readonly={!editable}
          value={note.text}
          onChange={(event) => setCut(setAnalystNoteText(event.target.value))}
        />
        <div className="analyst_note_foot">
          <span className={'analyst_note_count' + (words >= NOTE_WORD_LIMIT ? ' is-full' : '')}>
            {words} / {NOTE_WORD_LIMIT} words
          </span>
          {cut ? <span className="analyst_note_cut" role="status">Cut to {NOTE_WORD_LIMIT} words.</span> : null}
          <span
            className={`analyst_note_sync is-${syncTone}${syncTooltip ? ' linkx_tooltip_anchor' : ''}`}
            role="status"
            data-tooltip={syncTooltip || undefined}
            tabIndex={syncTooltip ? 0 : undefined}
          >
            {syncLabel}
          </span>
          {canRetry ? <button type="button" className="analyst_note_retry" onClick={retryAnalystNote}>Retry</button> : null}
        </div>
        <button
          type="button"
          className="analyst_note_fold"
          aria-label="Resize the note (arrow keys)"
          title="Drag to resize"
          {...gestureHandlers('resize')}
        />
      </section>
      {confirming ? <ClearNoteDialog onClear={() => { clearAnalystNote(); setCut(false); setConfirming(false); }} onCancel={() => setConfirming(false)} /> : null}
    </>,
    document.body,
  );
}

function ClearNoteDialog({ onClear, onCancel }) {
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

  return (
    <div className="linkx_confirm_overlay" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section className="linkx_confirm_box" role="dialog" aria-modal="true" aria-labelledby="analyst-note-clear-title">
        <div className="linkx_confirm_header">
          <ConfirmTitle id="analyst-note-clear-title" icon="delete">Clear the note?</ConfirmTitle>
          <button className="linkx_confirm_close" type="button" aria-label="Keep the note" onClick={onCancel}>✕</button>
        </div>
        <div className="linkx_confirm_body"><p>Its text is removed. This cannot be undone.</p></div>
        <div className="linkx_confirm_footer">
          <button type="button" className="linkx_confirm_btn_cancel" onClick={onClear}>Clear</button>
          <button type="button" className="linkx_confirm_btn_ok" autoFocus onClick={onCancel}>Keep</button>
        </div>
      </section>
    </div>
  );
}
