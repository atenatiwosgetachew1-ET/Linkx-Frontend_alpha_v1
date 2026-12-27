import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

import { AUTO_LANDSCAPE_COLUMNS, MIN_COLUMN_MM, TABLE_PDF_MAX_ROWS, columnSets, pageOrientation } from '../lib/tablePdf.js';

// Export ▸ Print table… (analyst decision 2026-11-18): the rows (as shown,
// all in the scope, or those selected on the graph), the columns (the ones
// in sight, in their order, by default) and the page (Auto: landscape past
// AUTO_LANDSCAPE_COLUMNS columns), then a PDF in the NBE frame: Download PDF,
// or Print (the PDF opened in a new tab, its print dialog asked for).
// Styled exactly as the Generate report popup; the preview shows page 1.
//
// rowCounts: { shown, all, selected }; columns: [{ key, label, hidden }] in
// their order; compose({ rowsMode, columnKeys, orientation }) -> Promise<page
// 1 data URL | null>; onSubmit({ rowsMode, columnKeys, orientation, action:
// 'download' | 'print' }) -> Promise; onCancel.
const ROW_MODES = Object.freeze([
  { id: 'shown', label: 'As shown', hint: 'Filtered and sorted as in the window' },
  { id: 'all', label: 'All in the scope', hint: 'Without the filter' },
  { id: 'selected', label: 'Selected on the graph', hint: 'Only what is selected' },
]);
const ORIENTATIONS = Object.freeze([
  { id: 'auto', label: 'Auto', hint: `Landscape past ${AUTO_LANDSCAPE_COLUMNS} columns` },
  { id: 'portrait', label: 'Portrait', hint: 'A4 upright' },
  { id: 'landscape', label: 'Landscape', hint: 'A4 on its side' },
]);

