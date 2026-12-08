import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Text edited where it is drawn (owner, 2026-12-07): a double-click on a
// link (its label and sub text) or on a label, comment box or text block
// (its text) opens this small box over it, in the right-click box's look.
//
// edit: { x, y, title, compact?, fields: [{ name, label, value, multiline?, maxLength? }] }
//   compact: a name and its field on one row (over a link, owner 2026-12-08).
//   x / y: the item's place on the canvas, in pixels; the box is centred
//   there and kept inside the canvas.
// onSave(values): only when something changed. onClose().
// Enter saves (Shift+Enter is a new line in a multi-line field), Escape
// leaves without saving, a click outside saves.
const MARGIN = 10;

export default function GraphInlineEdit({ edit, onSave, onClose }) {
  const ref = useRef(null);
  const [values, setValues] = useState(() => Object.fromEntries(edit.fields.map((field) => [field.name, field.value ?? ''])));
  const valuesRef = useRef(values);
  valuesRef.current = values;

  useLayoutEffect(() => {
    const element = ref.current;
    const stage = element?.parentElement;
    if (!stage) return;
    const left = edit.x - element.offsetWidth / 2;
    const top = edit.y - element.offsetHeight / 2;
    element.style.left = `${Math.max(MARGIN, Math.min(left, stage.clientWidth - element.offsetWidth - MARGIN))}px`;
    element.style.top = `${Math.max(MARGIN, Math.min(top, stage.clientHeight - element.offsetHeight - MARGIN))}px`;
    const first = element.querySelector('input, textarea');
    first?.focus();
    first?.select();
  }, [edit]);

  const finish = (save) => {
    const changed = save && edit.fields.some((field) => valuesRef.current[field.name] !== (field.value ?? ''));
    onClose();
    if (changed) onSave(valuesRef.current);
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) finishRef.current(true);
    };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      finishRef.current(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, []);

  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  return (
    <form
      ref={ref}
      className={`graph_dialog graph_inline_edit${edit.compact ? ' is-compact' : ''}`}
      role="dialog"
      aria-label={edit.title}
      style={{ left: edit.x, top: edit.y }}
      onSubmit={(event) => {
        event.preventDefault();
        finish(true);
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {edit.fields.map((field) => (
        <label key={field.name} className="graph_dialog_field">
          <span>{field.label}</span>
          {field.multiline ? (
            <textarea
              rows={3}
              value={values[field.name]}
              maxLength={field.maxLength ?? 2000}
              onChange={(event) => set(field.name, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  finish(true);
                }
              }}
            />
          ) : edit.compact ? (
            // Over a link: a reset inside the field's right edge puts back
            // what it held when the box opened (owner, 2026-12-08).
            <span className="graph_inline_edit_input">
              <input type="text" value={values[field.name]} maxLength={field.maxLength ?? 120} onChange={(event) => set(field.name, event.target.value)} />
              <button
                type="button"
                className="graph_inline_edit_reset"
                aria-label={`Reset ${field.label.toLowerCase()}`}
                title="Put back what it was"
                disabled={values[field.name] === (field.value ?? '')}
                onClick={(event) => {
                  set(field.name, field.value ?? '');
                  event.currentTarget.parentElement.querySelector('input')?.focus();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
              </button>
            </span>
          ) : (
            <input type="text" value={values[field.name]} maxLength={field.maxLength ?? 120} onChange={(event) => set(field.name, event.target.value)} />
          )}
        </label>
      ))}
      {/* Enter in a field saves (a form needs a submit control for it). */}
      <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      {edit.compact ? null : <span className="graph_inline_edit_hint">Enter saves · Esc cancels</span>}
    </form>
  );
}
