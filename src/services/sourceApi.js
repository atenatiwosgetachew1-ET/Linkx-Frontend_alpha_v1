// Source window backend contract. Mirrors the production app's payloads
// (src/App.jsx): the source window id `${windowId}_${mainSessionId}` returned
// by /init_source is the `session_id` / `source_id` for every later call.

import { mappingRefusalText, readMappingInfo, readMappingRefusal } from '../features/source/lib/dataframeMapping.js';
import { isSuccessResponse } from './apiClient.js';
import {
  getApiProblemPayload,
  getSharedApiErrorMessage,
  sanitizeBackendUserMessage,
  getConnectSourceErrorMessage,
  getConnectToolErrorMessage,
  getDisconnectSourceErrorMessage,
  getDisconnectToolErrorMessage,
  getServiceRefusalCode,
  getServiceRefusalMessage,
} from './apiErrors.js';
import { getQueuedJobId, getJobStatus, isQueuedJobResponse, getQueuedPollPath, pollJob, JOB_SUCCESS_STATUSES } from './jobs.js';
import { normalizeSessionId } from './sessionApi.js';
import { sanitizeSecret } from '../utils/inputSecurity.js';

const toBackendWindowId = (windowId) => {
  const clean = String(windowId || '').trim();
  return Number.isNaN(Number(clean)) ? clean : Number(clean);
};

export const buildSourceSessionId = (windowId, sessionId) => `${windowId}_${sessionId}`;

// A new window sends no number: the Service takes one never used in that main
// session and answers it with the source id (B-54 E5), so two browsers cannot
// be given the same Source session. A number is sent only for a window this
// page already holds.
export const initializeSourceWindow = async (apiFetch, { sessionId, windowId = '' }) => {
  const cleanSessionId = normalizeSessionId(sessionId);
  const askedWindowId = String(windowId ?? '').trim();
  if (!cleanSessionId) throw new Error('Main session is not initialized.');

  const data = await apiFetch('/init_source', {
    method: 'POST',
    body: { id: 'source_window', session_id: cleanSessionId, ...(askedWindowId ? { window_id: toBackendWindowId(askedWindowId) } : {}) },
  });

  const results = data?.results && typeof data.results === 'object' ? data.results : {};
  const sourceSessionId = normalizeSessionId(results.source_id ?? data?.source_id ?? (askedWindowId ? buildSourceSessionId(askedWindowId, cleanSessionId) : ''));
  // The number the Service chose: its own word, else the head of the id.
  const cleanWindowId = String(results.window_id ?? askedWindowId ?? '').trim()
    || (sourceSessionId.endsWith(`_${cleanSessionId}`) ? sourceSessionId.slice(0, -(cleanSessionId.length + 1)) : '');
  if (!sourceSessionId || !cleanWindowId) throw new Error('The Service opened no Source session.');

  return { data, sourceSessionId, parentSessionId: cleanSessionId, windowId: cleanWindowId };
};

// A window this page restores after a reload (B-54 round 4): attached to the
// same Source session, with its source connection, dataframe, Neo4j login and
// graph as they were. `attach` never opens a new window: one that is gone
// answers 409 source_session_closed.
// -> { sourceSessionId, parentSessionId, windowId, attached, run: 'live'|'none' }
export const attachSourceWindow = async (apiFetch, { sessionId, windowId }) => {
  const cleanSessionId = normalizeSessionId(sessionId);
  const number = Number(windowId);
  if (!cleanSessionId) throw new Error('Main session is not initialized.');
  if (!Number.isInteger(number) || number < 1 || number > 999999) throw new Error('No window number to attach to.');
  const data = await apiFetch('/init_source', {
    method: 'POST',
    // A refusal is handled by the caller (it opens a new window).
    suppressForbiddenHandler: true,
    body: { id: 'source_window', session_id: cleanSessionId, window_id: number, attach: true },
  });
  const results = data?.results && typeof data.results === 'object' ? data.results : {};
  const sourceSessionId = normalizeSessionId(results.source_id ?? buildSourceSessionId(number, cleanSessionId));
  if (results.attached !== true || !sourceSessionId) throw new Error('The Service did not attach the window.');
  return {
    data,
    sourceSessionId,
    parentSessionId: cleanSessionId,
    windowId: String(results.window_id ?? number),
    attached: true,
    run: results.run === 'live' ? 'live' : 'none',
  };
};

