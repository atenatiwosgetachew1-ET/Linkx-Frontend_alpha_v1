// The Table window's Export (analyst decision 2026-11-18): the rows as they
// are shown (filtered, sorted, the columns in sight, in their order) as CSV,
// or copied as tab-separated text (pastes into a spreadsheet). Printing is a
// PDF in the NBE frame (tablePdf.js).
//
// rows: [{ id, values: { [columnKey]: text } }]; columns: [{ key, label }].

// A cell a spreadsheet would read as a formula is kept as text (a leading
// apostrophe), so an exported value is never run.
const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^[+-]?\d[\d,]*(\.\d+)?$/;
const safeCell = (value) => {
  const text = value == null ? '' : String(value);
  return FORMULA_START.test(text) && !PLAIN_NUMBER.test(text) ? `'${text}` : text;
};

const csvCell = (value) => {
  const text = safeCell(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// run: what the data's runs were made with ('' when it is not from a run): the
// last column, "Run settings", on every row (a line above the header would
// break spreadsheets; analyst decision 2026-11-25).
const withRun = (rows, columns, run) => (run
  ? { rows: rows.map((row) => ({ ...row, values: { ...row.values, '@runSettings': run } })), columns: [...columns, { key: '@runSettings', label: 'Run settings' }] }
  : { rows, columns });

import { markedFileName } from '../../../shared/exportMarking.js';

export const rowsToCsv = (givenRows, givenColumns, run = '') => {
  const { rows, columns } = withRun(givenRows, givenColumns, run);
  const lines = [columns.map((column) => csvCell(column.label)).join(',')];
  rows.forEach((row) => lines.push(columns.map((column) => csvCell(row.values[column.key])).join(',')));
  // A BOM, so a spreadsheet reads it as UTF-8 (Amharic names included).
  return `\ufeff${lines.join('\r\n')}\r\n`;
};

const tsvCell = (value) => safeCell(value).replace(/[\t\r\n]+/g, ' ');

// marking: a first line (Copy rows: copied text has no file name to carry
// the CONFIDENTIAL marking the CSV's name carries; table-A gap 5, 2026-12-25).
export const rowsToTsv = (givenRows, givenColumns, run = '', { marking = '' } = {}) => {
  const { rows, columns } = withRun(givenRows, givenColumns, run);
  return [
    ...(marking ? [tsvCell(marking)] : []),
    columns.map((column) => tsvCell(column.label)).join('\t'),
    ...rows.map((row) => columns.map((column) => tsvCell(row.values[column.key])).join('\t')),
  ].join('\n');
};

// "LinkxTable_<title>_<nodes|links>_<yyyymmdd-hhmm>.csv"
export const tableFileName = (title, tab, extension = 'csv', now = new Date()) => {
  const pad = (value) => String(value).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const name = String(title || 'Table').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'Table';
  // A data file carries its marking in its name (F-013); the PDF has it on
  // every page.
  const file = `LinkxTable_${name}_${tab}_${stamp}.${extension}`;
  return extension === 'pdf' ? file : markedFileName(file);
};
