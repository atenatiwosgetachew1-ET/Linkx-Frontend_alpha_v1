// The demo Service (development only; owner, 2026-12-01): with `?demo` in the
// address, the app's requests to the Service are answered here with invented
// data (demoData.js) and nothing reaches a real Service. It exists for the
// user manual's screenshots, which must never show real records, and comes
// out the same on every run.
//   ?demo                 an analyst, signed in
//   ?demo=admin           …as that role (superuser, admin, manager, analyst, viewer)
//   ?demo=analyst&signin  the sign-in screen first (any password signs in)
//   &alerts=fail,lost,too_large,assign  STR alerts' failure paths and the assignment event (see DEMO_ALERT_FLAGS)
//   &note=unavailable     the Analyst note is refused (403 note_not_available): "kept in this tab only"
//   &note=conflict        the first note save meets a newer one (409 version_conflict): "Changed elsewhere"
//   &unlockfail           Unlock is refused (401): "Unlock failed"
//   &servicelock=<s>      after <s> seconds (20 by default) the Service answers 423 session_locked until Unlock
//   &newsession           the first /init starts a new session in place of an ended one: "New session"
//   &expire=<s>           after <s> seconds (30 by default) the sign-in is refused (401 token_expired) until it
//                         is renewed (/auth/refresh) or made again; with &renewfail the renewal is refused too
//   &autologinfail        auto-login is refused (503): "Not signed in" with Try again (until the flag is removed)
//   &ssofail              single sign-on is refused (401 sso_refused) on /auth/exchange
//   &initfail             /init fails (500): "Your session could not be started."
//   #launch=<ticket>      a parent link (B-53): demo-ticket opens an evidence record; demo-ticket-used,
//                         demo-ticket-other-user, demo-ticket-locked, demo-ticket-busy show the refusals
// Not part of a production build: main.jsx loads it only in the dev server.
import {
  DEMO_DOMAINS, DEMO_MAIN_SESSION, DEMO_ROLES,
  DEMO_ARRIVING_INDEX, demoActor, demoAlert, demoConfiguration, demoGraph, demoNow, demoReports, demoTasks, demoUsers, demoGeoGraph, demoTimelineGraph,
} from './demoData.js';
import { demoConfigRoute, demoDomainKnown, demoSavedConfiguration, forgetDemoConfiguration, keepDemoConfiguration } from './demoConfigService.js';
import { demoAdminRoute } from './demoAdminService.js';

const BASE = '/backend';
const TOKEN = 'demo-token';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const ok = (results = {}) => json({ message: 'success', results });

const readBody = async (init) => {
  // A multipart form (rule upload and removal): its fields, files as File.
  if (typeof FormData !== 'undefined' && init?.body instanceof FormData) return Object.fromEntries(init.body.entries());
  if (!init?.body || typeof init.body !== 'string') return null;
  try { return JSON.parse(init.body); } catch { return null; }
};

export const demoRole = () => {
  const value = new URLSearchParams(window.location.search).get('demo');
  return DEMO_ROLES.permissions[value] ? value : 'analyst';
};

const unhandled = new Set();

// The address's demo flags (read at each request, so a test can change them).
const demoParams = () => new URLSearchParams(window.location.search);
const DEMO_STARTED_AT = Date.now();
const flagSeconds = (name, fallback) => {
  const value = Number.parseInt(demoParams().get(name), 10);
  return (Number.isFinite(value) && value >= 0 ? value : fallback) * 1000;
};

// The sign-in and the session, for the lock, unlock and session notices
// (coverage sheet workspace part D, demo gaps 21-25; 2026-12-26).
let demoLockLifted = false; // &servicelock: lifted by an Unlock, once
let demoSignedInAt = DEMO_STARTED_AT; // &expire: counted from the last sign-in or renewal
let demoNewSessionTold = false; // &newsession: only the first /init
const demoServiceLocked = () => demoParams().has('servicelock') && !demoLockLifted && Date.now() - DEMO_STARTED_AT >= flagSeconds('servicelock', 20);
const demoSignInExpired = () => demoParams().has('expire') && Date.now() - demoSignedInAt >= flagSeconds('expire', 30);
const authRoute = (pathname, auth) => {
  if (pathname === '/auth/auto-login' && demoParams().has('autologinfail')) return json({ message: 'auto_login_unavailable', code: 'auto_login_unavailable' }, 503);
  if (pathname === '/auth/exchange' && demoParams().has('ssofail')) return json({ message: 'sso_refused', code: 'sso_refused' }, 401);
  if (['/auth/auto-login', '/auth/login', '/auth/exchange'].includes(pathname)) {
    demoSignedInAt = Date.now();
    return json(auth);
  }
  if (pathname === '/auth/refresh') {
    if (demoSignInExpired() && demoParams().has('renewfail')) return json({ message: 'reauth_required', code: 'reauth_required' }, 401);
    demoSignedInAt = Date.now();
    return json(auth);
  }
  if (demoSignInExpired()) return json({ message: 'token_expired', code: 'token_expired' }, 401);
  if (['/auth/verify', '/auth/me'].includes(pathname)) return json(auth);
  if (pathname === '/auth/unlock') {
    if (demoParams().has('unlockfail')) return json({ message: 'unauthorized', code: 'unlock_refused', detail: 'The demo refuses this unlock.' }, 401);
    demoLockLifted = true;
  }
  if (['/auth/logout', '/auth/lock', '/auth/unlock', '/auth/idle-timeout'].includes(pathname)) return ok({ ended_sessions: [], cancelled_sessions: 0 });
  return null;
};

// A parent link (B-53): POST /auth/launch/redeem { ticket }. Invented
// tickets; each is used up by the answer that names its record.
const demoUsedTickets = new Set();
const launchRoute = (body) => {
  const ticket = String(body?.ticket || '');
  if (ticket === 'demo-ticket-locked') return json({ message: 'session_locked', code: 'session_locked' }, 423);
  if (ticket === 'demo-ticket-busy') return new Response(JSON.stringify({ message: 'rate_limited', code: 'rate_limited' }), { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '30' } });
  if (ticket === 'demo-ticket-other-user') return json({ message: 'launch_wrong_user', code: 'launch_wrong_user' }, 403);
  if (!['demo-ticket', 'demo-ticket-used'].includes(ticket) || demoUsedTickets.has(ticket)) return json({ message: 'launch_ticket_invalid', code: 'launch_ticket_invalid' }, 400);
  demoUsedTickets.add(ticket);
  if (ticket === 'demo-ticket-used') return json({ target: null, target_refused: 'not_available' });
  const record = demoReports('evidence')[0];
  return json({ target: { kind: 'evidence', id: record.id, trace_id: record.trace_id, external_reference_id: record.external_reference_id, tab: 'evidence' } });
};

// The Analyst note (B-52) per demo user, kept while the page lives.
// &note=unavailable refuses it; &note=conflict makes the first save meet a
// newer note saved "elsewhere".
const demoNotes = new Map();
let demoNoteConflictShown = false;
const noteRoute = (method, query, body, actor) => {
  const flag = demoParams().get('note');
  if (flag === 'unavailable') return json({ message: 'note_not_available', code: 'note_not_available' }, 403);
  const key = String(actor.username || actor.id);
  if (!demoNotes.has(key)) demoNotes.set(key, { text: 'Check the hub account DEMO-0100200 with the bank on Monday.', version: 3, updated_at: new Date(demoNow() - 3 * 3600000).toISOString() });
  const note = demoNotes.get(key);
  const answer = () => {
    const now = demoNotes.get(key);
    return ok({ ...now, expires_at: new Date(Date.parse(now.updated_at) + 30 * 86400000).toISOString() });
  };
  if (method === 'GET') return answer();
  if (flag === 'conflict' && !demoNoteConflictShown) {
    demoNoteConflictShown = true;
    demoNotes.set(key, { text: 'Saved in another tab: call the branch about DEMO-0100237.', version: note.version + 1, updated_at: new Date().toISOString() });
    return json({ message: 'version_conflict', code: 'version_conflict', current: demoNotes.get(key) }, 409);
  }
  const sent = method === 'DELETE' ? Number(query.get('version')) : Number(body?.version);
  if (sent !== note.version) return json({ message: 'version_conflict', code: 'version_conflict', current: note }, 409);
  demoNotes.set(key, method === 'DELETE'
    ? { text: '', version: 0, updated_at: new Date().toISOString() }
    : { text: String(body?.text || ''), version: note.version + 1, updated_at: new Date().toISOString() });
  return answer();
};

// Unattended seats (B-38), as the Service answers them (backend-round-2 §B-38,
// "as you specified"): GET -> { seats: { total, available } }; POST
// /api/v1/tasks/<id>/unattended { on } -> { task, seats }. Kept while the page lives.
const DEMO_SEAT_TOTAL = 2;
const demoUnattended = new Set();
const demoSeats = () => ({ total: DEMO_SEAT_TOTAL, available: Math.max(0, DEMO_SEAT_TOTAL - demoUnattended.size) });

