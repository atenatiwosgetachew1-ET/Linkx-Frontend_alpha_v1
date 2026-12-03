// Reports ▸ Download list: the records listed, through the print popup, as a
// PDF in the NBE table frame (tablePdf.js): the navy header with the logo,
// the CONFIDENTIAL marking and watermark, page numbers and the Service's
// export record (owner decision 2026-12-03; quality audit F-012). Before, it
// was a plain page without a marking, whose "Showing" line and scores could
// differ from the screen.
//
// What production's list had is kept (src/App.jsx, downloadReportsList): the
// leading entity, the ids, and the "Leading entities" summary after the list.

import { formatReportDate, getReportTab } from './reportModel.js';

const dash = (value) => (value === null || value === undefined || value === '' ? '—' : String(value));

// The columns offered in the popup, in order. `hidden`: not ticked to begin
// with (nine columns fit one landscape page set). The first column (No.) is
// the one the table frame repeats when the columns need a second page set.
// minWidth: a short column's own least width (mm), so the list fits a page.
export const reportListColumns = (tabId, { isCdr = false } = {}) => {
  const tab = getReportTab(tabId);
  return [
    { key: 'no', label: 'No.', numeric: true, minWidth: 12 },
    { key: 'entity', label: isCdr ? 'Leading entity (MSISDN / ID)' : 'Leading entity (Account / ID)' },
    { key: 'id', label: 'Report ID' },
    { key: 'ref', label: 'Reference ID' },
    { key: 'type', label: 'Type' },
    { key: 'source', label: 'Source', hidden: tab.scored },
    ...(tab.scored ? [
      { key: 'anomaly', label: 'Anomaly type', hidden: true },
      { key: 'score', label: 'Fraud score', numeric: true, minWidth: 20 },
      { key: 'band', label: 'Score band', minWidth: 22 },
      { key: 'reason', label: 'Reason', hidden: true },
    ] : []),
    { key: 'run', label: 'Run settings', hidden: true },
    { key: 'status', label: 'Status', minWidth: 22 },
    { key: 'date', label: 'Date' },
  ];
};

// Download list ▸ Identify leading entities by (owner decision 2026-12-03:
// selectable as in Generate report, so a list is not named by the wrong
// value). What a record can name its leading entity by: its title, its top
// account, its entity ID, its account number, or a property of the leading
// entity's node when the record carries its graph.
const text = (value) => (value !== null && value !== undefined && typeof value !== 'object' && String(value).trim() ? String(value).trim() : '');
const RECORD_NAMES = Object.freeze([
  { id: 'title', label: 'Title', read: (record) => record.raw?.title },
  { id: 'top_account', label: 'Top account', read: (record) => (Array.isArray(record.payload?.top_5_accounts) ? record.payload.top_5_accounts[0] : '') },
  { id: 'entity_id', label: 'Entity ID', read: (record) => record.payload?.entity_id },
  { id: 'account_no', label: 'Account number', read: (record) => record.payload?.account_no ?? record.payload?.account_number },
]);
const NODE_PREFIX = 'node:';
// The node the record's leading entity is, when its payload carries nodes.
const leadingNode = (record) => {
  const nodes = Array.isArray(record.payload?.nodes) ? record.payload.nodes : [];
  if (!nodes.length) return null;
  const wanted = new Set([record.leadingEntity, ...RECORD_NAMES.slice(1).map((name) => text(name.read(record)))].filter(Boolean));
  return nodes.find((node) => node && typeof node === 'object' && [node.id, node.account_number, node.calling_no, node.label].some((value) => wanted.has(text(value)))) || null;
};

// The choices, only those at least one listed record has a value for:
// [{ value, label }], '' (as listed) first. One entry: nothing to choose.
export const leadingEntityNameOptions = (records) => {
  const options = [{ value: '', label: 'As listed in the window' }];
  RECORD_NAMES.forEach((name) => {
    if (records.some((record) => text(name.read(record)))) options.push({ value: name.id, label: name.label });
  });
  const keys = new Map();
  records.forEach((record) => {
    const node = leadingNode(record);
    if (node) Object.keys(node).forEach((key) => { if (text(node[key])) keys.set(key, (keys.get(key) || 0) + 1); });
  });
  [...keys.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 30)
    .forEach(([key]) => options.push({ value: `${NODE_PREFIX}${key}`, label: `Entity property: ${key}` }));
  return options;
};

