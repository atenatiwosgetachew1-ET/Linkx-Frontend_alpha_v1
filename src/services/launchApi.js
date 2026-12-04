// Opening a record from the parent (B-53, Service answer 2026-11-27): the
// parent's server asks the Service for a ticket and opens LinkX at
// `#launch=<ticket>`. The ticket is a pointer, not a sign-in: once the user
// is signed in the usual way, the page redeems it with the user's own token,
// and what it opens is decided by that user's permissions.
//   POST /auth/launch/redeem { ticket, client }   (Authorization: the user's)
//     200 { target: { kind: "evidence", id, trace_id, external_reference_id, tab } }
//     200 { target: null, target_refused: "not_available" }   (used up)
//     400 launch_ticket_invalid (unknown, used or expired alike)
//     403 launch_wrong_user (not used up: sign in as the right user, redeem again;
//         invalid after 5 such refusals)
//     401 no valid token; 429 more than 20 a minute from one address (with
//     Retry-After); 423 session_locked while the workspace is locked.
//   As built (86f7504): 423 and 429 do not use the ticket up; any answer that
//   used it (target: null included) makes it launch_ticket_invalid after.
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const text = (value, max = 200) => (typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, max) : '');
const KINDS = new Set(['evidence']);

// The record the Service confirmed, or null (none, or a kind this page does not open).
export const readLaunchTarget = (value) => {
  if (!isObject(value) || !KINDS.has(value.kind)) return null;
  const id = text(value.id, 120);
  const traceId = text(value.trace_id, 200);
  if (!id || !traceId) return null;
  return { kind: value.kind, id, traceId, externalReferenceId: text(value.external_reference_id, 200) };
};

// -> { target, refused } ; rejects with the Service's error ({ status, data: { code } }).
export const redeemLaunchTicket = async (apiFetch, ticket) => {
  const data = await apiFetch('/auth/launch/redeem', {
    method: 'POST',
    body: { ticket, client: 'linkx_frontend' },
    suppressForbiddenHandler: true,
  });
  const body = [data?.results, data].find((item) => isObject(item) && ('target' in item || 'target_refused' in item)) || {};
  return { target: readLaunchTarget(body.target), refused: body.target_refused === 'not_available' };
};

// Signed in as someone else than the ticket was made for: kept, to redeem
// again once signed in as the right user.
export const isWrongLaunchUser = (error) => Number(error?.status) === 403 && error?.data?.code === 'launch_wrong_user';

// Refused for now, not used up: kept, to redeem again (Try again).
export const isLaunchTicketKept = (error) => [423, 429].includes(Number(error?.status));

// What the person is told when a ticket could not be used.
export const launchFailureMessage = (error) => {
  const status = Number(error?.status);
  const code = error?.data?.code;
  if ([404, 405, 501].includes(status) && !code) return 'Opening from the parent is not available yet.';
  if (isWrongLaunchUser(error)) return 'This link was made for another user. Sign out, sign in as that user, and it opens.';
  if (code === 'launch_ticket_invalid') return 'This link has expired. Open it again from where you came.';
  if (status === 423) return 'The workspace is locked. Unlock it, then Try again.';
  if (status === 429) return 'Too many attempts. Wait a moment, then Try again.';
  return 'The link could not be opened. Open it again from where you came.';
};