// The Service's tasks (H-2) as the demo keeps them (2026-12-25; coverage
// sheet manual/coverage/tasks.md part C): the lifecycles the Service names
// (active, expiring, expired, archived), so each state can be shown; paging,
// "mine" and the archived flag as the Service applies them; scope=all only
// with tasks:read_all; Reconfirm; and the task a demo run starts
// ('demo-task-new'), which ends after a short while. Invented data only.
const DEMO_LIFECYCLES = ['active', 'expiring', 'expired', 'archived'];
const DEMO_RECONFIRM_DAYS = 7;
export const DEMO_NEW_TASK_MS = 30000;
const demoAt = (offsetMinutes) => new Date(demoNow() + offsetMinutes * 60000).toISOString();
const demoTaskPatches = new Map(); // task_id -> fields changed while the page lives (reconfirm)
let demoNewTaskStart = null; // when the last demo run started
let demoNewTaskWindow = ''; // the Source window it runs in (B-74)
const demoRunGoing = () => demoNewTaskStart !== null && Date.now() - demoNewTaskStart < DEMO_NEW_TASK_MS;
let demoNewTaskKind = { quick: false, realtime: false }; // what it was asked as
let demoNewTaskTimer = null;
const demoMoreTasks = () => [
  { task_id: 'demo-task-5', status: 'completed', lifecycle: 'expiring', origin: 'analyst', quick: false, mode: 'batch', input: 'storage', action: 'Link Analysis', rule: 'HUB_AND_SPOKE', domain: 'bank', username: 'demo.analyst', user_id: '4', verdict: 'clean', flags: {}, rows_done: 6400, rows_total: 6400, started_at: demoAt(-2880), ended_at: demoAt(-2868), updated_at: demoAt(-2868), ended_reason: 'finished', expires_at: demoAt(180) },
  { task_id: 'demo-task-6', status: 'completed', lifecycle: 'expired', origin: 'analyst', quick: false, mode: 'batch', input: 'File', action: 'Link Analysis', rule: 'FUND_FLOW', domain: 'microfinance', username: 'demo.analyst', user_id: '4', verdict: 'suspicious', flags: { FUND_FLOW: 3 }, rows_done: 2750, rows_total: 2750, started_at: demoAt(-11520), ended_at: demoAt(-11512), updated_at: demoAt(-11512), ended_reason: 'finished', expires_at: demoAt(-1440) },
  { task_id: 'demo-task-7', status: 'completed', lifecycle: 'archived', origin: 'analyst', quick: false, mode: 'batch', input: 'storage', action: 'Link Analysis', rule: 'SMURFING', domain: 'bank', username: 'demo.analyst', user_id: '4', verdict: 'clean', flags: {}, rows_done: 9100, rows_total: 9100, started_at: demoAt(-30240), ended_at: demoAt(-30225), updated_at: demoAt(-30225), ended_reason: 'finished', expires_at: demoAt(-20160), archived_at: demoAt(-10080) },
];
// The run a demo stream started: running, then completed DEMO_NEW_TASK_MS later.
const demoNewTask = (actor) => {
  if (demoNewTaskStart === null) return null;
  const done = Date.now() - demoNewTaskStart >= DEMO_NEW_TASK_MS;
  return {
    task_id: 'demo-task-new', status: done ? 'completed' : 'running', lifecycle: 'active', origin: 'analyst', quick: demoNewTaskKind.quick,
    mode: demoNewTaskKind.realtime ? 'realtime' : 'batch', input: demoNewTaskKind.quick ? (demoNewTaskKind.realtime ? 'Quick analysis, live' : 'Quick analysis, batch') : 'batch', action: 'Link Analysis', rule: 'FUND_FLOW', domain: 'bank',
    // A quick run's verdict is never clean (B-35).
    username: actor.username, user_id: String(actor.id), verdict: done ? (demoNewTaskKind.quick ? 'undetermined' : 'clean') : null, flags: {}, rows_done: done ? 3200 : 1100, rows_total: 3200,
    started_at: new Date(demoNewTaskStart).toISOString(), updated_at: new Date(done ? demoNewTaskStart + DEMO_NEW_TASK_MS : Date.now()).toISOString(),
    ...(done ? { ended_at: new Date(demoNewTaskStart + DEMO_NEW_TASK_MS).toISOString(), ended_reason: 'finished' } : {}),
    expires_at: new Date(demoNewTaskStart + 1440 * 60000).toISOString(),
  };
};
// Every task, newest first, with the page's changes applied.
const demoTaskList = (actor) => [...demoTasks(), ...demoMoreTasks(), demoNewTask(actor)]
  .filter(Boolean)
  .map((task) => ({ ...task, lifecycle: DEMO_LIFECYCLES.includes(task.lifecycle) ? task.lifecycle : 'active', ...demoTaskPatches.get(task.task_id) }))
  .sort((a, b) => String(b.started_at).localeCompare(String(a.started_at)));
