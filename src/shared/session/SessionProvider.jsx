import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { SessionContext } from './sessionContext.js';
import { createApiClient } from '../../services/apiClient.js';
import { initializeMainSession, readStoredSessionId } from '../../services/sessionApi.js';
import { installExportRecorder } from '../../services/exportAudit.js';
import { createBackendSocket, waitForSocketId } from '../socket/createSocket.js';
import { useNotifications } from '../notifications/useNotifications.js';
import { fetchSessionPolicy, patchSessionPolicy } from '../../services/configurationApi.js';
import { DEFAULT_IDLE_SETTINGS, normalizeIdleSettings, normalizeSessionPolicyResponse } from './idlePolicy.js';
import { normalizeLoadedConfiguration } from '../../features/configuration/lib/configModel.js';
import { createLogger } from '../../shared/logger.js';
import { getServiceRefusalMessage } from '../../services/apiErrors.js';
import { isTokenEnded, readTokenSubject } from '../../auth/tokenLifetime.js';

const log = createLogger('session');

// The app's words for a failure here, never the Service's raw text or an
// HTTP status (owner, 2026-12-26): a coded refusal is worded by
// services/apiErrors.js, anything else by the fallback.
const SESSION_START_FAILED = 'Your session could not be started. Refresh the page to try again.';
const failureText = (error, fallback) => getServiceRefusalMessage(error) || fallback;

const ALL_POLICY_FIELDS = ['idle_warning_ms', 'idle_lock_ms', 'max_idle_timeout_ms', 'lock_requires_reauth'];

// Paths whose 401 means the sign-in itself is no longer valid (same list the
// production app logs out on). Other 401s are surfaced as notices only.
const LOGOUT_ON_UNAUTHORIZED_PATHS = new Set(['/auth/me', '/auth/verify', '/init']);

// Production socket protocol for the main session: backend notices and the
// STR report receiver (str_report_register_receiver) are bound to it.
const STR_REPORT_EVENT_LINK_ANALYSIS = 'str_report_link_analysis';
const STR_REPORT_REGISTER_RECEIVER = 'str_report_register_receiver';

// Lock / unlock / logout requests must not trigger the 401 sign-out or the
// 423 lock handlers themselves (production passes the same flags).
// 401 codes that say the token itself is no longer accepted.
const TOKEN_WAIT_MS = 4000;
const DEAD_TOKEN_CODES = new Set(['token_missing', 'token_invalid', 'token_expired', 'token_revoked', 'reauth_required']);

// Why the Service did not go on with a session (`previous_session.ended_reason`).
const ENDED_REASONS = {
  signed_out: 'it was signed out',
  idle_timeout: 'it was idle too long',
  idle_cleanup: 'it was unused for hours',
  rotated: 'it was too old',
};
const DROPPED_LABELS = {
  source_sessions: 'Source windows',
  source_connections: 'source connections',
  tool_connections: 'Neo4j connections',
  dataframes: 'dataframes',
  runs: 'runs',
  graphs: 'graphs',
  uploaded_rules: 'uploaded rules',
};

const QUIET_AUTH_REQUEST = { suppressUnauthorizedHandler: true, suppressLockedHandler: true };
const isMissingEndpoint = (error) => [404, 405].includes(Number(error?.status));

// The /init configuration is normalised like production
// (normalizeLoadedConfiguration): secrets given as objects keep their
// password_ref, address lists are merged.
const toSessionConfiguration = (value) => (
  value && typeof value === 'object' ? normalizeLoadedConfiguration(value) : {}
);

