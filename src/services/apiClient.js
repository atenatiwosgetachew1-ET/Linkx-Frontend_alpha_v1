// Central API client. Ported from the production client (src/api/client.js):
// bearer auth, JSON/FormData bodies, control-char sanitising and status hooks
// (401/403/413/423/429 + security-policy rejections). Feature services call
// the returned `apiFetch` instead of assembling fetch() calls themselves.

import { parseJsonExact } from '../shared/numbers/values.js';

export class ApiError extends Error {
  constructor(message, { status, data } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const joinUrl = (baseUrl, path) => {
  if (/^https?:\/\//i.test(path)) return path;
  return `${String(baseUrl || '').replace(/\/$/, '')}/${String(path || '').replace(/^\//, '')}`;
};

const sanitizeJsonPayload = (value) => {
  // eslint-disable-next-line no-control-regex
  if (typeof value === 'string') return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  if (Array.isArray(value)) return value.map(sanitizeJsonPayload);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizeJsonPayload(item)]));
  }
  return value;
};

const parseResponse = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return parseJsonExact(text);
  } catch {
    return text;
  }
};

const isPlainObjectBody = (body) => (
  body &&
  typeof body === 'object' &&
  !(body instanceof FormData) &&
  !(body instanceof Blob) &&
  !(body instanceof ArrayBuffer) &&
  !(body instanceof URLSearchParams)
);

export const createApiClient = ({
  baseUrl,
  getToken,
  // Optional: resolves to the token once there is one (or '' after a while).
  // A request made before the sign-in arrives waits for it instead of going
  // out without one and being refused (owner's check 2026-12-04).
  awaitToken,
  onUnauthorized,
  onForbidden,
  onLocked,
  onRateLimited,
  onSecurityPolicyBlocked,
  onPayloadTooLarge,
  onSessionEnded,
} = {}) => async function apiFetch(path, options = {}) {
  const {
    responseType,
    suppressUnauthorizedHandler,
    suppressForbiddenHandler,
    suppressLockedHandler,
    suppressRateLimitedHandler,
    suppressSecurityPolicyHandler,
    suppressPayloadTooLargeHandler,
    ...fetchOptions
  } = options;
  const headers = new Headers(fetchOptions.headers || {});
  let token = typeof getToken === 'function' ? getToken() : null;
  if (!token && typeof awaitToken === 'function') token = await awaitToken();
  const plainBody = isPlainObjectBody(fetchOptions.body);

  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  if (plainBody) headers.set('Content-Type', 'application/json');

  // String bodies (already JSON.stringify'd by a caller) are sanitised too.
  let body = fetchOptions.body;
  if (plainBody) body = JSON.stringify(sanitizeJsonPayload(body));

  let response;
  try {
    response = await fetch(joinUrl(baseUrl, path), { ...fetchOptions, headers, body });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    // Network failure ("Failed to fetch"): one fixed, user-safe message.
    throw new ApiError('The server could not be reached. Check the connection and try again.', { status: 0, data: null });
  }
  const data = response.ok && responseType === 'blob' ? await response.blob() : await parseResponse(response);
  if (data && typeof data === 'object' && !(data instanceof Blob)) {
    Object.defineProperty(data, '__httpStatus', { value: response.status, enumerable: false });
  }

  if (response.ok) return data;

  const retryAfter = Number(data?.retry_after ?? response.headers.get('Retry-After') ?? 0) || 0;
  const requestMeta = {
    path: String(path || ''),
    method: String(fetchOptions.method || 'GET').toUpperCase(),
    status: response.status,
    // The token this request carried ('' for none): an answer to an older
    // token, or to none, says nothing about the sign-in held now.
    sentToken: token || '',
  };

  // A refusal with a `code` (session_limit, not_assignee, task_expired…) is
  // the caller's to explain; the generic "Not allowed" / "Slow down" notices
  // are for the rest.
  const coded = Boolean(data && typeof data === 'object' && (data.code || data.message === 'session_limit'));
  if (response.status === 401 && !suppressUnauthorizedHandler) onUnauthorized?.(data, requestMeta);
  if (response.status === 403 && !suppressForbiddenHandler && !coded) onForbidden?.(data, requestMeta);
  // A caller that says the refusal itself still lets the session check for
  // a dead sign-in (B-54: a dead token can be answered 403), quietly: no
  // general notice (reports-C gap 5, 2026-12-25).
  else if (response.status === 403) onForbidden?.(data, { ...requestMeta, quiet: true });
  if (response.status === 400 && data?.message === 'Connection rejected by security policy.' && !suppressSecurityPolicyHandler) {
    onSecurityPolicyBlocked?.(data, requestMeta);
  }
  if (response.status === 423 && !suppressLockedHandler) onLocked?.(data, requestMeta);
  // The main session ended for good at the Service (B-54 E7): /init follows.
  if (response.status === 409 && data?.code === 'session_ended') onSessionEnded?.(data, requestMeta);
  if (response.status === 429 && !suppressRateLimitedHandler && !coded) {
    onRateLimited?.({ ...(data && typeof data === 'object' ? data : {}), retry_after: retryAfter }, requestMeta);
  }
  if (response.status === 413 && !suppressPayloadTooLargeHandler) onPayloadTooLarge?.(data, requestMeta);

  const message = response.status === 429 && !coded
    ? `Too many requests. Retry after ${retryAfter || 'a few'} seconds.`
    // Non-JSON bodies (proxy/HTML error pages, stack traces) are never shown.
    : (data && typeof data === 'object' ? data.message || data.error : '') || `Request failed with status ${response.status}.`;
  throw new ApiError(message, {
    status: response.status,
    data: data && typeof data === 'object' ? { ...data, retry_after: retryAfter } : data,
  });
};

// Shared success check used by the production app (isSuccessResponse).
// A refusal answered as HTTP 200 also carries `results` (the reason): what it
// says of itself comes first (production took it as success).
const FAILED = new Set(['failed', 'failed!', 'failure', 'error', 'error!']);
export const isSuccessResponse = (data) => {
  const message = String(data?.message || '').trim().toLowerCase();
  if (FAILED.has(message) || FAILED.has(String(data?.status || '').trim().toLowerCase()) || data?.success === false) return false;
  return message === 'success' ||
    message === 'success!' ||
    data?.status === 'success' ||
    data?.success === true ||
    (Boolean(data?.results) && !data?.error);
};
