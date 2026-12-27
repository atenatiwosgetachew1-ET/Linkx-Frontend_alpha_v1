// The demo Service's administration routes (development only; 2026-12-25,
// settings-C part 2): Users, Service accounts, Linkx Vigilance's engine and
// the user's own idle times, answered as the Service answers them and kept
// while the page lives, so what a demo administrator changes shows. Each
// refuses without the permission the real Service needs. Invented data
// only: every name, host and secret here is made up.
import { DEMO_GRANTS, DEMO_PERMISSION_CATALOG, DEMO_ROLES, demoNow, demoUsers } from './demoData.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const ok = (results = {}, status = 200) => json({ message: 'success', results }, status);
const forbidden = (permission, detail) => json({ message: 'forbidden', code: 'forbidden', permission, ...(detail ? { detail } : {}) }, 403);
const refused = (status, code, extra = {}) => json({ message: code, code, ...extra }, status);
const holds = (actor, permission) => (actor?.permissions || []).includes(permission);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const nowIso = () => new Date().toISOString();

/* ── Users (/auth/admin/users, B-33, B-57, C10) ─────────────────────── */

const LEVELS = ['superuser', 'admin', 'manager', 'analyst', 'viewer'];
const HIGH_LEVELS = ['superuser', 'admin', 'manager'];
// The Service's username rule (apiErrors USER_CODES.invalid_username).
const USERNAME = /^[A-Za-z0-9._@:-]{3,120}$/;
let users = null;
let nextUserId = 100;
const userList = () => {
  if (!users) users = demoUsers().map((user) => ({ ...user, grants: { added: [...user.grants.added], removed: [...user.grants.removed] } }));
  return users;
};
// Who may give which level: a superuser:manage holder every one, anyone
// else with users:manage analyst and viewer (service-response-2026-11-25).
const assignableFor = (actor) => (holds(actor, 'superuser:manage') ? [...LEVELS] : DEMO_ROLES.assignable.filter((role) => LEVELS.includes(role)));
const rolePermissions = (roles) => [...new Set(roles.flatMap((role) => DEMO_ROLES.permissions[role] || []))];
const effectivePermissions = (roles, grants) => {
  const removed = new Set(grants.removed.map((item) => item.permission));
  return [...new Set([...rolePermissions(roles), ...grants.added.map((item) => item.permission)])].filter((permission) => !removed.has(permission)).sort();
};
const keptGrants = (sent, actor) => {
  const at = nowIso();
  const list = (items, withExpiry) => (Array.isArray(items) ? items : [])
    .filter((item) => isObject(item) && typeof item.permission === 'string' && item.permission)
    .map((item) => ({ permission: item.permission, reason: String(item.reason || ''), granted_by: actor.username, granted_at: at, ...(withExpiry ? { expires_at: item.expires_at || null } : {}) }));
  return { added: list(sent?.added, true), removed: list(sent?.removed, false) };
};
const isSelf = (user, actor) => String(user.id) === String(actor.id) || user.username === actor.username;
const outranks = (user, actor) => (user.roles || []).some((role) => HIGH_LEVELS.includes(role)) && !holds(actor, 'superuser:manage');
const userDomainsAnswer = (user) => ({ domains: user.domains ?? null, enforced: true, unrestricted: (user.roles || []).some((role) => ['admin', 'superuser'].includes(role)) });

