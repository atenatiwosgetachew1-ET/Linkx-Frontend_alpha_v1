// The Service's analysis tasks and saved evidence (frontend alignment
// 2026-11-20: H-2, H-6).
//
//   GET  /api/v1/tasks?scope=mine|all&archived=&limit=&offset= -> { data, count }
//   POST /api/v1/tasks/<task_id>/reconfirm                      -> { task }
//   POST /api/v1/reports/evidence { task_id, title?, summary?, include_graph }
//        -> 201 { evidence, created: true } | 200 { evidence, created: false }
// Refusals carry a `code` (task_expired, task_not_completed,
// graph_unavailable…; services/apiErrors.js getServiceRefusalMessage).

import { readListAnswer, unreadableAnswer } from './listAnswer.js';

export const TASKS_PAGE_SIZE = 50;

export const listTasks = async (apiFetch, { scope = 'mine', archived = false, limit = TASKS_PAGE_SIZE, offset = 0, signal } = {}) => {
  const params = new URLSearchParams({ scope: scope === 'all' ? 'all' : 'mine', limit: String(limit), offset: String(offset) });
  if (archived) params.set('archived', 'true');
  const data = await apiFetch(`/api/v1/tasks?${params.toString()}`, { suppressForbiddenHandler: true, signal });
  // Only a list-shaped answer is a list (F-007).
  const { rows, count } = readListAnswer(data);
  return { tasks: rows, count };
};

// B-76 (live 2026-12-27): the whole log of a run, from its first line, as
// plain text. GET /api/v1/tasks/<task_id>/log; 404 not_found / log_not_kept,
// 410 log_expired. A run still going is sent as far as it reaches.
export const fetchTaskLog = async (apiFetch, serverId, { signal } = {}) => {
  const blob = await apiFetch(`/api/v1/tasks/${encodeURIComponent(serverId)}/log`, { responseType: 'blob', suppressForbiddenHandler: true, signal });
  if (!blob || typeof blob !== 'object') throw new Error('no log');
  if (typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
};

export const reconfirmTask = async (apiFetch, serverId) => {
  const data = await apiFetch(`/api/v1/tasks/${encodeURIComponent(serverId)}/reconfirm`, { method: 'POST', body: {} });
  return data?.task || null;
};

// Seats for runs that go on without a browser (B-38).
//   GET  /api/v1/unattended-seats                 -> { seats: { total, available } }
//   POST /api/v1/tasks/<task_id>/unattended { on } -> { task, seats }
// Tasks ended per day, counted by the Service (B-50, live 2026-12-02):
// -> { timeZone, days: [{ date: 'YYYY-MM-DD', completed, failed, terminated, lost }] }
// One entry per day, oldest first, counted by when each run ended. scope
// 'all' needs tasks:read_all.
export const fetchTaskSummary = async (apiFetch, { scope = 'mine', days = 7 } = {}) => {
  const data = await apiFetch(`/api/v1/tasks/summary?scope=${scope === 'all' ? 'all' : 'mine'}&days=${days}`, { suppressForbiddenHandler: true });
  const body = data?.results && Array.isArray(data.results.days) ? data.results : data;
  if (!body || !Array.isArray(body.days)) throw new Error('no summary');
  const whole = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Math.floor(Number(value)) : 0);
  return {
    timeZone: String(body.time_zone || ''),
    days: body.days
      .filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(String(day?.date || '')))
      .map((day) => ({ date: day.date, completed: whole(day.completed), failed: whole(day.failed), terminated: whole(day.terminated), lost: whole(day.lost) })),
  };
};

export const fetchUnattendedSeats = (apiFetch) => apiFetch('/api/v1/unattended-seats', { suppressForbiddenHandler: true });
export const setTaskUnattended = (apiFetch, serverId, on) => apiFetch(`/api/v1/tasks/${encodeURIComponent(serverId)}/unattended`, { method: 'POST', body: { on: Boolean(on) }, suppressForbiddenHandler: true });

export const EVIDENCE_TITLE_MAX = 300;
export const EVIDENCE_SUMMARY_MAX = 4000;

export const saveTaskEvidence = async (apiFetch, { serverId, title = '', summary = '', includeGraph = true }) => {
  const body = { task_id: String(serverId), include_graph: Boolean(includeGraph) };
  const cleanTitle = String(title || '').trim().slice(0, EVIDENCE_TITLE_MAX);
  const cleanSummary = String(summary || '').trim().slice(0, EVIDENCE_SUMMARY_MAX);
  if (cleanTitle) body.title = cleanTitle;
  if (cleanSummary) body.summary = cleanSummary;
  const data = await apiFetch('/api/v1/reports/evidence', { method: 'POST', body });
  // "Saved" is said only for an evidence record the Service returned (F-007).
  if (!data?.evidence || typeof data.evidence !== 'object' || data.evidence.id === undefined || data.evidence.id === null || data.evidence.id === '') {
    throw unreadableAnswer('The Service did not confirm that the evidence was saved. Look in Reports ▸ Service evidence before saving again.');
  }
  return { evidence: data.evidence, created: data?.created !== false };
};
