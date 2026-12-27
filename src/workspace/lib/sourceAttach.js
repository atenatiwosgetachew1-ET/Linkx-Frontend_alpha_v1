// A Source window brought back by a reload (B-54 round 4, owner 2026-11-30):
// attached to the same Source session, it shows what the Service still holds
// for it (GET /session/<main>/status), never more. Its dataframe's outline
// (column names, counts, rules, domain) comes from that status too (Service
// 93e3b4a, live 2026-11-30); the browser keeps nothing of it.
import { normalizeDataframeInfo } from '../../services/sourceApi.js';
import { DATAFRAME_STATUSES, SOURCE_STATUSES, STREAM_STATUSES, TOOL_STATUSES } from '../../features/source/lib/sourceModel.js';

const MODES = ['batch', 'realtime'];
const KEPT = 'Kept on the Service through the reload.';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// An outline kept by an earlier build (a copy from before 2026-11-30) is
// never put into a window.
const withoutOutline = (modeState) => {
  if (!isObject(modeState)) return modeState;
  const rest = { ...modeState };
  delete rest.dataframe;
  delete rest.reattachRun;
  return rest;
};

// A window opened new in place of a kept one: its setup only.
export const freshSourceState = (sourceState) => {
  if (!isObject(sourceState)) return sourceState;
  return Object.fromEntries(Object.entries(sourceState).map(([key, value]) => [key, MODES.includes(key) ? withoutOutline(value) : value]));
};

// The window's state with what the Service holds for it. status: its entry
// in source_sessions (null: unknown, so nothing is claimed).
export const attachedSourceState = (sourceState, status) => {
  if (!isObject(sourceState)) return sourceState;
  // A run going on the Service (B-74) decides the mode: the window follows it.
  const runMode = status?.running && status.taskId ? (status.runMode === 'realtime' ? 'realtime' : 'batch') : '';
  const mode = runMode || (MODES.includes(sourceState.mode) ? sourceState.mode : '');
  const next = runMode ? { ...freshSourceState(sourceState), mode: runMode, lastMode: runMode } : freshSourceState(sourceState);
  if (!mode || !status) return next;
  const patch = {};
  if (status.sourceConnected) Object.assign(patch, { sourceStatus: SOURCE_STATUSES.CONNECTED, sourceMessage: KEPT, reconnect: false });
  if (status.toolConnected) Object.assign(patch, { toolStatus: TOOL_STATUSES.CONNECTED, toolMessage: KEPT });
  const outline = isObject(status.dataframe) ? status.dataframe : null;
  if (status.dataframeReady && outline?.columns?.length) {
    const info = normalizeDataframeInfo({
      columns: outline.columns,
      total_columns: outline.totalColumns,
      total_rows: outline.totalRows,
      rules: outline.rules || [],
      actions: outline.actions || [],
    });
    Object.assign(patch, {
      dataframeStatus: DATAFRAME_STATUSES.READY,
      dataframeInfo: info,
      dataframeDomain: outline.domain || '',
      dataframeMessage: '',
      step: 'dataframe',
    });
  }
  // B-74 (live 2026-12-27): the window takes up the run it left going. The
  // marker is read once by the window (SourceWindowBody) and never kept.
  if (runMode) {
    Object.assign(patch, {
      step: 'stream',
      streamStatus: STREAM_STATUSES.STARTING,
      streamLogFile: '',
      reattachRun: { taskId: status.taskId, logFile: status.logFile || '', stopping: status.stopping === true },
    });
  }
  return { ...next, [mode]: { ...next[mode], ...patch } };
};

// What the analyst is told of an attached window: '' when nothing to say.
export const attachedSummary = (status) => {
  if (!status) return '';
  return [
    status.sourceConnected && 'source connected',
    status.dataframeReady && 'dataframe ready',
    status.toolConnected && 'Neo4j connected',
    status.running && status.taskId && 'its run followed again',
  ].filter(Boolean).join(', ');
};
