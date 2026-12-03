import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthContext } from "./authContext.js";
import {
  exchangeSsoCodeForAuth,
  fetchAutoLoginAuth,
  fetchCurrentActor,
  loginWithPassword,
  refreshAuthToken,
  normalizeAuthUser,
  verifyAuthToken,
} from "../services/authApi.js";
import { takeLaunchTicket } from "./launchTicket.js";
import { hasSsoFlow, takeSsoFlow } from "./ssoPkce.js";
import { forgetTokenDeadline, isTokenEnded, noteTokenReceived, tokenDeadline } from "./tokenLifetime.js";
import { createLogger } from '../shared/logger.js';

const log = createLogger('auth');

const AUTH_TOKEN_KEY = "linkx_auth_token";
const SESSION_STORAGE_KEY = "session";
// How the stored token was got: 'auto' (auto-login), 'password' or 'sso'.
// Only an auto-login token is renewed by auto-login: renewing any other one
// that way would turn a person's own sign-in (a superuser's, round 4) into the
// default account without a word.
const AUTH_METHOD_KEY = "linkx_auth_method";
// With auto-login on: the sign-in page was asked for (signed out, or a
// person's own sign-in ended). Kept for the tab, so a reload stays there.
const SIGN_IN_KEY = "linkx_sign_in_requested";

const readStorage = (storage, key) => {
  try {
    return storage.getItem(key) || "";
  } catch {
    return "";
  }
};
const writeStorage = (storage, key, value) => {
  try {
    if (value) storage.setItem(key, value);
    else storage.removeItem(key);
  } catch {
    // Storage blocked: it holds for this page only.
  }
};

const readStoredToken = () => (
  localStorage.getItem(AUTH_TOKEN_KEY) || sessionStorage.getItem(AUTH_TOKEN_KEY) || ""
);

const clearClientSessionState = () => {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(SESSION_STORAGE_KEY);
  writeStorage(localStorage, AUTH_METHOD_KEY, "");
  forgetTokenDeadline();
};

// Only the token: the main session id stays, so the sign-in that follows
// resumes the same session (its configuration, Source windows and logins)
// instead of asking the Service for a new one.
const clearStoredToken = () => {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_TOKEN_KEY);
  forgetTokenDeadline();
};

const TOKEN_RENEW_LEAD_MS = 2 * 60 * 1000;

// The Service's own "this token is not accepted". Anything else (no answer, a
// 5xx, a 429) says nothing about the sign-in.
const isSignInRefused = (error) => [401, 403].includes(Number(error?.status));

const SSO_CODE_PARAM = "sso_code";
const SSO_STATE_PARAM = "sso_state";

const normalizeAllowedOrigins = (origins = []) => (
  Array.isArray(origins) ? origins : String(origins || "").split(",")
).map((origin) => String(origin || "").trim()).filter(Boolean);

const isTrustedSsoOrigin = (event, allowedOrigins = []) => {
  const origin = String(event?.origin || "");
  return origin && (origin === window.location.origin || allowedOrigins.includes(origin));
};

// The parent's authorize page returns `code` and `state`; a plain `code` is
// read only while a sign-in started here is pending.
const readSsoParams = () => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get(SSO_CODE_PARAM) || (hasSsoFlow() ? params.get("code") || "" : "");
  const state = params.get(SSO_STATE_PARAM) || params.get("state") || "";
  return { code, state };
};

const clearSsoParams = () => {
  const url = new URL(window.location.href);
  url.searchParams.delete(SSO_CODE_PARAM);
  url.searchParams.delete(SSO_STATE_PARAM);
  url.searchParams.delete("code");
  url.searchParams.delete("state");
  url.searchParams.delete("sso_error");
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
};

