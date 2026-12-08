import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import {
  PROPERTY_LIMITS, PROPERTY_TYPES, PROPERTY_TYPE_PROBLEMS,
  nodeInfoProperties, propertyFieldText, propertyNameProblem, propertyValueAs,
} from '../lib/graphModel.js';
import { IMPORT_ACCEPT, PropertyImportError, readPropertyFile, recordProperties } from '../lib/propertyImport.js';
import PropertyValueInput from './PropertyValueInput.jsx';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';

// Add property (owner, 2026-12-08): a popup in the Graph window, opened by
// Info ▸ Node properties ▸ + Add property, for an entity made by hand. A
// plain table, a property to a row: its name, what kind of value (Text,
// Number, Date, Date and time, Yes / No) and the value, in a field that
// suits it; + Add row for another, × to take a row out. Import from file
// fills the table from a CSV / tab-separated text or an Excel workbook
// (lib/propertyImport.js), to look over before adding. Add puts every
// filled row on the entity as one undo step; a row that will not do is
// marked with a warning sign (why, in its tooltip), and nothing is added until it is put right or taken out.
// Escape or a click outside closes without adding.
//
// node: the entity's attributes; onAdd(patch): the properties to add;
// onClose().

// The New user popup's field marks (UsersPanel.jsx FIELD_STATE_ICONS).
const STATE_ICONS = {
  idle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
  ok: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3',
};

let rowSeq = 0;
const newRow = (row = {}) => {
  rowSeq += 1;
  return { key: rowSeq, name: '', type: 'text', text: '', ...row };
};
const rowOf = ({ name, value, type }) => newRow({ name, type, text: propertyFieldText(type, value) });
const isBlank = (row) => !row.name.trim() && (row.type === 'yesno' || !String(row.text).trim());

// Why each row will not do ('' when it will; blank rows are passed over).
const problemsOf = (rows, node) => {
  const seen = new Map();
  rows.forEach((row) => {
    const name = row.name.trim().toLowerCase();
    if (name && !isBlank(row)) seen.set(name, (seen.get(name) || 0) + 1);
  });
  const filled = rows.filter((row) => !isBlank(row)).length;
  const room = PROPERTY_LIMITS.count - Object.keys(nodeInfoProperties(node)).length;
  return rows.map((row) => {
    if (isBlank(row)) return '';
    const nameProblem = propertyNameProblem(row.name, node);
    if (nameProblem) return nameProblem;
    if (seen.get(row.name.trim().toLowerCase()) > 1) return 'This name is in the table twice.';
    if (propertyValueAs(row.type, row.text) === undefined) return PROPERTY_TYPE_PROBLEMS[row.type];
    if (filled > room) return `An entity holds at most ${PROPERTY_LIMITS.count} properties.`;
    return '';
  });
};