// A dataframe as the status describes it: what the Dataframe step shows (no
// rows, no file names). -> { columns, totalColumns, totalRows, rules, actions, domain } | null
const dataframeOutlineOf = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const names = (list, max) => (Array.isArray(list) ? list.slice(0, max).filter((item) => typeof item === 'string' || typeof item === 'number').map(String) : []);
  const columns = names(value.columns, 500);
  if (!columns.length) return null;
  return {
    columns,
    totalColumns: Number.isFinite(Number(value.num_columns)) ? Number(value.num_columns) : columns.length,
    totalRows: value.num_rows ?? 0,
    rules: names(value.rules, 100),
    actions: names(value.actions, 20),
    domain: typeof value.domain === 'string' ? value.domain.slice(0, 60) : '',
  };
};

// GET /session/<main>/status (B-54 E8): what the Service holds for the main
// session and each of its Source sessions. -> null when it cannot be read.
export const readSessionStatus = async (apiFetch, mainSessionId) => {
  const cleanSessionId = normalizeSessionId(mainSessionId);
  if (!cleanSessionId) return null;
  const data = await apiFetch(`/session/${encodeURIComponent(cleanSessionId)}/status`, { method: 'GET', suppressForbiddenHandler: true });
  const source = data?.results && typeof data.results === 'object' ? data.results : data;
  if (!source || typeof source !== 'object') return null;
  const sessions = Array.isArray(source.source_sessions) ? source.source_sessions : [];
  return {
    exists: source.exists !== false,
    ended: source.ended === true,
    sourceSessions: sessions
      .filter((item) => item && typeof item === 'object' && normalizeSessionId(item.id))
      .map((item) => ({
        id: normalizeSessionId(item.id),
        status: String(item.status || ''),
        sourceConnected: item.source_connected === true,
        sourceType: String(item.source_type || ''),
        dataframeReady: item.dataframe_ready === true,
        toolConnected: item.tool_connected === true,
        toolCredentials: item.tool_credentials === true,
        run: item.run === 'live' ? 'live' : 'none',
        // B-74 (live 2026-12-27): what a reloaded page needs to follow a run.
        running: item.running === true,
        runMode: ['batch', 'realtime'].includes(item.mode) ? item.mode : '',
        taskId: typeof item.task_id === 'string' ? item.task_id : '',
        logFile: typeof item.log_file === 'string' ? item.log_file : '',
        stopping: item.stopping === true,
        domain: typeof item.domain === 'string' ? item.domain.slice(0, 60) : '',
        // The ready dataframe's outline (Service 93e3b4a): undefined from a
        // Service without the field, null when no dataframe is ready.
        ...('dataframe' in item ? { dataframe: dataframeOutlineOf(item.dataframe) } : {}),
      })),
  };
};

// The window number at the head of a Source session id ("2_500100" -> "2").
export const windowNumberOf = (sourceSessionId, mainSessionId) => {
  const id = normalizeSessionId(sourceSessionId);
  const main = normalizeSessionId(mainSessionId);
  return main && id.endsWith(`_${main}`) ? id.slice(0, -(main.length + 1)) : '';
};

export const closeSourceWindow = async (apiFetch, { sessionId, windowId, reason = 'user_closed_window', keepalive = false }) => {
  const cleanSessionId = normalizeSessionId(sessionId);
  const cleanWindowId = String(windowId || '').trim();
  if (!cleanSessionId || !cleanWindowId) return null;

  return apiFetch('/close_source_window', {
    method: 'POST',
    // Page gone or signed out: nobody is there for a sign-in notice.
    ...(keepalive ? { keepalive: true, suppressUnauthorizedHandler: true } : {}),
    body: { id: 'close_source_window', session_id: cleanSessionId, window_id: toBackendWindowId(cleanWindowId), reason },
  });
};

// ---------------------------------------------------------------- source ---

const isSourceConnectedResponse = (data) => {
  const message = String(data?.message || '').trim();
  if (String(data?.status || '').toLowerCase() === 'error') return false;
  // ClickHouse (Service 2026-12-04): an unreachable server or a refused login
  // answers 200 with `success: false`, `code: "connection_failed"`.
  if (data?.success === false || data?.code === 'connection_failed') return false;
  if (data?.code === 'connected') return true;
  return message === 'Connection established!' ||
    message.toLowerCase() === 'success' ||
    /established|successful/i.test(message) ||
    data?.status === 'success';
};

// payload: { addressType, address, broker, hdfs, storage, topic, mode, session_id }
export const connectSource = async (apiFetch, payload, { signal } = {}) => {
  try {
    const data = await apiFetch('/connect_to_source', { method: 'POST', body: payload, signal });
    const ok = isSourceConnectedResponse(data);
    return { data, ok, message: ok ? 'Connection established!' : getConnectSourceErrorMessage(data) };
  } catch (error) {
    return { data: error?.data, ok: false, message: getConnectSourceErrorMessage(error), error };
  }
};