export function AuthProvider({ apiUrl, allowedSsoOrigins = [], autoLogin = false, children }) {
  // Opened from the parent (`#launch=<ticket>`, B-53): taken from the address
  // before anything else runs, and kept for the tab until the signed-in
  // user's session redeems it (the workspace, launchTicket.js). It signs no
  // one in (Service answer to B-53 §1).
  const launchTakenRef = useRef(false);
  if (!launchTakenRef.current) {
    launchTakenRef.current = true;
    takeLaunchTicket();
  }
  // A link opened in this tab while it is already open (only the # changes,
  // the page does not reload): taken too, redeemed once signed in.
  useEffect(() => {
    const onHash = () => { takeLaunchTicket(); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSsoAuthenticating, setIsSsoAuthenticating] = useState(false);
  const [ssoError, setSsoError] = useState("");
  const [authMethod, setAuthMethod] = useState(() => readStorage(localStorage, AUTH_METHOD_KEY) || (autoLogin ? "auto" : "password"));
  const [signInRequested, setSignInRequested] = useState(() => autoLogin && readStorage(sessionStorage, SIGN_IN_KEY) === "1");
  const requestSignIn = useCallback((value) => {
    writeStorage(sessionStorage, SIGN_IN_KEY, value ? "1" : "");
    setSignInRequested(value);
  }, []);

  const trustedSsoOrigins = useMemo(() => normalizeAllowedOrigins(allowedSsoOrigins), [allowedSsoOrigins]);

  const applyAuth = useCallback((nextToken, nextUser, method) => {
    const normalizedUser = normalizeAuthUser(nextUser);
    if (!nextToken || !normalizedUser) {
      clearClientSessionState();
      setToken("");
      setUser(null);
      return;
    }

    // A token not held before was just issued: its length counts from now
    // (auth/tokenLifetime.js).
    if (nextToken !== readStoredToken()) noteTokenReceived(nextToken);
    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    if (method) {
      writeStorage(localStorage, AUTH_METHOD_KEY, method);
      setAuthMethod(method);
    }
    setToken(nextToken);
    setUser(normalizedUser);
    setSsoError("");
  }, []);

  // Every end of a sign-in. With auto-login on it lands on the sign-in page
  // (sign in as another user, or continue with the default account), never
  // straight back into the default account.
  // Counts the sign-outs: a renewal asked for before one must not sign the
  // default account back in after it.
  const signOutsRef = useRef(0);
  const logout = useCallback(() => {
    signOutsRef.current += 1;
    clearClientSessionState();
    if (autoLogin) requestSignIn(true);
    setToken("");
    setUser(null);
  }, [autoLogin, requestSignIn]);

  // The token ended while the workspace is open (the Service answers a dead
  // token as a permission-less default actor, never 401; tokenLifetime.js).
  // The auto-login account is renewed where it stands, so the workspace and
  // its session stay; a person's own sign-in ends.
  const renewingRef = useRef(null);
  const signInEnded = useCallback(() => {
    if (!(autoLogin && authMethod === "auto")) {
      logout();
      return Promise.resolve();
    }
    if (!renewingRef.current) {
      const signOuts = signOutsRef.current;
      renewingRef.current = fetchAutoLoginAuth(apiUrl)
        .then((auth) => { if (signOutsRef.current === signOuts) applyAuth(auth.token, auth.user, "auto"); })
        .catch((err) => { log.warn('Auto-login renewal failed', { status: err?.status, message: err?.message }); })
        .finally(() => { renewingRef.current = null; });
    }
    return renewingRef.current;
  }, [apiUrl, applyAuth, autoLogin, authMethod, logout]);

  // With auto-login on: leave the sign-in page for the default account.
  const continueWithDefault = useCallback(() => {
    requestSignIn(false);
  }, [requestSignIn]);

  const login = useCallback(async (username, password) => {
    const auth = await loginWithPassword(apiUrl, username, password);
    applyAuth(auth.token, auth.user, "password");
    if (auth.token && auth.user) requestSignIn(false);
    return auth.user;
  }, [apiUrl, applyAuth, requestSignIn]);

  const exchangeSsoCode = useCallback(async (code, state = "") => {
    const cleanCode = String(code || "").trim();
    const cleanState = String(state || "").trim();
    if (!cleanCode) return null;

    // Only a sign-in this tab started, with its state (PKCE, auth/ssoPkce.js).
    const flow = takeSsoFlow(cleanState);
    if (!flow) {
      const error = new Error("Single sign-on could not be checked. Sign in again.");
      setSsoError(error.message);
      throw error;
    }
    setIsSsoAuthenticating(true);
    setSsoError("");
    try {
      const auth = await exchangeSsoCodeForAuth(apiUrl, {
        code: cleanCode,
        codeVerifier: flow.verifier,
        redirectUri: flow.redirectUri,
      });
      applyAuth(auth.token, auth.user, "sso");
      if (auth.token && auth.user) requestSignIn(false);
      return auth.user;
    } catch (err) {
      setSsoError(err?.status === 503 && err?.data?.code === "parent_oauth_disabled"
        ? "Single sign-on is not switched on in the Service yet."
        : err?.message || "Single sign-on failed.");
      throw err;
    } finally {
      setIsSsoAuthenticating(false);
    }
  }, [apiUrl, applyAuth, requestSignIn]);

  const verifyToken = useCallback(async (incomingToken) => {
    const candidateToken = incomingToken || token;
    if (!candidateToken) return null;

    const auth = await verifyAuthToken(apiUrl, candidateToken);
    applyAuth(auth.token, auth.user);
    return auth.user;
  }, [apiUrl, applyAuth, token]);

  useEffect(() => {
    let cancelled = false;

    const restoreAuth = async () => {
      const sso = readSsoParams();
      if (sso.code) {
        try {
          await exchangeSsoCode(sso.code, sso.state);
        } catch {
          if (!cancelled) logout();
        } finally {
          clearSsoParams();
          if (!cancelled) setIsAuthReady(true);
        }
        return;
      }

      if (!token) {
        // With the login page disabled, sign in through the backend's
        // auto-login endpoint so session/source calls carry a real token.
        if (autoLogin && !signInRequested) {
          try {
            const auth = await fetchAutoLoginAuth(apiUrl);
            if (!cancelled) applyAuth(auth.token, auth.user, "auto");
          } catch (err) {
            log.warn('Auto-login failed', { status: err?.status, message: err?.message });
          }
        }
        if (!cancelled) setIsAuthReady(true);
        return;
      }

      // An auto-login token that lapsed: auto-login again, in the same
      // session. A person's own sign-in ends.
      const lapsed = () => {
        if (autoLogin && authMethod === "auto") {
          clearStoredToken();
          setToken("");
          setUser(null);
        } else {
          logout();
        }
      };
      // Past its time: not sent at all. The Service would answer it as its
      // default actor, and the page would take that for the user.
      if (isTokenEnded(token)) {
        lapsed();
        if (!cancelled) setIsAuthReady(true);
        return;
      }
      try {
        const auth = await fetchCurrentActor(apiUrl, token);
        if (!cancelled) applyAuth(auth.token, auth.user);
      } catch (err) {
        if (cancelled) return;
        // Only a refusal ends the sign-in. No answer, or a failing Service,
        // keeps the token and the session: dropping them here made every
        // network fault a new session, without its configuration and logins.
        if (isSignInRefused(err)) lapsed();
        else log.warn('Sign-in could not be checked; kept', { status: err?.status, message: err?.message });
      } finally {
        if (!cancelled) setIsAuthReady(true);
      }
    };

    restoreAuth();
    return () => {
      cancelled = true;
    };
  }, [apiUrl, applyAuth, autoLogin, authMethod, exchangeSsoCode, logout, signInRequested, token]);

  // Tokens are short-lived (30 minutes). Each is renewed shortly before its
  // time, and again whenever the tab regains focus after it lapsed (timers
  // are throttled/suspended in background tabs): the auto-login account by
  // auto-login, a person's own sign-in by /auth/refresh (B-54 E9), which the
  // Service refuses 12 hours after the sign-in (`reauth_required`).
  useEffect(() => {
    if (!token) return undefined;
    const byAutoLogin = autoLogin && authMethod === "auto";

    let cancelled = false;
    const renew = async () => {
      try {
        if (byAutoLogin) {
          const auth = await fetchAutoLoginAuth(apiUrl);
          if (!cancelled) applyAuth(auth.token, auth.user, "auto");
          return;
        }
        const auth = await refreshAuthToken(apiUrl, token);
        if (!cancelled && auth.token && auth.user) applyAuth(auth.token, auth.user);
      } catch (err) {
        log.warn(byAutoLogin ? 'Auto-login renewal failed' : 'Sign-in renewal failed', { status: err?.status, code: err?.data?.code, message: err?.message });
        // The Service's own refusal ends a person's sign-in; a Service
        // without the route (404), or no answer, leaves it to run out.
        if (!cancelled && !byAutoLogin && Number(err?.status) === 401) logout();
      }
    };

    // On this computer's clock (tokenLifetime.js): `exp` alone renews too
    // late on a clock that runs behind, and the token is dead meanwhile.
    const expiresAt = tokenDeadline(token);
    if (!expiresAt) return undefined;

    const renewAt = expiresAt - TOKEN_RENEW_LEAD_MS;
    const timer = window.setTimeout(renew, Math.max(0, renewAt - Date.now()));
    const handleWake = () => {
      if (document.visibilityState === 'visible' && Date.now() >= renewAt) renew();
    };
    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, [apiUrl, applyAuth, autoLogin, authMethod, logout, token]);

  useEffect(() => {
    const handleSsoMessage = async (event) => {
      const data = event?.data || {};
      const messageType = data.type || data.action || "";
      if (!["linkx_sso", "linkx_sso_code", "authenticate"].includes(messageType)) return;
      if (!isTrustedSsoOrigin(event, trustedSsoOrigins)) return;

      const payload = data.payload && typeof data.payload === "object" ? data.payload : data;
      const code = payload.sso_code || payload.code || "";
      const state = payload.sso_state || payload.state || "";

      try {
        if (!code) throw new Error("Single sign-on code is required.");
        const verifiedUser = await exchangeSsoCode(code, state);
        event.source?.postMessage(
          { type: "linkx_sso_result", payload: { ok: !!verifiedUser, username: verifiedUser?.username || null } },
          event.origin
        );
      } catch (err) {
        event.source?.postMessage(
          { type: "linkx_sso_result", payload: { ok: false, message: err?.message || "Single sign-on failed." } },
          event.origin
        );
      }
    };

    window.addEventListener("message", handleSsoMessage);
    return () => window.removeEventListener("message", handleSsoMessage);
  }, [exchangeSsoCode, trustedSsoOrigins]);

  const value = useMemo(() => {
    const roles = user?.roles || [];
    const permissions = user?.permissions || [];

    return {
      user,
      actor: user,
      token,
      roles,
      permissions,
      isAuthenticated: Boolean(token && user),
      isAuthReady,
      isSsoAuthenticating,
      ssoError,
      autoLogin,
      authMethod,
      signInRequested,
      continueWithDefault,
      signInEnded,
      login,
      logout,
      verifyToken,
      exchangeSsoCode,
      hasRole: (role) => roles.includes(role),
      hasPermission: (permission) => permissions.includes(permission),
    };
  }, [user, token, isAuthReady, isSsoAuthenticating, ssoError, autoLogin, authMethod, signInRequested, continueWithDefault, signInEnded, login, logout, verifyToken, exchangeSsoCode]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

