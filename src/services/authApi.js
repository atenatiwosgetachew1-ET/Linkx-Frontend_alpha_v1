import { readClientId } from './sessionApi.js';

const trimBaseUrl = (apiUrl = '') => String(apiUrl || '').replace(/\/$/, '');

const parseJsonResponse = async (response) => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const normalizeAuthUser = (value) => {
  if (!value || typeof value !== 'object') return null;
  const actorType = value.actor_type || value.actorType || (value.client_id ? 'service' : 'user');
  return {
    ...value,
    actor_type: actorType,
    roles: Array.isArray(value.roles) ? value.roles : [],
    permissions: Array.isArray(value.permissions) ? value.permissions : [],
  };
};

export const parseAuthResponse = (data, fallbackToken = null) => {
  const directUser = data?.username || data?.client_id || data?.permissions || data?.roles ? data : null;
  const user = normalizeAuthUser(
    data?.actor ||
    data?.user ||
    data?.payload?.actor ||
    data?.payload?.user ||
    data?.results?.actor ||
    data?.results?.user ||
    data?.results ||
    directUser
  );
  const token = data?.token || data?.access_token || data?.payload?.token || fallbackToken;
  // Beside the actor, in /auth/me only (C10): null = every domain.
  const beside = [data, data?.results, data?.payload].find((item) => Array.isArray(item?.allowed_domains));
  if (user) user.allowed_domains = beside && beside.domain_access_enforced !== false ? beside.allowed_domains.filter((item) => typeof item === 'string').map((item) => item.toLowerCase()) : null;
  return { user, token };
};

export const authRequest = async (apiUrl, path, options = {}) => {
  const response = await fetch(`${trimBaseUrl(apiUrl)}${path}`, options);
  const data = await parseJsonResponse(response);

  if (!response.ok) {
    const message = data?.message || data?.error || (typeof data === 'string' ? data : '') || `Auth request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

// The refresh cookie (B-69, Service answer 2026-12-04): a sign-in that says
// it comes from the browser build gets an HttpOnly cookie the page cannot
// read, and later tokens come from that cookie. Off until the owner deploys
// the Service and sets VITE_REFRESH_COOKIE=true.
const cookieOptions = (cookie, headers = {}) => (cookie
  ? { headers: { ...headers, 'X-Linkx-Client': 'web', 'X-Linkx-Client-Id': readClientId() }, credentials: 'include' }
  : { headers });

export const loginWithPassword = async (apiUrl, username, password, { cookie = false } = {}) => {
  const data = await authRequest(apiUrl, '/auth/login', {
    method: 'POST',
    ...cookieOptions(cookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ username, password }),
  });
  return parseAuthResponse(data);
};

// Single sign-on (Service, "B-53 is built"): exactly { code, code_verifier,
// redirect_uri }; any other key is refused. The state is checked by the page
// (auth/ssoPkce.js) and not sent. 503 parent_oauth_disabled until the Service
// switches single sign-on on.
export const exchangeSsoCodeForAuth = async (apiUrl, { code, codeVerifier, redirectUri }, { cookie = false } = {}) => {
  const data = await authRequest(apiUrl, '/auth/exchange', {
    method: 'POST',
    ...cookieOptions(cookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ code, code_verifier: codeVerifier, redirect_uri: redirectUri }),
  });
  return parseAuthResponse(data);
};

export const verifyAuthToken = async (apiUrl, token) => {
  const data = await authRequest(apiUrl, '/auth/verify', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseAuthResponse(data, token);
};

export const fetchCurrentActor = async (apiUrl, token) => {
  const data = await authRequest(apiUrl, '/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseAuthResponse(data, token);
};

// A token that is still valid, renewed (B-54 E9): { token, expires_in,
// sign_in_ends_at, actor }. 401 with a code for one that expired or was
// revoked, and `reauth_required` 12 hours after the person signed in.
export const refreshAuthToken = async (apiUrl, token) => {
  const data = await authRequest(apiUrl, '/auth/refresh', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  return parseAuthResponse(data);
};

// Dev/unattended sign-in: the backend issues a token for its default actor
// (same endpoint the main Linkx app uses when it has no stored token).
export const fetchAutoLoginAuth = async (apiUrl, { cookie = false } = {}) => {
  // With the cookie: POST, so the browser sends its Origin (it sends none on
  // a same-origin GET, and the Service sets the cookie only for an allowed
  // Origin; live check 2026-12-04). The Service takes both methods.
  const data = await authRequest(apiUrl, '/auth/auto-login', cookie ? { method: 'POST', ...cookieOptions(true) } : { method: 'GET' });
  return parseAuthResponse(data);
};

const REFRESH_RACE_RETRY_MS = 300;

// A new token from the refresh cookie (B-69): no Authorization header. The
// Service rotates the cookie each time. `refresh_raced` (two tabs at once)
// is retried once: the browser already holds the new value. 401 with a code
// (`refresh_missing`, `refresh_revoked`, `reauth_required`, ...) when there
// is no usable sign-in behind it.
export const refreshWithCookie = async (apiUrl) => {
  const send = () => authRequest(apiUrl, '/auth/refresh', {
    method: 'POST',
    ...cookieOptions(true, { 'Content-Type': 'application/json' }),
    body: '{}',
  });
  try {
    return parseAuthResponse(await send());
  } catch (error) {
    if (Number(error?.status) !== 409 || error?.data?.code !== 'refresh_raced') throw error;
    await new Promise((resolve) => { setTimeout(resolve, REFRESH_RACE_RETRY_MS); });
    return parseAuthResponse(await send());
  }
};