export const disconnectSource = async (apiFetch, payload, { signal } = {}) => {
  // ClickHouse goes with its own three keys, as the Service names them.
  const body = payload?.addressType === 'clickhouse' ? payload : {
    ...payload,
    broker: payload?.broker ?? payload?.address ?? '',
    hdfs: payload?.hdfs ?? payload?.storage ?? '',
  };
  try {
    const data = await apiFetch('/disconnect_source', { method: 'POST', body, signal });
    const ok = String(data?.status || '').toLowerCase() !== 'error';
    return { data, ok, message: ok ? (data?.message || 'Disconnected!') : getDisconnectSourceErrorMessage(data) };
  } catch (error) {
    return { data: error?.data, ok: false, message: getDisconnectSourceErrorMessage(error), error };
  }
};

// ------------------------------------------------------------------ tool ---

const MASKED_SECRET_PATTERN = /^\*+$/;

export const isMaskedSecret = (value) => MASKED_SECRET_PATTERN.test(String(value || '').trim());

// Builds the /connect_to_tool body. When the password field still holds the
// masked "***" from saved configuration, the Service resolves the real secret
// from `password_ref`; without a ref the password goes empty and the Service
// uses the one saved to the account for that host, or answers
// password_required (H-10).
export const buildToolConnectPayload = ({ sourceSessionId, toolName = 'neo4j', url, username, password, passwordRef, database }) => {
  const sessionKey = normalizeSessionId(sourceSessionId);
  const cleanPassword = sanitizeSecret(password, { maxLength: 256 });
  const cleanPasswordRef = String(passwordRef || '').trim();
  const payload = {
    tool_name: toolName,
    url,
    username,
    password: cleanPassword,
    database,
    source_id: sessionKey,
    session_id: sessionKey,
  };

  if (isMaskedSecret(cleanPassword)) {
    if (cleanPasswordRef) payload.password_ref = cleanPasswordRef;
    else payload.password = '';
  }
  return { ok: true, payload };
};

// /connect_to_tool refused for want of a password: none is saved for the
// host (`password_required`), the saved one belongs to another host
// (`password_required_for_new_host`), or the database did not accept the
// saved one (`saved_password_not_accepted`, B-54 E6).
const SAVED_PASSWORD_REFUSALS = ['password_required', 'password_required_for_new_host', 'saved_password_not_accepted'];
export const isSavedPasswordRefusal = (data) => (
  SAVED_PASSWORD_REFUSALS.includes(String(data?.detail || '').trim()) || SAVED_PASSWORD_REFUSALS.includes(String(data?.code || '').trim())
);

export const connectTool = async (apiFetch, payload, { signal } = {}) => {
  try {
    const data = await apiFetch('/connect_to_tool', { method: 'POST', body: payload, signal });
    const ok = String(data?.message || '').trim() === 'Connected!';
    return { data, ok, message: ok ? 'Connected!' : getConnectToolErrorMessage(data) };
  } catch (error) {
    return { data: error?.data, ok: false, message: getConnectToolErrorMessage(error), error };
  }
};

export const disconnectTool = async (apiFetch, payload, { signal } = {}) => {
  try {
    const data = await apiFetch('/disconnect_tool', { method: 'POST', body: payload, signal });
    const ok = String(data?.status || '').toLowerCase() !== 'error';
    return { data, ok, message: ok ? (data?.message || 'Disconnected!') : getDisconnectToolErrorMessage(data) };
  } catch (error) {
    return { data: error?.data, ok: false, message: getDisconnectToolErrorMessage(error), error };
  }
};

// ---------------------------------------------------------------- upload ---

// Production limits (env-overridable the same way as the main app). The
// Service (S-5, 2026-12-27): 25 files and 50 MB in all per request, the four
// types below; no size limit of its own per file (a file over the total is
// over anyway).
export const UPLOAD_LIMITS = Object.freeze({
  allowedExtensions: Object.freeze(['csv', 'json', 'parquet', 'xlsx']),
  maxFiles: Number(import.meta.env.VITE_MAX_UPLOAD_FILE_COUNT || 25),
  maxFileSizeBytes: Number(import.meta.env.VITE_MAX_UPLOAD_BYTES || 50 * 1024 * 1024),
  maxTotalSizeBytes: Number(import.meta.env.VITE_MAX_UPLOAD_TOTAL_BYTES || 50 * 1024 * 1024),
});