const usersRoute = ({ pathname, method, body, actor }) => {
  if (pathname === '/auth/admin/permissions') return json(DEMO_PERMISSION_CATALOG);
  if (!pathname.startsWith('/auth/admin/user')) return null;
  if (!holds(actor, 'users:manage')) return forbidden('users:manage', 'Managing users needs users:manage.');
  if (pathname === '/auth/admin/user-rules') return ok({ roles: { ...DEMO_ROLES, assignable: assignableFor(actor) }, grants: DEMO_GRANTS });
  if (pathname === '/auth/admin/users') {
    if (method === 'POST') return createUser(body, actor);
    return ok(userList());
  }
  const match = pathname.match(/^\/auth\/admin\/users\/([^/]+)(?:\/(domains|grants\/history))?$/);
  if (!match) return null;
  const user = userList().find((item) => String(item.id) === decodeURIComponent(match[1]));
  if (!user) return refused(404, 'not_found');
  if (match[2] === 'grants/history') {
    return ok({ history: [{ at: '2026-11-29T09:00:00Z', by: 'demo.admin', action: 'added', permission: 'batch:upload', reason: 'Uploads the case files for the demo review', expires_at: '2026-12-31' }] });
  }
  if (match[2] === 'domains') {
    if (method === 'PUT') {
      const domains = body?.domains;
      if (domains !== null && !(Array.isArray(domains) && domains.every((item) => typeof item === 'string'))) return refused(400, 'invalid_field', { invalid_fields: ['domains'] });
      // An empty list is refused: deactivate the account instead (C10).
      if (Array.isArray(domains) && !domains.length) return refused(400, 'invalid_field', { invalid_fields: ['domains'], detail: 'Choose at least one domain, or deactivate the account.' });
      user.domains = domains === null ? null : [...new Set(domains)];
    }
    return ok(userDomainsAnswer(user));
  }
  if (method === 'DELETE') {
    if (isSelf(user, actor)) return refused(400, 'self_lockout');
    if (outranks(user, actor)) return refused(403, 'cannot_manage_account');
    users = userList().filter((item) => item !== user);
    return ok({ deleted: true });
  }
  if (method === 'PATCH') return updateUser(user, body || {}, actor);
  return ok(user);
};

function createUser(body, actor) {
  const username = String(body?.username || '').trim();
  if (!USERNAME.test(username)) return refused(400, 'invalid_username', { invalid_fields: ['username'] });
  if (userList().some((user) => user.username.toLowerCase() === username.toLowerCase())) return refused(409, 'username_taken');
  const roles = Array.isArray(body?.roles) ? body.roles : [];
  if (!roles.length || roles.some((role) => !LEVELS.includes(role))) return refused(400, 'invalid_roles');
  if (roles.some((role) => !assignableFor(actor).includes(role))) return refused(403, 'role_scope_exceeded');
  const grants = keptGrants(body?.grants, actor);
  const user = {
    id: nextUserId++, username, display_name: String(body?.display_name || ''), roles,
    role_permissions: rolePermissions(roles), permissions: effectivePermissions(roles, grants), grants,
    is_active: body?.is_active !== false, is_locked: false, domains: null,
  };
  userList().push(user);
  return ok(user, 201);
}

function updateUser(user, body, actor) {
  const self = isSelf(user, actor);
  if (!self && outranks(user, actor)) return refused(403, 'cannot_manage_account');
  const roles = Array.isArray(body.roles) ? body.roles : user.roles;
  const rolesChanged = [...roles].sort().join() !== [...user.roles].sort().join();
  if (rolesChanged) {
    if (roles.some((role) => !LEVELS.includes(role)) || !roles.length) return refused(400, 'invalid_roles');
    if (roles.some((role) => !user.roles.includes(role) && !assignableFor(actor).includes(role))) return refused(403, 'role_scope_exceeded');
  }
  // One's own account: never switched off, never left without users:manage.
  if (self && (body.is_active === false || (rolesChanged && !rolePermissions(roles).includes('users:manage')))) return refused(400, 'self_lockout');
  if (self && body.grants) return refused(400, 'grant_self');
  if ('display_name' in body) user.display_name = String(body.display_name || '');
  if ('is_active' in body) user.is_active = Boolean(body.is_active);
  if (rolesChanged && body.on_role_change === 'drop') user.grants = { added: [], removed: [] };
  if (body.grants) user.grants = keptGrants(body.grants, actor);
  user.roles = [...roles];
  user.role_permissions = rolePermissions(user.roles);
  user.permissions = effectivePermissions(user.roles, user.grants);
  return ok(user);
}

