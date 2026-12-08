// Properties for an entity made by hand, from a file (Add property popup ▸
// Import from file; owner, 2026-12-08): a CSV or tab-separated text, or an
// Excel workbook (.xlsx, its first sheet). Read in the browser only: the
// file goes nowhere. No library: a workbook is a zip of XML parts, unpacked
// with the browser's own DecompressionStream and read with DOMParser.
//
// Two shapes are understood:
//   pairs:   each row a name and its value (two columns; a "name, value"
//            heading row is passed over)
//   records: a heading row of names over one or more rows of values (the
//            row to take is chosen when there are several)

import { propertyTypeOf } from './graphModel.js';

export const IMPORT_LIMITS = Object.freeze({ bytes: 5 * 1024 * 1024, rows: 5000, columns: 200 });
export const IMPORT_ACCEPT = '.csv,.tsv,.txt,.xlsx,text/csv,text/tab-separated-values,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export class PropertyImportError extends Error {}

/* ── Text: CSV, or tab-separated ─────────────────────────────────────── */

// RFC 4180 quoting; the separator is the one the first line has most of
// (comma, semicolon or tab).
export const parseDelimited = (text) => {
  const body = String(text).replace(/^\uFEFF/, '');
  const firstLine = body.split(/\r?\n/, 1)[0] || '';
  const count = (character) => firstLine.split(character).length - 1;
  const separator = ['\t', ';', ','].reduce((best, character) => (count(character) > count(best) ? character : best), ',');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < body.length; i += 1) {
    const character = body[i];
    if (quoted) {
      if (character === '"' && body[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        cell += character;
      }
    } else if (character === '"' && cell === '') {
      quoted = true;
    } else if (character === separator) {
      row.push(cell);
      cell = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && body[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      if (rows.length > IMPORT_LIMITS.rows) break;
    } else {
      cell += character;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};

/* ── Excel workbook (.xlsx) ──────────────────────────────────────────── */

const u16 = (view, at) => view.getUint16(at, true);
const u32 = (view, at) => view.getUint32(at, true);

// The zip's entries by name -> async () => their bytes.
const zipEntries = (bytes) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = -1;
  for (let at = bytes.length - 22; at >= Math.max(0, bytes.length - 65557); at -= 1) {
    if (u32(view, at) === 0x06054b50) {
      end = at;
      break;
    }
  }
  if (end < 0) throw new PropertyImportError('This file is not an Excel workbook (.xlsx).');
  const entries = new Map();
  let at = u32(view, end + 16);
  const total = u16(view, end + 10);
  const decoder = new TextDecoder();
  for (let index = 0; index < total; index += 1) {
    if (u32(view, at) !== 0x02014b50) break;
    const method = u16(view, at + 10);
    const compressed = u32(view, at + 20);
    const nameLength = u16(view, at + 28);
    const extra = u16(view, at + 30);
    const comment = u16(view, at + 32);
    const local = u32(view, at + 42);
    const name = decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength));
    entries.set(name, async () => {
      const start = local + 30 + u16(view, local + 26) + u16(view, local + 28);
      const data = bytes.subarray(start, start + compressed);
      if (method === 0) return data;
      if (method !== 8) throw new PropertyImportError('This workbook is packed in a way Linkx cannot read.');
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    });
    at += 46 + nameLength + extra + comment;
  }
  return entries;
};