const demoTaskRoute = (pathname, method, query, actor) => {
  if (pathname === '/api/v1/tasks') {
    const scope = query.get('scope') === 'all' ? 'all' : 'mine';
    if (scope === 'all' && !(actor.permissions || []).includes('tasks:read_all')) {
      return json({ message: 'forbidden', code: 'forbidden', permission: 'tasks:read_all', detail: 'Seeing every analyst’s tasks needs tasks:read_all.' }, 403);
    }
    const archived = query.get('archived') === 'true';
    const rows = demoTaskList(actor).filter((task) => (scope === 'all' || task.username === actor.username) && (archived || task.lifecycle !== 'archived'));
    const limit = Math.max(1, Math.min(200, Number.parseInt(query.get('limit'), 10) || 50));
    const offset = Math.max(0, Number.parseInt(query.get('offset'), 10) || 0);
    return json({ data: rows.slice(offset, offset + limit), count: rows.length });
  }
  const reconfirm = pathname.match(/^\/api\/v1\/tasks\/([^/]+)\/reconfirm$/);
  if (reconfirm && method === 'POST') {
    const taskId = decodeURIComponent(reconfirm[1]);
    const task = demoTaskList(actor).find((item) => item.task_id === taskId);
    if (!task) return json({ message: 'not_found', code: 'not_found' }, 404);
    if (task.username !== actor.username) return json({ message: 'forbidden', code: 'forbidden', detail: 'Only your own task can be reconfirmed.' }, 403);
    const now = Date.now();
    demoTaskPatches.set(taskId, { lifecycle: 'active', expires_at: new Date(now + DEMO_RECONFIRM_DAYS * 86400000).toISOString(), reconfirmed_at: new Date(now).toISOString(), archived_at: null });
    return json({ task: demoTaskList(actor).find((item) => item.task_id === taskId) });
  }
  // B-76: the whole log of a run, as plain text (invented lines).
  const log = pathname.match(/^\/api\/v1\/tasks\/([^/]+)\/log$/);
  if (log && method === 'GET') {
    const taskId = decodeURIComponent(log[1]);
    const task = demoTaskList(actor).find((item) => item.task_id === taskId);
    if (!task || (task.username !== actor.username && !(actor.permissions || []).includes('tasks:read_all'))) return json({ message: 'not_found', code: 'not_found' }, 404);
    const lines = [`New session started at ${String(task.started_at || '').replace('T', '_').slice(0, 19)}`, 'Connected to the demo source', 'Dataframe loaded: 400 rows, 4 columns', 'Rules applied: bank transactions', `Run ${task.status || 'completed'}`];
    const done = !['queued', 'running'].includes(task.status);
    return new Response(lines.join('\n') + '\n', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Linkx-Log-Complete': String(done), 'X-Linkx-Task-Status': String(task.status || '') } });
  }
  if (/^\/api\/v1\/tasks\/[^/]+$/.test(pathname) && pathname !== '/api/v1/tasks/summary') {
    const taskId = decodeURIComponent(pathname.split('/').pop());
    const task = demoTaskList(actor).find((item) => item.task_id === taskId);
    return task ? json({ task }) : json({ message: 'not_found', code: 'not_found' }, 404);
  }
  return null;
};
// A demo run's task: listed from its start, and the run ends (task_updated,
// as the Service sends it) a short while later, so it never stays running.
const startDemoTask = (actor, value = {}) => {
  demoNewTaskStart = Date.now();
  demoNewTaskKind = { quick: value?.quick === true, realtime: value?.listen_realtime === true };
  demoTaskPatches.delete('demo-task-new');
  clearTimeout(demoNewTaskTimer);
  demoNewTaskTimer = setTimeout(() => demoEmit('task_updated', { task: demoTaskList(actor).find((item) => item.task_id === 'demo-task-new') }), DEMO_NEW_TASK_MS);
};

// External access (B-61): on, as on a fresh Service; `&external=off` starts
// it off (for the banner's screenshot).
let demoExternalAccess = /[?&]external=off\b/.test(window.location.search)
  ? { enabled: false, changed_at: new Date(Date.now() - 42 * 60000).toISOString(), changed_by: 'demo.admin', reason: 'Suspected leak on the alert intake endpoint; checking the service accounts.' }
  : { enabled: true, changed_at: null, changed_by: null, reason: null };

// A report list as the Service answers it since B-63: search, dates, sort and
// paging applied over the whole set, an unreadable date refused, and the
// sort, order and reporting zone named in the answer.
const DEMO_TIME_ZONE = 'Africa/Addis_Ababa';
const demoScore = (row) => {
  const value = [row.fraud_score, row.payload?.fraud_score, row.payload?.fraudScore, row.payload?.score].find((item) => item !== undefined && item !== null && item !== '');
  return Number.isFinite(Number(value)) && value !== undefined ? Number(value) : null;
};
// Who may read which list, by the app's permission names (reportModel.js
// TAB_PERMISSIONS, B-60): a viewer is refused Alert reports, so Access
// denied can be shown (reports-A gap 17, 2026-12-25).
const DEMO_REPORT_PERMISSIONS = { parent: ['reports:read'], xvigilance: ['reports:read', 'reports:read_system'], evidence: ['reports:read', 'reports:read_evidence'] };
// The Status options' groups, as the app sends them (status=success|error|resolved).
const DEMO_STATUS_GROUPS = { success: ['success', 'completed', 'succeeded'], error: ['error', 'failed'] };
const demoStatusMatches = (row, wanted) => {
  const value = String(row.status || '').toLowerCase();
  return (DEMO_STATUS_GROUPS[wanted] || [wanted]).includes(value);
};
const demoReportList = (kind, params, actor) => {
  const permissions = actor?.permissions || [];
  const needs = DEMO_REPORT_PERMISSIONS[kind] || [];
  if (!needs.some((permission) => permissions.includes(permission))) {
    return json({ message: 'forbidden', code: 'forbidden', permission: needs[0], detail: `Reading these reports needs ${needs.join(' or ')}.` }, 403);
  }
  // The STR alerts' list: "me" (the default) or "all" with alerts:read_all (H-3).
  const assignee = params.get('assignee');
  if (kind === 'parent' && assignee === 'all' && !permissions.includes('alerts:read_all')) {
    return json({ message: 'forbidden', code: 'forbidden', permission: 'alerts:read_all', detail: 'Seeing every analyst’s alerts needs alerts:read_all.' }, 403);
  }
  const refuse = (code, field) => json({ message: 'validation_error', code, field, invalid_fields: [field], detail: `${field} is not accepted.`, time_zone: DEMO_TIME_ZONE }, 400);
  const times = {};
  for (const field of ['start_date', 'end_date']) {
    const text = params.get(field);
    if (!text) continue;
    // A plain day, or a time without a zone, is read in the reporting zone
    // (UTC+3). The Service accepts the zoneless time only until the older
    // app is replaced (its reply of 2026-12-03, e1325fc); the app itself
    // always sends `Z`.
    const zoned = /(Z|[+-]\d\d:\d\d)$/.test(text);
    const day = /^\d{4}-\d\d-\d\d$/.test(text);
    const time = new Date(zoned ? text : `${day ? `${text}T00:00:00` : text}+03:00`).getTime();
    if (!Number.isFinite(time)) return refuse('invalid_date', field);
    times[field] = time;
  }
  if (times.start_date !== undefined && times.end_date !== undefined && times.end_date <= times.start_date) return refuse('invalid_date', 'end_date');
  const sort = params.get('sort') || 'created_at';
  const order = params.get('order') || 'desc';
  if (!['created_at', 'fraud_score'].includes(sort)) return refuse('invalid_field', 'sort');
  if (!['asc', 'desc'].includes(order)) return refuse('invalid_field', 'order');
  const needle = (params.get('q') || '').toLowerCase();
  const made = (row) => new Date(row.created_at).getTime();
  const status = params.get('status');
  const band = params.get('score_band');
  const minimum = params.get('min_fraud_score');
  const requester = params.get('requester_type');
  const rows = (kind === 'parent' ? demoAlertRows() : demoReports(kind))
    .map((row) => (kind === 'evidence' ? demoEvidenceRow(row) : row))
    .filter((row) => kind !== 'parent' || assignee !== 'me' || row.assignee_username === actor?.username)
    .filter((row) => !status || demoStatusMatches(row, status))
    .filter((row) => !band || String(row.score_band || '').toLowerCase() === band)
    .filter((row) => minimum === null || (demoScore(row) !== null && demoScore(row) >= Number(minimum)))
    // Older evidence without a requester counts as a service account's.
    .filter((row) => !requester || (row.requester_type || 'service') === requester)
    .filter((row) => !needle || [row.id, row.external_reference_id, JSON.stringify(row.payload ?? '')].some((value) => String(value ?? '').toLowerCase().includes(needle)))
    .filter((row) => (times.start_date === undefined || made(row) >= times.start_date) && (times.end_date === undefined || made(row) < times.end_date));
  const newest = (a, b) => made(b) - made(a);
  rows.sort(sort === 'created_at'
    ? (a, b) => (order === 'asc' ? -newest(a, b) : newest(a, b))
    : (a, b) => {
      const [x, y] = [demoScore(a), demoScore(b)];
      if (x === null || y === null) return x === y ? newest(a, b) : (x === null ? 1 : -1);
      return (order === 'asc' ? x - y : y - x) || newest(a, b);
    });
  const limit = Math.min(200, Math.max(1, Number(params.get('limit')) || 50));
  const offset = Math.max(0, Number(params.get('offset')) || 0);
  return json({ data: rows.slice(offset, offset + limit), limit, offset, count: rows.length, sort, order, time_zone: DEMO_TIME_ZONE });
};

// ── STR alerts (H-3, H-4, H-5) ──────────────────────────────────────────
// The alert assigned to the demo analyst a short while after the start
// (alerts-B gap 18, 2026-12-25): parent_alert_assigned { alert }, as the
// Service sends it to the assignee, raising the arrival notice and the
// Reports badge; listed from then on. Only for the analyst (the assignee).
export const DEMO_ASSIGN_MS = 20000;
let demoArrived = null; // the assigned alert's record, once it has arrived
let demoAssignTimer = null;
const demoAlertRows = () => [...demoReports('parent'), ...(demoArrived ? [demoArrived] : [])];
const scheduleDemoAssignment = () => {
  clearTimeout(demoAssignTimer);
  if (demoArrived || demoRole() !== 'analyst' || !demoAlertFlags().has('assign')) return;
  demoAssignTimer = setTimeout(() => {
    const now = new Date().toISOString();
    demoArrived = { ...demoAlert(DEMO_ARRIVING_INDEX), created_at: now, updated_at: now, assigned_at: now };
    demoEmit('parent_alert_assigned', { alert: demoArrived });
  }, DEMO_ASSIGN_MS);
};

// The failure paths, on request with `&alerts=` in the address (several
// joined by commas), so their screens can be shown and photographed:
//   fail       the feedback is refused: 502 delivery_failed (not retrying),
//              with the alert as the Service records it (Feedback failed)
//   lost       the feedback call gets no answer (as a lost connection)
//   too_large  the analysis is refused: 422 alert_too_large
//   assign     an alert is assigned 20 s after the start (opt-in, so
//              screenshots that let time pass stay as they are; 2026-12-25)
const DEMO_ALERT_FLAGS = ['fail', 'lost', 'too_large', 'assign'];
const demoAlertFlags = () => new Set(String(new URLSearchParams(window.location.search).get('alerts') || '')
  .split(',').map((item) => item.trim()).filter((item) => DEMO_ALERT_FLAGS.includes(item)));
// The run's progress lines (parent_alert_analysis, phase progress), then the end.
const DEMO_ANALYSIS_STEP_MS = 500;
const demoAnalysisLines = (row, flags) => [
  `[Info] Dataframe created from the alert: ${row.received_records} records.`,
  '[Info] Ingesting the relationships…',
  `[Info] Applying rules: ${Object.keys(flags).join(', ')}`,
  `[Info] Incremental analysis for batch 1 flags: ${JSON.stringify(flags).replace(/"/g, "'")}`,
];
const demoAlertCall = (alertId, action, body) => {
  const rows = demoAlertRows();
  const index = rows.findIndex((row) => row.alert_id === alertId);
  // An unknown alert is not found (never another alert's record).
  if (index < 0) return json({ message: 'not_found', code: 'not_found' }, 404);
  const row = rows[index];
  const flagsOn = demoAlertFlags();
  const at = () => new Date().toISOString();
  if (action === 'analysis') {
    if (flagsOn.has('too_large')) {
      return json({ message: 'alert_too_large', code: 'alert_too_large', detail: 'The alert has more records than one analysis can take.' }, 422);
    }
    const taskId = `demo-alert-task-${index}`;
    const flags = { FUND_FLOW: 4, CIRCULAR_FLOW: 2 };
    const lines = demoAnalysisLines(row, flags);
    lines.forEach((line, step) => setTimeout(() => demoEmit('parent_alert_analysis', { alert_id: row.alert_id, task_id: taskId, phase: 'progress', line }), DEMO_ANALYSIS_STEP_MS * (step + 1)));
    setTimeout(() => {
      demoEmit('parent_alert_updated', { alert: { ...row, response_status: 'analysed', flags, has_graph: true, task_id: taskId, analysed_at: at() } });
      demoEmit('parent_alert_analysis', { alert_id: row.alert_id, task_id: taskId, phase: 'completed', flags });
    }, DEMO_ANALYSIS_STEP_MS * (lines.length + 1));
    return json({ task: { task_id: taskId }, source_session_id: DEMO_MAIN_SESSION, alert: { ...row, response_status: 'analysing', task_id: taskId } }, 202);
  }
  if (flagsOn.has('lost')) throw new TypeError('Failed to fetch');
  if (flagsOn.has('fail')) {
    const note = 'The parent service could not be reached.';
    return json({ message: 'delivery_failed', code: 'delivery_failed', detail: note, retrying: false, alert: { ...row, response_status: 'feedback_failed', response_note: note, results_modified: null, updated_at: at() } }, 502);
  }
  // B-68: what the delivered feedback said (absent = false).
  const sent = { ...row, response_status: 'feedback_sent', verdict: body?.verdict || 'suspicious', flags: body?.flags || row.flags, feedback_sent_at: at(), response_note: '', results_modified: body?.results_modified === true };
  setTimeout(() => demoEmit('parent_alert_updated', { alert: { ...sent, response_status: 'acknowledged', acknowledged_at: at() } }), 4000);
  return json({ outcome: 'delivered', alert: sent });
};

// ── Service evidence versions (B-53), kept while the page lives ─────────
// Every evidence record has its original (version 0); the first also has
// two saved versions. Only evidence has versions: another id is not found.
// A save is stored (a stale base refused, 409), and /get_graph draws the
// version asked for (reports-B gap 20, 2026-12-25). The archived record's
// original is archived (410 graph_archived).
const DEMO_EVIDENCE_LIMITS = { nodes: 5000, edges: 20000, bytes: 8000000 };
const demoEvidenceVersions = new Map(); // evidence id -> [version]
const demoCounts = (graph) => ({ nodes: graph.nodes.length, edges: graph.edges.length });
const demoEvidenceOriginal = (row) => demoGraph({ seed: String(row.trace_id).length });
const demoEvidenceStore = (evidenceId) => {
  if (demoEvidenceVersions.has(evidenceId)) return demoEvidenceVersions.get(evidenceId);
  const row = demoReports('evidence').find((item) => String(item.id) === String(evidenceId));
  if (!row) return null;
  const original = demoEvidenceOriginal(row);
  const plain = (graph) => ({ nodes: graph.nodes, edges: graph.edges, positions: null, run_settings: null, view: {} });
  const versions = [{ version: 0, kind: 'original', saved_by: 'demo-service', saved_at: row.created_at, note: 'As the Service analysed it', from_version: null, graph: plain(original), ...(row.graph_archived ? { archived: true } : {}) }];
  if (row.current_version > 0) {
    // Hub accounts grouped (three leaves taken out), then the circle pinned.
    const kept = original.nodes.slice(0, -3);
    const ids = new Set(kept.map((node) => node.id));
    const grouped = { nodes: kept, edges: original.edges.filter((edge) => ids.has(edge.from) && ids.has(edge.to)) };
    // After the original, whatever its date (2026-12-25: was fixed dates).
    const after = (minutes) => new Date(Date.parse(row.created_at) + minutes * 60000).toISOString();
    versions.push({ version: 1, kind: 'modified', saved_by: 'demo.analyst', saved_at: after(55), note: 'Hub accounts grouped', from_version: 0, graph: plain(grouped) });
    versions.push({ version: 2, kind: 'modified', saved_by: 'demo.analyst', saved_at: after(80), note: 'Pinned the circular flow', from_version: 1, graph: plain(grouped) });
  }
  demoEvidenceVersions.set(evidenceId, versions);
  return versions;
};
// The list record as the store has it now (current_version, modified).
const demoEvidenceRow = (row) => {
  const versions = demoEvidenceVersions.get(String(row.id));
  const newest = versions?.at(-1);
  if (!newest) return row;
  return { ...row, current_version: newest.version, modified: newest.version > 0 && newest.kind !== 'reverted', ...(newest.version > 0 ? { last_modified_by: newest.saved_by, last_modified_at: newest.saved_at } : {}) };
};
const demoEvidenceVersionsRoute = (evidenceId, method, body, actor) => {
  const versions = demoEvidenceStore(evidenceId);
  if (!versions) return json({ message: 'not found', code: 'evidence_not_found' }, 404);
  const current = versions.at(-1).version;
  const listed = () => ok({ current_version: versions.at(-1).version, limits: DEMO_EVIDENCE_LIMITS, versions: versions.map(({ graph, ...item }) => ({ ...item, counts: demoCounts(graph) })) });
  if (method !== 'POST') return listed();
  if (!(actor.permissions || []).includes('evidence:edit')) return json({ message: 'forbidden', code: 'forbidden', permission: 'evidence:edit' }, 403);
  if (body?.base_version !== current) {
    const newest = versions.at(-1);
    return json({ message: 'conflict', code: 'version_conflict', current_version: current, saved_by: newest.saved_by, saved_at: newest.saved_at }, 409);
  }
  const now = new Date().toISOString();
  let saved;
  if (body?.from_version === 0) {
    if (versions[0].archived) return json({ message: 'graph_archived', code: 'graph_archived' }, 410);
    saved = { kind: 'reverted', from_version: 0, graph: { ...versions[0].graph, positions: null, view: {} } };
  } else {
    const graph = body?.graph;
    if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) return json({ message: 'invalid_graph', code: 'invalid_graph' }, 400);
    if (graph.nodes.length > DEMO_EVIDENCE_LIMITS.nodes || graph.edges.length > DEMO_EVIDENCE_LIMITS.edges) return json({ message: 'graph_too_large', code: 'graph_too_large', limits: DEMO_EVIDENCE_LIMITS }, 413);
    saved = { kind: 'modified', from_version: current, graph: { nodes: graph.nodes, edges: graph.edges, positions: graph.positions ?? null, run_settings: graph.run_settings ?? null, view: graph.view || {} } };
  }
  const version = { version: current + 1, saved_by: actor.username, saved_at: now, note: String(body?.note || '').slice(0, 500), ...saved };
  versions.push(version);
  return json({ version: version.version, kind: version.kind, saved_by: version.saved_by, saved_at: version.saved_at, from_version: version.from_version }, 201);
};
// POST /get_graph for Service evidence: the version asked for (absent: the
// current one), with what it was saved with. null: not an evidence record.
const demoEvidenceGraph = (body) => {
  if (body?.id !== 'evidence') return null;
  const row = demoReports('evidence').find((item) => item.trace_id === body.trace_id);
  if (!row) return null;
  if (row.has_graph === false && !row.graph_archived) return ok({ graph: { nodes: [], edges: [] }, version: 0 });
  const versions = demoEvidenceStore(String(row.id));
  const asked = Number.isInteger(body.version) ? versions.find((item) => item.version === body.version) : versions.at(-1);
  if (!asked) return json({ message: 'not found', code: 'version_not_found' }, 404);
  if (asked.version === 0 && asked.archived) return json({ message: 'graph_archived', code: 'graph_archived' }, 410);
  const { graph } = asked;
  return ok({ graph: { nodes: graph.nodes, edges: graph.edges }, version: asked.version, positions: graph.positions, run_settings: graph.run_settings, view: graph.view });
};

