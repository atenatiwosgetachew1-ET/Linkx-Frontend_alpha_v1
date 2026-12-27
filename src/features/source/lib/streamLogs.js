// Live stream logs for Source windows (production's log_stream_plug /
// stream_logs / log_stream_unplug socket protocol).
//
// Lines live here, per window, outside workspace state: a busy stream would
// otherwise re-render the whole workspace on every line. Windows read them
// with useSyncExternalStore (subscribe/getLines). Listeners are notified at
// most every FLUSH_MS, and the buffer is capped at MAX_LINES.

import { createRowTally, tallyRowLine } from './rowProgress.js';
import { formatLogTimestamp } from './sourceModel.js';

const FLUSH_MS = 200;
const MAX_LINES = 5000;
const EMPTY = Object.freeze([]);

const streams = new Map(); // windowId -> entry
let boundSocket = null;

const entryFor = (windowId) => {
  const key = String(windowId);
  if (!streams.has(key)) {
    // rows: the run's row tally, kept as lines arrive so it outlives the
    // MAX_LINES cap (rowProgress.js).
    // dropped: lines left out by the MAX_LINES cap since the log was last
    // cleared; said on the page (2026-12-24). snapshotDropped goes with snapshot.
    streams.set(key, { sessionId: '', filename: '', lines: [], snapshot: EMPTY, rows: createRowTally(), dropped: 0, snapshotDropped: 0, listeners: new Set(), timer: null });
  }
  return streams.get(key);
};

const flush = (entry) => {
  entry.timer = null;
  entry.snapshot = entry.lines.slice();
  entry.snapshotDropped = entry.dropped;
  entry.listeners.forEach((listener) => listener());
};

const push = (entry, line) => {
  entry.lines.push(line);
  if (line.source === 'backend') tallyRowLine(entry.rows, line.message);
  if (entry.lines.length > MAX_LINES) entry.dropped += entry.lines.splice(0, entry.lines.length - MAX_LINES).length;
  if (!entry.timer) entry.timer = setTimeout(() => flush(entry), FLUSH_MS);
};

const handleStreamLogs = (payload = {}) => {
  const sessionId = String(payload.session_id ?? '').trim();
  if (!sessionId) return;
  streams.forEach((entry) => {
    if (entry.sessionId !== sessionId || !entry.filename) return;
    if (payload.error) {
      push(entry, { at: formatLogTimestamp(), level: 'warn', message: 'Log stream error.' });
      return;
    }
    // Backend lines end with a newline (that produced blank gaps) and carry
    // their own timestamp, so they are kept verbatim, one entry per line.
    String(payload.data ?? '').split(/\r?\n/).forEach((text) => {
      const line = text.trimEnd();
      if (line) push(entry, { at: formatLogTimestamp(), level: 'info', message: line, source: 'backend' });
    });
  });
};

// After a reconnect the backend forgets subscriptions: plug them again.
const replugAll = () => {
  streams.forEach((entry) => {
    if (entry.sessionId && entry.filename) boundSocket?.emit('log_stream_plug', { session_id: entry.sessionId, filename: entry.filename });
  });
};

const attachSocket = (socket) => {
  if (!socket || boundSocket === socket) return;
  if (boundSocket) {
    boundSocket.off('stream_logs', handleStreamLogs);
    boundSocket.off('connect', replugAll);
  }
  boundSocket = socket;
  socket.on('stream_logs', handleStreamLogs);
  socket.on('connect', replugAll);
};

// The session socket is re-created when the token changes (sign-in, token
// renewal). Running streams move to the new socket and are plugged again as
// soon as it connects, so their live log does not freeze.
export const bindStreamLogSocket = (socket) => {
  if (!socket || boundSocket === socket) return;
  attachSocket(socket);
  if (socket.connected) replugAll();
};

export const plugStreamLog = (windowId, { socket, sessionId, filename }) => {
  if (!filename || !sessionId) return;
  attachSocket(socket);
  const entry = entryFor(windowId);
  if (entry.filename === filename && entry.sessionId === sessionId) return;
  if (entry.filename && boundSocket?.connected) {
    boundSocket.emit('log_stream_unplug', { session_id: entry.sessionId, filename: entry.filename });
  }
  entry.sessionId = String(sessionId);
  entry.filename = String(filename);
  if (boundSocket?.connected) boundSocket.emit('log_stream_plug', { session_id: entry.sessionId, filename: entry.filename });
};

export const unplugStreamLog = (windowId) => {
  const entry = streams.get(String(windowId));
  if (!entry?.filename) return;
  if (boundSocket?.connected) boundSocket.emit('log_stream_unplug', { session_id: entry.sessionId, filename: entry.filename });
  entry.filename = '';
};

export const getStreamLogFile = (windowId) => streams.get(String(windowId))?.filename || '';

// Local status lines (start, terminate, errors) share the same log.
export const appendStreamLog = (windowId, message, level = 'info') => {
  push(entryFor(windowId), { at: formatLogTimestamp(), level, message: String(message) });
};

export const clearStreamLog = (windowId) => {
  const entry = entryFor(windowId);
  entry.lines = [];
  entry.rows = createRowTally();
  entry.dropped = 0;
  flush(entry);
};

export const subscribeStreamLog = (windowId, listener) => {
  const entry = entryFor(windowId);
  entry.listeners.add(listener);
  return () => entry.listeners.delete(listener);
};

// The run's row tally so far (read alongside getStreamLogLines; it changes
// only when lines arrive).
export const getStreamRowTally = (windowId) => streams.get(String(windowId))?.rows || null;

export const getStreamLogLines = (windowId) => streams.get(String(windowId))?.snapshot || EMPTY;

// How many of the run's oldest lines the cap has dropped (as of the lines
// getStreamLogLines returns). Neither the page nor Download log has them.
export const getStreamLogDropped = (windowId) => streams.get(String(windowId))?.snapshotDropped || 0;

// Every line so far, including ones not yet flushed to listeners (used when
// a run's log is copied into its task).
// The drop count as of now, to go with peekStreamLogLines (a copy taken
// between two refreshes would otherwise count short).
export const peekStreamLogDropped = (windowId) => streams.get(String(windowId))?.dropped || 0;
export const peekStreamLogLines = (windowId) => streams.get(String(windowId))?.lines.slice() || [];

// Window closed: stop the stream subscription and forget the buffer.
export const disposeStreamLog = (windowId) => {
  const key = String(windowId);
  unplugStreamLog(key);
  const entry = streams.get(key);
  if (entry?.timer) clearTimeout(entry.timer);
  streams.delete(key);
};

// Signed out: window ids are reused by the next workspace, so no log may
// survive into it.
export const disposeAllStreamLogs = () => {
  [...streams.keys()].forEach(disposeStreamLog);
};
