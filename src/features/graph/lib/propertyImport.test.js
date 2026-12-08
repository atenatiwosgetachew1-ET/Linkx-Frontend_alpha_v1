// @vitest-environment jsdom
// Properties from a file: CSV / tab-separated text and Excel workbooks.
import { describe, expect, it } from 'vitest';

import { parseDelimited, parseWorkbook, readPropertyFile, recordProperties, tableOfRows } from './propertyImport.js';

// A stored (not compressed) zip, as small workbooks can be written.
const zipOf = (files) => {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  Object.entries(files).forEach(([name, text]) => {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(text);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameBytes.length, true);
    parts.push(new Uint8Array(local.buffer), nameBytes, data);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint32(20, data.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, nameBytes.length, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), nameBytes);
    offset += 30 + nameBytes.length + data.length;
  });
  const size = central.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, Object.keys(files).length, true);
  end.setUint16(10, Object.keys(files).length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  all.forEach((part) => { out.set(part, at); at += part.length; });
  return out.buffer;
};

describe('properties from a file', () => {
  it('reads CSV with quotes, semicolons and tabs', () => {
    expect(parseDelimited('name,value\r\n"city, town","said ""hi"""\n')).toEqual([['name', 'value'], ['city, town', 'said "hi"']]);
    expect(parseDelimited('a;b\n1;2')).toEqual([['a', 'b'], ['1', '2']]);
    expect(parseDelimited('a\tb\n1\t2')).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('takes pairs, or a row of names over records, with values as they most likely are', () => {
    const pairs = tableOfRows([['Name', 'Value'], ['phone', '0911000000'], ['amount', '1200.5'], ['met', '2026-11-05'], ['flag', 'yes'], ['', 'skipped']]);
    expect(pairs.shape).toBe('pairs');
    expect(pairs.properties).toEqual([
      { name: 'phone', value: '0911000000', type: 'text' },
      { name: 'amount', value: 1200.5, type: 'number' },
      { name: 'met', value: '2026-11-05', type: 'date' },
      { name: 'flag', value: true, type: 'yesno' },
    ]);
    const records = tableOfRows([['name', 'city', 'age'], ['Abebe', 'Adama', '40'], ['Kebede', '', '35']]);
    expect(records.shape).toBe('records');
    expect(records.records).toHaveLength(2);
    expect(recordProperties(records.names, records.records[1])).toEqual([
      { name: 'name', value: 'Kebede', type: 'text' },
      { name: 'age', value: 35, type: 'number' },
    ]);
    expect(() => tableOfRows([['', ''], []])).toThrow(/no rows/);
    expect(() => tableOfRows([['a', 'b', 'c']])).toThrow(/no row of values/);
  });

  it('reads the first sheet of a workbook: shared and inline text, numbers, yes / no and dates', async () => {
    const buffer = zipOf({
      'xl/workbook.xml': '<workbook xmlns:r="r"><sheets><sheet name="People" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/sharedStrings.xml': '<sst><si><t>name</t></si><si><t>opened</t></si><si><t>Abebe</t></si></sst>',
      'xl/styles.xml': '<styleSheet><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>',
      'xl/worksheets/sheet1.xml': '<worksheet><sheetData>'
        + '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="inlineStr"><is><t>balance</t></is></c><c r="D1" t="inlineStr"><is><t>active</t></is></c></row>'
        + '<row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2" s="1"><v>46331</v></c><c r="C2"><v>1200.5</v></c><c r="D2" t="b"><v>1</v></c></row>'
        + '</sheetData></worksheet>',
    });
    expect(await parseWorkbook(buffer)).toEqual([['name', 'opened', 'balance', 'active'], ['Abebe', '2026-11-05', 1200.5, true]]);
    const file = new File([buffer], 'people.xlsx');
    const table = await readPropertyFile(file);
    expect(recordProperties(table.names, table.records[0])).toEqual([
      { name: 'name', value: 'Abebe', type: 'text' },
      { name: 'opened', value: '2026-11-05', type: 'date' },
      { name: 'balance', value: 1200.5, type: 'number' },
      { name: 'active', value: true, type: 'yesno' },
    ]);
  });

  it('refuses old Excel files and files that are not workbooks', async () => {
    await expect(readPropertyFile(new File(['x'], 'old.xls'))).rejects.toThrow(/\.xls/);
    await expect(readPropertyFile(new File(['not a zip'], 'fake.xlsx'))).rejects.toThrow(/not an Excel workbook/);
  });
});