// ── My graphs (B-67), invented entries ──────────────────────────────────
const MY_GRAPHS = '/api/v1/graphs/mine';
const MY_GRAPH_LIMITS = { graphs: 200, stored_bytes: 512 * 1024 * 1024, versions_kept: 20, nodes: 20000, edges: 50000, bytes: 16 * 1024 * 1024 };
const demoVersion = (seed, note, savedAt) => {
  const graph = demoGraph({ seed });
  return { graph: { nodes: graph.nodes, edges: graph.edges, positions: null, run_settings: null, view: {} }, note, saved_at: savedAt, saved_by: 'demo.analyst' };
};
// What the sample run behind "Hub accounts, first pass" was made with, in
// the Service's shape (run_settings: { runs: [{ id, settings_used }] }).
const DEMO_SAMPLE_RUN_SETTINGS = Object.freeze({ runs: [{ id: 'demo-task-1', settings_used: { domain: 'bank', versions: { thresholds: '4', preset: '2', mapping: '3', columns: '5' }, overridden: false } }] });
// A Table window saved with a graph (tableState, plus its own title).
const DEMO_SAVED_TABLE = Object.freeze({ tab: 'links', scope: 'drawn', follow: true, sort: { nodes: null, links: { key: 'amount', dir: 'desc' } }, filter: 'hub', title: 'Hub links by amount' });
// A Chart window saved with a graph (chartState; features/chart/lib/chartState.js).
const DEMO_SAVED_CHART = Object.freeze({
  v: 2, scope: 'drawn', mode: 'manual', follow: true, toneCount: 2,
  global: { colorful: true },
  cards: [{ id: 'degree-0', metric: 'degree', colorful: true, tone: 0.5 }, { id: 'moneyFlow-1', metric: 'moneyFlow', colorful: true, tone: 0.118 }],
});
const myGraphs = new Map([
  ['demo-graph-1', { id: 'demo-graph-1', name: 'Hub accounts, first pass', created_at: '2026-11-28T09:10:00Z', updated_at: '2026-12-02T14:25:00Z', first: 1,
    // Both versions from the sample run, its settings recorded (the domain's),
    // so the reopened graph and its Table say which settings were used
    // (table-A gap 14, 2026-12-25).
    versions: [demoVersion(3, 'As drawn from the sample run', '2026-11-28T09:10:00Z'), { ...demoVersion(4, 'Hubs grouped', '2026-12-02T14:25:00Z'), linked: true }].map(({ linked, ...version }) => ({
      ...version,
      graph: {
        ...version.graph,
        run_settings: DEMO_SAMPLE_RUN_SETTINGS,
        // Saved with a Table (links, sorted by amount, largest first; its own
        // title and filter kept) and a Chart window (two charts on its board).
        ...(linked ? { view: { tables: [DEMO_SAVED_TABLE], charts: [DEMO_SAVED_CHART] } } : {}),
      },
    })) }],
  ['demo-graph-2', { id: 'demo-graph-2', name: 'Circular flow sketch', created_at: '2026-12-01T11:00:00Z', updated_at: '2026-12-01T11:00:00Z', first: 1,
    versions: [demoVersion(5, '', '2026-12-01T11:00:00Z')] }],
  // Entities with coordinates, for the geo location halo.
  ['demo-graph-3', { id: 'demo-graph-3', name: 'Located parties (geo location)', created_at: '2026-12-07T10:00:00Z', updated_at: '2026-12-07T10:00:00Z', first: 1,
    versions: [{ graph: { ...demoGeoGraph(), positions: null, run_settings: null, view: {} }, note: 'Select an entity to see where it is', saved_at: '2026-12-07T10:00:00Z', saved_by: 'demo.analyst' }] }],
  // A year of dated links and event frames, for the timeline chart under load.
  ['demo-graph-4', { id: 'demo-graph-4', name: 'A year of transfers (timeline)', created_at: '2026-12-08T09:00:00Z', updated_at: '2026-12-08T09:00:00Z', first: 1,
    versions: [{ graph: { ...demoTimelineGraph(), positions: null, run_settings: null, view: {} }, note: 'Settings ▸ Layout ▸ Timeline', saved_at: '2026-12-08T09:00:00Z', saved_by: 'demo.analyst' }] }],
]);
const myGraphCounts = (version) => ({ nodes: version.graph.nodes.length, edges: version.graph.edges.length });
const myGraphEntry = (item) => {
  const current = item.first + item.versions.length - 1;
  return { id: item.id, name: item.name, created_at: item.created_at, updated_at: item.updated_at, current_version: current, counts: myGraphCounts(item.versions.at(-1)) };
};
// Refusals the frontend explains (myGraphsApi myGraphRefusal), reachable
// here (reports-C gap 14, 2026-12-25): a blank or too long name
// (invalid_field), a graph without nodes or edges (invalid_graph), more
// entities or links than allowed (graph_too_large), a body over the bytes
// allowed (413), more than 10 saves a minute (429 rate_limited), and
// `&mygraphs=full` in the address: the number of graphs allowed is reached
// (graph_limit).
const MY_GRAPH_SAVES_PER_MINUTE = 10;
const myGraphSaveTimes = [];
const myGraphLimits = () => (/[?&]mygraphs=full\b/.test(window.location.search) ? { ...MY_GRAPH_LIMITS, graphs: myGraphs.size } : MY_GRAPH_LIMITS);
const myGraphNameOf = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const myGraphSaveRefusal = (body) => {
  const limits = myGraphLimits();
  const graph = body?.graph;
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) return json({ message: 'invalid_graph', code: 'invalid_graph' }, 400);
  if (graph.nodes.length > limits.nodes || graph.edges.length > limits.edges) return json({ message: 'graph_too_large', code: 'graph_too_large', limits: { nodes: limits.nodes, edges: limits.edges } }, 413);
  if (JSON.stringify(body).length > limits.bytes) return json({ message: 'payload_too_large', code: 'payload_too_large', max_bytes: limits.bytes }, 413);
  const now = Date.now();
  while (myGraphSaveTimes.length && now - myGraphSaveTimes[0] > 60000) myGraphSaveTimes.shift();
  if (myGraphSaveTimes.length >= MY_GRAPH_SAVES_PER_MINUTE) {
    return json({ message: 'rate_limited', code: 'rate_limited', retry_after: Math.max(1, Math.ceil((60000 - (now - myGraphSaveTimes[0])) / 1000)) }, 429);
  }
  myGraphSaveTimes.push(now);
  return null;
};
const myGraphsRoute = (pathname, method, query, body, role) => {
  if (!DEMO_ROLES.permissions[role]?.includes('graph:create')) return json({ message: 'forbidden', code: 'forbidden', permission: 'graph:create' }, 403);
  const [id, part, number] = pathname.slice(MY_GRAPHS.length + 1).split('/').map(decodeURIComponent);
  const now = new Date().toISOString();
  if (!id) {
    if (method === 'POST') {
      const name = myGraphNameOf(body?.name);
      if (!name || name.length > 120) return json({ message: 'invalid_field', code: 'invalid_field', invalid_fields: ['name'] }, 400);
      if (myGraphs.size >= myGraphLimits().graphs) return json({ message: 'refused', code: 'graph_limit', limit: myGraphLimits().graphs }, 409);
      const refused = myGraphSaveRefusal(body);
      if (refused) return refused;
      const item = { id: `demo-graph-${Date.now()}`, name, created_at: now, updated_at: now, first: 1,
        versions: [{ graph: body?.graph || { nodes: [], edges: [] }, note: body?.note || '', saved_at: now, saved_by: 'demo.analyst' }] };
      myGraphs.set(item.id, item);
      return json({ id: item.id, name: item.name, current_version: 1, saved_at: now, counts: myGraphCounts(item.versions[0]) }, 201);
    }
    const q = String(query.get('q') || '').toLowerCase();
    const sort = query.get('sort') || 'updated_at';
    const sign = query.get('order') === 'asc' ? 1 : -1;
    const all = [...myGraphs.values()].map(myGraphEntry).filter((item) => item.name.toLowerCase().includes(q))
      .sort((a, b) => sign * String(a[sort]).localeCompare(String(b[sort])));
    const limit = Number(query.get('limit')) || 50;
    const offset = Number(query.get('offset')) || 0;
    return json({ data: all.slice(offset, offset + limit), limit, offset, count: all.length, sort, order: sign === 1 ? 'asc' : 'desc',
      usage: { graphs: myGraphs.size, stored_bytes: myGraphs.size * 180000 }, limits: myGraphLimits() });
  }
  const item = myGraphs.get(id);
  if (!item) return json({ message: 'not found', code: 'not_found' }, 404);
  const current = item.first + item.versions.length - 1;
  if (!part) {
    if (method === 'DELETE') {
      myGraphs.delete(id);
      return new Response(null, { status: 204 });
    }
    if (method === 'PATCH') {
      const name = myGraphNameOf(body?.name);
      if (!name || name.length > 120) return json({ message: 'invalid_field', code: 'invalid_field', invalid_fields: ['name'] }, 400);
      item.name = name;
      item.updated_at = now;
      return json(myGraphEntry(item));
    }
  }
  if (part === 'versions' && number) {
    const kept = item.versions[Number(number) - item.first];
    if (!kept) return json({ message: 'not found', code: 'version_not_found' }, 404);
    return json({ id, name: item.name, version: Number(number), current_version: current, saved_by: kept.saved_by, saved_at: kept.saved_at, note: kept.note, ...kept.graph });
  }
  if (part === 'versions' && method === 'POST') {
    if (body?.base_version !== current) return json({ message: 'conflict', code: 'version_conflict', current_version: current, saved_by: 'demo.analyst', saved_at: item.updated_at }, 409);
    const refused = myGraphSaveRefusal(body);
    if (refused) return refused;
    item.versions.push({ graph: body.graph, note: body?.note || '', saved_at: now, saved_by: 'demo.analyst' });
    if (item.versions.length > MY_GRAPH_LIMITS.versions_kept) {
      item.versions.shift();
      item.first += 1;
    }
    item.updated_at = now;
    return json({ id, name: item.name, version: current + 1, base_version: current, saved_at: now, saved_by: 'demo.analyst', note: body?.note || '', counts: myGraphCounts(item.versions.at(-1)) }, 201);
  }
  if (part === 'versions') {
    return json({ ...myGraphEntry(item), limits: myGraphLimits(),
      versions: item.versions.map((kept, index) => ({ version: item.first + index, kind: 'saved', saved_by: kept.saved_by, saved_at: kept.saved_at, note: kept.note, counts: myGraphCounts(kept) })).reverse() });
  }
  return json({ message: 'not found', code: 'not_found' }, 404);
};

