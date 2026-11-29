// How long a sign-in token still holds, measured on this computer's clock.
//
// The Service answers a token that is missing, unreadable or past its time as
// a permission-less default actor (HTTP 200), not with 401, and its /init then
// hands out a new session (live test, 2026-11-29). So the page must know by
// itself when its token has ended: a request sent with a dead token is not
// refused, it is answered for someone else.
//
// `exp` is on the Service's clock. Read against a browser clock that runs
// ahead or behind, it ends the sign-in too early or renews it too late. The
// token's own length (`exp - iat`) is counted from the moment the page
// received it instead; that moment is kept with the token.

const DEADLINE_KEY = 'linkx_auth_token_until';

export const readTokenClaims = (jwt) => {
  try {
    const part = String(jwt || '').split('.')[1];
    if (!part) return null;
    const claims = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')));
    return claims && typeof claims === 'object' ? claims : null;
  } catch {
    return null;
  }
};

// The JWT `exp` claim (ms since epoch, Service clock); 0 when unreadable.
export const readTokenExpiry = (jwt) => {
  const exp = Number(readTokenClaims(jwt)?.exp);
  return Number.isFinite(exp) && exp > 0 ? exp * 1000 : 0;
};

// Who the token is for ('' when unreadable): a renewed token keeps it.
export const readTokenSubject = (jwt) => {
  const claims = readTokenClaims(jwt);
  const subject = claims?.sub ?? claims?.username ?? claims?.name ?? '';
  return typeof subject === 'string' || typeof subject === 'number' ? String(subject) : '';
};

const fingerprint = (jwt) => String(jwt || '').slice(-24);

const readDeadline = () => {
  try {
    const value = JSON.parse(localStorage.getItem(DEADLINE_KEY) || 'null');
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
};

// A token just received from the Service: its length counts from now.
export const noteTokenReceived = (jwt) => {
  const claims = readTokenClaims(jwt);
  const exp = Number(claims?.exp);
  const iat = Number(claims?.iat);
  try {
    if (!Number.isFinite(exp) || !Number.isFinite(iat) || exp <= iat) {
      localStorage.removeItem(DEADLINE_KEY);
      return;
    }
    localStorage.setItem(DEADLINE_KEY, JSON.stringify({ token: fingerprint(jwt), until: Date.now() + (exp - iat) * 1000 }));
  } catch { /* stores nothing: the token's own `exp` is read instead */ }
};

export const forgetTokenDeadline = () => {
  try {
    localStorage.removeItem(DEADLINE_KEY);
  } catch { /* nothing kept */ }
};

// When the token ends, on this computer's clock (ms since epoch). Falls back
// to the token's `exp` for a token whose arrival was not noted; 0 = unknown.
export const tokenDeadline = (jwt) => {
  if (!jwt) return 0;
  const kept = readDeadline();
  if (kept && kept.token === fingerprint(jwt) && Number.isFinite(kept.until) && kept.until > 0) return kept.until;
  return readTokenExpiry(jwt);
};

// Past its time, as far as this page can tell. Unknown is "not ended".
export const isTokenEnded = (jwt, now = Date.now()) => {
  const until = tokenDeadline(jwt);
  return until > 0 && now >= until;
};
