import React, { useEffect, useRef, useState } from 'react';

// Slide to unlock (owner's request 2026-11-30): a click or a tap never
// unlocks, so a stray one cannot. The handle has to be dragged to the end of
// its track; let go before it, and it slides back. From the keyboard: the
// arrow keys move it, Home / End to either end; reaching the end unlocks.
// Enter and Space do nothing.
const DONE_AT = 0.92;
const KEY_STEP = 0.1;

const clamp = (value) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

export default function SlideToUnlock({ onUnlock, busy = false, disabled = false, label = 'Slide to unlock', busyLabel = 'Unlocking…' }) {
  const trackRef = useRef(null);
  const handleRef = useRef(null);
  const dragRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const locked = disabled || busy;

  // An unlock that did not go through (refused, failed): back to the start.
  useEffect(() => {
    if (!busy) setProgress(0);
  }, [busy]);

  const range = () => {
    const track = trackRef.current?.getBoundingClientRect?.().width || 0;
    const handle = handleRef.current?.getBoundingClientRect?.().width || 0;
    return Math.max(1, track - handle);
  };
  const finish = (value) => {
    if (value >= DONE_AT) {
      setProgress(1);
      onUnlock?.();
    } else {
      setProgress(0);
    }
  };

  const onPointerDown = (event) => {
    if (locked || (event.button !== undefined && event.button !== 0)) return;
    event.preventDefault();
    handleRef.current?.setPointerCapture?.(event.pointerId);
    dragRef.current = { startX: event.clientX, from: progress, range: range() };
    setDragging(true);
  };
  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    setProgress(clamp(drag.from + (event.clientX - drag.startX) / drag.range));
  };
  const onPointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setDragging(false);
    handleRef.current?.releasePointerCapture?.(event.pointerId);
    finish(clamp(drag.from + (event.clientX - drag.startX) / drag.range));
  };
  const onKeyDown = (event) => {
    if (locked) return;
    let next = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = progress + KEY_STEP;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = progress - KEY_STEP;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = 1;
    if (next === null) return;
    event.preventDefault();
    const value = clamp(next);
    if (value >= 1 - 1e-9) finish(1);
    else setProgress(value);
  };

  const percent = Math.round(progress * 100);
  return (
    <div
      ref={trackRef}
      className={`workspace_lock_slider${dragging ? ' is-dragging' : ''}${busy ? ' is-busy' : ''}${locked ? ' is-locked' : ''}`}
      style={{ '--slide': progress }}
    >
      <span className="workspace_lock_slider_fill" aria-hidden="true" />
      <span className="workspace_lock_slider_text" aria-hidden="true">{busy ? busyLabel : label}</span>
      <span
        ref={handleRef}
        className="workspace_lock_slider_handle"
        role="slider"
        tabIndex={locked ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={busy ? busyLabel : percent >= 100 ? 'Unlocked' : `${percent}%: slide to the end to unlock`}
        aria-disabled={locked || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {busy ? <path d="M21 12a9 9 0 1 1-6.2-8.6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
        </svg>
      </span>
    </div>
  );
}