export default function GraphPropertyPopup({ node, onAdd, onClose }) {
  const titleId = useId();
  const tableRef = useRef(null);
  const fileRef = useRef(null);
  const [rows, setRows] = useState(() => [newRow()]);
  // A file of several records: which one fills the table.
  const [records, setRecords] = useState(null);
  const [fileNote, setFileNote] = useState('');
  const [fileProblem, setFileProblem] = useState('');
  // A file being read: its name (the popup is covered meanwhile); the
  // reading under way, so one left behind (closed, or another file chosen)
  // changes nothing.
  const [importing, setImporting] = useState('');
  const reading = useRef(0);
  useEffect(() => () => { reading.current += 1; }, []);
  useLayoutEffect(() => tableRef.current?.querySelector('input')?.focus(), []);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const problems = problemsOf(rows, node);
  const filled = rows.filter((row) => !isBlank(row));
  const marked = problems.filter(Boolean).length;
  const setRow = (key, change) => setRows((list) => list.map((row) => (row.key === key ? { ...row, ...change } : row)));
  const addRow = () => {
    setRows((list) => [...list, newRow()]);
    requestAnimationFrame(() => [...(tableRef.current?.querySelectorAll('tbody tr') || [])].at(-1)?.querySelector('input')?.focus());
  };
  const removeRow = (key) => setRows((list) => (list.length > 1 ? list.filter((row) => row.key !== key) : [newRow()]));
  const fill = (properties) => {
    const kept = rows.filter((row) => !isBlank(row));
    setRows(kept.length || properties.length ? [...kept, ...properties.map(rowOf)] : [newRow()]);
  };

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileProblem('');
    reading.current += 1;
    const mine = reading.current;
    setImporting(file.name);
    try {
      const table = await readPropertyFile(file);
      if (mine !== reading.current) return;
      if (table.shape === 'pairs') {
        setRecords(null);
        fill(table.properties);
        setFileNote(`${table.properties.length} from ${file.name}`);
      } else {
        const first = recordProperties(table.names, table.records[0]);
        setRecords(table.records.length > 1 ? { ...table, index: 0, fileName: file.name, before: rows.filter((row) => !isBlank(row)) } : null);
        fill(first);
        setFileNote(`${first.length} from ${file.name}${table.records.length > 1 ? ', row 1' : ''}`);
      }
    } catch (error) {
      if (mine !== reading.current) return;
      setFileProblem(error instanceof PropertyImportError ? error.message : 'The file could not be read.');
    } finally {
      if (mine === reading.current) setImporting('');
    }
  };
  // Another record of the file: its values in place of the last one's.
  const chooseRecord = (index) => {
    const properties = recordProperties(records.names, records.records[index]);
    setRecords({ ...records, index });
    setRows(records.before.length || properties.length ? [...records.before, ...properties.map(rowOf)] : [newRow()]);
    setFileNote(`${properties.length} from ${records.fileName}, row ${index + 1}`);
  };

  const submit = (event) => {
    event?.preventDefault();
    if (marked || !filled.length || importing) return;
    const patch = {};
    filled.forEach((row) => {
      patch[row.name.trim()] = propertyValueAs(row.type, row.text);
    });
    onAdd(patch);
    onClose();
  };
  const entity = String(node?.label || node?.id || 'Entity');
  const recordHint = (record) => record.find((cell) => String(cell ?? '').trim()) ?? '';

  return (
    <div className="graph_customize_backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="graph_customize is-property" role="dialog" aria-modal="true" aria-labelledby={titleId} onContextMenu={(event) => event.preventDefault()}>
        <header className="graph_customize_header">
          <div className="graph_customize_heading">
            <strong id={titleId}>Add properties</strong>
            <span title={entity}>{entity}</span>
          </div>
          <button type="button" className="graph_customize_close" aria-label="Close" title="Close (Esc)" onClick={onClose}>×</button>
        </header>
        <form className="graph_customize_body" onSubmit={submit}>
          <div className="graph_property_bar">
            <button type="button" className="graph_customize_button graph_property_import" title="A CSV or tab-separated file, or an Excel workbook (.xlsx): a name and a value on each row, or a row of names over rows of values. Read here only; nothing is sent." onClick={() => fileRef.current?.click()}>Import from file…</button>
            <input ref={fileRef} type="file" accept={IMPORT_ACCEPT} hidden aria-label="Import properties from a file" onChange={importFile} />
            {records ? (
              <label className="graph_property_record">
                <span>Row</span>
                <select className="graph_customize_input" aria-label="Row of the file" value={records.index} onChange={(event) => chooseRecord(Number(event.target.value))}>
                  {records.records.map((record, index) => (
                    <option key={index} value={index}>{`${index + 1}${recordHint(record) !== '' ? ` · ${String(recordHint(record)).slice(0, 40)}` : ''}`}</option>
                  ))}
                </select>
              </label>
            ) : null}
            <span className="graph_property_note" role="status">{fileNote}</span>
          </div>
          {fileProblem ? <p className="graph_customize_hint graph_property_file_problem" role="alert">{fileProblem}</p> : null}

          <table ref={tableRef} className="graph_property_table" aria-label="Properties to add">
            <thead>
              <tr>
                <th scope="col" className="graph_property_col_state"><span className="graph_property_hidden">Problem</span></th>
                <th scope="col" className="graph_property_col_name">Name</th>
                <th scope="col" className="graph_property_col_kind">Kind</th>
                <th scope="col">Value</th>
                <th scope="col" className="graph_property_col_remove"><span className="graph_property_hidden">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const problem = problems[index];
                return (
                  <tr key={row.key} className={problem ? 'is-marked' : undefined}>
                    <td className="graph_property_state">
                      {/* The row's state, as the New user popup marks its
                          fields: a check once it will do, a warning sign
                          (why, in its tooltip: pointed at, or reached by
                          Tab) when it will not, a faint ring while empty. */}
                      {problem ? (
                        <span className="graph_property_warning" role="img" tabIndex={0} aria-label={problem} data-tip={problem}>
                          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 1.5 15 14H1z" /><path className="graph_property_warning_mark" d="M8 6v3.6M8 11.6v.4" /></svg>
                        </span>
                      ) : (
                        <span className={`graph_property_mark is-${isBlank(row) ? 'idle' : 'ok'}`} role="img" aria-label={isBlank(row) ? 'Empty row' : 'Ready to add'} title={isBlank(row) ? 'Empty: left out' : 'Ready to add'}>
                          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={isBlank(row) ? STATE_ICONS.idle : STATE_ICONS.ok} /></svg>
                        </span>
                      )}
                    </td>
                    <td>
                      <input type="text" className="graph_customize_input" aria-label={`Name, row ${index + 1}`} aria-invalid={problem ? true : undefined} placeholder="phone, city…" maxLength={PROPERTY_LIMITS.key} value={row.name} onChange={(event) => setRow(row.key, { name: event.target.value })} />
                    </td>
                    <td>
                      <select className="graph_customize_input" aria-label={`Kind, row ${index + 1}`} value={row.type} onChange={(event) => setRow(row.key, { type: event.target.value, text: event.target.value === 'yesno' ? 'yes' : '' })}>
                        {PROPERTY_TYPES.map((entry) => <option key={entry.value} value={entry.value}>{entry.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <PropertyValueInput type={row.type} className="graph_customize_input" label={`Value, row ${index + 1}`} value={row.text} onChange={(text) => setRow(row.key, { text })} />
                    </td>
                    <td>
                      <button type="button" className="graph_property_remove" aria-label={`Remove row ${index + 1}`} title="Remove this row" onClick={() => removeRow(row.key)}>×</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <button type="button" className="graph_property_add_row" onClick={addRow}><span aria-hidden="true">+</span> Add row</button>
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>
        <footer className="graph_customize_footer">
          <span className="graph_customize_hint" role="status">{marked ? `${marked === 1 ? 'A row needs' : `${marked} rows need`} putting right (point at its warning sign), or taking out` : 'Added as one undo step'}</span>
          <button type="button" className="graph_customize_button" onClick={onClose}>Cancel</button>
          <button type="button" className="graph_customize_button is-primary" disabled={!filled.length || marked > 0 || Boolean(importing)} title={marked ? 'Put the rows with a warning sign right, or take them out' : undefined} onClick={submit}>
            {filled.length > 1 ? `Add ${filled.length} properties` : 'Add property'}
          </button>
        </footer>
        {importing ? <WindowLoadScreen overlay label={`Reading ${importing}…`} /> : null}
      </section>
    </div>
  );
}
