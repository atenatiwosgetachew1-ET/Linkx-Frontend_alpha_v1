// Privileges given or taken by hand, on top of an account's role (owner's
// decision 2026-11-30, B-57). The role stays the base; an administrator may
// add a privilege the role does not give, or take away one it gives, each
// with a reason, an addition optionally until a date. Kept apart from the
// role, so the difference always shows; recorded by the Service.
//
// Contract (docs/backend-prompt-b57-user-privilege-grants-2026-11-30.md, live
// since 2026-11-30 as the Service's answer says: service-response-b57-2026-11-30.md):
//   GET /auth/admin/user-rules -> results.grants:
//     { enabled, grantable: [key], role_only: [key], requires: { key: [key] },
//       reason: { min, max }, max_days, history, expiry_time_zone: 'UTC' }
//   a user -> role_permissions (the roles alone), permissions (effective),
//             grants: { added: [{ permission, reason, granted_by, granted_at, expires_at }],
//                       removed: [{ permission, reason, granted_by, granted_at }] }
//   POST / PATCH a user -> grants: { added: [{ permission, reason, expires_at }],
//                                     removed: [{ permission, reason }] }  (the whole set)
//                          on_role_change: 'keep' | 'drop'  (a role change on an account with grants)
// Until the Service sends grants.enabled === true, nothing here is offered.

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const keyList = (value) => (Array.isArray(value) ? [...new Set(value.filter((item) => typeof item === 'string' && item && item.length <= 80))] : []);
const text = (value, max = 300) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Never given by hand, whatever the Service's list says: they hand out power
// (config:write too: it saves every setting not marked sensitive, uploads
// rules and resets a configuration; the Service's answer to B-57).
export const ALWAYS_ROLE_ONLY = ['users:manage', 'superuser:manage', 'domains:manage', 'config:write'];

export const DEFAULT_REASON = { min: 10, max: 300 };

// The Service's grant rules, or null (nothing is offered).
export const normalizeGrantPolicy = (data) => {
  const source = isObject(data?.results) ? data.results : data;
  const grants = source?.grants;
  if (!isObject(grants) || grants.enabled !== true) return null;
  const roleOnly = [...new Set([...ALWAYS_ROLE_ONLY, ...keyList(grants.role_only)])];
  const requires = isObject(grants.requires)
    ? Object.fromEntries(Object.entries(grants.requires).map(([key, list]) => [key, keyList(list)]).filter(([key, list]) => key && list.length))
    : {};
  const min = Number.isInteger(grants.reason?.min) && grants.reason.min >= 0 ? grants.reason.min : DEFAULT_REASON.min;
  const max = Number.isInteger(grants.reason?.max) && grants.reason.max > min ? Math.min(grants.reason.max, 1000) : DEFAULT_REASON.max;
  return {
    grantable: keyList(grants.grantable).filter((key) => !roleOnly.includes(key)),
    roleOnly,
    requires,
    reason: { min, max },
    maxDays: Number.isInteger(grants.max_days) && grants.max_days > 0 ? grants.max_days : null,
    history: grants.history === true,
    // End dates count in this zone; the Service says UTC.
    timeZone: grants.expiry_time_zone === 'UTC' || !grants.expiry_time_zone ? 'UTC' : String(grants.expiry_time_zone).slice(0, 40),
  };
};

// Today's date (yyyy-mm-dd) in UTC, where end dates are counted: an addition
// ending on a date counts through the day before and ends at 00:00 UTC.
const isoDay = (date) => date.toISOString().slice(0, 10);
export const utcToday = (now = new Date()) => isoDay(now);
const addDays = (day, days) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDay(date);
};
// The earliest end date (tomorrow, UTC).
export const earliestExpiry = (now = new Date()) => addDays(utcToday(now), 1);

const entryOf = (item, withExpiry) => {
  if (!isObject(item) || typeof item.permission !== 'string' || !item.permission) return null;
  return {
    permission: item.permission.slice(0, 80),
    reason: text(item.reason, 1000),
    grantedBy: text(item.granted_by, 120),
    grantedAt: text(item.granted_at, 40),
    ...(withExpiry ? { expiresAt: text(item.expires_at, 40) } : {}),
  };
};

// An account's grants as the Service lists them; none when it lists none.
export const normalizeUserGrants = (user) => {
  const grants = isObject(user?.grants) ? user.grants : {};
  const list = (value, withExpiry) => (Array.isArray(value) ? value.map((item) => entryOf(item, withExpiry)).filter(Boolean) : []);
  return { added: list(grants.added, true), removed: list(grants.removed, false) };
};

export const emptyGrants = () => ({ added: [], removed: [] });
export const hasGrants = (grants) => Boolean(grants && (grants.added.length || grants.removed.length));

// role ∪ added − removed.
export const effectivePermissions = (rolePermissions = [], grants = emptyGrants()) => {
  const result = new Set(rolePermissions);
  grants.added.forEach((item) => result.add(item.permission));
  grants.removed.forEach((item) => result.delete(item.permission));
  return [...result].sort();
};

// What the account holds that neither its role nor its grants explain, and
// what they give that it lacks (B-56: privileges added outside this screen).
// The Service's role_permissions on the user, when sent, is the base.
export const permissionDrift = (user, rolePermissions) => {
  if (Array.isArray(user?.role_permissions)) rolePermissions = user.role_permissions;
  if (!rolePermissions) return { extra: [], missing: [] };
  const expected = new Set(effectivePermissions(rolePermissions, normalizeUserGrants(user)));
  const held = new Set(user?.permissions || []);
  return {
    extra: [...held].filter((key) => !expected.has(key)).sort(),
    missing: [...expected].filter((key) => !held.has(key)).sort(),
  };
};