/* ── Service accounts (/auth/admin/service-accounts, B-2, B-3) ──────── */

// The secret is made here, given once on create and on rotate, and never
// listed (B-2). The token of a storage target is never sent back either:
// only auth_token_set.
const SERVICE_ONLY = ['alerts:ingest', 'auth:verify'];
const CLIENT_ID = /^[A-Za-z0-9_.@-]{3,80}$/;
const catalogKeys = () => new Set((DEMO_PERMISSION_CATALOG.results || []).map((item) => item.key));
let serviceAccounts = null;
let nextServiceId = 10;
let secretCount = 0;
const demoSecret = () => {
  secretCount += 1;
  // Invented, and plainly a demo value.
  return `demo-secret-${String(secretCount).padStart(3, '0')}-${Date.now().toString(36)}`;
};
const accountList = () => {
  if (!serviceAccounts) {
    serviceAccounts = [
      { id: 'svc-0', client_id: 'linkx-vigilance-engine', display_name: 'Linkx Vigilance engine (demo)', roles: ['service'], is_system: true, is_active: true, permissions: ['reports:read', 'reports:write', 'auth:verify'], config: { registered_domains: [], domains: {} } },
      { id: 'svc-1', client_id: 'demo-ingest', display_name: 'Demo ingest service', roles: ['service'], is_system: false, is_active: true, permissions: ['alerts:ingest', 'batch:query'],
        config: { registered_domains: ['bank'], domains: { bank: { storage_host: '10.20.0.15', storage_port: '5000', storage_endpoint: 'api/search/uii', auth_token_set: true, fetch_columns: ['TRANSACTIONID', 'TRANSACTIONDATE', 'AMOUNTINBIRR', 'ACCOUNTNO', 'BENACCOUNTNO'], column_mapping: { AMOUNT: 'AMOUNTINBIRR' } } } } },
    ];
  }
  return serviceAccounts;
};
// A storage config as kept: the token only as "set".
const keptConfig = (sent, before = { registered_domains: [], domains: {} }) => {
  if (!isObject(sent)) return before;
  const domains = { ...before.domains };
  Object.entries(isObject(sent.domains) ? sent.domains : {}).forEach(([key, cfg]) => {
    if (!isObject(cfg)) return;
    const { auth_token: token, ...rest } = cfg;
    const wasSet = Boolean(before.domains?.[key]?.auth_token_set);
    domains[key] = { ...rest, auth_token_set: token === null ? false : (typeof token === 'string' && token.trim() ? true : wasSet) };
  });
  return { registered_domains: Array.isArray(sent.registered_domains) ? [...new Set(sent.registered_domains)] : before.registered_domains, domains };
};
const permissionRefusal = (permissions, actor, saved = []) => {
  if (!Array.isArray(permissions)) return refused(400, 'invalid_field', { invalid_fields: ['permissions'] });
  const known = catalogKeys();
  const unknown = permissions.filter((permission) => !known.has(permission));
  if (unknown.length) return refused(400, 'unknown_permissions', { invalid_fields: unknown });
  // Service-only ones and those the caller holds; users:manage and
  // superuser:manage only by a superuser. What the account already had may stay.
  const mayGive = (permission) => SERVICE_ONLY.includes(permission)
    || (holds(actor, permission) && (!['users:manage', 'superuser:manage'].includes(permission) || holds(actor, 'superuser:manage')));
  const refusedList = permissions.filter((permission) => !saved.includes(permission) && !mayGive(permission));
  return refusedList.length ? refused(403, 'cannot_grant_permissions', { invalid_fields: refusedList }) : null;
};

