import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthContext } from "./authContext.js";
import {
  exchangeSsoCodeForAuth,
  fetchAutoLoginAuth,
  fetchCurrentActor,
  loginWithPassword,
  refreshAuthToken,
  refreshWithCookie,
  normalizeAuthUser,
  verifyAuthToken,
} from "../services/authApi.js";
import { takeLaunchTicket } from "./launchTicket.js";
import { hasSsoFlow, takeSsoFlow } from "./ssoPkce.js";
import { forgetTokenDeadline, isTokenEnded, noteTokenDeadline, noteTokenReceived, tokenDeadline } from "./tokenLifetime.js";
import { askOpenTabs, joinTokenShare, shareSignOut, shareToken } from "./tokenShare.js";
import { createLogger } from '../shared/logger.js';
import { ssoFailureText } from './ssoErrors.js';

const log = createLogger('auth');

// The sign-in token is kept in this page's memory only, never in browser
// storage, where any script on the page could read it (F-008, owner
// 2026-12-04). Open tabs hand it to each other (tokenShare.js); a reload gets
// it from an open tab, or signs in again. What earlier builds stored is
// cleared here.
const LEGACY_TOKEN_KEY = "linkx_auth_token";
const SESSION_STORAGE_KEY = "session";
// How this tab's token was got: 'auto' (auto-login), 'password' or 'sso'.
// Only an auto-login token is renewed by auto-login: renewing any other one
// that way would turn a person's own sign-in (a superuser's, round 4) into the
// default account without a word. Kept for the browser (it is no credential,
// and the refresh cookie is the browser's too), so a page opened after a
// person's own sign-in, with no other tab to ask, never becomes the default
// account in its place.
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

const clearLegacyTokenStorage = () => {
  writeStorage(localStorage, LEGACY_TOKEN_KEY, "");
  writeStorage(sessionStorage, LEGACY_TOKEN_KEY, "");
  writeStorage(sessionStorage, AUTH_METHOD_KEY, "");
};

const clearClientSessionState = () => {
  writeStorage(sessionStorage, SESSION_STORAGE_KEY, "");
  writeStorage(localStorage, SESSION_STORAGE_KEY, "");
  writeStorage(localStorage, AUTH_METHOD_KEY, "");
  forgetTokenDeadline();
};

const TOKEN_RENEW_LEAD_MS = 2 * 60 * 1000;

// The Service's own "this token is not accepted". Anything else (no answer, a
// 5xx, a 429) says nothing about the sign-in.
const isSignInRefused = (error) => [401, 403].includes(Number(error?.status));

// Notices about the sign-in itself, said by AuthNotices.jsx (the notices sit
// below this provider): { title, message, level, retry }.
const AUTO_LOGIN_FAILED = Object.freeze({
  title: "Not signed in",
  message: "Linkx could not sign in to the Service. Windows that need the Service will not work until it does.",
  level: "warning",
  retry: true,
});
const SIGN_IN_NOT_RENEWED = Object.freeze({
  title: "Session expired",
  message: "Your sign-in ended. Please sign in again.",
  level: "warning",
});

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

// The refresh cookie's answers that mean "no sign-in behind it" (B-69).
const isCookieRefused = (error) => Number(error?.status) === 401;

