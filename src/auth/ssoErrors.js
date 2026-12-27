import { getServiceRefusalMessage } from '../services/apiErrors.js';

// What the sign-in page says when single sign-on fails: the app's own words
// for a refusal it knows, never the Service's raw text or an HTTP status
// (owner, 2026-12-26).
export const ssoFailureText = (err) => {
  if (err?.status === 503 && err?.data?.code === 'parent_oauth_disabled') return 'Single sign-on is not switched on in the Service yet.';
  const refusal = getServiceRefusalMessage(err);
  if (refusal) return refusal;
  if ([400, 401, 403].includes(Number(err?.status))) return 'Single sign-on was refused. Sign in again.';
  return 'Single sign-on failed. Try again, or sign in with your username and password.';
};