const serviceAccountsRoute = ({ pathname, method, body, actor }) => {
  if (!pathname.startsWith('/auth/admin/service-accounts')) return null;
  if (!holds(actor, 'users:manage')) return forbidden('users:manage', 'Managing service accounts needs users:manage.');
  if (pathname === '/auth/admin/service-accounts') {
    if (method !== 'POST') return ok(accountList());
    const clientId = String(body?.client_id || '').trim();
    if (!CLIENT_ID.test(clientId)) return refused(400, 'invalid_field', { invalid_fields: ['client_id'] });
    // A taken client_id is 409, as the Service answers it (no code named).
    if (accountList().some((account) => account.client_id.toLowerCase() === clientId.toLowerCase())) return json({ message: 'conflict', detail: 'client_id exists' }, 409);
    const permissions = Array.isArray(body?.permissions) ? body.permissions : [];
    const refusal = permissionRefusal(permissions, actor);
    if (refusal) return refusal;
    const account = { id: `svc-${nextServiceId++}`, client_id: clientId, display_name: String(body?.display_name || ''), roles: ['service'], is_system: false, is_active: true, permissions: [...new Set(permissions)], config: keptConfig(body?.config) };
    accountList().push(account);
    return json({ message: 'success', results: account, client_secret: demoSecret() }, 201);
  }
  const match = pathname.match(/^\/auth\/admin\/service-accounts\/([^/]+)(\/rotate-secret)?$/);
  if (!match) return null;
  const account = accountList().find((item) => String(item.id) === decodeURIComponent(match[1]));
  if (!account) return refused(404, 'not_found');
  if (match[2]) {
    if (method !== 'POST') return null;
    if (account.is_system) return refused(403, 'cannot_modify_system_service_account_secret');
    return json({ message: 'success', results: { id: account.id, client_id: account.client_id }, client_secret: demoSecret() });
  }
  if (method === 'DELETE') {
    if (account.is_system) return refused(403, 'cannot_delete_system_service_account');
    serviceAccounts = accountList().filter((item) => item !== account);
    return ok({ deleted: true });
  }
  if (method === 'PATCH') {
    const patch = body || {};
    if (account.is_system) {
      if (patch.is_active === false) return refused(403, 'cannot_deactivate_system_service_account');
      if (Array.isArray(patch.permissions) && [...patch.permissions].sort().join() !== [...account.permissions].sort().join()) return refused(403, 'cannot_modify_system_service_account_permissions');
    } else if ('permissions' in patch) {
      const refusal = permissionRefusal(patch.permissions, actor, account.permissions);
      if (refusal) return refusal;
      account.permissions = [...new Set(patch.permissions)];
    }
    if ('display_name' in patch) account.display_name = String(patch.display_name || '');
    if (!account.is_system && 'is_active' in patch) account.is_active = Boolean(patch.is_active);
    if ('config' in patch) account.config = keptConfig(patch.config, account.config);
    return ok(account);
  }
  return ok(account);
};

/* ── Linkx Vigilance's engine ───────────────────────────────────────── */