// POST /upload_batch_files — multipart, one `file` part per file plus the
// source window id as `session_id`.
export const uploadBatchFiles = async (apiFetch, { sourceSessionId, files, signal }) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('file', file));
  formData.append('session_id', normalizeSessionId(sourceSessionId));
  try {
    const data = await apiFetch('/upload_batch_files', { method: 'POST', body: formData, signal });
    const ok = isSuccessResponse(data);
    return { data, ok, message: ok ? 'Dataset uploaded!' : sanitizeBackendUserMessage(data?.message, 'The dataset could not be uploaded.') };
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    return { data: error?.data, ok: false, message: getSharedApiErrorMessage(error, 'The dataset could not be uploaded.'), error };
  }
};

// ------------------------------------------------------------- dataframe ---

const toList = (value) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') return Object.values(value);
  if (typeof value === 'string' && value.trim()) return [value];
  return [];
};
const pickValue = (...values) => values.find((value) => value !== undefined && value !== null && value !== '');

// The backend answers create_DF either with a named object or the legacy
// positional array [actions, source, columns, totalColumns, totalRows, rules,
// storage, tool]; both become one named shape here.
export const normalizeDataframeInfo = (results) => {
  const source = results && typeof results === 'object' && !Array.isArray(results) ? results : {};
  // Positional fallback only for arrays (or {"0": ..} objects); named objects
  // must not have unrelated values picked up by index.
  const sourceKeys = Object.keys(source);
  const isIndexedObject = sourceKeys.length > 0 && sourceKeys.every((key) => /^\d+$/.test(key));
  const legacy = Array.isArray(results) ? results : isIndexedObject ? Object.values(source) : [];
  const asText = (value) => (value == null || typeof value === 'object' ? '' : String(value));
  const columns = toList(pickValue(source.columns, source.column_names, source.dataframe_columns, source.headers, legacy[2]))
    .map((column) => String(column));
  const totalColumns = Number(pickValue(source.total_columns, source.totalColumns, source.column_count, source.columnCount, source.columns_count, source.num_columns, legacy[3], columns.length));
  const totalRows = pickValue(source.total_rows, source.totalRows, source.row_count, source.rowCount, source.rows_count, source.num_rows, source.rows, legacy[4]);

  return {
    actions: toList(pickValue(source.actions, source.action_options, source.available_actions, legacy[0])).map(String),
    source: asText(pickValue(source.broker_api, source.brokerApi, source.broker, source.api, source.source, source.source_name, source.sourceName, legacy[1])),
    columns,
    totalColumns: Number.isFinite(totalColumns) ? totalColumns : columns.length,
    totalRows: totalRows ?? 0,
    rules: toList(pickValue(source.rules, source.analysis_rules, source.link_analysis_rules, legacy[5])).map(String),
    storage: asText(pickValue(source.storage, source.storage_name, source.storageName, source.dataset, source.dataframe, source.dataframe_name, source.dataframeName, legacy[6])),
    tool: asText(pickValue(source.tool, source.tool_name, source.toolName, source.graph_tool, legacy[7])),
    ...readMappingInfo(source),
  };
};

const normalizeCompletedDataframeJob = (data) => {
  const nestedResponse = data?.results?.result ?? data?.results?.response ?? data?.result?.result ?? data?.result?.response ?? data?.response;
  if (nestedResponse && typeof nestedResponse === 'object') {
    if (nestedResponse.results || nestedResponse.message) return { ...nestedResponse, message: nestedResponse.message || 'success' };
    return { ...data, message: data?.message || 'success', results: nestedResponse };
  }
  if (data?.results && !JOB_SUCCESS_STATUSES.has(getJobStatus(data?.results))) return { ...data, message: data.message || 'success' };
  return { ...data, message: data?.message || 'success', results: data?.data ?? data?.result?.data ?? data?.result ?? data?.results };
};

export const formatDataframeFailureMessage = (errorOrData, fallback) => {
  // A refused column mapping of the dataframe (B-41).
  const mapping = readMappingRefusal(errorOrData?.jobResponse || errorOrData?.data ? errorOrData : { data: errorOrData });
  if (mapping && mapping.code !== 'permission') return mappingRefusalText(mapping);
  // A coded refusal (B-5, B-6; also on a failed job).
  const coded = getServiceRefusalMessage(errorOrData?.jobResponse?.code ? errorOrData.jobResponse : errorOrData);
  if (coded) return coded;
  const data = errorOrData?.jobResult ?? errorOrData?.data ?? errorOrData;
  const results = data?.results ?? data?.result ?? data;
  const failedSources = Array.isArray(results?.failed_sources) ? results.failed_sources
    : Array.isArray(results?.failedSources) ? results.failedSources : [];
  const base = errorOrData?.message && String(errorOrData.message).toLowerCase() !== 'success'
    ? errorOrData.message
    : data?.message || fallback;
  const cleanBase = sanitizeBackendUserMessage(base, fallback);
  if (failedSources.length === 0) return cleanBase;
  // A ClickHouse table says why it failed (`error`, else `message`); the
  // Service asks for the reason to be shown (2026-12-04).
  const sourceName = (item) => item?.name || item?.source || item?.path || JSON.stringify(item);
  const clickHouseReason = (item) => (item?.type === 'clickhouse' ? sanitizeBackendUserMessage(item?.error || item?.message, '') : '');
  const sourceText = failedSources.slice(0, 5)
    .map((item) => (typeof item === 'string' ? item : (clickHouseReason(item) ? `${sourceName(item)} (${clickHouseReason(item)})` : sourceName(item))))
    .join('; ');
  const suffix = failedSources.length > 5 ? '; and ' + (failedSources.length - 5) + ' more' : '';
  return cleanBase + ' Failed sources: ' + sourceText + suffix;
};

