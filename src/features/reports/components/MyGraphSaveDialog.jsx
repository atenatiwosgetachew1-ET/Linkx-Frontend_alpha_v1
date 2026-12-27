import React, { useEffect, useId, useRef, useState } from 'react';

import { MY_GRAPH_NAME_MAX, MY_GRAPH_NOTE_MAX, cleanMyGraphName } from '../../../services/myGraphsApi.js';

// Save to My graphs (B-67): the name the graph is kept under, and a note
// for this version. The card of Save as evidence, with its own words, so
// the two are not taken for each other. tied: the entry the window already
// follows ({ id, name, version }); it is then saved as that entry's next
// version unless "a new graph" is ticked. onSave({ name, note, asNew }) ->
// Promise<{ ok, message? }>: busy until it settles; closed by the caller on
// success. Escape, Cancel or a click outside closes it.
export default function MyGraphSaveDialog({ tied = null, initialName = '', windowLabel = '', snapshotNotice = '', saveBlocked = '', onSave, onCancel }) {
  const [name, setName] = useState(initialName);
  const [asNew, setAsNew] = useState(false);
  const naming = !tied || asNew;
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const ref = useRef(null);
  const idBase = useId();

  useEffect(() => {
    const input = ref.current?.querySelector(naming ? 'input[type="text"]' : 'textarea');
    input?.focus();
    if (naming) input?.select();
  }, [naming]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  const named = !naming || Boolean(cleanMyGraphName(name));
  // Why Save, Cancel or the name are greyed (reports-C gap 8, 2026-12-25).
  const WAIT = 'Wait for the save to finish.';
  const saveWhy = busy ? WAIT : saveBlocked || (!named ? 'Give the graph a name.' : '');
  const submit = async (event) => {
    event.preventDefault();
    if (busy || !named || saveBlocked) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await onSave({ name: cleanMyGraphName(name), note, asNew: naming });
      if (result && !result.ok) setMessage(result.message || 'The graph could not be saved.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="graph_customize_backdrop tasks_evidence_backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
      <form ref={ref} className="graph_customize is-report tasks_evidence_dialog" role="dialog" aria-modal="true" aria-labelledby={`${idBase}-title`} onSubmit={submit}>
        <header className="graph_customize_header">
          <div className="graph_customize_heading">
            <strong id={`${idBase}-title`}>Save to My graphs</strong>
            <span>{windowLabel}</span>
          </div>
          <button type="button" className="graph_customize_close" aria-label="Close" title={busy ? WAIT : 'Close (Esc)'} disabled={busy} onClick={onCancel}>×</button>
        </header>
        <div className="graph_customize_body tasks_evidence_body">
          <div className="graph_customize_options">
            <fieldset className="graph_customize_section graph_report_section" disabled={busy}>
              <legend className="graph_customize_section_head">{tied && !asNew ? `Next version of “${tied.name}”` : 'A new graph'}</legend>
              {/* One column, every label above its field: what it is, the
                  name, then the note. */}
              <div className="my_graph_save_fields">
                <p className="my_graph_save_about">
                  Your own copy, kept by the Service for your account only, with everything made on the graph: positions, styling, pins, saved views, settings and filters. It is not evidence, and no evidence record is changed.
                </p>
                {snapshotNotice ? (
                  <div className="my_graph_save_notice">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M10.3 4.9a2 2 0 0 1 3.4 0l7.4 12.8a2 2 0 0 1-1.7 3H4.6a2 2 0 0 1-1.7-3zM12 9v4m0 3.5v.2" />
                    </svg>
                    <div>
                      <strong>Analysis snapshot</strong>
                      <p>{snapshotNotice}</p>
                    </div>
                  </div>
                ) : null}
                <div className="graph_report_row">
                  <label className="graph_report_area">
                    <span className="graph_customize_field_label">Name</span>
                    <input className="graph_customize_input" type="text" maxLength={MY_GRAPH_NAME_MAX} value={naming ? name : tied.name} disabled={!naming} title={naming ? undefined : 'The name of the graph this version is saved to. To use another name, tick “Save as a new graph instead”.'} placeholder="For example: Hub accounts, first pass" onChange={(event) => setName(event.target.value)} />
                  </label>
                  {/* A window not tied to a saved graph (also one brought back
                      after a reload: the tie is not kept in the browser)
                      makes a new graph: said before the save (reports-C
                      gap 10, 2026-12-25). */}
                  <small className="graph_customize_hint graph_report_hint">
                    {!tied
                      ? 'Saved as a new graph. To save a new version of a graph already in My graphs, open it from Reports ▸ My graphs first.'
                      : asNew ? 'Kept as a separate graph; this window then follows the new one.' : `Saved as version ${tied.version + 1} of this graph. Its earlier versions stay in its history.`}
                  </small>
                  {tied ? (
                    <label className="tasks_evidence_check my_graph_save_check">
                      <input type="checkbox" checked={asNew} onChange={(event) => { setAsNew(event.target.checked); if (event.target.checked && name === tied.name) setName(`${tied.name} (copy)`); }} />
                      <span>Save as a new graph instead</span>
                    </label>
                  ) : null}
                </div>
                <div className="graph_report_row">
                  <label className="graph_report_area">
                    <span className="graph_customize_field_label">Note</span>
                    <textarea className="graph_customize_input" rows={3} maxLength={MY_GRAPH_NOTE_MAX} value={note} placeholder="What this version is (optional)" onChange={(event) => setNote(event.target.value)} />
                  </label>
                </div>
              </div>
            </fieldset>
            {saveBlocked || message ? <p className="tasks_evidence_message" role="alert">{saveBlocked || message}</p> : null}
          </div>
        </div>
        <footer className="graph_customize_footer">
          <span className="graph_customize_hint">{busy ? 'Saving…' : 'Reports ▸ My graphs'}</span>
          <button type="button" className="graph_customize_button" disabled={busy} title={busy ? WAIT : undefined} onClick={onCancel}>Cancel</button>
          <button type="submit" className="graph_customize_button is-primary tasks_evidence_button" disabled={busy || !named || Boolean(saveBlocked)} title={saveWhy || undefined}>{busy ? 'Saving…' : 'Save'}</button>
        </footer>
      </form>
    </div>
  );
}