// The runs are dated relative to now, each window around one of the demo
// system reports (created every 170 minutes before now, demoData.js), so
// clicking a run finds its reports. The pause is kept for the page.
let vigilancePaused = false;
const stamp = (time) => new Date(time).toISOString().slice(0, 19).replace('T', ' ');
export const demoVigilanceRuns = () => [0, 1, 2, 3, 4, 5].map((index) => {
  const report = demoNow() - (index + 1) * 170 * 60000;
  const end = report + 7 * 60000;
  const start = end - 15 * 60000;
  const failed = index === 3;
  return {
    run_id: `demo-run-${1042 - index}`, window_start: stamp(start), window_end: stamp(end), duration_ms: 3800 + index * 410,
    records_count: failed ? 0 : 1180 + index * 97, status: failed ? 'failed' : 'succeeded',
    ...(failed ? { error_message: 'The storage did not answer within the time allowed for this window.' } : {}),
  };
});
const vigilanceRoute = ({ pathname, method, body, actor }) => {
  if (pathname === '/api/v1/reports/xvigilance/health') {
    // Read where the app reads it (2026-12-26): Settings ▸ Linkx Vigilance
    // for every account but view-only, and the System panel's feed card for
    // users:manage. All demo roles but the viewer hold reports:read.
    // S-15 (2026-12-27): reports:read, reports:read_system or users:manage.
    if (!['reports:read', 'reports:read_system', 'users:manage'].some((permission) => holds(actor, permission))) return forbidden('reports:read', 'The engine’s health needs reports:read.');
    const runs = demoVigilanceRuns();
    return json({ success: true, checkpoint: { feed_name: 'Demo transaction stream', last_window_end: runs[0].window_end, total_graph_analyzed: 48210, status: 'active', is_paused: vigilancePaused }, recent_runs: runs });
  }
  if (pathname === '/api/v1/reports/xvigilance/state' && method === 'POST') {
    if (!holds(actor, 'users:manage')) return forbidden('users:manage', 'Pausing the engine needs users:manage.');
    if (typeof body?.is_paused !== 'boolean') return refused(400, 'invalid_field', { invalid_fields: ['is_paused'] });
    vigilancePaused = body.is_paused;
    return ok({ is_paused: vigilancePaused });
  }
  if (pathname === '/api/v1/reports/xvigilance/rewind' && method === 'POST') {
    if (!holds(actor, 'users:manage')) return forbidden('users:manage', 'Rewinding the engine needs users:manage.');
    const time = new Date(body?.target_date || '').getTime();
    if (!Number.isFinite(time) || time > Date.now()) return refused(400, 'invalid_date', { invalid_fields: ['target_date'] });
    return ok({ rewound_to: new Date(time).toISOString() });
  }
  return null;
};

/* ── The user's own idle times (B-55) ───────────────────────────────── */

// The organisation's policy, and each demo user's own times (ms or null).
export const DEMO_IDLE_POLICY = Object.freeze({ idle_warning_ms: 13 * 60000, idle_lock_ms: 15 * 60000, max_idle_timeout_ms: 30 * 60000 });
const IDLE_FIELDS = Object.keys(DEMO_IDLE_POLICY);
const idleTimes = new Map();
const idleRoute = ({ pathname, method, body, actor }) => {
  if (pathname !== '/api/v1/me/idle-preferences') return null;
  const key = String(actor.username || actor.id);
  const answer = () => json({ ...(idleTimes.get(key) || Object.fromEntries(IDLE_FIELDS.map((field) => [field, null]))), policy: DEMO_IDLE_POLICY });
  if (method !== 'PUT') return answer();
  const sent = isObject(body) ? body : {};
  const next = {};
  for (const field of IDLE_FIELDS) {
    const value = sent[field] ?? null;
    if (value !== null && !(Number.isInteger(value) && value > 0)) return refused(400, 'invalid_field', { field, invalid_fields: [field] });
    // Above the organisation's: refused, not lowered.
    if (value !== null && value > DEMO_IDLE_POLICY[field]) return refused(400, 'above_policy', { field, max: DEMO_IDLE_POLICY[field] });
    next[field] = value;
  }
  // The warning comes before the lock, the lock before the sign-out.
  const of = (field) => next[field] ?? DEMO_IDLE_POLICY[field];
  if (of('idle_warning_ms') >= of('idle_lock_ms')) return refused(400, 'invalid_field', { field: 'idle_warning_ms', invalid_fields: ['idle_warning_ms'] });
  if (of('idle_lock_ms') > of('max_idle_timeout_ms')) return refused(400, 'invalid_field', { field: 'idle_lock_ms', invalid_fields: ['idle_lock_ms'] });
  idleTimes.set(key, next);
  return answer();
};

// -> a Response, or null when the path is not one of these.
export const demoAdminRoute = (request) => usersRoute(request) || serviceAccountsRoute(request) || vigilanceRoute(request) || idleRoute(request);

// Back to the start (tests).
export const resetDemoAdmin = () => {
  users = null;
  serviceAccounts = null;
  vigilancePaused = false;
  idleTimes.clear();
};