// Broker / REST API input: the backend reads straight from the address.
export const buildAddressDataframePayload = ({ sourceSessionId, addressType, address, topic }) => {
  const cleanAddress = String(address || '').trim();
  return {
    id: 'create_DF',
    type: addressType,
    kind: 'address',
    session_id: normalizeSessionId(sourceSessionId),
    value: cleanAddress,
    address: cleanAddress,
    broker: cleanAddress,
    broker_url: cleanAddress,
    topic: topic == null ? null : String(topic).trim(),
  };
};

// Uploaded files ('files'), storage picks ('hdfs') or Elastic picks ('hybrid').
// dateFrom / dateTo: the range the items were searched with (B-19).
export const buildArrayDataframePayload = ({ sourceSessionId, kind, items, dateFrom = '', dateTo = '' }) => ({
  id: 'create_DF',
  type: 'array',
  kind,
  session_id: normalizeSessionId(sourceSessionId),
  value: items,
  ...(dateFrom || dateTo ? { start_date: dateFrom || null, end_date: dateTo || null } : {}),
});

// POST /live_batch_files {id:'create_DF'}; follows a queued job when needed.
export const createDataframe = async (apiFetch, payload, { signal, onQueued } = {}) => {
  let data = await apiFetch('/live_batch_files', { method: 'POST', body: payload, signal });
  if (isQueuedJobResponse(data)) {
    onQueued?.({ jobId: getQueuedJobId(data), response: data });
    const result = await pollJob(apiFetch, getQueuedPollPath(data), { intervalMs: 2000, label: 'dataframe', signal });
    data = normalizeCompletedDataframeJob(result);
  }
  // Sources it could not read, though the rest made a dataframe.
  const failedSources = [data?.results?.failed_sources, data?.results?.failedSources].find(Array.isArray) || [];
  return { data, ok: isSuccessResponse(data), info: normalizeDataframeInfo(data?.results), failedSources };
};

// ---------------------------------------------------------------- search ---

export const SEARCH_PAGE_SIZE = 50;

// Search responses arrive in several envelopes (direct, results.result, data,
// completed job result); flattens them like production's normalizeSearchResponse.
export const normalizeSearchResponse = (data) => {
  const response = data?.results?.result && typeof data.results.result === 'object'
    ? data.results.result
    : data?.result && typeof data.result === 'object' && Array.isArray(data.result.results)
      ? data.result
      : data?.data && typeof data.data === 'object' && Array.isArray(data.data.results)
        ? data.data
        : Array.isArray(data?.results?.results)
          ? data.results
          : data;
  const results = Array.isArray(response?.results) ? response.results : [];
  const hasMore = response?.has_more === true || response?.has_more === 1 || response?.has_more === '1';
  const nextOffset = Number(response?.next_offset);
  return {
    results,
    hasMore,
    // Raw backend paging cursor when provided (backend request B-8).
    nextOffset: Number.isFinite(nextOffset) && response?.next_offset !== undefined && response?.next_offset !== null ? nextOffset : null,
    message: String(response?.message ?? data?.message ?? ''),
    // Raw (HDFS) searches report where they looked when nothing matched.
    diagnostics: {
      basePath: response?.base_path ?? null,
      storage: response?.storage ?? null,
      errors: response?.errors ?? null,
    },
  };
};

// The /connect_to_source and /disconnect_source body for ClickHouse
// (Service 2026-12-04): `host` or `host:port`, no login (the Service uses its
// own read-only account).
export const buildClickHouseSourcePayload = ({ sourceSessionId, address }) => ({
  session_id: normalizeSessionId(sourceSessionId),
  addressType: 'clickhouse',
  address: String(address || '').trim(),
});