// defaultRowsMode / defaultOrientation: how the dialog starts (Libraries ▸
// Table defaults).
//
// The Reports window uses the same popup for its list (owner decision
// 2026-12-03): rowModes (its own choices of rows), subtitle, hiddenNote (what
// to say beside a column that starts unticked) and pageName (what page 1
// shows) say what differs. choice: one more thing to choose, as a list
// ({ section, label, hint, options: [{ value, label }], value }); shown only
// with more than one option, and given back as `choice` to compose and
// onSubmit. columnsInLayer: the columns are chosen on a layer of their own,
// opened by Choose columns… (the popup shows only how many are chosen).
// backdropClassName: the host window's own popup backdrop (Settings).
// defaultAction: what Enter does ('print' | 'download'), shown as the primary
// button; the Reports list downloads (2026-12-25).
export default function TablePrintDialog({
  title = 'Print table', subtitle = 'NBE LinkX Table', rowModes = ROW_MODES, hiddenNote = 'Hidden in the window', pageName = 'table',
  rowCounts, columns, defaultRowsMode = 'shown', defaultOrientation = 'auto', choice: choiceField = null, columnsInLayer = false, backdropClassName = '', defaultAction = 'print', compose, onSubmit, onCancel,
}) {
  const enterAction = defaultAction === 'download' ? 'download' : 'print';
  const [rowsMode, setRowsMode] = useState(() => (rowModes.some((mode) => mode.id === defaultRowsMode) ? defaultRowsMode : rowModes[0].id));
  const [chosen, setChosen] = useState(() => new Set(columns.filter((column) => !column.hidden).map((column) => column.key)));
  const [orientation, setOrientation] = useState(() => (ORIENTATIONS.some((entry) => entry.id === defaultOrientation) ? defaultOrientation : 'auto'));
  const [choice, setChoice] = useState(() => choiceField?.value ?? '');
  const [busy, setBusy] = useState('');
  const [layerOpen, setLayerOpen] = useState(false);
  const layerRef = useRef(null);
  const ref = useRef(null);
  const idBase = useId();
  const titleId = `${idBase}-title`;
  const columnKeys = useMemo(() => columns.filter((column) => chosen.has(column.key)).map((column) => column.key), [chosen, columns]);
  const all = columnKeys.length === columns.length;
  const some = columnKeys.length > 0 && !all;
  const rowCount = rowCounts[rowsMode] || 0;

  // The All box: half-marked while only some columns are chosen (set on
  // each render, as it is drawn in the popup and on the columns layer).
  const markAll = (element) => {
    if (element) element.indeterminate = some;
  };
  useEffect(() => {
    ref.current?.querySelector('input')?.focus();
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape' || busy) return;
      // The columns layer closes first; the popup stays.
      if (layerOpen) setLayerOpen(false);
      else onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, layerOpen, onCancel]);
  useEffect(() => {
    if (layerOpen) layerRef.current?.querySelector('input')?.focus();
  }, [layerOpen]);

  // Page 1, made again for each choice (the latest one only).
  const previewKey = `${rowsMode}|${orientation}|${choice}|${columnKeys.join('|')}`;
  const [preview, setPreview] = useState({ key: '', url: null });
  useEffect(() => {
    if (!columnKeys.length) return undefined;
    let alive = true;
    Promise.resolve(compose?.({ rowsMode, columnKeys, orientation, choice })).then((url) => { if (alive) setPreview({ key: previewKey, url: url || null }); });
    return () => { alive = false; };
    // By the choice (previewKey).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewKey]);
  const current = preview.key === previewKey;

  const toggle = (key) => setChosen((now) => {
    const next = new Set(now);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });
  const toggleAll = () => setChosen(all ? new Set() : new Set(columns.map((column) => column.key)));
  const run = async (action) => {
    if (busy || !columnKeys.length) return;
    setBusy(action);
    try {
      await onSubmit({ rowsMode, columnKeys, orientation, action, choice });
    } finally {
      setBusy('');
    }
  };
  // Why Download PDF and Print are greyed, said on them.
  const greyedWhy = busy ? 'Making the PDF…' : !columnKeys.length ? 'Choose a column to print.' : '';
  const paper = pageOrientation(orientation, columnKeys.length);
  // Columns never squeezed below MIN_COLUMN_MM: past what a page holds, they
  // continue on the next pages in sets, Label repeated (about: wide values
  // take more room).
  const sets = columnSets(columnKeys.length, paper);
  const section = (heading, children) => (
    <fieldset className="graph_customize_section graph_report_section" disabled={Boolean(busy)}>
      <legend className="graph_customize_section_head">{heading}</legend>
      {children}
    </fieldset>
  );

  const columnPicker = (
    <>
          <label className="graph_report_check chart_snap_all">
            <input ref={markAll} type="checkbox" checked={all} onChange={toggleAll} />
            <span>All</span>
            <small className="chart_snap_count">{columnKeys.length} of {columns.length}</small>
          </label>
          <ul className="chart_snap_list" aria-label="Columns">
            {columns.map((column) => (
              <li key={column.key}>
                <label className="graph_report_check">
                  <input type="checkbox" checked={chosen.has(column.key)} onChange={() => toggle(column.key)} />
                  <span>{column.label}</span>
                  {column.hidden ? <small className="chart_snap_level">{hiddenNote}</small> : null}
                </label>
              </li>
            ))}
          </ul>
    </>
  );

  return (
    <>
    <div className={`graph_customize_backdrop${backdropClassName ? ` ${backdropClassName}` : ''}`} onPointerDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
      <form ref={ref} className="graph_customize is-report chart_snap table_print" role="dialog" aria-modal="true" aria-labelledby={titleId} onSubmit={(event) => { event.preventDefault(); run(enterAction); }}>
        <header className="graph_customize_header">
          <div className="graph_customize_heading">
            <strong id={titleId}>{title}</strong>
            <span>{subtitle}</span>
          </div>
          <button type="button" className="graph_customize_close" aria-label="Close" title="Close (Esc)" disabled={Boolean(busy)} onClick={onCancel}>×</button>
        </header>
        <div className="graph_customize_body">
          <div className="graph_customize_options">
            {section('Rows', (
              <div className="chart_snap_modes" role="radiogroup" aria-label="Rows">
                {rowModes.map((entry) => (
                  <label key={entry.id} className="graph_report_check">
                    <input type="radio" name={`${idBase}-rows`} value={entry.id} checked={rowsMode === entry.id} onChange={() => setRowsMode(entry.id)} />
                    <span>{entry.label}</span>
                    <small className="chart_snap_level">{(rowCounts[entry.id] || 0).toLocaleString()} · {entry.hint}</small>
                  </label>
                ))}
              </div>
            ))}
            {choiceField && choiceField.options.length > 1 ? section(choiceField.section, (
              <div className="graph_report_row">
                <label className="graph_customize_field">
                  <span className="graph_customize_field_label">{choiceField.label}</span>
                  <select className="graph_customize_input" value={choice} aria-describedby={`${idBase}-choice`} onChange={(event) => setChoice(event.target.value)}>
                    {choiceField.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
                <small id={`${idBase}-choice`} className="graph_customize_hint">{choiceField.hint}</small>
              </div>
            )) : null}
            {section('Columns', columnsInLayer ? (
              <div className="table_print_columns_row">
                <label className="graph_report_check chart_snap_all">
                  <input ref={markAll} type="checkbox" checked={all} onChange={toggleAll} />
                  <span>All</span>
                  <small className="chart_snap_count">{columnKeys.length} of {columns.length} chosen</small>
                </label>
                <button type="button" className="graph_customize_button" aria-haspopup="dialog" onClick={() => setLayerOpen(true)}>Choose columns…</button>
              </div>
            ) : columnPicker)}
            {sets > 1 ? (
              <p className="graph_customize_hint table_print_sets" role="note">
                {columnKeys.length} columns: printed in about {sets} page sets, Label repeated in each (no column narrower than {MIN_COLUMN_MM} mm).
                {paper === 'portrait' ? ' Landscape needs fewer.' : ' Untick columns for fewer.'}
              </p>
            ) : null}
            {section('Page', (
              <div className="chart_snap_modes" role="radiogroup" aria-label="Page orientation">
                {ORIENTATIONS.map((entry) => (
                  <label key={entry.id} className="graph_report_check">
                    <input type="radio" name={`${idBase}-page`} value={entry.id} checked={orientation === entry.id} onChange={() => setOrientation(entry.id)} />
                    <span>{entry.label}</span>
                    <small className="chart_snap_level">{entry.hint}</small>
                  </label>
                ))}
              </div>
            ))}
          </div>
          {/* Its height is the options' (the picture never stretches the popup). */}
          <figure className="graph_customize_preview graph_report_preview chart_snap_preview" aria-label="Preview">
            <div className="chart_snap_stage">
              {!columnKeys.length ? (
                <p className="chart_snap_empty">Choose a column to print.</p>
              ) : current && preview.url
                ? <img className="chart_snap_image" src={preview.url} alt={`Page 1 of the ${pageName}, A4 ${paper}`} />
                : <p className="chart_snap_empty">{current ? 'No preview' : 'Composing…'}</p>}
            </div>
            <figcaption className="graph_customize_caption">
              {Math.min(rowCount, TABLE_PDF_MAX_ROWS).toLocaleString()} {rowCount === 1 ? 'row' : 'rows'} · {columnKeys.length} {columnKeys.length === 1 ? 'column' : 'columns'} · A4 {paper}
              <br />
              {rowCount > TABLE_PDF_MAX_ROWS ? `The first ${TABLE_PDF_MAX_ROWS.toLocaleString()} of ${rowCount.toLocaleString()} rows (the PDF says so). ` : ''}Page 1, as a preview; the column header repeats on every page.
            </figcaption>
          </figure>
        </div>
        <footer className="graph_customize_footer">
          <span className="graph_customize_hint">{busy ? 'Making the PDF…' : 'Print opens the PDF in a new tab, ready to print.'}</span>
          <button type="button" className="graph_customize_button" disabled={Boolean(busy)} onClick={onCancel}>Cancel</button>
          {/* Greyed: says why (2026-12-25). The default action is the
              form's submit (Enter) and the primary button. */}
          <button
            type={enterAction === 'download' ? 'submit' : 'button'}
            className={`graph_customize_button linkx_tooltip_anchor${enterAction === 'download' ? ' is-primary' : ''}`}
            disabled={Boolean(busy) || !columnKeys.length}
            data-tooltip={greyedWhy || undefined}
            onClick={enterAction === 'download' ? undefined : () => run('download')}
          >
            {busy === 'download' ? 'Making…' : 'Download PDF'}
          </button>
          <button
            type={enterAction === 'print' ? 'submit' : 'button'}
            className={`graph_customize_button linkx_tooltip_anchor${enterAction === 'print' ? ' is-primary' : ''}`}
            disabled={Boolean(busy) || !columnKeys.length}
            data-tooltip={greyedWhy || undefined}
            onClick={enterAction === 'print' ? undefined : () => run('print')}
          >
            {busy === 'print' ? 'Opening…' : 'Print'}
          </button>
        </footer>
      </form>
    </div>
    {/* The columns on a layer of their own, over the popup (owner decision
        2026-12-03, Reports ▸ Download list). */}
    {columnsInLayer && layerOpen ? (
      <div className={`graph_customize_backdrop table_print_layer${backdropClassName ? ` ${backdropClassName}` : ''}`} onPointerDown={(event) => { if (event.target === event.currentTarget) setLayerOpen(false); }}>
        <div ref={layerRef} className="graph_customize is-report table_print_columns" role="dialog" aria-modal="true" aria-labelledby={`${idBase}-columns`}>
          <header className="graph_customize_header">
            <div className="graph_customize_heading">
              <strong id={`${idBase}-columns`}>Columns</strong>
              <span>{columnKeys.length} of {columns.length} chosen</span>
            </div>
            <button type="button" className="graph_customize_close" aria-label="Close columns" title="Close (Esc)" onClick={() => setLayerOpen(false)}>×</button>
          </header>
          <div className="graph_customize_body">
            <div className="graph_customize_options">{columnPicker}</div>
          </div>
          <footer className="graph_customize_footer">
            <span className="graph_customize_hint">{columnKeys.length ? 'The preview follows your choice.' : 'Choose at least one column.'}</span>
            <button type="button" className="graph_customize_button is-primary" onClick={() => setLayerOpen(false)}>Done</button>
          </footer>
        </div>
      </div>
    ) : null}
    </>
  );
}