// Why a privilege cannot be given or taken by this actor, or '' when it can.
export const grantLock = (permission, { policy, actorPermissions = [], self = false }) => {
  if (!policy) return 'The Service does not allow privileges by hand.';
  if (self) return 'You cannot change your own privileges.';
  if (policy.roleOnly.includes(permission)) return 'Comes with a role only.';
  if (!policy.grantable.includes(permission)) return 'The Service does not allow it by hand.';
  if (!actorPermissions.includes(permission)) return 'Your account does not hold it, so it cannot give or take it.';
  return '';
};

// The privileges an actor may add (not in the role, not added yet) and take
// away (in the role, not taken yet).
export const grantChoices = ({ policy, rolePermissions = [], grants, actorPermissions = [], self = false, catalog = [] }) => {
  const added = new Set(grants.added.map((item) => item.permission));
  const removed = new Set(grants.removed.map((item) => item.permission));
  const role = new Set(rolePermissions);
  const open = (key) => !grantLock(key, { policy, actorPermissions, self });
  const known = [...new Set([...catalog, ...(policy?.grantable || [])])];
  return {
    addable: known.filter((key) => !role.has(key) && !added.has(key) && open(key)).sort(),
    removable: [...role].filter((key) => !removed.has(key) && open(key)).sort(),
  };
};

// Added privileges whose requirements the account would not hold.
export const unmetRequirements = (policy, effective, grants) => {
  if (!policy) return [];
  const held = new Set(effective);
  return grants.added
    .map(({ permission }) => ({ permission, needs: (policy.requires[permission] || []).filter((key) => !held.has(key)) }))
    .filter((item) => item.needs.length);
};

// What is wrong with the grants as typed, or ''. New entries need a reason;
// an expiry is a date after today and within max_days.
export const grantsProblem = (policy, grants, savedGrants = emptyGrants(), now = new Date()) => {
  if (!policy) return '';
  const saved = new Set([...savedGrants.added, ...savedGrants.removed].map((item) => `${item.permission}|${item.reason}`));
  const { min, max } = policy.reason;
  for (const item of [...grants.added, ...grants.removed]) {
    if (saved.has(`${item.permission}|${item.reason}`)) continue;
    const length = item.reason.trim().length;
    if (length < min) return `${item.permission}: give a reason of at least ${min} characters.`;
    if (length > max) return `${item.permission}: the reason is longer than ${max} characters.`;
  }
  const today = utcToday(now);
  const savedEnds = new Map(savedGrants.added.map((item) => [item.permission, (item.expiresAt || '').slice(0, 10)]));
  for (const item of grants.added) {
    if (!item.expiresAt) continue;
    const day = item.expiresAt.slice(0, 10);
    // A recorded end date is not judged again (it may be near now).
    if (savedEnds.get(item.permission) === day) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) return `${item.permission}: the end date is not a date.`;
    if (day <= today) return `${item.permission}: the end date must be tomorrow (UTC) or later.`;
    if (policy.maxDays && day > addDays(today, policy.maxDays)) return `${item.permission}: the end date is more than ${policy.maxDays} days away.`;
  }
  return '';
};

// The latest date an addition may run to (yyyy-mm-dd), or ''.
export const latestExpiry = (policy, now = new Date()) => (policy?.maxDays ? addDays(utcToday(now), policy.maxDays) : '');

const sameEntries = (left, right, withExpiry) => left.length === right.length && left.every((item) => right.some((other) => (
  other.permission === item.permission && other.reason === item.reason && (!withExpiry || (other.expiresAt || '') === (item.expiresAt || ''))
)));
export const sameGrants = (left, right) => sameEntries(left.added, right.added, true) && sameEntries(left.removed, right.removed, false);

// The body's grants: the whole set, as the Service takes it.
export const grantsPayload = (grants) => ({
  added: grants.added.map((item) => ({ permission: item.permission, reason: item.reason.trim(), expires_at: item.expiresAt ? item.expiresAt.slice(0, 10) : null })),
  removed: grants.removed.map((item) => ({ permission: item.permission, reason: item.reason.trim() })),
});

// "+ batch:upload · − alerts:feedback".
export const grantsSummary = (grants) => [
  ...grants.added.map((item) => `+ ${item.permission}`),
  ...grants.removed.map((item) => `− ${item.permission}`),
].join(' · ');

// GET /auth/admin/users/:id/grants/history -> [{ at, by, action, permission, reason }].
const ACTIONS = { added: 'Added', removed: 'Taken away', restored: 'Given back', withdrawn: 'Withdrawn', expired: 'Ended (date reached)', dropped_on_role_change: 'Dropped on a role change', changed: 'Changed' };
export const normalizeGrantHistory = (data) => {
  const source = isObject(data?.results) ? data.results : data;
  const list = Array.isArray(source) ? source : Array.isArray(source?.history) ? source.history : [];
  return list.slice(0, 200).map((item) => (isObject(item) && typeof item.permission === 'string' ? {
    at: text(item.at, 40),
    by: text(item.by, 120),
    action: ACTIONS[item.action] || text(item.action, 40),
    permission: item.permission.slice(0, 80),
    reason: text(item.reason, 1000),
    expiresAt: text(item.expires_at, 40),
  } : null)).filter(Boolean);
};
