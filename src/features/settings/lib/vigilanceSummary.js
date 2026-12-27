// xVigilance ▸ Download summary: the engine's state and its latest audit runs,
// through the print popup, as a PDF in the NBE table frame (tablePdf.js): the
// logo header, the CONFIDENTIAL marking and watermark, page numbers (owner
// decision 2026-12-03, as Reports ▸ Download list; quality audit F-013).
// Before, it was a plain page without a marking.
//
// What production's summary had is kept (SmartVigilancePanel): the feed, the
// last window end, the total analysed, the state, and the runs, successful
// and failed (now a choice of rows, and a Status column).

// The engine's state as the page shows it: paused wins over the status.
// The summary prints the same (settings-C G14, 2026-12-25).
export const vigilanceStatus = (checkpoint) => (checkpoint?.is_paused ? 'paused' : String(checkpoint?.status || 'inactive'));

export const isSuccessStatus = (status) => ['success', 'succeeded'].includes(String(status || '').toLowerCase());

export const describeFeed = (rawName, isCdr) => {
  if (!rawName) return isCdr ? 'CDR Voice/SMS Stream' : 'BDR Transaction Stream';
  return isCdr ? String(rawName).replace(/transactions?/gi, 'Calls / CDRs').replace(/bdr/gi, 'CDR') : rawName;
};

const dash = (value) => (value === null || value === undefined || value === '' ? '—' : String(value));

// The popup's choices of rows.
export const VIGILANCE_ROW_MODES = Object.freeze([
  { id: 'all', label: 'All runs', hint: 'The latest runs, as listed' },
  { id: 'succeeded', label: 'Successful', hint: 'Runs that succeeded' },
  { id: 'failed', label: 'Failed / incomplete', hint: 'Every other run' },
]);

export const vigilanceRunsFor = (runs, rowsMode) => (rowsMode === 'succeeded' ? runs.filter((run) => isSuccessStatus(run.status))
  : rowsMode === 'failed' ? runs.filter((run) => !isSuccessStatus(run.status))
    : runs);

// The first column (No.) is the one the frame repeats on a second page set.
export const vigilanceColumns = (isCdr) => [
  { key: 'no', label: 'No.', numeric: true, minWidth: 12 },
  { key: 'run', label: 'Run ID' },
  { key: 'start', label: 'Window start' },
  { key: 'end', label: 'Window end' },
  { key: 'duration', label: 'Duration (ms)', numeric: true, minWidth: 22 },
  { key: 'records', label: isCdr ? 'Calls (CDRs)' : 'Records', numeric: true, minWidth: 20 },
  { key: 'status', label: 'Status', minWidth: 22 },
  { key: 'error', label: 'Error', hidden: true },
];

export const vigilanceRows = (runs) => runs.map((run, index) => ({
  values: {
    no: String(index + 1),
    run: dash(run.run_id),
    start: dash(run.window_start),
    end: dash(run.window_end),
    duration: dash(run.duration_ms),
    records: dash(run.records_count),
    status: dash(run.status),
    error: dash(run.error_message),
  },
}));

// A count as printed; one the Service did not send is said so, not shown as
// 0 (quality audit F-027, 2026-12-03).
export const vigilanceCount = (value) => (value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? Number(value).toLocaleString('en-GB') : 'not reported');

// The frame's lines. data: the health answer ({ checkpoint, recent_runs }).
export const vigilanceFrame = ({ data, isCdr, rowsMode = 'all', shown = 0, now = new Date() }) => {
  const checkpoint = data?.checkpoint || {};
  const mode = VIGILANCE_ROW_MODES.find((entry) => entry.id === rowsMode) || VIGILANCE_ROW_MODES[0];
  return {
    title: 'LINKX · XVIGILANCE HEALTH SUMMARY',
    source: `Feed: ${describeFeed(checkpoint.feed_name, isCdr)} · State: ${vigilanceStatus(checkpoint).toUpperCase()} · Last window end: ${checkpoint.last_window_end || 'N/A'}`,
    details: `Total ${isCdr ? 'calls / sessions' : 'records'} analysed: ${vigilanceCount(checkpoint.total_graph_analyzed)} · ${mode.label}: ${shown.toLocaleString('en-GB')} · ${now.toLocaleString('en-GB')}`,
  };
};

export const vigilanceFileName = (now = new Date()) => `xvigilance_summary_${now.toISOString().replace(/[:.]/g, '-')}.pdf`;