// `refreshCookie`: tokens are renewed from the Service's HttpOnly cookie
// (B-69), once the Service with it is deployed (VITE_REFRESH_COOKIE).
export function AuthProvider({ apiUrl, allowedSsoOrigins = [], autoLogin = false, refreshCookie = false, children }) {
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
  const legacyClearedRef = useRef(false);
  if (!legacyClearedRef.current) {
    legacyClearedRef.current = true;
    clearLegacyTokenStorage();
  }
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSsoAuthenticating, setIsSsoAuthenticating] = useState(false);
  const [ssoError, setSsoError] = useState("");
  // { ...notice, seq } for AuthNotices.jsx; null when there is nothing to say.
  const [authNotice, setAuthNotice] = useState(null);
  const noticeSeqRef = useRef(0);
  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);
  const sayAuthNotice = useCallback((notice) => {
    noticeSeqRef.current += 1;
    setAuthNotice(notice ? { ...notice, seq: noticeSeqRef.current } : null);
  }, []);
  // The method of the sign-in this tab had before a reload ('' if none).
  // Read once at the start; any sign-in or choice after it clears it.
  const lastMethodRef = useRef(null);
  if (lastMethodRef.current === null) lastMethodRef.current = readStorage(localStorage, AUTH_METHOD_KEY);
  const [authMethod, setAuthMethod] = useState(() => lastMethodRef.current || (autoLogin ? "auto" : "password"));
  const [signInRequested, setSignInRequested] = useState(() => autoLogin && readStorage(sessionStorage, SIGN_IN_KEY) === "1");
  const requestSignIn = useCallback((value) => {
    lastMethodRef.current = "";
    writeStorage(sessionStorage, SIGN_IN_KEY, value ? "1" : "");
    setSignInRequested(value);
  }, []);

  const trustedSsoOrigins = useMemo(() => normalizeAllowedOrigins(allowedSsoOrigins), [allowedSsoOrigins]);

  // What this tab holds, for the tabs that ask (tokenShare.js).
  const heldRef = useRef({ token: "", user: null, method: "" });
  heldRef.current.method = authMethod;

  // `fromTab`: { until } of a token another tab handed over; it is not told
  // back to the others.
  const applyAuth = useCallback((nextToken, nextUser, method, fromTab = null) => {
    const normalizedUser = normalizeAuthUser(nextUser);
    if (!nextToken || !normalizedUser) {
      clearClientSessionState();
      heldRef.current = { ...heldRef.current, token: "", user: null };
      setToken("");
      setUser(null);
      return;
    }

    // A token not held before was just issued: its length counts from now
    // (auth/tokenLifetime.js); one from another tab keeps that tab's count.
    const isNew = nextToken !== heldRef.current.token;
    lastMethodRef.current = "";
    if (fromTab) noteTokenDeadline(nextToken, Number(fromTab.until));
    else if (isNew) noteTokenReceived(nextToken);
    const nextMethod = method || heldRef.current.method;
    if (method) {
      writeStorage(localStorage, AUTH_METHOD_KEY, method);
      setAuthMethod(method);
    }
    heldRef.current = { token: nextToken, user: nextUser, method: nextMethod };
    if (isNew && !fromTab) shareToken({ token: nextToken, user: nextUser, method: nextMethod, until: tokenDeadline(nextToken) });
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
  // `fromTab`: another tab signed out; it is not told back.
  const logout = useCallback((fromTab = false) => {
    signOutsRef.current += 1;
    clearClientSessionState();
    heldRef.current = { ...heldRef.current, token: "", user: null };
    if (fromTab !== true) shareSignOut();
    if (autoLogin) requestSignIn(true);
    setToken("");
    setUser(null);
  }, [autoLogin, requestSignIn]);

  // The other tabs: a sign-in or renewal there is taken here, a sign-out
  // there signs this tab out too (owner 2026-12-03: tabs stay aligned).
  useEffect(() => joinTokenShare({
    held: () => (heldRef.current.token ? { ...heldRef.current, until: tokenDeadline(heldRef.current.token) } : null),
    onMessage: (message) => {
      if (message.type === "signed-out") {
        if (heldRef.current.token) logout(true);
        return;
      }
      if (!message.token || message.token === heldRef.current.token || !normalizeAuthUser(message.user)) return;
      if (isTokenEnded(message.token) || (Number(message.until) > 0 && Date.now() >= Number(message.until))) return;
      // An older renewal arriving late does not replace a newer token.
      const held = heldRef.current;
      if (held.token && message.method === held.method && Number(message.until) < tokenDeadline(held.token)) return;
      applyAuth(message.token, message.user, message.method, { until: message.until });
      requestSignIn(false);
    },
  }), [applyAuth, logout, requestSignIn]);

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
      // The cookie first (B-69): the same sign-in goes on; auto-login only
      // when it has none.
      const renewal = refreshCookie
        ? refreshWithCookie(apiUrl).catch(() => fetchAutoLoginAuth(apiUrl, { cookie: true }))
        : fetchAutoLoginAuth(apiUrl);
      renewingRef.current = renewal
        .then((auth) => { if (signOutsRef.current === signOuts) applyAuth(auth.token, auth.user, "auto"); })
        .catch((err) => { log.warn('Auto-login renewal failed', { status: err?.status, message: err?.message }); })
        .finally(() => { renewingRef.current = null; });
    }
    return renewingRef.current;
  }, [apiUrl, applyAuth, autoLogin, authMethod, logout, refreshCookie]);

  // With auto-login on: leave the sign-in page for the default account.
  const continueWithDefault = useCallback(() => {
    requestSignIn(false);
  }, [requestSignIn]);

  const login = useCallback(async (username, password) => {
    const auth = await loginWithPassword(apiUrl, username, password, { cookie: refreshCookie });
    applyAuth(auth.token, auth.user, "password");
    if (auth.token && auth.user) requestSignIn(false);
    return auth.user;
  }, [apiUrl, applyAuth, refreshCookie, requestSignIn]);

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
      }, { cookie: refreshCookie });
      applyAuth(auth.token, auth.user, "sso");
      if (auth.token && auth.user) requestSignIn(false);
      return auth.user;
    } catch (err) {
      log.warn('Single sign-on failed', { status: err?.status, code: err?.data?.code });
      setSsoError(ssoFailureText(err));
      throw err;
    } finally {
      setIsSsoAuthenticating(false);
    }
  }, [apiUrl, applyAuth, refreshCookie, requestSignIn]);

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
        // An open tab's sign-in first: the tabs share one (tokenShare.js).
        if (!signInRequested) {
          const shared = await askOpenTabs();
          if (cancelled) return;
          const until = Number(shared?.until);
          if (shared?.token && normalizeAuthUser(shared.user) && !isTokenEnded(shared.token) && !(until > 0 && Date.now() >= until)) {
            applyAuth(shared.token, shared.user, shared.method, { until });
            setIsAuthReady(true);
            return;
          }
        }
        // No tab to ask: the browser's refresh cookie (B-69) carries the
        // sign-in over a reload, a person's own included.
        if (!signInRequested && refreshCookie) {
          try {
            const auth = await refreshWithCookie(apiUrl);
            if (cancelled) return;
            if (auth.token && auth.user) {
              applyAuth(auth.token, auth.user, lastMethodRef.current || (autoLogin ? "auto" : "password"));
              setIsAuthReady(true);
              return;
            }
          } catch (err) {
            if (cancelled) return;
            if (!isCookieRefused(err)) log.warn('Refresh cookie not usable', { status: err?.status, code: err?.data?.code });
          }
        }
        // Without it, a person's own sign-in does not survive a reload with
        // no other tab open (its token was in memory only): the sign-in page,
        // never the default account in its place.
        if (autoLogin && !signInRequested && ["password", "sso"].includes(lastMethodRef.current)) {
          requestSignIn(true);
          if (!cancelled) setIsAuthReady(true);
          return;
        }
        // With the login page disabled, sign in through the backend's
        // auto-login endpoint so session/source calls carry a real token.
        if (autoLogin && !signInRequested) {
          try {
            const auth = await fetchAutoLoginAuth(apiUrl, { cookie: refreshCookie });
            if (!cancelled) applyAuth(auth.token, auth.user, "auto");
          } catch (err) {
            log.warn('Auto-login failed', { status: err?.status, message: err?.message });
            // Said, with Try again; the sign-in page is never forced (owner,
            // 2026-12-03: auto-login is how it works today).
            if (!cancelled) sayAuthNotice(AUTO_LOGIN_FAILED);
          }
        }
        if (!cancelled) setIsAuthReady(true);
        return;
      }

      // An auto-login token that lapsed: auto-login again, in the same
      // session. A person's own sign-in ends.
      const lapsed = () => {
        if (autoLogin && authMethod === "auto") {
          forgetTokenDeadline();
          heldRef.current = { ...heldRef.current, token: "", user: null };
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
  }, [apiUrl, applyAuth, autoLogin, authMethod, exchangeSsoCode, logout, refreshCookie, requestSignIn, sayAuthNotice, signInRequested, token]);

  // Try again after a failed auto-login (the notice's button).
  const retryAutoLogin = useCallback(async () => {
    if (!autoLogin) return;
    try {
      const auth = await fetchAutoLoginAuth(apiUrl, { cookie: refreshCookie });
      applyAuth(auth.token, auth.user, "auto");
    } catch (err) {
      log.warn('Auto-login failed again', { status: err?.status, message: err?.message });
      sayAuthNotice(AUTO_LOGIN_FAILED);
    }
  }, [apiUrl, applyAuth, autoLogin, refreshCookie, sayAuthNotice]);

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
      // The refresh cookie first (B-69), for every kind of sign-in. Its
      // refusal ends a person's sign-in; the auto-login account signs in
      // again. Anything else (no answer, a refused origin) falls back below.
      if (refreshCookie) {
        try {
          const auth = await refreshWithCookie(apiUrl);
          if (!cancelled && auth.token && auth.user) applyAuth(auth.token, auth.user);
          return;
        } catch (err) {
          if (cancelled) return;
          log.warn('Cookie renewal failed', { status: err?.status, code: err?.data?.code });
          if (isCookieRefused(err) && !byAutoLogin) {
            // Said before the sign-out, never silent (coverage D gap 12).
            sayAuthNotice(SIGN_IN_NOT_RENEWED);
            logout();
            return;
          }
        }
      }
      try {
        if (byAutoLogin) {
          const auth = await fetchAutoLoginAuth(apiUrl, { cookie: refreshCookie });
          if (!cancelled) applyAuth(auth.token, auth.user, "auto");
          return;
        }
        const auth = await refreshAuthToken(apiUrl, token);
        if (!cancelled && auth.token && auth.user) applyAuth(auth.token, auth.user);
      } catch (err) {
        log.warn(byAutoLogin ? 'Auto-login renewal failed' : 'Sign-in renewal failed', { status: err?.status, code: err?.data?.code, message: err?.message });
        // The Service's own refusal ends a person's sign-in; a Service
        // without the route (404), or no answer, leaves it to run out.
        if (!cancelled && !byAutoLogin && Number(err?.status) === 401) {
          sayAuthNotice(SIGN_IN_NOT_RENEWED);
          logout();
        }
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
  }, [apiUrl, applyAuth, autoLogin, authMethod, logout, refreshCookie, sayAuthNotice, token]);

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
      authNotice,
      clearAuthNotice,
      retryAutoLogin,
      hasRole: (role) => roles.includes(role),
      hasPermission: (permission) => permissions.includes(permission),
    };
  }, [user, token, isAuthReady, isSsoAuthenticating, ssoError, autoLogin, authMethod, signInRequested, continueWithDefault, signInEnded, login, logout, verifyToken, exchangeSsoCode, authNotice, clearAuthNotice, retryAutoLogin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