// Storage file entry as the backend expects it back in create_DF's `value`.
// A ClickHouse table goes back exactly as the search returned it (the
// Service reads `type`, `name` and `path` from it).
export const toStorageFileItem = (file) => (file?.type === 'clickhouse' ? { ...file } : {
  name: String(file?.name || ''),
  size: file?.size ?? '',
  date: file?.date ?? '',
  path: file?.path ?? '',
  type: file?.type ?? '',
});

// Hybrid (Elastic + Hive) result as production sends it back in create_DF.
export const toHybridResultItem = (item, { strict = false, column = '' } = {}) => ({
  name: String(item?.name || ''),
  keyword: item?.keyword ?? '',
  size: item?.size ?? '',
  strict: item?.strict ?? strict,
  type: item?.type ?? '',
  column: item?.column ?? column,
});

export const storageFileKey = (file) => `${file?.name || ''}__${file?.size ?? ''}`;

// POST /live_batch_files {id:'search'}. `hybrid:false` is the raw HDFS file
// search; hybrid (Elastic + Hive) adds strict_mood / search_column.
export const searchSourceFiles = async (apiFetch, {
  sourceSessionId,
  keyword,
  date = '',
  dateFrom = '',
  dateTo = '',
  offset = 0,
  limit = SEARCH_PAGE_SIZE,
  hybrid = false,
  storageKind = '',
  strictMode = false,
  searchColumn = '',
  signal,
  onQueued,
}) => {
  // A date range goes as start_date / end_date (backend request B-19); a
  // one-day range also fills the existing `date` field the backend already
  // filters on. Open-ended ranges (only a start or only an end) leave `date`
  // empty so they are not narrowed to a single day.
  const from = dateFrom || '';
  const to = dateTo || '';
  const singleDay = date || (from && from === to ? from : '');
  const value = { keyword, date: singleDay || null, hybrid, offset, limit };
  if (from || to) {
    value.start_date = from || null;
    value.end_date = to || null;
  }
  // Which storage a raw search browses (Service 2026-12-04: always sent
  // from the Storage page; left out, the storage last connected).
  if (!hybrid && storageKind) value.storage_kind = storageKind;
  if (hybrid) {
    value.strict_mood = Boolean(strictMode);
    if (searchColumn) value.search_column = searchColumn;
  }
  const payload = { id: 'search', value, session_id: normalizeSessionId(sourceSessionId) };
  let data = await apiFetch('/live_batch_files', { method: 'POST', body: payload, signal });
  if (isQueuedJobResponse(data)) {
    onQueued?.({ jobId: getQueuedJobId(data), response: data });
    data = await pollJob(apiFetch, getQueuedPollPath(data), { intervalMs: 1500, label: 'search', signal });
  }
  return normalizeSearchResponse(data);
};

export { isSuccessResponse };

/* ── Streaming (production batch_input_form_swap page_IV / terminate) ── */

// Log file the backend streams over the socket (several response shapes).
export const resolveStreamLogFile = (response) => {
  if (typeof response?.results === 'string') return response.results.trim();
  return String(
    response?.results?.log_file ?? response?.results?.logFile ??
    response?.job?.payload?.log_file ?? response?.job?.payload?.logFile ??
    response?.results?.job?.payload?.log_file ?? response?.results?.job?.payload?.logFile ??
    response?.payload?.log_file ?? response?.payload?.logFile ??
    response?.log_file ?? response?.logFile ??
    response?.result?.log_file ?? response?.result?.logFile ?? ''
  ).trim();
};

export const getStreamingErrorMessage = (input, fallback = 'The streaming request failed. Please try again.') => {
  const payload = getApiProblemPayload(input);
  const message = String(payload?.message || input?.message || '').trim();
  const detail = String(payload?.detail || '').trim();
  const resultsText = typeof payload?.results === 'string' ? payload.results.trim() : '';
  if (message === 'Missing action_id or session_id') return 'Streaming request is missing required session state.';
  if (message === 'Invalid stream value') return 'Streaming settings were incomplete.';
  const refusal = getServiceRefusalCode(input);
  if (refusal) {
    const text = getServiceRefusalMessage(input);
    if (text) return text;
  }
  if (message === 'neo4j_not_connected_for_session') return detail ? `Neo4j is not connected for this session. ${sanitizeBackendUserMessage(detail, '')}`.trim() : 'Neo4j is not connected for this session.';
  if (message === 'failed!' && resultsText) return sanitizeBackendUserMessage(resultsText, fallback);
  if (String(payload?.error || '').startsWith('Invalid action:')) return 'Unsupported action.';
  return getSharedApiErrorMessage(input, fallback);
};

