// The demo Service (development only; owner, 2026-12-01): with `?demo` in the
// address, the app's requests to the Service are answered here with invented
// data (demoData.js) and nothing reaches a real Service. It exists for the
// user manual's screenshots, which must never show real records, and comes
// out the same on every run.
//   ?demo                 an analyst, signed in
//   ?demo=admin           …as that role (superuser, admin, manager, analyst, viewer)
//   ?demo=analyst&signin  the sign-in screen first (any password signs in)
// Not part of a production build: main.jsx loads it only in the dev server.
import {
  DEMO_DOMAINS, DEMO_GRANTS, DEMO_MAIN_SESSION, DEMO_PERMISSION_CATALOG, DEMO_ROLES,
  demoActor, demoAlert, demoConfiguration, demoGraph, demoReports, demoTasks, demoUsers,
} from './demoData.js';

const BASE = '/backend';
const TOKEN = 'demo-token';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const ok = (results = {}) => json({ message: 'success', results });

const readBody = async (init) => {
  if (!init?.body || typeof init.body !== 'string') return null;
  try { return JSON.parse(init.body); } catch { return null; }
};

export const demoRole = () => {
  const value = new URLSearchParams(window.location.search).get('demo');
  return DEMO_ROLES.permissions[value] ? value : 'analyst';
};

const unhandled = new Set();

