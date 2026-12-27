// The Service's rules for users (GET /auth/admin/user-rules, B-33):
//   { results: { roles: { assignable: [...], permissions: { analyst: [...] } } } }
// Read tolerantly; what cannot be read is null (never guessed):
//   { roles: { permissions: { analyst: [...] } } }
//   { roles: [{ role | name, permissions: [...] }] } or { roles: { analyst: { permissions: [...] } } }
import { getServiceRefusalMessage, getSharedApiErrorMessage } from '../../../services/apiErrors.js';

// A failed read, in the app's refusal wording, else a plain fallback: never
// the raw error text (2026-12-25).
export const readFailureText = (failure, fallback) => getServiceRefusalMessage(failure) || getSharedApiErrorMessage(failure, fallback);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const keysOf = (value) => (Array.isArray(value) ? value.map((item) => (typeof item === 'string' ? item : item?.key)).filter((item) => typeof item === 'string' && item) : null);

// -> { permissions: { role: [permission] } | null, assignable: [role] | null }
export const normalizeUserRules = (data) => {
  const source = isObject(data?.results) ? data.results : data;
  const roles = source?.roles;
  let entries = [];
  if (isObject(roles?.permissions)) entries = Object.entries(roles.permissions).map(([role, list]) => [role, keysOf(list)]);
  else if (Array.isArray(roles)) entries = roles.map((item) => [item?.role ?? item?.name, keysOf(item?.permissions)]);
  else if (isObject(roles)) entries = Object.entries(roles).map(([role, item]) => [role, keysOf(item?.permissions ?? item)]);
  const known = entries.filter(([role, list]) => typeof role === 'string' && role && list);
  const assignable = keysOf(roles?.assignable);
  return { permissions: known.length ? Object.fromEntries(known) : null, assignable: assignable?.length ? assignable : null };
};

// Usernames, as the Service takes them (service-response-2026-11-25.md and
// round 2: `^[A-Za-z0-9_.@:-]{3,120}$`, unique ignoring case; parent users
// are `parent:<SSO subject>`, B-53, hence the colon). The input filter, the
// check and every hint follow this one rule (2026-12-25), worded as the
// Service's `invalid_username` refusal is.
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 120;
export const USERNAME_CHARACTERS = 'letters, digits, or . _ @ : -';
export const USERNAME_RULE = `${USERNAME_MIN} to ${USERNAME_MAX} ${USERNAME_CHARACTERS}`;
const USERNAME_UNSAFE = /[^A-Za-z0-9_.@:-]/g;
// Typed characters outside the rule are dropped as typed.
export const sanitizeUsername = (value = '') => String(value ?? '').replace(USERNAME_UNSAFE, '').slice(0, USERNAME_MAX);
// -> '' when the Service would take it, else what is wrong.
export const usernameProblem = (value = '') => {
  const raw = String(value ?? '').trim();
  if (!raw) return 'Username is required.';
  if (sanitizeUsername(raw) !== raw) return `Username: ${USERNAME_RULE}.`;
  if (raw.length < USERNAME_MIN) return `Username must be at least ${USERNAME_MIN} characters.`;
  return '';
};
