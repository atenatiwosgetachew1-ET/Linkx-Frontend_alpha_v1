// Single sign-on through the parent, with PKCE (Service, "B-53 is built",
// 2026-11-27): POST /auth/exchange takes exactly { code, code_verifier,
// redirect_uri }. This page makes the verifier and the state when it sends
// the user to the parent's authorize page; the state is checked here, in the
// browser, and never sent to the Service. Both are kept for this tab only
// (sessionStorage), for 10 minutes, and used once.
// Starting the sign-in needs the parent's authorize address and client id
// (asked of the Service, frontend reply to "B-53 is built"); until they are
// configured nothing starts it, and a code arriving without a flow started
// here is refused.

const KEY = 'linkx_sso_flow';
export const SSO_FLOW_MS = 10 * 60 * 1000;

const base64Url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const randomText = (size = 32) => base64Url(crypto.getRandomValues(new Uint8Array(size)));

const read = () => {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    return kept && typeof kept === 'object' ? kept : null;
  } catch {
    return null;
  }
};
const drop = () => {
  try { sessionStorage.removeItem(KEY); } catch { /* not kept */ }
};

// The S256 challenge of a verifier.
export const challengeOf = async (verifier) => base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));

// -> the parent's authorize address to send the user to.
export const beginSsoSignIn = async ({ authorizeUrl, clientId, redirectUri, scope = '' }, now = Date.now()) => {
  const verifier = randomText(32); // 43 characters (the Service takes 32 to 256)
  const state = randomText(16);
  sessionStorage.setItem(KEY, JSON.stringify({ verifier, state, redirectUri, at: now }));
  const url = new URL(authorizeUrl);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', await challengeOf(verifier));
  url.searchParams.set('code_challenge_method', 'S256');
  if (scope) url.searchParams.set('scope', scope);
  return url.toString();
};

// A sign-in started here and not finished yet.
export const hasSsoFlow = (now = Date.now()) => {
  const kept = read();
  return Boolean(kept && now - Number(kept.at) <= SSO_FLOW_MS);
};

// The flow the parent returned to, once: { verifier, redirectUri } when the
// state matches and it is fresh, else null. Taken away either way.
export const takeSsoFlow = (state, now = Date.now()) => {
  const kept = read();
  drop();
  if (!kept || !state || kept.state !== state || now - Number(kept.at) > SSO_FLOW_MS) return null;
  if (typeof kept.verifier !== 'string' || typeof kept.redirectUri !== 'string') return null;
  return { verifier: kept.verifier, redirectUri: kept.redirectUri };
};