const xmlOf = async (entries, name) => {
  const read = entries.get(name);
  if (!read) return null;
  return new DOMParser().parseFromString(new TextDecoder().decode(await read()), 'application/xml');
};
const byTag = (node, tag) => [...node.getElementsByTagName(tag)];
// Excel's built-in date formats, and custom ones that show a day or month.
const DATE_FORMATS = new Set([14, 15, 16, 17, 22, 27, 30, 36, 45, 46, 47, 50, 57]);
const isDateFormat = (id, custom) => DATE_FORMATS.has(id) || (custom.has(id) && /[dmy]/i.test(custom.get(id).replace(/"[^"]*"|\[[^\]]*\]/g, '')));
// A day number (1900 system) -> "2026-11-05", or with the time.
const fromSerial = (serial) => {
  const ms = Math.round((serial - 25569) * 86400000);
  const text = new Date(ms).toISOString();
  return serial % 1 ? text.slice(0, 16) : text.slice(0, 10);
};
const columnIndex = (reference) => {
  const letters = String(reference).replace(/\d+/g, '');
  let index = 0;
  for (let i = 0; i < letters.length; i += 1) index = index * 26 + (letters.charCodeAt(i) - 64);
  return index - 1;
};

export const parseWorkbook = async (buffer) => {
  const entries = zipEntries(new Uint8Array(buffer));
  const workbook = await xmlOf(entries, 'xl/workbook.xml');
  if (!workbook) throw new PropertyImportError('This file is not an Excel workbook (.xlsx).');
  // The first sheet, as the workbook's relations name it.
  const relations = await xmlOf(entries, 'xl/_rels/workbook.xml.rels');
  const firstSheet = byTag(workbook, 'sheet')[0];
  const relationId = firstSheet?.getAttribute('r:id');
  const target = relations && relationId ? byTag(relations, 'Relationship').find((item) => item.getAttribute('Id') === relationId)?.getAttribute('Target') : null;
  const sheetName = target ? (target.startsWith('/') ? target.slice(1) : `xl/${target}`) : 'xl/worksheets/sheet1.xml';
  const sheet = await xmlOf(entries, sheetName);
  if (!sheet) throw new PropertyImportError('This workbook has no sheet Linkx can read.');
  const shared = await xmlOf(entries, 'xl/sharedStrings.xml');
  const strings = shared ? byTag(shared, 'si').map((item) => byTag(item, 't').map((text) => text.textContent).join('')) : [];
  const styles = await xmlOf(entries, 'xl/styles.xml');
  const custom = new Map(styles ? byTag(styles, 'numFmt').map((item) => [Number(item.getAttribute('numFmtId')), item.getAttribute('formatCode') || '']) : []);
  const cellXfs = styles ? byTag(styles, 'cellXfs')[0] : null;
  const dateStyles = cellXfs ? byTag(cellXfs, 'xf').map((item) => isDateFormat(Number(item.getAttribute('numFmtId')), custom)) : [];
  const rows = [];
  byTag(sheet, 'row').slice(0, IMPORT_LIMITS.rows).forEach((rowNode) => {
    const row = [];
    byTag(rowNode, 'c').forEach((cell) => {
      const index = columnIndex(cell.getAttribute('r'));
      if (index < 0 || index >= IMPORT_LIMITS.columns) return;
      const kind = cell.getAttribute('t');
      const raw = byTag(cell, 'v')[0]?.textContent ?? '';
      let value = raw;
      if (kind === 's') value = strings[Number(raw)] ?? '';
      else if (kind === 'inlineStr') value = byTag(cell, 't').map((text) => text.textContent).join('');
      else if (kind === 'b') value = raw === '1';
      else if (kind !== 'str' && kind !== 'e' && raw !== '') {
        const number = Number(raw);
        value = dateStyles[Number(cell.getAttribute('s') || 0)] ? fromSerial(number) : number;
      }
      while (row.length < index) row.push('');
      row[index] = value;
    });
    rows.push(row);
  });
  return rows;
};

/* ── From rows to properties ─────────────────────────────────────────── */

// A text cell as the value it most likely is: a number (not one with a
// leading zero, like a phone number, nor too long to be exact), yes / no,
// a date, else the text.
export const importedValue = (cell) => {
  if (typeof cell !== 'string') return cell;
  const text = cell.trim();
  if (/^-?(?:0|[1-9]\d{0,14})(?:\.\d+)?$/.test(text)) return Number(text);
  if (/^(true|yes)$/i.test(text)) return true;
  if (/^(false|no)$/i.test(text)) return false;
  return text;
};

const blank = (cell) => cell == null || String(cell).trim() === '';
const HEAD_NAMES = /^(name|property|key|field|attribute)$/i;
const HEAD_VALUES = /^(value|values)$/i;

// rows (arrays of cells) -> { shape: 'pairs', properties } or
// { shape: 'records', names, records } ; properties: [{ name, value, type }]
export const tableOfRows = (givenRows) => {
  const rows = givenRows.filter((row) => row.some((cell) => !blank(cell)));
  if (!rows.length) throw new PropertyImportError('The file has no rows to take properties from.');
  const width = Math.max(...rows.map((row) => row.length - [...row].reverse().findIndex((cell) => !blank(cell))));
  // Two columns at most: a name and its value on each row.
  if (width <= 2) {
    const headed = HEAD_NAMES.test(String(rows[0][0] ?? '').trim()) && HEAD_VALUES.test(String(rows[0][1] ?? '').trim());
    const properties = (headed ? rows.slice(1) : rows)
      .filter((row) => !blank(row[0]))
      .map((row) => {
        const value = importedValue(row[1] ?? '');
        return { name: String(row[0]).trim(), value, type: propertyTypeOf(value) };
      });
    return { shape: 'pairs', properties };
  }
  if (rows.length < 2) throw new PropertyImportError('The file has a row of names but no row of values under it.');
  const names = rows[0].map((cell) => String(cell ?? '').trim());
  return { shape: 'records', names, records: rows.slice(1) };
};

// One record of a records table -> properties (empty cells and unnamed
// columns left out).
export const recordProperties = (names, record) => names
  .map((name, index) => [name, record[index]])
  .filter(([name, cell]) => name && !blank(cell))
  .map(([name, cell]) => {
    const value = importedValue(cell);
    return { name, value, type: propertyTypeOf(value) };
  });

// A file's text or bytes (FileReader where Blob's own readers are not
// there, as in older browsers).
const readAs = (file, kind) => {
  if (kind === 'text' && typeof file.text === 'function') return file.text();
  if (kind === 'buffer' && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new PropertyImportError('The file could not be read.'));
    if (kind === 'text') reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  });
};

// A File -> tableOfRows(...)
export const readPropertyFile = async (file) => {
  if (!file) throw new PropertyImportError('No file was chosen.');
  if (file.size > IMPORT_LIMITS.bytes) throw new PropertyImportError(`The file is larger than ${IMPORT_LIMITS.bytes / 1024 / 1024} MB.`);
  const name = String(file.name || '').toLowerCase();
  if (name.endsWith('.xls')) throw new PropertyImportError('Old Excel files (.xls) cannot be read: save it as .xlsx or CSV.');
  const rows = name.endsWith('.xlsx') ? await parseWorkbook(await readAs(file, 'buffer')) : parseDelimited(await readAs(file, 'text'));
  return tableOfRows(rows);
};