// The session's active domain (R2-18), kept while the page lives. POST
// /configuration { id: 'save', session_id, domain } switches it, and every
// configuration answer then names it, with the active_* values taken from that
// domain's connections (where the demo has some). A session that never
// switched follows the main session, which starts on bank.
// The domain presentation (actor profile, formatting rules) a demo admin
// saved, per domain; empty until then, as on a new Service.
const demoPresentations = new Map();
const demoPresentationOf = (domain) => demoPresentations.get(domain) || { version_id: null, domain, section: 'presentation', actor_profile: null, formatting_rules: [], updated_by: '', updated_at: '' };

const demoSessionDomains = new Map();
const DEMO_DOMAIN_CONNECTIONS = {
  microfinance: {
    active_kafka_adress: 'demo-mfi-broker:9092',
    active_kafka_topic: 'demo.mfi.transactions',
    active_REST_API: 'https://demo-mfi-api.example/live',
    active_storage_address: 'hdfs://demo-mfi-storage:9000',
  },
};
// What an analyst may save without config:write (R2-18).
const OWN_SAVE_KEYS = ['domain', 'active_domain', 'fetch_columns', 'search_columns_strict', 'search_columns_fuzzy'];
const demoSessionDomain = (sessionId) => demoSessionDomains.get(String(sessionId || DEMO_MAIN_SESSION))
  || demoSessionDomains.get(DEMO_MAIN_SESSION) || demoConfiguration().active_domain;
const demoSessionConfiguration = (sessionId) => {
  const domain = demoSessionDomain(sessionId);
  // With what was saved for it while the page lives (demoConfigService.js).
  return { ...demoConfiguration(), ...(DEMO_DOMAIN_CONNECTIONS[domain] || {}), ...demoSavedConfiguration(sessionId), rule_names: demoRuleNames(), active_domain: domain, domain };
};

