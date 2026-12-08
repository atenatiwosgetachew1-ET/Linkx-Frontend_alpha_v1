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
  demoActor, demoAlert, demoConfiguration, demoGraph, demoReports, demoTasks, demoUsers, demoGeoGraph, demoTimelineGraph,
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
const demoReportList = (kind, params) => {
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
  const rows = demoReports(kind)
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

// ── My graphs (B-67), invented entries ──────────────────────────────────
const MY_GRAPHS = '/api/v1/graphs/mine';
const MY_GRAPH_LIMITS = { graphs: 200, stored_bytes: 512 * 1024 * 1024, versions_kept: 20, nodes: 20000, edges: 50000, bytes: 16 * 1024 * 1024 };
const demoVersion = (seed, note, savedAt) => {
  const graph = demoGraph({ seed });
  return { graph: { nodes: graph.nodes, edges: graph.edges, positions: null, run_settings: null, view: {} }, note, saved_at: savedAt, saved_by: 'demo.analyst' };
};
const myGraphs = new Map([
  ['demo-graph-1', { id: 'demo-graph-1', name: 'Hub accounts, first pass', created_at: '2026-11-28T09:10:00Z', updated_at: '2026-12-02T14:25:00Z', first: 1,
    versions: [demoVersion(3, 'As drawn from the sample run', '2026-11-28T09:10:00Z'), { ...demoVersion(4, 'Hubs grouped', '2026-12-02T14:25:00Z'), linked: true }].map((version) => (version.linked
      // Saved with a Table (links, sorted by amount) and a Chart window.
      ? { ...version, graph: { ...version.graph, view: { tables: [{ tab: 'links', scope: 'drawn', follow: true }], charts: [{}] } } }
      : version)) }],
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
const myGraphsRoute = (pathname, method, query, body, role) => {
  if (!DEMO_ROLES.permissions[role]?.includes('graph:create')) return json({ message: 'forbidden', permission: 'graph:create' }, 403);
  const [id, part, number] = pathname.slice(MY_GRAPHS.length + 1).split('/').map(decodeURIComponent);
  const now = new Date().toISOString();
  if (!id) {
    if (method === 'POST') {
      if (myGraphs.size >= MY_GRAPH_LIMITS.graphs) return json({ message: 'refused', code: 'graph_limit', limit: MY_GRAPH_LIMITS.graphs }, 409);
      const item = { id: `demo-graph-${Date.now()}`, name: String(body?.name || 'Untitled graph').slice(0, 120), created_at: now, updated_at: now, first: 1,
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
      usage: { graphs: myGraphs.size, stored_bytes: myGraphs.size * 180000 }, limits: MY_GRAPH_LIMITS });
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
      item.name = String(body?.name || item.name).slice(0, 120);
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
    item.versions.push({ graph: body.graph, note: body?.note || '', saved_at: now, saved_by: 'demo.analyst' });
    if (item.versions.length > MY_GRAPH_LIMITS.versions_kept) {
      item.versions.shift();
      item.first += 1;
    }
    item.updated_at = now;
    return json({ id, name: item.name, version: current + 1, base_version: current, saved_at: now, saved_by: 'demo.analyst', note: body?.note || '', counts: myGraphCounts(item.versions.at(-1)) }, 201);
  }
  if (part === 'versions') {
    return json({ ...myGraphEntry(item), limits: MY_GRAPH_LIMITS,
      versions: item.versions.map((kept, index) => ({ version: item.first + index, kind: 'saved', saved_by: kept.saved_by, saved_at: kept.saved_at, note: kept.note, counts: myGraphCounts(kept) })).reverse() });
  }
  return json({ message: 'not found', code: 'not_found' }, 404);
};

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
  // B-61: the emergency switch for external access (kept for this page).
  if (pathname === '/api/v1/system/external-access') {
    if (method === 'PUT') {
      const reason = String(body?.reason || '').replace(/\s+/g, ' ').trim();
      if (!reason || reason.length > 500) return json({ code: 'invalid_field', invalid_fields: ['reason'], ...(reason.length > 500 ? { max: 500 } : {}) }, 400);
      const changed = Boolean(body.enabled) !== demoExternalAccess.enabled;
      if (changed) demoExternalAccess = { enabled: Boolean(body.enabled), changed_at: new Date().toISOString(), changed_by: actor.username || 'admin', reason };
      return json({ message: 'success', changed, results: demoExternalAccess });
    }
    return json({ message: 'success', results: demoExternalAccess });
  }
  if (pathname === '/api/v1/me') return json({ ...actor, preferred_language: null, supported_languages: ['en', 'am-ET', 'om-ET', 'ti-ET'] });
  if (pathname === '/api/v1/unattended-seats') return ok({ available: 1, total: 2, mine: null });
  if (pathname === '/api/v1/me/analyst-note') return ok({ text: method === 'GET' ? 'Check the hub account DEMO-0100200 with the bank on Monday.' : body?.text || '', version: 3, expires_at: '2026-12-31T00:00:00Z' });
  // A record of an export (B-64): the id a PDF prints in its footer.
  if (pathname === '/api/v1/audit/exports' && method === 'POST') {
    return json({ id: `demo-export-${String(Date.now()).slice(-6)}`, recorded_at: new Date().toISOString() }, 201);
  }
  for (const kind of ['evidence', 'xvigilance', 'parent']) {
    if (pathname === `/api/v1/reports/${kind}`) {
      if (method !== 'GET') return json({ evidence: demoReports('evidence')[0], created: true }, 201);
      return demoReportList(kind, new URLSearchParams(search));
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
  // My graphs (B-67): the account's own saved graphs, kept while the page
  // lives. The answers have no `results` wrapper, as the Service's.
  if (pathname === MY_GRAPHS || pathname.startsWith(`${MY_GRAPHS}/`)) return myGraphsRoute(pathname, method, query, body, role);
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
    if (body?.id === 'preview_DF_filter') return ok({ rows: 6120, total_rows: 18400 });
    if (body?.id === 'stream') return ok({ task_id: 'demo-task-new', log_file: 'demo_stream.log' });
    if (body?.id === 'end_session') return ok({ ended: true });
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