// A record's leading entity by the chosen value; a record without one falls
// back to what the window lists (as Generate report does with the label).
export const leadingEntityName = (record, nameBy = '') => {
  if (nameBy.startsWith(NODE_PREFIX)) return text(leadingNode(record)?.[nameBy.slice(NODE_PREFIX.length)]) || record.leadingEntity;
  const source = RECORD_NAMES.find((name) => name.id === nameBy);
  return (source && text(source.read(record))) || record.leadingEntity;
};

// One row per record, with the values the list shows on screen: the score as
// its label there, the band, the status and the date as written there. A run
// made with an analyst's own settings says so beside its type, whatever
// columns are ticked.
export const reportListRows = (records, { offset = 0, nameBy = '' } = {}) => records.map((record, index) => ({
  values: {
    no: String(offset + index + 1),
    entity: dash(leadingEntityName(record, nameBy)),
    id: dash(record.id),
    ref: dash(record.externalReferenceId),
    type: `${dash(record.reportType)}${record.runRemark?.marked ? ` (${record.runRemark.label})` : ''}`,
    source: dash(record.sourceSystem),
    anomaly: dash(record.anomaly),
    score: dash(record.scoreLabel),
    band: dash(record.scoreBand),
    reason: dash(record.reason),
    run: record.runRemark ? (record.runRemark.marked ? record.runRemark.label : 'Domain’s') : '—',
    status: dash(record.status),
    date: record.createdAt ? formatReportDate(record.createdAt) : '—',
  },
}));

// Entities by how often they lead a report, with the ref id of their
// highest-scoring report.
export const buildLeadingEntitySummary = (records, nameBy = '') => {
  const stats = new Map();
  records.forEach((record) => {
    const entity = leadingEntityName(record, nameBy);
    if (!entity) return;
    const entry = stats.get(entity) || { count: 0, highestScore: -1, topRefId: '-' };
    entry.count += 1;
    const score = record.fraudScore ?? 0;
    if (score > entry.highestScore) {
      entry.highestScore = score;
      entry.topRefId = record.externalReferenceId || '-';
    }
    stats.set(entity, entry);
  });
  return [...stats.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([entity, entry], index) => [index + 1, entity, entry.count, entry.topRefId]);
};

export const REPORT_LIST_REMARK = 'Records marked beside their type were made with an analyst’s own columns or column mapping, or it was not recorded whether they were.';

// The frame's lines and the summary after the list.
// summary: the footer's own words on screen ("Showing 1 to 50 of 120");
// filters: what narrowed and ordered the list, in words ('' for none).
export const reportListFrame = ({ records, tabId, isCdr = false, summary = '', filters = '', nameBy = '', now = new Date() }) => {
  const tab = getReportTab(tabId);
  const leading = buildLeadingEntitySummary(records, nameBy);
  return {
    title: `LINKX · ${String(tab.label).toUpperCase()}`,
    source: `Reports · ${tab.label}${filters ? ` · ${filters}` : ''}`,
    details: `${summary ? `${summary} · ` : ''}${now.toLocaleString('en-GB')}`,
    remark: records.some((record) => record.runRemark?.marked) ? REPORT_LIST_REMARK : '',
    sections: leading.length ? [{
      title: 'Leading entities in this list',
      columns: ['No.', isCdr ? 'Leading entity (MSISDN / ID)' : 'Leading entity (Account / ID)', 'Appearances', 'Reference ID of its highest score'],
      rows: leading.map((row) => row.map(String)),
    }] : [],
  };
};

// The popup's one choice of rows: the list as it stands on screen.
export const REPORT_LIST_ROW_MODES = Object.freeze([
  { id: 'shown', label: 'The records listed', hint: 'This page, as filtered and sorted' },
]);

export const reportListFileName = (tabId) => `linkx_${getReportTab(tabId).id}_list.pdf`;