// The rule catalogue (Libraries ▸ Rules; 2026-12-25): an upload adds a rule,
// a removal takes one away, a built-in rule is refused by its wording as the
// Service words it today ("rule 'X' is built-in…", which the frontend reads:
// lib/rulesLibrary.js). Rule changes need config:write and users:manage
// (B-60). Kept while the page lives. Invented rule names only.
let demoRuleList = null;
const demoRuleNames = () => [...(demoRuleList || demoConfiguration().rule_names)];
export const resetDemoRules = () => { demoRuleList = null; };
const demoBuiltinRule = (name) => demoConfiguration().builtin_rules.some((rule) => rule.toLowerCase() === String(name).toLowerCase());
const readFileText = (file) => {
  if (typeof file === 'string') return Promise.resolve(file);
  if (typeof file?.text === 'function') return file.text();
  if (typeof FileReader === 'undefined' || !file) return Promise.resolve('');
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsText(file);
  });
};
const ruleRoute = async (body, actor, answer) => {
  const permissions = actor.permissions || [];
  const missing = ['config:write', 'users:manage'].find((permission) => !permissions.includes(permission));
  if (missing) return json({ message: 'forbidden', code: 'forbidden', permission: missing, invalid_fields: ['rule_name'], detail: 'Rules are changed by an administrator.' }, 403);
  if (body.id === 'remove_rule') {
    const name = String(body.rule_name || '').trim();
    if (demoBuiltinRule(name)) return json({ message: 'failed!', error: 'rule_remove_failed', detail: `rule '${name}' is built-in and cannot be removed.` }, 400);
    if (!demoRuleNames().includes(name)) return json({ message: 'failed!', error: 'rule_remove_failed', detail: `There is no rule "${name.slice(0, 80)}".` }, 404);
    demoRuleList = demoRuleNames().filter((rule) => rule !== name);
    return answer();
  }
  const file = body.rule_file;
  const name = String(body.rule_name || '').trim() || String(file?.name || '').replace(/\.json$/i, '').trim();
  if (demoBuiltinRule(name)) return json({ message: 'validation_error', code: 'rule_name_reserved', name, detail: 'This rule name belongs to a built-in rule set.' }, 400);
  let parsed = null;
  try { parsed = JSON.parse(await readFileText(file)); } catch { parsed = null; }
  if (!name || !parsed || typeof parsed !== 'object') return json({ message: 'failed!', error: 'rule_upload_failed' }, 400);
  if (!demoRuleNames().includes(name)) demoRuleList = [...demoRuleNames(), name];
  return answer();
};