// Owns everything "backend session" for the authenticated workspace:
// the shared apiFetch, the Socket.IO connection, the main session id and the
// session configuration returned by /init.
export function SessionProvider({ apiUrl, token, onLogout, onLocked, onSignInEnded, onIdleSettingsChange, children }) {
  const { notify } = useNotifications();
  const [socket, setSocket] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [mainSessionId, setMainSessionId] = useState(readStoredSessionId);
  const [configuration, setConfiguration] = useState({});
  const [sessionError, setSessionError] = useState('');
  const [isSessionReady, setIsSessionReady] = useState(false);

  // Backend session-timeout policy (production: /auth/session-policy).
  const [idleSettings, setIdleSettings] = useState(DEFAULT_IDLE_SETTINGS);
  const [idlePolicyMeta, setIdlePolicyMeta] = useState({
    source: '',
    editableFields: ALL_POLICY_FIELDS,
    authTokenSeconds: null,
    isLoading: false,
    isSaving: false,
    error: '',
  });
  const idlePatchTimerRef = useRef(null);
  const idleSettingsRef = useRef(idleSettings);
  idleSettingsRef.current = idleSettings;
  const onIdleSettingsChangeRef = useRef(onIdleSettingsChange);
  onIdleSettingsChangeRef.current = onIdleSettingsChange;

  const tokenRef = useRef(token);
  tokenRef.current = token;
  // Requests made before the sign-in arrives (a new tab takes the open tabs'
  // sign-in a moment after it renders) wait for it, up to a few seconds.
  const tokenWaitersRef = useRef([]);
  useEffect(() => {
    if (!token) return;
    tokenWaitersRef.current.splice(0).forEach((resolve) => resolve(token));
  }, [token]);
  const handlersRef = useRef({ notify, onLogout, onLocked, onSignInEnded });
  handlersRef.current = { notify, onLogout, onLocked, onSignInEnded };

  // The main session /init confirmed for this sign-in, and whose it is. A
  // renewed token of the same user goes on in it.
  const confirmedSessionRef = useRef('');
  const confirmedSubjectRef = useRef('');

  // The token is past its time (auth/tokenLifetime.js). The Service does not
  // refuse such a request with 401: it answers it as a permission-less
  // default actor (403 on most routes, a new session from /init). Said once
  // per token; the sign-in is renewed or ended by its owner (AuthContext).
  // Set below: what follows a session the Service says has ended.
  const sessionEndedRef = useRef(null);
  const endedTokenRef = useRef('');
  // The user is signing out (or timed out): the Service ending the session
  // and the token is the answer to that, not a loss to recover from. Without
  // this the sign-out raced a renewal and the default account came back.
  const leavingRef = useRef(false);
  useEffect(() => { leavingRef.current = false; }, [token]);
  // `sentToken`: the token the refused request carried. A request sent before
  // this sign-in arrived (none, while a new tab takes the open tabs' sign-in)
  // or with a token since renewed is answered for that one: handled, quietly,
  // and the sign-in held now goes on (owner's check 2026-12-04: a reload
  // signed every tab out).
  const reportEndedToken = useCallback((saidByService = false, sentToken = tokenRef.current) => {
    const current = tokenRef.current;
    if (sentToken !== current) return true;
    if (!current || !(saidByService || isTokenEnded(current))) return false;
    if (leavingRef.current) return true;
    if (endedTokenRef.current !== current) {
      endedTokenRef.current = current;
      log.warn('Sign-in token ended; requests are held back until it is renewed');
      handlersRef.current.onSignInEnded?.();
    }
    return true;
  }, []);

  const apiFetch = useMemo(() => createApiClient({
    baseUrl: apiUrl,
    getToken: () => tokenRef.current,
    awaitToken: () => new Promise((resolve) => {
      tokenWaitersRef.current.push(resolve);
      setTimeout(() => resolve(tokenRef.current || ''), TOKEN_WAIT_MS);
    }),
    onUnauthorized: (data, meta) => {
      // The Service's own word that the token is dead (B-54 E1).
      if (reportEndedToken(DEAD_TOKEN_CODES.has(String(data?.code || '')), meta?.sentToken ?? tokenRef.current)) return;
      if (LOGOUT_ON_UNAUTHORIZED_PATHS.has(meta.path)) {
        handlersRef.current.notify({ title: 'Session expired', message: 'Your session expired. Please sign in again.', source: 'Auth', level: 'warning' });
        handlersRef.current.onLogout?.();
        return;
      }
      handlersRef.current.notify({ title: 'Sign-in required', message: 'Your sign-in could not be verified for this action.', level: 'warning' });
    },
    onForbidden: (data, meta) => {
      // A dead token is answered "forbidden": not a missing permission.
      if (reportEndedToken(false, meta?.sentToken ?? tokenRef.current)) return;
      // The caller says this refusal itself (suppressForbiddenHandler, or a
      // refusal with a code): only the dead-token check above.
      if (meta?.quiet) return;
      handlersRef.current.notify({
        title: 'Not allowed',
        message: failureText(data, 'Your account does not have permission for this action.'),
        level: 'warning',
      });
    },
    onLocked: () => handlersRef.current.onLocked?.(),
    onRateLimited: (data) => handlersRef.current.notify({
      title: 'Slow down',
      message: `Too many requests. Retry after ${data?.retry_after || 'a few'} seconds.`,
      level: 'warning',
    }),
    onPayloadTooLarge: () => handlersRef.current.notify({
      title: 'Upload too large',
      message: 'The request is larger than the server accepts.',
      level: 'error',
    }),
    onSessionEnded: (data) => sessionEndedRef.current?.(data),
    onSecurityPolicyBlocked: (data) => handlersRef.current.notify({
      title: 'Connection blocked',
      message: failureText(data, 'Connection rejected by security policy.'),
      level: 'error',
    }),
  }), [apiUrl, reportEndedToken]);

  // POST /init for this sign-in. Never with a token past its time: the
  // Service would answer it with a new session of its default actor, and that
  // id would replace the real one in this browser.
  const runInit = useCallback(async ({ socketId = null, requestOptions } = {}) => {
    if (reportEndedToken()) throw Object.assign(new Error('Your sign-in ended. It is being renewed.'), { said: true });
    const before = confirmedSessionRef.current;
    const result = await initializeMainSession(apiFetch, { socketId, existingSession: before, requestOptions });
    // The Service did not go on with the session asked for, and says why and
    // what the new one has of it (B-54 E2). While this page works in it, its
    // Source windows carry the ended session's id: said, never silent. After
    // a reload it is said too, more quietly: nothing on screen depends on it.
    const replaced = Boolean(before && result.sessionId && result.sessionId !== before);
    const why = ENDED_REASONS[result.previous?.reason] || '';
    if (replaced || why) {
      const earlier = result.previous?.id || before || result.sent;
      const kept = result.carried.includes('configuration') ? ' Its configuration was kept.' : '';
      const gone = result.dropped.map((item) => DROPPED_LABELS[item]).filter(Boolean);
      const lost = gone.length ? ` Not kept: ${gone.join(', ')}.` : '';
      log.warn('Main session not continued by the Service', { earlier, now: result.sessionId, reason: result.previous?.reason, dropped: result.dropped });
      handlersRef.current.notify({
        title: 'New session',
        message: `The Service started a new session (${result.sessionId})${earlier ? ` in place of ${earlier}` : ''}${why ? `: ${why}` : ''}.${kept}${lost}${replaced ? ' Source windows opened before belong to the earlier session: close them and open new ones.' : ''}`,
        source: 'Session',
        level: replaced ? 'warning' : 'info',
        durationMs: replaced ? 15000 : 9000,
      });
    }
    return result;
  }, [apiFetch, reportEndedToken]);

  // Signed out: the next sign-in starts from the stored session, or none.
  useEffect(() => {
    if (token) return;
    confirmedSessionRef.current = '';
    confirmedSubjectRef.current = '';
    setIsSessionReady(false);
  }, [token]);

  // One socket per token; re-created on sign-in changes.
  useEffect(() => {
    if (!token) return undefined;
    const nextSocket = createBackendSocket(apiUrl, token);
    const handleConnect = () => setIsSocketConnected(true);
    const handleDisconnect = () => setIsSocketConnected(false);
    const handleConnectError = (error) => {
      setIsSocketConnected(false);
      log.warn('Service socket connection failed', { message: error?.message });
    };
    nextSocket.on('connect', handleConnect);
    nextSocket.on('disconnect', handleDisconnect);
    nextSocket.on('connect_error', handleConnectError);
    setSocket(nextSocket);

    return () => {
      nextSocket.off('connect', handleConnect);
      nextSocket.off('disconnect', handleDisconnect);
      nextSocket.off('connect_error', handleConnectError);
      nextSocket.disconnect();
      setSocket(null);
      setIsSocketConnected(false);
    };
  }, [apiUrl, token]);

  // Main session: wait briefly for the socket so /init can bind it.
  useEffect(() => {
    if (!token || !socket) return undefined;
    let cancelled = false;
    // A renewed token of the same user (auto-login, every half hour) binds the
    // new socket to the session already confirmed: the session stays ready
    // meanwhile, and a failed call leaves it as it was. Another user, or the
    // first call of a sign-in, waits for the answer.
    const subject = readTokenSubject(token);
    const sameSignIn = Boolean(confirmedSessionRef.current) && Boolean(subject) && subject === confirmedSubjectRef.current;
    if (!sameSignIn) {
      confirmedSessionRef.current = '';
      setIsSessionReady(false);
    }

    waitForSocketId(socket)
      // Superseded while waiting (the token changed, and with it the socket):
      // nothing is sent. This call used to go out all the same, seconds after
      // the right one, with no socket id for the session to answer to.
      .then((socketId) => (cancelled ? null : runInit({ socketId })))
      .then((result) => {
        if (cancelled || !result) return;
        const { sessionId, configuration: nextConfiguration } = result;
        if (sessionId) {
          setMainSessionId(sessionId);
          confirmedSessionRef.current = sessionId;
          confirmedSubjectRef.current = subject;
        }
        setConfiguration(toSessionConfiguration(nextConfiguration));
        setSessionError(sessionId ? '' : SESSION_START_FAILED);
        setIsSessionReady(Boolean(sessionId));
      })
      .catch((error) => {
        // A locked session (the token was renewed behind the lock screen)
        // is not a failure to show: the lock screen says it, and the
        // unlock binds the session again (owner's live check, 2026-12-03).
        if (cancelled || error?.status === 423) return;
        log.warn('Session start failed', { status: error?.status, code: error?.data?.code, message: error?.message });
        setSessionError(error?.said ? error.message : failureText(error, SESSION_START_FAILED));
      });

    return () => {
      cancelled = true;
    };
  }, [runInit, socket, token]);

  // Main session on the socket (production registerStrReportSocketReceiver):
  // after /init and again on every reconnect.
  useEffect(() => {
    if (!socket || !mainSessionId || !isSessionReady) return undefined;
    const register = () => {
      socket.emit('notification_subscribe', { session_id: mainSessionId });
      socket.emit(STR_REPORT_REGISTER_RECEIVER, { session_id: mainSessionId, socket_id: socket.id });
    };
    if (socket.connected) register();
    socket.on('connect', register);
    // An STR report analysis is routed here. Its graph view arrives with the
    // Graph window (analysis-results-plan Phase 2); until then it is announced.
    const handleStrReport = (payload = {}) => {
      const analysisSessionId = String(payload.session_id ?? payload.analysis_session_id ?? payload.analysisSessionId ?? '').trim();
      if (!analysisSessionId) return;
      handlersRef.current.notify({
        title: 'STR Report Analysis',
        message: `Analysis session ${analysisSessionId} is ready.`,
        source: 'Socket',
        level: 'info',
      });
    };
    socket.on(STR_REPORT_EVENT_LINK_ANALYSIS, handleStrReport);
    return () => {
      socket.off('connect', register);
      socket.off(STR_REPORT_EVENT_LINK_ANALYSIS, handleStrReport);
    };
  }, [socket, mainSessionId, isSessionReady]);

  // ---- Backend session lifecycle (production App.jsx 11880-11943, 17216-17395)

  // Re-binds the existing main session after an unlock and re-applies its
  // configuration.
  const reinitializeSession = useCallback(async () => {
    const { sessionId, configuration: nextConfiguration } = await runInit({
      socketId: socket?.id || null,
      requestOptions: { suppressLockedHandler: true },
    });
    if (sessionId) {
      setMainSessionId(sessionId);
      confirmedSessionRef.current = sessionId;
    }
    if (nextConfiguration && Object.keys(nextConfiguration).length) setConfiguration(toSessionConfiguration(nextConfiguration));
    if (sessionId) {
      setIsSessionReady(true);
      // Whatever a call refused during the lock left on screen is over.
      setSessionError('');
    }
    return sessionId;
  }, [runInit, socket]);

  // Lock, unlock, sign-out and idle time-out name this browser's main session
  // (B-54 E11): the call then reaches that session only. Without it they act
  // on the whole account, every browser and visitor of it.
  // Exports tell the Service through this session's client (B-64).
  useEffect(() => installExportRecorder(apiFetch, () => confirmedSessionRef.current), [apiFetch]);

  const ownSession = () => (confirmedSessionRef.current ? { session_id: confirmedSessionRef.current } : {});
  const hasOwnSession = useCallback(() => Boolean(confirmedSessionRef.current), []);

  // The Service says the main session ended (409 `session_ended` on a
  // request, or its notification): /init again, once per ended session. The
  // answer names the new session and what it has of the old one (runInit).
  const endedSessionsRef = useRef(new Set());
  sessionEndedRef.current = (data = {}) => {
    if (leavingRef.current) return;
    const ended = String(data.session_id ?? data.details?.session_id ?? '').trim();
    const own = confirmedSessionRef.current;
    // Its own main session, or one of that session's Source windows.
    if (!own || (ended && ended !== own && !ended.endsWith(`_${own}`))) return;
    if (endedSessionsRef.current.has(own)) return;
    endedSessionsRef.current.add(own);
    reinitializeSession().catch((error) => {
      endedSessionsRef.current.delete(own);
      log.warn('No new session after the Service ended this one', { status: error?.status });
    });
  };
  useEffect(() => {
    if (!socket) return undefined;
    const handle = (payload = {}) => {
      if (String(payload.code || '') === 'session_ended') sessionEndedRef.current?.(payload);
    };
    socket.on('notification', handle);
    return () => socket.off('notification', handle);
  }, [socket]);

  const lockBackendSession = useCallback(() => {
    apiFetch('/auth/lock', { method: 'POST', body: { id: 'lock_session', reason: 'idle_lock', ...ownSession() } }).catch((error) => {
      if (!isMissingEndpoint(error)) log.warn('Idle lock notification failed', { status: error?.status });
    });
  }, [apiFetch]);

  // Throws when the backend refuses the unlock (the caller signs out).
  // Returns a refreshed token when the backend issues one.
  const unlockBackendSession = useCallback(async ({ reason = 'idle_lock', quiet = false } = {}) => {
    try {
      const data = await apiFetch('/auth/unlock', { method: 'POST', body: { id: 'unlock_session', reason, ...ownSession() }, ...QUIET_AUTH_REQUEST });
      // A lock of the whole account, left by a page from before session
      // locks: released too, or every request stays answered 423.
      if (data?.results?.account_locked === true) {
        await apiFetch('/auth/unlock', { method: 'POST', body: { id: 'unlock_session', reason }, ...QUIET_AUTH_REQUEST }).catch((error) => {
          log.warn('Account lock not released', { status: error?.status });
        });
      }
      return data?.results?.token || data?.token || data?.access_token || '';
    } catch (error) {
      if (quiet || isMissingEndpoint(error)) {
        if (!isMissingEndpoint(error)) log.warn('Unlock failed', { status: error?.status });
        return '';
      }
      throw error;
    }
  }, [apiFetch]);

  const notifyBackendLogout = useCallback(async (reason = 'user_logout') => {
    leavingRef.current = true;
    try {
      await apiFetch('/auth/logout', { method: 'POST', body: { id: 'logout', reason, ...ownSession() }, ...QUIET_AUTH_REQUEST });
    } catch (error) {
      if (!isMissingEndpoint(error)) log.warn('Service logout notification failed', { status: error?.status });
    }
  }, [apiFetch]);

  const notifyIdleTimeout = useCallback(async () => {
    leavingRef.current = true;
    try {
      await apiFetch('/auth/idle-timeout', { method: 'POST', body: { id: 'idle_timeout', reason: 'max_idle_expired', cleanup: true, ...ownSession() }, ...QUIET_AUTH_REQUEST });
    } catch (error) {
      log.warn('Idle timeout notification failed', { status: error?.status });
    }
  }, [apiFetch]);

  const applyIdlePolicy = useCallback((data) => {
    const normalized = normalizeSessionPolicyResponse(data, idleSettingsRef.current);
    setIdleSettings(normalized.policy);
    onIdleSettingsChangeRef.current?.(normalized.policy);
    setIdlePolicyMeta((current) => ({
      ...current,
      source: normalized.source || current.source,
      editableFields: normalized.editableFields || current.editableFields,
      authTokenSeconds: normalized.authTokenSeconds ?? current.authTokenSeconds,
      isLoading: false,
      isSaving: false,
      error: '',
    }));
  }, []);

  const refreshIdlePolicy = useCallback(async () => {
    if (!mainSessionId || !token) return;
    setIdlePolicyMeta((current) => ({ ...current, isLoading: true, error: '' }));
    try {
      applyIdlePolicy(await fetchSessionPolicy(apiFetch, mainSessionId));
    } catch (error) {
      setIdlePolicyMeta((current) => ({ ...current, isLoading: false, error: failureText(error, 'Could not refresh the Service session policy.') }));
    }
  }, [apiFetch, applyIdlePolicy, mainSessionId, token]);

  useEffect(() => {
    if (isSessionReady) refreshIdlePolicy();
  }, [isSessionReady, refreshIdlePolicy]);

  useEffect(() => () => clearTimeout(idlePatchTimerRef.current), []);

  // Applied locally at once, then PATCHed (debounced) to the backend.
  const updateIdleSettings = useCallback((next) => {
    const normalized = normalizeIdleSettings(
      typeof next === 'function' ? next(idleSettingsRef.current) : next,
      idleSettingsRef.current,
    );
    setIdleSettings(normalized);
    onIdleSettingsChangeRef.current?.(normalized);
    clearTimeout(idlePatchTimerRef.current);
    if (!mainSessionId) return;
    setIdlePolicyMeta((current) => ({ ...current, isSaving: true, error: '' }));
    idlePatchTimerRef.current = setTimeout(async () => {
      try {
        const data = await patchSessionPolicy(apiFetch, mainSessionId, normalized);
        if (data?.results?.policy) applyIdlePolicy(data);
        else setIdlePolicyMeta((current) => ({ ...current, isSaving: false }));
      } catch (error) {
        const message = failureText(error, 'Could not save the Service session policy.');
        setIdlePolicyMeta((current) => ({ ...current, isSaving: false, error: message }));
        handlersRef.current.notify({ title: 'Session policy save failed', message, source: 'Auth', level: 'warning' });
        refreshIdlePolicy();
      }
    }, 450);
  }, [apiFetch, applyIdlePolicy, mainSessionId, refreshIdlePolicy]);

  const updateConfiguration = useCallback((patch) => {
    setConfiguration((current) => ({ ...current, ...(patch || {}) }));
  }, []);

  const value = useMemo(() => ({
    apiUrl,
    apiFetch,
    socket,
    isSocketConnected,
    mainSessionId,
    configuration,
    setConfiguration,
    updateConfiguration,
    sessionError,
    isSessionReady,
    idleSettings,
    idlePolicyMeta,
    updateIdleSettings,
    refreshIdlePolicy,
    reinitializeSession,
    hasOwnSession,
    lockBackendSession,
    unlockBackendSession,
    notifyBackendLogout,
    notifyIdleTimeout,
  }), [apiUrl, apiFetch, socket, isSocketConnected, mainSessionId, configuration, updateConfiguration, sessionError, isSessionReady, idleSettings, idlePolicyMeta, updateIdleSettings, refreshIdlePolicy, reinitializeSession, hasOwnSession, lockBackendSession, unlockBackendSession, notifyBackendLogout, notifyIdleTimeout]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