// Body for /live_batch_files {id:'stream'} (production payload).
// dataframeFilter: the analyst's filter as the Service reads it
// (features/source/lib/dataframeFilter.js filterPayload; B-27), or null.
export const buildStreamPayload = ({ sourceSessionId, mode, tool, action, rule, source, target, relationship, dataframeFilter = null }) => {
  const sessionKey = normalizeSessionId(sourceSessionId);
  const sourceMode = mode === 'realtime' ? 'realtime' : 'batch';
  const needsSourceTarget = action === 'Source / Target Relationship';
  return {
    id: 'stream',
    session_id: sessionKey,
    mode: sourceMode,
    source_mode: sourceMode,
    value: {
      window_id: sessionKey,
      session_id: sessionKey,
      mode: sourceMode,
      source_mode: sourceMode,
      tool,
      action,
      rule,
      ...(needsSourceTarget ? { source, target, relationship: relationship || 'HAS_RELATIONSHIP' } : {}),
      ...(dataframeFilter ? { dataframe_filter: dataframeFilter } : {}),
    },
  };
};

// The effect of a dataframe filter before ingestion (B-28): POST
// /live_batch_files { id: 'preview_DF_filter', session_id, value: {
// session_id, dataframe_filter, source?, target? } } (source and target so
// the Service also refuses stripping them). -> { available: true,
// totalRows, keptRows, keptColumns } or { available: false, message } (a
// live source, no saved dataframe, or a refusal with its reason).
export const previewDataframeFilter = async (apiFetch, { sourceSessionId, dataframeFilter, source = '', target = '' }, { signal } = {}) => {
  const sessionKey = normalizeSessionId(sourceSessionId);
  const unavailable = 'The Service cannot preview this filter; it is applied when the stream starts.';
  try {
    const data = await apiFetch('/live_batch_files', {
      method: 'POST',
      body: {
        id: 'preview_DF_filter',
        session_id: sessionKey,
        value: { session_id: sessionKey, dataframe_filter: dataframeFilter, ...(source ? { source } : {}), ...(target ? { target } : {}) },
      },
      signal,
    });
    if (String(data?.message || '') === 'preview_not_available') {
      const live = /live/i.test(String(data?.detail || ''));
      return { available: false, message: live ? 'A live (broker or API) source cannot be previewed; the filter is applied to each batch.' : sanitizeBackendUserMessage(data?.detail, unavailable) };
    }
    const results = data?.results ?? data?.result ?? data;
    const number = (...values) => {
      const found = values.find((value) => value !== undefined && value !== null && value !== '' && Number.isFinite(Number(value)));
      return found === undefined ? null : Number(found);
    };
    const totalRows = number(results?.total_rows, results?.totalRows);
    const keptRows = number(results?.kept_rows, results?.keptRows, results?.filtered_rows);
    if (!isSuccessResponse(data) || keptRows === null) {
      return { available: false, message: isSuccessResponse(data) ? unavailable : sanitizeBackendUserMessage(data?.message, unavailable) };
    }
    return { available: true, totalRows, keptRows, keptColumns: number(results?.kept_columns, results?.keptColumns) };
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    if ([404, 405, 501].includes(Number(error?.status))) return { available: false, message: unavailable };
    return { available: false, message: getServiceRefusalMessage(error) || sanitizeBackendUserMessage(error?.data?.message || error?.message, unavailable) };
  }
};

// The run's task on the Service (H-7: the stream answer carries task_id).
export const resolveStreamTaskId = (response) => String(
  response?.results?.task_id ?? response?.task_id ?? response?.job?.payload?.task_id ?? response?.results?.job?.payload?.task_id ?? ''
).trim();

// Starts the stream. Returns { accepted, queued, logFile, pollPath, jobId, taskId, data, message }.
export const startStreamRequest = async (apiFetch, payload, { signal } = {}) => {
  try {
    const data = await apiFetch('/live_batch_files', { method: 'POST', body: payload, signal });
    const queued = isQueuedJobResponse(data) || data?.queued === true || String(data?.status || '').toLowerCase() === 'queued';
    const accepted = isSuccessResponse(data) || queued;
    return {
      accepted,
      queued,
      data,
      logFile: resolveStreamLogFile(data),
      pollPath: queued ? getQueuedPollPath(data) : null,
      jobId: getQueuedJobId(data),
      taskId: resolveStreamTaskId(data),
      message: accepted ? '' : getStreamingErrorMessage(data, 'The stream did not initialize. Check the selected action and try again.'),
    };
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    return { accepted: false, queued: false, data: error?.data, message: getStreamingErrorMessage(error) };
  }
};