// The rule template (B-16): a small ZIP with an invented rule, as the Service
// sends it (application/zip). Stored entries, no compression.
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => {
  let crc = 0xffffffff;
  bytes.forEach((byte) => { crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8); });
  return (crc ^ 0xffffffff) >>> 0;
};
const asciiBytes = (text) => Uint8Array.from(String(text), (char) => char.charCodeAt(0) & 0xff);
export const demoZip = (files) => {
  const parts = [];
  const central = [];
  let offset = 0;
  const u16 = (value) => [value & 0xff, (value >>> 8) & 0xff];
  const u32 = (value) => [value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff];
  files.forEach(({ name, text }) => {
    const nameBytes = asciiBytes(name);
    const data = asciiBytes(text);
    const crc = crc32(data);
    const common = [...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0)];
    const local = Uint8Array.from([...u32(0x04034b50), ...common, ...nameBytes]);
    central.push(Uint8Array.from([...u32(0x02014b50), ...u16(20), ...common, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset), ...nameBytes]));
    parts.push(local, data);
    offset += local.length + data.length;
  });
  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = Uint8Array.from([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(centralSize), ...u32(offset), ...u16(0)]);
  // Bytes, not a Blob: a Response takes them in the browser and in tests alike.
  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
  all.reduce((at, part) => { out.set(part, at); return at + part.length; }, 0);
  return out;
};
const DEMO_RULE_TEMPLATE = [
  { name: 'README.txt', text: 'Linkx rule template (demo). Edit demo_rule.json, give it a new name and upload it in Libraries > Rules.\n' },
  { name: 'demo_rule.json', text: `${JSON.stringify({ name: 'DEMO_RULE', description: 'An invented example rule.', relationships: [{ name: 'DEMO_TRANSFER', from: 'ACCOUNTNO', to: 'BENACCOUNTNO', amount: 'AMOUNT' }] }, null, 2)}\n` },
];
const demoRuleTemplate = () => new Response(demoZip(DEMO_RULE_TEMPLATE), {
  status: 200,
  headers: { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="Linkx_Rules_Template.zip"' },
});
// The demo user's granted domains (demoData.demoUsers): null means all.
const demoAllowedDomains = (role) => demoUsers().find((user) => user.roles.includes(role))?.domains ?? null;

const configurationRoute = (method, query, body, role, actor) => {
  const sessionId = body?.session_id || query.get('session_id') || DEMO_MAIN_SESSION;
  const answer = () => {
    const configuration = demoSessionConfiguration(sessionId);
    return ok({ configuration, state: configuration });
  };
  if (method === 'POST' && (body?.id === 'remove_rule' || (body?.id === 'save' && body?.rule_file))) return ruleRoute(body, actor, answer);
  // The default configuration: what was saved for the session goes.
  if (method === 'POST' && body?.id === 'load_default') {
    forgetDemoConfiguration(sessionId);
    return answer();
  }
  if (method !== 'POST' || body?.id !== 'save') return answer();
  const permissions = actor.permissions || [];
  const nested = body?.configuration && typeof body.configuration === 'object' ? body.configuration : {};
  const sent = [...new Set([
    ...Object.keys(body).filter((key) => !['id', 'session_id', 'configuration'].includes(key)),
    ...Object.keys(nested),
  ])];
  if (!permissions.includes('config:write')) {
    if (!permissions.includes('config:read') || !permissions.includes('analysis:run')) {
      return json({ message: 'forbidden', code: 'forbidden', permission: 'config:write', detail: 'Saving the configuration needs config:write.' }, 403);
    }
    const invalid = sent.filter((key) => !OWN_SAVE_KEYS.includes(key));
    if (invalid.length) {
      return json({ message: 'forbidden', permission: 'config:write', invalid_fields: invalid, detail: 'Without config:write only the domain and your own columns may be saved.' }, 403);
    }
  }
  const asked = [body.domain, body.active_domain, nested.domain, nested.active_domain].find((value) => typeof value === 'string' && value.trim());
  if (asked) {
    const domain = asked.trim();
    if (!demoDomainKnown(domain)) {
      return json({ message: 'unknown_domain', code: 'unknown_domain', domain, invalid_fields: ['domain'], detail: `There is no domain "${domain.slice(0, 40)}".` }, 404);
    }
    const allowed = demoAllowedDomains(role);
    if (allowed && !allowed.includes(domain)) {
      return json({ message: 'domain_not_granted', code: 'domain_not_granted', detail: 'domain_not_granted', domain, allowed_domains: allowed }, 403);
    }
    demoSessionDomains.set(String(sessionId), domain);
  }
  // Kept while the page lives, so a save shows (2026-12-25).
  keepDemoConfiguration(sessionId, { ...body, ...nested });
  return answer();
};

const route = async (path, method, init) => {
  const role = demoRole();
  const actor = demoActor(role);
  const [pathname, search = ''] = path.split('?');
  const query = new URLSearchParams(search);
  const body = await readBody(init);
  // The domains granted to the account, as the Service sends them (null: all).
  const auth = { message: 'success', token: TOKEN, expires_in: 43200, actor, user: { ...actor, allowed_domains: demoAllowedDomains(role) }, allowed_domains: demoAllowedDomains(role), domain_access_enforced: true };

  // Sign-in and the session (with the demo flags above).
  if (pathname.startsWith('/auth/') && pathname !== '/auth/launch/redeem' && !pathname.startsWith('/auth/admin/')) {
    const authAnswer = authRoute(pathname, auth);
    if (authAnswer) return authAnswer;
  }
  if (demoSignInExpired()) return json({ message: 'token_expired', code: 'token_expired' }, 401);
  if (demoServiceLocked()) return json({ message: 'session_locked', code: 'session_locked' }, 423);
  if (pathname === '/auth/launch/redeem' && method === 'POST') return launchRoute(body);
  // Configuration routes (demoConfigService.js, 2026-12-25): domain profiles,
  // the Domains tab's sections, the Activity log, .lxac files, the session policy.
  const configAnswer = await demoConfigRoute({ pathname, method, query, body, actor, sessionConfiguration: demoSessionConfiguration });
  if (configAnswer) return configAnswer;
  // Users, service accounts, the Vigilance engine and the user's idle times
  // (demoAdminService.js, 2026-12-25): kept while the page lives.
  const adminAnswer = demoAdminRoute({ pathname, method, query, body, actor });
  if (adminAnswer) return adminAnswer;
  if (pathname === '/init' && demoParams().has('initfail')) return json({ message: 'init_failed' }, 500);
  if (pathname === '/init') {
    // &newsession: the session asked for had ended (B-54 E2), once.
    if (demoParams().has('newsession') && !demoNewSessionTold) {
      demoNewSessionTold = true;
      return ok({ session_id: DEMO_MAIN_SESSION, configuration: demoSessionConfiguration(DEMO_MAIN_SESSION), reused_existing_session: false,
        previous_session: { id: 'demo-session-earlier', ended_reason: 'idle_timeout', ended_at: new Date(Date.now() - 40 * 60000).toISOString() },
        carried: ['configuration'], dropped: ['source_sessions', 'dataframes'] });
    }
    return ok({ session_id: DEMO_MAIN_SESSION, configuration: demoSessionConfiguration(DEMO_MAIN_SESSION), reused_existing_session: true });
  }
  if (pathname === '/configuration') return configurationRoute(method, query, body, role, actor);
  if (pathname === '/api/v1/rules/template' && method === 'GET') return demoRuleTemplate();
  // B-74: a window with the demo run going says so.
  if (pathname.startsWith('/session/') && pathname.endsWith('/status')) {
    const going = demoRunGoing() && demoNewTaskWindow
      ? [{ id: demoNewTaskWindow, window: Number.parseInt(demoNewTaskWindow, 10) || null, status: 'active', run: 'live', running: true, mode: demoNewTaskKind.realtime ? 'realtime' : 'batch', task_id: 'demo-task-new', job_id: null, job_status: 'running', log_file: 'demo_stream.log', stopping: false, domain: 'bank', source_connected: true, dataframe_ready: true, tool_connected: true }]
      : [];
    return json({ session_id: DEMO_MAIN_SESSION, exists: true, owner_is_caller: true, ended: false, locked: false, source_sessions: going });
  }

  // Domains, rules and the shared configuration.
  // The domain catalog of the service-account form (Settings ▸ Service Accounts).
  if (pathname === '/api/v1/rules/catalog' && query.get('format') === 'summary' && query.get('domain') === 'all') return json({ domains: DEMO_DOMAINS.map((domain) => domain.domain_id) });
  if (pathname.startsWith('/api/v1/rules/catalog')) return ok({ rules: ['FUND_FLOW', 'SMURFING', 'HUB_AND_SPOKE', 'CIRCULAR_FLOW'].map((name) => ({ name, domain: 'bank' })) });


  // Tasks, reports and evidence.
  // Tasks ended per day (B-50) and the user's own times (B-55). Before the
  // one-task route, which would otherwise take "summary" for a task id.
  if (pathname === '/api/v1/tasks/summary') {
    // Everyone's counts need tasks:read_all, as the task list (2026-12-26).
    if (query.get('scope') === 'all' && !(actor.permissions || []).includes('tasks:read_all')) {
      return json({ message: 'forbidden', code: 'forbidden', permission: 'tasks:read_all', detail: 'Everyone’s task counts need tasks:read_all.' }, 403);
    }
    const count = Math.max(1, Math.min(31, Number(query.get('days')) || 7));
    const days = Array.from({ length: count }, (_, index) => {
      const day = new Date(Date.now() - (count - 1 - index) * 86400000);
      return { date: day.toISOString().slice(0, 10), completed: [3, 5, 2, 6, 4, 1, 3][index % 7] * (query.get('scope') === 'all' ? 3 : 1), failed: index % 3 === 0 ? 1 : 0, terminated: index % 4 === 1 ? 1 : 0, lost: 0 };
    });
    return json({ time_zone: 'Africa/Addis_Ababa', scope: query.get('scope') || 'mine', days });
  }
  const taskAnswer = demoTaskRoute(pathname, method, query, actor);
  if (taskAnswer) return taskAnswer;
  // B-61: the emergency switch for external access (kept for this page).
  if (pathname === '/api/v1/system/external-access') {
    // Read: config:write or users:manage; change: both (C-6, B-61).
    const permissions = actor.permissions || [];
    if (!permissions.includes('config:write') && !permissions.includes('users:manage')) return json({ message: 'forbidden', code: 'forbidden', permission: 'users:manage' }, 403);
    if (method === 'PUT') {
      const missing = ['config:write', 'users:manage'].find((permission) => !permissions.includes(permission));
      if (missing) return json({ message: 'forbidden', code: 'forbidden', permission: missing }, 403);
      const reason = String(body?.reason || '').replace(/\s+/g, ' ').trim();
      if (!reason || reason.length > 500) return json({ code: 'invalid_field', invalid_fields: ['reason'], ...(reason.length > 500 ? { max: 500 } : {}) }, 400);
      const changed = Boolean(body.enabled) !== demoExternalAccess.enabled;
      if (changed) demoExternalAccess = { enabled: Boolean(body.enabled), changed_at: new Date().toISOString(), changed_by: actor.username || 'admin', reason };
      return json({ message: 'success', changed, results: demoExternalAccess });
    }
    return json({ message: 'success', results: demoExternalAccess });
  }
  if (pathname === '/api/v1/me') return json({ ...actor, preferred_language: null, supported_languages: ['en', 'am-ET', 'om-ET', 'ti-ET'] });
  if (pathname === '/api/v1/unattended-seats') {
    // Seats are for accounts that can start a run (2026-12-26).
    const missing = ['analysis:run', 'source:create'].find((permission) => !(actor.permissions || []).includes(permission));
    if (missing) return json({ message: 'forbidden', code: 'forbidden', permission: missing, detail: 'Unattended seats are for accounts that start analyses.' }, 403);
    return json({ seats: demoSeats() });
  }
  const unattendedCall = pathname.match(/^\/api\/v1\/tasks\/([^/]+)\/unattended$/);
  if (unattendedCall && method === 'POST') {
    const taskId = decodeURIComponent(unattendedCall[1]);
    const on = Boolean(body?.on);
    if (on && !demoUnattended.has(taskId) && demoSeats().available < 1) return json({ code: 'unattended_no_seat', message: 'unattended_no_seat' }, 409);
    if (on) demoUnattended.add(taskId);
    else demoUnattended.delete(taskId);
    const task = demoTaskList(actor).find((item) => item.task_id === taskId) || { task_id: taskId, status: 'running' };
    return json({ task: { ...task, task_id: taskId, unattended: on, unattended_until: on ? new Date(Date.now() + 3600000).toISOString() : null }, seats: demoSeats() });
  }
  if (pathname === '/api/v1/me/analyst-note') return noteRoute(method, query, body, actor);
  // A record of an export (B-64): the id a PDF prints in its footer.
  if (pathname === '/api/v1/audit/exports' && method === 'POST') {
    return json({ id: `demo-export-${String(Date.now()).slice(-6)}`, recorded_at: new Date().toISOString() }, 201);
  }
  for (const kind of ['evidence', 'xvigilance', 'parent']) {
    if (pathname === `/api/v1/reports/${kind}`) {
      if (method !== 'GET') return json({ evidence: demoReports('evidence')[0], created: true }, 201);
      return demoReportList(kind, new URLSearchParams(search), actor);
    }
  }
  // An STR alert's analysis and feedback: answered, then followed by the
  // socket events a Service sends (the analysis finishes, the parent acknowledges).
  const alertCall = pathname.match(/^\/api\/v1\/reports\/parent\/([^/]+)\/(analysis|feedback)$/);
  if (alertCall && method === 'POST') return demoAlertCall(decodeURIComponent(alertCall[1]), alertCall[2], body);
  // Linkx Vigilance's health, state and rewind: demoAdminService.js.
  if (pathname.startsWith('/api/v1/reports/xvigilance/')) return ok({ paused: false, last_run_at: '2026-12-01T09:00:00Z', runs: [] });
  // My graphs (B-67): the account's own saved graphs, kept while the page
  // lives. The answers have no `results` wrapper, as the Service's.
  if (pathname === MY_GRAPHS || pathname.startsWith(`${MY_GRAPHS}/`)) return myGraphsRoute(pathname, method, query, body, role);
  const evidenceVersionsCall = pathname.match(/^\/api\/v1\/reports\/evidence\/([^/]+)\/versions$/);
  if (evidenceVersionsCall) return demoEvidenceVersionsRoute(decodeURIComponent(evidenceVersionsCall[1]), method, body, actor);

  // A domain's other shared sections (B-23, B-24, B-44), as the Service
  // answers them (2026-12-25). Presentation starts empty (nothing saved yet)
  // and keeps what a demo admin saves, per domain, version by version.
  if (pathname === '/domain-config' && method === 'GET' && query.get('section') === 'presentation') {
    return json({ state: demoPresentationOf(query.get('domain') || 'bank') });
  }
  if (pathname === '/domain-config' && method === 'POST' && body?.section === 'presentation') {
    if (!(actor.permissions || []).includes('config:write')) return json({ message: 'forbidden', code: 'forbidden', permission: 'config:write', detail: 'Saving the domain presentation needs config:write.' }, 403);
    const domain = body.domain || 'bank';
    const current = demoPresentationOf(domain);
    if (body.version_id !== undefined && body.version_id !== current.version_id) return json({ code: 'version_conflict', message: 'Someone saved a newer version.', current: { state: current } }, 409);
    const next = {
      ...current,
      version_id: (current.version_id || 0) + 1,
      ...('actor_profile' in body ? { actor_profile: body.actor_profile } : {}),
      ...('formatting_rules' in body ? { formatting_rules: body.formatting_rules } : {}),
      updated_by: 'demo.admin', updated_at: new Date().toISOString(),
    };
    demoPresentations.set(domain, next);
    return json({ state: next });
  }
  if (pathname === '/domain-config/history' && method === 'GET') {
    return json({ results: [
      { version_id: 2, updated_by: 'demo.admin', created_at: '2026-12-01T08:00:00Z', note: 'Demo change' },
      { version_id: 1, updated_by: 'demo.admin', created_at: '2026-11-20T08:00:00Z', note: 'First version' },
    ] });
  }

  // Graphs and Source windows.
  const evidenceGraph = pathname === '/get_graph' ? demoEvidenceGraph(body) : null;
  if (evidenceGraph) return evidenceGraph;
  if (pathname === '/get_graph') return ok({ graph: demoGraph({ seed: String(body?.trace_id || body?.task_id || body?.source_id || '7').length }) });
  if (pathname === '/init_source') {
    const number = body?.window_id || 1;
    return ok({ source_id: `${number}_${DEMO_MAIN_SESSION}`, window_id: number, session_id: DEMO_MAIN_SESSION, attached: Boolean(body?.attach), chosen_by_service: !body?.window_id, run: 'none' });
  }
  if (pathname === '/disconnect_source' && body?.addressType === 'clickhouse') return json({ success: true, code: 'disconnected', message: 'Disconnected.' });
  if (['/close_source_window', '/disconnect_source', '/disconnect_tool', '/graph_link'].includes(pathname)) return ok({});
  if (pathname === '/upload_batch_files') return ok({ uploaded: true });
  if (pathname === '/live_batch_files') {
    const columns = ['ACCOUNTNO', 'ACCOWNERNAME', 'BENACCOUNTNO', 'BENFULLNAME', 'AMOUNT', 'TRANSACTIONDATE', 'TRANSACTIONID', 'BRANCH'];
    // ClickHouse tables (Service 2026-12-04): one invented table without a
    // date column fails the whole dataframe, as the Service does.
    const clickHouseItems = body?.id === 'create_DF' && Array.isArray(body?.value) ? body.value.filter((item) => item?.type === 'clickhouse') : [];
    const undated = clickHouseItems.find((item) => item.name === 'demodb.branch_directory');
    if (undated && (body.start_date || body.end_date)) {
      return json({ message: 'Selected dataframe sources failed. No partial dataframe was saved.', code: 'sources_failed', results: {
        failed_sources: [{ type: 'clickhouse', name: undated.name, path: undated.path, message: 'ClickHouse table failed', error: `${undated.name} has no TRANSACTIONDATE column, so it cannot be kept to the dates.` }],
      } });
    }
    if (body?.id === 'create_DF') {
      return ok({
        columns, total_columns: columns.length, total_rows: 18400,
        rules: ['FUND_FLOW', 'SMURFING', 'HUB_AND_SPOKE', 'CIRCULAR_FLOW'],
        actions: ['Store data', 'Source / Target Mapping', 'Link Analysis'],
        tool: 'neo4j', broker_api: 'demo-broker:9092', storage: 'demo landing',
        source_columns: columns, missing_fields: ['BENBANKCODE', 'CHANNEL'], dataframe_mapping: {},
        ...(body?.window === 'last_hour' ? { window: { from: new Date(Date.now() - 3600000).toISOString(), to: new Date().toISOString(), time_column: 'TRANSACTIONDATE', files_read: 3, rows_read: 58210, rows_kept: 1240 } } : {}),
      });
    }
    // An Elasticsearch (hybrid) search: matching records grouped by column.
    if (body?.id === 'search' && body?.value?.hybrid) {
      const keyword = String(body.value.keyword || 'demo');
      const results = ['ACCOUNTNO', 'BENACCOUNTNO', 'ACCOWNERNAME'].filter((column) => !body.value.search_column || column === body.value.search_column)
        .map((column, index) => ({ name: `transactions_bank_${column.toLowerCase()}`, column, size: 420 - index * 130, keyword, type: 'hive' }));
      return json({ message: 'success', results, has_more: false });
    }
    if (body?.id === 'search' && body?.value?.storage_kind === 'clickhouse') {
      const keyword = String(body.value.keyword || '').toLowerCase();
      const day = body.value.date || body.value.start_date || '';
      const tables = [
        { name: 'demodb.individual_transactions', size: 20480, rows: 1200, engine: 'MergeTree' },
        { name: 'demodb.corporate_transfers', size: 8840.5, rows: 640, engine: 'MergeTree' },
        { name: 'demodb.wire_batches', size: 3120, rows: 215, engine: 'ReplacingMergeTree' },
        { name: 'demodb.transfers_all', size: 0, rows: null, engine: 'Distributed', date: null },
        { name: 'demodb.branch_directory', size: 96, rows: 48, engine: 'MergeTree' },
      ].filter((table) => !keyword || table.name.includes(keyword))
        .map((table) => {
          const [database, name] = table.name.split('.');
          return { date: '2026-12-03', strict: '', ...table, ...(day && table.rows ? { rows: Math.round(table.rows / 3) } : {}), path: `clickhouse://demo-clickhouse:8123/${database}/${name}`, type: 'clickhouse', storage: 'clickhouse' };
        });
      return json({ message: tables.length ? 'success' : 'No tables matched the search filters.', results: tables, has_more: false, offset: 0, limit: 50, errors: [] });
    }
    if (body?.id === 'search') {
      const files = ['transactions_2026-11-28.csv', 'transactions_2026-11-29.csv', 'transactions_2026-11-30.csv', 'branch_transfers_2026-11.parquet', 'wire_batch_0412.json']
        .map((name, index) => ({ name, size: `${(2.4 + index * 1.7).toFixed(1)} MB`, date: `2026-11-${28 + Math.min(index, 2)}`, path: `/demo/landing/${name}`, type: name.split('.').pop() }));
      return json({ message: 'success', results: files, has_more: false });
    }
    // B-28: { total_rows, kept_rows, kept_columns } under results.
    if (body?.id === 'preview_DF_filter') return ok({ total_rows: 18400, kept_rows: 6120, kept_columns: 7 });
    if (body?.id === 'stream') {
      // B-74: one run per window; a second is told what to follow.
      if (demoRunGoing() && demoNewTaskWindow && demoNewTaskWindow === String(body.session_id || '')) {
        return json({ message: 'conflict', code: 'run_in_progress', detail: 'An analysis is already running in this Source window.', task_id: 'demo-task-new', log_file: 'demo_stream.log', mode: 'batch', job_status: 'running', job_id: null, success: false }, 409);
      }
      demoNewTaskWindow = String(body.session_id || '');
      startDemoTask(actor, body.value);
      return ok({ task_id: 'demo-task-new', log_file: 'demo_stream.log' });
    }
    // B-75: 202, results.status stopped | stopping | not_running.
    if (body?.id === 'end_session') return json({ message: 'success', code: 'queued', success: true, results: { status: 'stopped', session_id: body.session_id, cancellation_requested: true, task_id: null, job_id: null, job_status: 'cancelled', poll_url: null, preserve_session: true } }, 202);
  }
  if (pathname === '/connect_to_source' && body?.addressType === 'clickhouse') {
    const address = String(body.address || '').trim();
    if (!address) return json({ success: false, code: 'address_required', message: 'address_required' }, 400);
    if (/^(localhost|127\.|169\.254\.)/i.test(address)) return json({ success: false, code: 'unsafe_host_address', message: 'unsafe_host_address' }, 400);
    // An address with "refused" in it shows the answer the clients' server gives today.
    if (/refused/i.test(address)) return json({ success: false, code: 'connection_failed', status: 'Warning', message: 'ClickHouse connection failed.' });
    return json({ success: true, code: 'connected', message: 'Connection established!' });
  }
  if (pathname === '/connect_to_source') return json({ message: 'Connection established!' });
  if (pathname === '/connect_to_tool') return json({ message: 'Connected!' });

  if (!unhandled.has(pathname)) {
    unhandled.add(pathname);
    console.info('[demo] no answer for', method, pathname);
  }
  return ok({});
};

// A socket that connects and stays quiet (the screens need one to be there),
// except for the events demoEmit sends.
let socketHandlers = new Map();
const demoEmit = (event, payload) => socketHandlers.get(event)?.forEach((handler) => handler(payload));
export const createDemoSocket = () => {
  const handlers = new Map();
  socketHandlers = handlers;
  scheduleDemoAssignment();
  const socket = {
    id: 'demo-socket', connected: true,
    on(event, handler) { (handlers.get(event) || handlers.set(event, new Set()).get(event)).add(handler); if (event === 'connect') setTimeout(() => handler(), 0); return socket; },
    once(event, handler) { const wrap = (...args) => { socket.off(event, wrap); handler(...args); }; return socket.on(event, wrap); },
    off(event, handler) { if (handler) handlers.get(event)?.delete(handler); else handlers.delete(event); return socket; },
    emit() { return socket; },
    connect() { return socket; },
    disconnect() { socket.connected = false; return socket; },
    close() { return socket.disconnect(); },
    removeAllListeners() { handlers.clear(); return socket; },
    io: { on() {}, off() {} },
  };
  return socket;
};

export const installDemoService = () => {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, window.location.origin);
    if (url.origin !== window.location.origin || !url.pathname.startsWith(`${BASE}/`)) return realFetch(input, init);
    const path = `${url.pathname.slice(BASE.length)}${url.search}`;
    return route(path, String(init.method || 'GET').toUpperCase(), init);
  };
  window.__LINKX_DEMO_SOCKET__ = createDemoSocket;
  // The sign-in screen first, when asked for.
  window.__LINKX_DEMO_SIGNIN__ = new URLSearchParams(window.location.search).has('signin');
  console.info(`[demo] demo Service on, as ${demoRole()}`);
};