const route = async (path, method, init) => {
  const role = demoRole();
  const actor = demoActor(role);
  const [pathname, search = ''] = path.split('?');
  const query = new URLSearchParams(search);
  const body = await readBody(init);
  const auth = { message: 'success', token: TOKEN, expires_in: 43200, actor, user: actor, allowed_domains: null, domain_access_enforced: true };

  // Sign-in and the session.
  if (['/auth/auto-login', '/auth/login', '/auth/verify', '/auth/refresh', '/auth/me', '/auth/exchange'].includes(pathname)) return json(auth);
  if (['/auth/logout', '/auth/lock', '/auth/unlock', '/auth/idle-timeout'].includes(pathname)) return ok({ ended_sessions: [], cancelled_sessions: 0 });
  if (pathname === '/auth/session-policy') return ok({ idle_warning_ms: 13 * 60000, idle_lock_ms: 15 * 60000, max_idle_timeout_ms: 30 * 60000, lock_requires_reauth: true });
  if (pathname === '/init') return ok({ session_id: DEMO_MAIN_SESSION, configuration: demoConfiguration(), reused_existing_session: true });
  if (pathname === '/configuration') return ok({ configuration: demoConfiguration(), state: demoConfiguration() });
  if (pathname.startsWith('/session/') && pathname.endsWith('/status')) return json({ session_id: DEMO_MAIN_SESSION, exists: true, owner_is_caller: true, ended: false, locked: false, source_sessions: [] });

  // Domains, rules and the shared configuration.
  if (pathname === '/domains') return ok(DEMO_DOMAINS);
  if (pathname === '/rule-sets') return ok({ rule_sets: DEMO_DOMAINS.map((domain) => ({ name: domain.rule_set, domain: domain.domain_id })) });
  // The domain catalog of the service-account form (Settings ▸ Service Accounts).
  if (pathname === '/api/v1/rules/catalog' && query.get('format') === 'summary' && query.get('domain') === 'all') return json({ domains: DEMO_DOMAINS.map((domain) => domain.domain_id) });
  if (pathname.startsWith('/api/v1/rules/catalog')) return ok({ rules: ['FUND_FLOW', 'SMURFING', 'HUB_AND_SPOKE', 'CIRCULAR_FLOW'].map((name) => ({ name, domain: 'bank' })) });

  // Users and privileges.
  if (pathname === '/auth/admin/users') return ok(demoUsers());
  if (pathname === '/auth/admin/user-rules') return ok({ roles: DEMO_ROLES, grants: DEMO_GRANTS });
  if (pathname === '/auth/admin/permissions') return json(DEMO_PERMISSION_CATALOG);
  if (/^\/auth\/admin\/users\/[^/]+\/domains$/.test(pathname)) return ok({ domains: ['bank', 'microfinance'], enforced: true, unrestricted: false });
  if (/^\/auth\/admin\/users\/[^/]+\/grants\/history$/.test(pathname)) return ok({ history: [{ at: '2026-11-29T09:00:00Z', by: 'demo.admin', action: 'added', permission: 'batch:upload', reason: 'Uploads the case files for the demo review', expires_at: '2026-12-31' }] });
  if (pathname === '/auth/admin/service-accounts') return ok([{ id: 'svc-1', client_id: 'demo-ingest', display_name: 'Demo ingest service', roles: ['service'], is_active: true, permissions: ['batch:query'] }]);

  // Tasks, reports and evidence.
  if (pathname === '/api/v1/tasks') {
    const scope = query.get('scope');
    const tasks = demoTasks().filter((task) => scope === 'all' || task.username === actor.username || role === 'admin' || role === 'superuser' || role === 'manager');
    return json({ data: tasks, count: tasks.length });
  }
  if (/^\/api\/v1\/tasks\/[^/]+$/.test(pathname)) return json({ task: demoTasks().find((task) => pathname.endsWith(task.task_id)) || demoTasks()[0] });
  // Tasks ended per day (B-50) and the user's own times (B-55).
  if (pathname === '/api/v1/tasks/summary') {
    const count = Math.max(1, Math.min(31, Number(query.get('days')) || 7));
    const days = Array.from({ length: count }, (_, index) => {
      const day = new Date(Date.now() - (count - 1 - index) * 86400000);
      return { date: day.toISOString().slice(0, 10), completed: [3, 5, 2, 6, 4, 1, 3][index % 7] * (query.get('scope') === 'all' ? 3 : 1), failed: index % 3 === 0 ? 1 : 0, terminated: index % 4 === 1 ? 1 : 0, lost: 0 };
    });
    return json({ time_zone: 'Africa/Addis_Ababa', scope: query.get('scope') || 'mine', days });
  }
  if (pathname === '/api/v1/me/idle-preferences') {
    const policy = { idle_warning_ms: 13 * 60000, idle_lock_ms: 15 * 60000, max_idle_timeout_ms: 30 * 60000 };
    const kept = method === 'PUT' ? body || {} : {};
    return json({ idle_warning_ms: kept.idle_warning_ms ?? null, idle_lock_ms: kept.idle_lock_ms ?? null, max_idle_timeout_ms: kept.max_idle_timeout_ms ?? null, policy });
  }
  if (pathname === '/api/v1/me') return json({ ...actor, preferred_language: null, supported_languages: ['en', 'am-ET', 'om-ET', 'ti-ET'] });
  if (pathname === '/api/v1/unattended-seats') return ok({ available: 1, total: 2, mine: null });
  if (pathname === '/api/v1/me/analyst-note') return ok({ text: method === 'GET' ? 'Check the hub account DEMO-0100200 with the bank on Monday.' : body?.text || '', version: 3, expires_at: '2026-12-31T00:00:00Z' });
  for (const kind of ['evidence', 'xvigilance', 'parent']) {
    if (pathname === `/api/v1/reports/${kind}`) {
      if (method !== 'GET') return json({ evidence: demoReports('evidence')[0], created: true }, 201);
      const rows = demoReports(kind);
      return json({ count: rows.length, data: rows });
    }
  }
  // An STR alert's analysis and feedback: answered, then followed by the
  // socket events a Service sends (the analysis finishes, the parent acknowledges).
  const alertCall = pathname.match(/^\/api\/v1\/reports\/parent\/([^/]+)\/(analysis|feedback)$/);
  if (alertCall && method === 'POST') {
    const index = Math.max(0, demoReports('parent').findIndex((row) => row.alert_id === decodeURIComponent(alertCall[1])));
    const row = demoAlert(index);
    const at = () => new Date().toISOString();
    if (alertCall[2] === 'analysis') {
      const taskId = `demo-alert-task-${index}`;
      const flags = { FUND_FLOW: 4, CIRCULAR_FLOW: 2 };
      setTimeout(() => {
        demoEmit('parent_alert_updated', { alert: { ...row, response_status: 'analysed', flags, has_graph: true, task_id: taskId, analysed_at: at() } });
        demoEmit('parent_alert_analysis', { alert_id: row.alert_id, task_id: taskId, phase: 'completed', flags });
      }, 2500);
      return json({ task: { task_id: taskId }, source_session_id: DEMO_MAIN_SESSION, alert: { ...row, response_status: 'analysing', task_id: taskId } }, 202);
    }
    const sent = { ...row, response_status: 'feedback_sent', verdict: body?.verdict || 'suspicious', flags: body?.flags || row.flags, feedback_sent_at: at(), response_note: '' };
    setTimeout(() => demoEmit('parent_alert_updated', { alert: { ...sent, response_status: 'acknowledged', acknowledged_at: at() } }), 4000);
    return json({ outcome: 'delivered', alert: sent });
  }
  // Linkx Vigilance: the engine's checkpoint and its latest audit runs (Settings ▸ Linkx Vigilance).
  if (pathname === '/api/v1/reports/xvigilance/health') {
    const runs = [0, 1, 2, 3, 4, 5].map((index) => {
      const end = new Date(Date.UTC(2026, 11, 1, 9, 0) - index * 900000);
      const start = new Date(end.getTime() - 900000);
      const stamp = (date) => date.toISOString().slice(0, 19).replace('T', ' ');
      const failed = index === 3;
      return { run_id: `demo-run-${1042 - index}`, window_start: stamp(start), window_end: stamp(end), duration_ms: 3800 + index * 410, records_count: failed ? 0 : 1180 + index * 97, status: failed ? 'failed' : 'succeeded', ...(failed ? { error_message: 'The storage did not answer within the time allowed for this window.' } : {}) };
    });
    return json({ success: true, checkpoint: { feed_name: 'Demo transaction stream', last_window_end: '2026-12-01 09:00:00', total_graph_analyzed: 48210, status: 'active', is_paused: false }, recent_runs: runs });
  }
  // Configuration ▸ Activity log: the session clean-ups.
  if (pathname === '/admin/audit/cleanup') {
    const items = [
      { id: 'c3', created_at: '2026-12-01T08:10:00Z', session_id: '2_700100', cleanup_type: 'window', status: 'succeeded', session: { owner_user_id: 4 }, artifacts: { count: 6, deleted_count: 6 } },
      { id: 'c2', created_at: '2026-11-30T17:45:00Z', session_id: '700099', cleanup_type: 'session_tree', status: 'succeeded', session: { owner_user_id: 3 }, artifacts: { count: 14, deleted_count: 14 } },
      { id: 'c1', created_at: '2026-11-30T12:05:00Z', session_id: '1_700098', cleanup_type: 'neo4j_session', status: 'failed', session: { owner_user_id: 4 }, artifacts: { count: 3, deleted_count: 1 }, error_message: 'The graph database was busy; try again.' },
    ];
    return ok({ items, total: items.length, limit: 20, offset: 0 });
  }
  if (pathname.startsWith('/api/v1/reports/xvigilance/')) return ok({ paused: false, last_run_at: '2026-12-01T09:00:00Z', runs: [] });
  if (/^\/api\/v1\/reports\/evidence\/[^/]+\/versions$/.test(pathname)) {
    return ok({ current_version: 2, limits: { nodes: 5000, edges: 20000, bytes: 8000000 }, versions: [
      { version: 0, kind: 'original', saved_by: 'demo-service', saved_at: '2026-11-29T10:00:00Z', note: 'As the Service analysed it', counts: { nodes: 26, edges: 31 } },
      { version: 1, kind: 'analyst', saved_by: 'demo.analyst', saved_at: '2026-11-30T08:15:00Z', note: 'Hub accounts grouped', counts: { nodes: 22, edges: 31 }, from_version: 0 },
      { version: 2, kind: 'analyst', saved_by: 'demo.analyst', saved_at: '2026-12-01T07:40:00Z', note: 'Pinned the circular flow', counts: { nodes: 22, edges: 31 }, from_version: 1 },
    ] });
  }

  // Graphs and Source windows.
  if (pathname === '/get_graph') return ok({ graph: demoGraph({ seed: String(body?.trace_id || body?.task_id || body?.source_id || '7').length }) });
  if (pathname === '/init_source') {
    const number = body?.window_id || 1;
    return ok({ source_id: `${number}_${DEMO_MAIN_SESSION}`, window_id: number, session_id: DEMO_MAIN_SESSION, attached: Boolean(body?.attach), chosen_by_service: !body?.window_id, run: 'none' });
  }
  if (['/close_source_window', '/disconnect_source', '/disconnect_tool', '/graph_link'].includes(pathname)) return ok({});
  if (pathname === '/upload_batch_files') return ok({ uploaded: true });
  if (pathname === '/live_batch_files') {
    const columns = ['ACCOUNTNO', 'ACCOWNERNAME', 'BENACCOUNTNO', 'BENFULLNAME', 'AMOUNT', 'TRANSACTIONDATE', 'TRANSACTIONID', 'BRANCH'];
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
    if (body?.id === 'search') {
      const files = ['transactions_2026-11-28.csv', 'transactions_2026-11-29.csv', 'transactions_2026-11-30.csv', 'branch_transfers_2026-11.parquet', 'wire_batch_0412.json']
        .map((name, index) => ({ name, size: `${(2.4 + index * 1.7).toFixed(1)} MB`, date: `2026-11-${28 + Math.min(index, 2)}`, path: `/demo/landing/${name}`, type: name.split('.').pop() }));
      return json({ message: 'success', results: files, has_more: false });
    }
    if (body?.id === 'preview_DF_filter') return ok({ rows: 6120, total_rows: 18400 });
    if (body?.id === 'stream') return ok({ task_id: 'demo-task-new', log_file: 'demo_stream.log' });
    if (body?.id === 'end_session') return ok({ ended: true });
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