// Follows a queued stream job until the ingestion is running/finished.
// Follows the job to its end. A dropped network, a slow or restarting Service
// is not the job's failure: it is asked again for up to 45 seconds without an
// answer (analyst, 2026-11-25). The Service's own 2 minutes are for a run
// whose owner's last browser is gone.
const JOB_CONTACT_MS = 45 * 1000;
export const waitForStreamJob = async (apiFetch, pollPath, { signal, retryMs = 5000 } = {}) => {
  let lostAt = null;
  const fetchJob = async (...args) => {
    const answer = await apiFetch(...args);
    lostAt = null;
    return answer;
  };
  for (;;) {
    try {
      return await pollJob(fetchJob, pollPath, { intervalMs: 1000, label: 'ingestion', signal });
    } catch (error) {
      if (signal?.aborted || error?.name === 'AbortError' || error?.jobStatus) throw error;
      // The poll's own time limit: the job still answers, so it goes on.
      const timedOut = Boolean(error?.pollPath);
      if (!timedOut) {
        const status = Number(error?.status) || 0;
        // The screen is locked (idle): asked again until it is unlocked.
        if (status === 423) lostAt = null;
        else if (status >= 400 && status < 500 && ![408, 425, 429].includes(status)) throw error;
        else lostAt = lostAt ?? Date.now();
        if (lostAt !== null && Date.now() - lostAt > JOB_CONTACT_MS) throw error;
      }
      await new Promise((resolve) => {
        const onAbort = () => { clearTimeout(timer); resolve(); };
        const timer = setTimeout(() => { signal?.removeEventListener('abort', onAbort); resolve(); }, retryMs);
        signal?.addEventListener('abort', onAbort, { once: true });
      });
      if (signal?.aborted) throw new DOMException('Job request was cancelled', 'AbortError');
    }
  }
};

// B-75: a stop the worker is carrying out is followed on its task
// (GET poll_url every 2 s) until the task reads terminated, completed or
// failed. Gives that status, or '' when it has not ended in time.
const STOP_POLL_MS = 2000;
const STOP_POLL_TRIES = 30;
export const waitForStoppedTask = async (apiFetch, pollUrl, { intervalMs = STOP_POLL_MS, tries = STOP_POLL_TRIES } = {}) => {
  if (!pollUrl || !String(pollUrl).startsWith('/')) return '';
  for (let attempt = 0; attempt < tries; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    try {
      const data = await apiFetch(pollUrl);
      const status = String(data?.task?.status || '').toLowerCase();
      if (['terminated', 'completed', 'failed'].includes(status)) return status;
    } catch { /* tried again */ }
  }
  return '';
};

// /live_batch_files {id:'end_session'}: stops the stream on the backend
// (production Terminate payload). `keepalive` lets the request finish after
// the page is gone (tab closed / signed out).
export const endStreamRequest = async (apiFetch, { sourceSessionId, logFile, keepalive = false }) => {
  const sessionKey = normalizeSessionId(sourceSessionId);
  try {
    const data = await apiFetch('/live_batch_files', {
      method: 'POST',
      ...(keepalive ? { keepalive: true } : {}),
      body: { id: 'end_session', session_id: sessionKey, value: { window_id: sessionKey, session_id: sessionKey, log_file: logFile || null } },
    });
    // B-75 (live 2026-12-27): always 202 with results.status: "stopped"
    // (cancelled at once, the task is terminated), "not_running" (nothing
    // ran), or "stopping" (the worker stops it: poll the task until it has
    // ended). A stop is never refused; only a 5xx leaves it unconfirmed.
    const stopState = String(data?.results?.status || '').toLowerCase();
    if (stopState === 'stopped' || stopState === 'not_running') return { ok: true, data, message: '', stopState };
    if (stopState === 'stopping') {
      if (keepalive) return { ok: true, data, message: '', stopState };
      const ended = await waitForStoppedTask(apiFetch, data?.results?.poll_url || (data?.results?.task_id ? `/api/v1/tasks/${encodeURIComponent(data.results.task_id)}` : ''));
      return ended
        ? { ok: true, data, message: '', stopState: ended }
        : { ok: false, data, message: 'The Service is still stopping the run.', stopState };
    }
    // Strict like production (data.message === "success"): a refusal such as
    // "No streaming found" also carries `results`, which isSuccessResponse
    // would accept.
    const message = String(data?.message || '').trim().toLowerCase();
    const ok = message === 'success' || message === 'success!' || data?.status === 'success' || data?.success === true;
    return { ok, data, message: ok ? '' : sanitizeBackendUserMessage(typeof data?.results === 'string' ? data.results : data?.message, 'No running stream was found for this session.') };
  } catch (error) {
    return { ok: false, data: error?.data, message: getSharedApiErrorMessage(error, 'The stream state could not be updated.') };
  }
};
