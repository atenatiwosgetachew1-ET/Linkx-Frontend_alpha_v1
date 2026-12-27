import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '../auth/useAuth.js';
import { useCan } from '../auth/useCan.js';
import { useIdleTimeout } from '../auth/useIdleTimeout.js';
import { activityOwnerId } from '../auth/activityShare.js';
import WorkspaceLockOverlay from '../auth/WorkspaceLockOverlay.jsx';
import { useNotifications } from '../shared/notifications/useNotifications.js';
import { useSession } from '../shared/session/useSession.js';
import { useWorkspace } from '../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../workspace/state/workspaceTypes.js';
import { loadConfiguration } from '../services/configurationApi.js';
import { noteDomainChange } from '../features/configuration/lib/domainChanges.js';
import { loadDomainRegistry, resetDomainRegistry } from '../shared/domains/domainRegistry.js';
import { formatDomainPillarLabel, getActiveDomainKey, preserveDomainRegistry } from '../features/configuration/lib/configModel.js';
import { withoutPresentation } from '../features/graph/lib/domainPresentation.js';
import { requestWorkspaceSignOut } from '../workspace/lib/signOutRequest.js';
import { sanitizeBackendUserMessage } from '../services/apiErrors.js';
import { workspaceOwnerKey } from '../workspace/lib/workspaceCopy.js';
import { effectiveIdleSettings, syncPersonalIdle, usePersonalIdle } from '../shared/session/personalIdle.js';
import { setPreferenceOwner } from '../shared/session/preferenceOwner.js';
import { askSignOutFromLock, endSignOutFromLock, setSigningOut, setWorkspaceLocked, useWorkspaceLockState } from '../shared/session/workspaceLock.js';
import ConfirmTitle from '../shared/components/ConfirmTitle.jsx';
import { idleLeaveReasons } from './idleLeaveReasons.js';
import { createLogger } from '../shared/logger.js';

const log = createLogger('session');

const minutesLabel = (minutes) => `${minutes} minute${minutes === 1 ? '' : 's'}`;

// A refused unlock is said on the lock screen for this long before the
// sign-out (owner, 2026-12-26: the lock screen's error line shows it).
export const UNLOCK_FAILED_PAUSE_MS = 2000;
// "Stop it and sign out" waits for the runs to end: said meanwhile, at most
// this long (the sign-out itself ends it sooner).
const SIGNING_OUT_SAY_MS = 60000;

// Idle warning / lock / timeout, unlock and sign-out, with the backend calls
// production makes (src/App.jsx: onLock 17351, handleUnlockWorkspace 17275,
// performLogout 17248, onTimeout 17374):
// - lock:    overlay + POST /auth/lock
// - unlock:  POST /auth/unlock (+ refreshed token), then /init on the same
//            session and its configuration; a refused unlock signs out
// - logout:  /auth/unlock first when locked (otherwise the next session is
//            born locked), then /auth/logout, then the local sign-out
// - timeout: POST /auth/idle-timeout, then logout
// `children` receives the sign-out action for the workspace menu.
export default function SessionLifecycle({ isLocked, setLocked, loginLogo, children }) {
  const { user, token, logout, verifyToken, authMethod } = useAuth();
  // The auto-login account is one account for every visitor: /auth/logout and
  // /auth/idle-timeout work on the account and would end the others' sessions
  // and runs (Service round 4 §2.3). Its token is only dropped here.
  const sharedAccount = authMethod === 'auto';
  const {
    idleSettings: idlePolicy,
    lockBackendSession,
    unlockBackendSession,
    notifyBackendLogout,
    notifyIdleTimeout,
    reinitializeSession,
    hasOwnSession,
    apiFetch,
    mainSessionId,
  } = useSession();
  // The user's own inactivity times, kept by the Service with the account
  // (B-55): read once signed in. The shared account keeps them here.
  const idleOwner = workspaceOwnerKey(user);
  // The per-user preferences (Libraries defaults, icon sets) follow the
  // account at once: set before the workspace below renders (owner,
  // 2026-12-25; preferenceOwner.js).
  setPreferenceOwner(user ? idleOwner : '', { defer: true });
  useEffect(() => {
    if (!mainSessionId || !idleOwner || sharedAccount) return;
    syncPersonalIdle(apiFetch, idleOwner);
  }, [apiFetch, mainSessionId, idleOwner, sharedAccount]);
  // With this browser's session named, the Service's lock, sign-out and idle
  // time-out reach that session only (B-54 E11): the shared account may send
  // them too. Without one they would act on the whole account, as before.
  const accountWide = () => sharedAccount && !hasOwnSession?.();
  // The user's own times (Settings ▸ Preferences), within the policy's.
  const idleSettings = effectiveIdleSettings(idlePolicy, usePersonalIdle(workspaceOwnerKey(user)));
  const { notify } = useNotifications();
  const can = useCan();
  const { windows } = useWorkspace();
  const [isUnlocking, setIsUnlocking] = useState(false);
  // Said on the lock screen when the unlock is refused (it was never filled
  // before: coverage D gap 10).
  const [unlockError, setUnlockError] = useState('');
  const [idleResetSeq, setIdleResetSeq] = useState(0);
  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;
  const unlockFailedRef = useRef(false);
  const loggingOutRef = useRef(false);

  // The page's layers (notices, dialogs, the tour) follow the lock
  // (shared/session/workspaceLock.js): held while it is up.
  useLayoutEffect(() => {
    setWorkspaceLocked(isLocked);
  }, [isLocked]);
  useEffect(() => () => {
    setWorkspaceLocked(false);
    setSigningOut('');
  }, []);
  // Who locked: this page's idle clock, or the Service (a 423 answer: another
  // tab of this browser locked the shared session, or the Service did).
  const idleLockingRef = useRef(false);
  const [lockedBy, setLockedBy] = useState('');
  useEffect(() => {
    if (!isLocked) {
      setLockedBy('');
      setUnlockError('');
      return;
    }
    setLockedBy(idleLockingRef.current ? 'idle' : 'service');
    idleLockingRef.current = false;
  }, [isLocked]);

  // "Stop it and sign out" (SignOutDialog) marks the sign-out as under way;
  // it is said until the page signs out, or for a minute at most.
  const { signingOut } = useWorkspaceLockState();
  useEffect(() => {
    if (!signingOut) return undefined;
    const timer = setTimeout(() => setSigningOut(''), SIGNING_OUT_SAY_MS);
    return () => clearTimeout(timer);
  }, [signingOut]);

  const performLogout = useCallback(async (reason = 'user_logout') => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    try {
      if (isLockedRef.current) await unlockBackendSession({ reason: 'logout_unlock', quiet: true });
      if (!accountWide()) await notifyBackendLogout(reason);
    } finally {
      setLocked(false);
      unlockFailedRef.current = false;
      setIdleResetSeq((value) => value + 1);
      loggingOutRef.current = false;
      setSigningOut('');
      logout();
    }
  }, [logout, notifyBackendLogout, setLocked, sharedAccount, unlockBackendSession]);

  const handleUnlock = async () => {
    if (isUnlocking || unlockFailedRef.current) return;
    setIsUnlocking(true);
    setIdleResetSeq((value) => value + 1);
    try {
      const refreshedToken = await unlockBackendSession({ reason: 'idle_lock' });
      if (refreshedToken) await verifyToken(refreshedToken);
      try {
        await reinitializeSession();
      } catch (error) {
        log.warn('Post-unlock init failed', { status: error?.status });
      }
      setLocked(false);
      setIdleResetSeq((value) => value + 1);
      notify({ title: 'Session unlocked', message: 'Your workspace is ready.', source: 'Auth', level: 'success', durationMs: 3500 });
    } catch (error) {
      log.warn('Unlock failed; signing out', { status: error?.status });
      unlockFailedRef.current = true;
      // Said on the lock screen, then kept as a notice (shown once the lock
      // screen has gone) for as long as other warnings (coverage D gap 15).
      setUnlockError('Unlock failed. Signing out for a fresh session.');
      notify({ title: 'Unlock failed', message: 'Unlock failed. Signing out for a fresh session.', source: 'Auth', level: 'warning' });
      await new Promise((resolve) => { setTimeout(resolve, UNLOCK_FAILED_PAUSE_MS); });
      await performLogout('unlock_failed');
    } finally {
      setIsUnlocking(false);
    }
  };

  // What an idle sign-out would lose (the Sign out now? list, owner
  // 2026-12-26): runs, unsaved graphs, evidence, STR results, configuration,
  // the note.
  const lossNotice = () => {
    const reasons = idleLeaveReasons({ windows, can });
    return reasons.length ? ` If you are signed out: ${reasons.join(' ')}` : '';
  };

  // Sign out on the lock screen asks first, as the launcher's does (owner,
  // 2026-12-26): the frame's Sign out now? shows over the lock screen. With
  // no frame to ask (or nothing to lose), it signs out at once.
  const signOutFromLock = () => {
    askSignOutFromLock();
    if (requestWorkspaceSignOut()) return;
    endSignOutFromLock();
    performLogout('user_logout');
  };

  useIdleTimeout({
    enabled: Boolean(token) && idleSettings.enabled,
    warningMs: idleSettings.warningMs,
    lockMs: idleSettings.lockMs,
    timeoutMs: idleSettings.timeoutMs,
    isLocked,
    resetKey: idleResetSeq,
    ownerId: activityOwnerId(user),
    onWarn: () => {
      const minutes = Math.max(1, Math.ceil((idleSettings.lockMs - idleSettings.warningMs) / 60000));
      notify({ title: 'Inactivity warning', message: `Your session will lock in about ${minutesLabel(minutes)} if it stays inactive.${lossNotice()}`, source: 'Auth', level: 'warning', durationMs: 9000 });
    },
    onLock: () => {
      if (isLockedRef.current) return;
      idleLockingRef.current = true;
      setLocked(true);
      // Without a session to name, /auth/lock locks the account: for the
      // shared auto-login account one idle visitor would lock everyone
      // (measured 2026-11-29), so only this screen locks then.
      if (!accountWide()) lockBackendSession();
      // No notice: notices are held while locked (owner, 2026-12-26), and
      // the lock screen says the same, with what a sign-out would lose.
    },
    onTimeout: async () => {
      // The Service leaves the session of a run with a seat alone.
      if (!accountWide()) await notifyIdleTimeout();
      notify({ title: 'Signed out', message: 'You were signed out after inactivity.', source: 'Auth', level: 'warning', durationMs: 8000 });
      performLogout('idle_timeout');
    },
  });

  return (
    <>
      <SourceSessionNotifications />
      <DomainChangeNotices />
      {/* Behind the lock screen the workspace takes no keys, clicks or
          screen-reader focus (quality audit F-004, 2026-12-03). It stays
          mounted, so nothing is lost on unlock. */}
      <div className="workspace_lock_scope" inert={isLocked || undefined}>
        {children(performLogout)}
      </div>
      {isLocked && (
        <WorkspaceLockOverlay
          user={user}
          isUnlocking={isUnlocking}
          lockMinutes={Math.max(1, Math.round(idleSettings.lockMs / 60000))}
          logoutMinutes={Math.max(1, Math.round(idleSettings.timeoutMs / 60000))}
          lockedBy={lockedBy}
          losses={idleLeaveReasons({ windows, can })}
          unlockError={unlockError}
          onUnlock={handleUnlock}
          onLogout={signOutFromLock}
          logoSrc={loginLogo}
        />
      )}
      {signingOut === 'stop' ? <SigningOutNotice /> : null}
    </>
  );
}

// "Stop it and sign out": the runs are being stopped, then the page signs
// out (owner, 2026-12-26: the wait is said, not silent). Nothing to press.
function SigningOutNotice() {
  return (
    <div className="linkx_confirm_overlay workspace_signing_out" role="presentation">
      <section className="linkx_confirm_box" role="alertdialog" aria-modal="true" aria-busy="true" aria-labelledby="workspace-signing-out-title" aria-describedby="workspace-signing-out-body">
        <div className="linkx_confirm_header">
          <ConfirmTitle id="workspace-signing-out-title" icon="signOut">Signing out…</ConfirmTitle>
        </div>
        <div id="workspace-signing-out-body" className="linkx_confirm_body">
          <p>Stopping your running analyses, then signing you out. This can take a few seconds.</p>
        </div>
      </section>
    </div>
  );
}

// An administrator changed a domain's settings (socket, B-47). The open
// Domains page reads them again; in the session's own domain it is said, and
// its columns and mapping are loaded again (the Service resolves them on
// every load). Runs on their way keep what they were queued with.
const DOMAIN_CHANGES = {
  thresholds: ['thresholds', 'Runs that start from now on use them.'],
  sensitivity: ['sensitivity', 'Runs that start from now on use it.'],
  lineage: ['score lineage', 'Runs that start from now on use it.'],
  columns: ['columns', 'The next search and dataframe use them.'],
  mapping: ['column mapping', 'Dataframes made before must be made again.'],
  profile: ['domain profile', 'Runs that start from now on use it.'],
};

function DomainChangeNotices() {
  const { socket, apiFetch, mainSessionId, configuration, setConfiguration } = useSession();
  const { notify } = useNotifications();
  const latest = useRef(null);

  // The Service's list of domains (round 4): read once signed in, again when
  // a superuser creates, deactivates or activates one (`domains_changed`).
  // A Service without the route leaves the app's own list in place.
  useEffect(() => {
    if (!mainSessionId) return undefined;
    loadDomainRegistry(apiFetch);
    return () => resetDomainRegistry();
  }, [apiFetch, mainSessionId]);
  useEffect(() => {
    if (!socket) return undefined;
    const handle = () => { loadDomainRegistry(latest.current.apiFetch); };
    socket.on('domains_changed', handle);
    return () => socket.off('domains_changed', handle);
  }, [socket]);
  latest.current = { apiFetch, mainSessionId, configuration, setConfiguration, notify };
  const announced = useRef('');

  useEffect(() => {
    if (!socket) return undefined;
    const handle = async (payload = {}) => {
      const change = noteDomainChange(payload);
      const now = latest.current;
      // A display name may have changed.
      if (change?.section === 'profile') loadDomainRegistry(now.apiFetch);
      if (!change || change.domain !== getActiveDomainKey(now.configuration)) return;
      if (!change.own) {
        // A preset says it twice, under one version.
        const key = `${change.domain}|${payload.version_id ?? ''}|${['sensitivity', 'thresholds'].includes(change.section) ? 'thresholds' : change.section}`;
        if (payload.version_id == null || announced.current !== key) {
          const [what, effect] = DOMAIN_CHANGES[change.section];
          now.notify({ title: `${formatDomainPillarLabel(change.domain)} settings changed`, message: `An administrator changed the ${what}. ${effect}`, source: 'Configuration', level: 'info', durationMs: 8000 });
        }
        announced.current = key;
      }
      if (!['columns', 'mapping'].includes(change.section) || !now.mainSessionId) return;
      try {
        const result = await loadConfiguration(now.apiFetch, now.mainSessionId);
        const { setConfiguration: set, configuration: current, mainSessionId: session } = latest.current;
        // Signed out, or another domain meanwhile: not this one's any more.
        if (!result.ok || !result.returned || session !== now.mainSessionId || getActiveDomainKey(current) !== change.domain || getActiveDomainKey(result.configuration) !== change.domain) return;
        set((previous) => preserveDomainRegistry(previous, withoutPresentation(result.configuration, change.domain)));
      } catch (error) {
        log.warn('Configuration not reloaded after a domain change', { status: error?.status });
      }
    };
    socket.on('domain_config_changed', handle);
    return () => socket.off('domain_config_changed', handle);
  }, [socket]);

  return null;
}

// Backend notices for each open Source window's session (production
// notification_subscribe / notification / notification_unsubscribe,
// src/App.jsx 12262-12335).
const STR_REPORT_PREPARE_RECEIVER = 'str_report_prepare_receiver';

function SourceSessionNotifications() {
  const { socket } = useSession();
  const { windows } = useWorkspace();
  const { notify } = useNotifications();
  const sessionKey = useMemo(() => windows
    .filter((windowItem) => windowItem.type === WORKSPACE_WINDOW_TYPES.SOURCE && windowItem.sourceSessionId)
    .map((windowItem) => String(windowItem.sourceSessionId))
    .sort()
    .join('|'), [windows]);
  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  useEffect(() => {
    const sessionIds = sessionKey.split('|').filter(Boolean);
    if (!socket || !sessionIds.length) return undefined;
    const subscribed = new Set(sessionIds);
    const subscribe = () => sessionIds.forEach((sessionId) => socket.emit('notification_subscribe', { session_id: sessionId }));
    if (socket.connected) subscribe();
    socket.on('connect', subscribe);

    const handleNotification = (payload = {}) => {
      const code = String(payload.code || '').trim();
      if (code === STR_REPORT_PREPARE_RECEIVER) return;
      const sessionId = String(payload.session_id ?? '');
      if (!subscribed.has(sessionId)) return;
      // The Service's own words only when they read as words: never a raw
      // code as the title or the message (coverage D gap 8). A title, when
      // the Service sends one, is used (asked for in the Service questions).
      const base = sanitizeBackendUserMessage(String(payload.message || payload.text || ''), '');
      const title = sanitizeBackendUserMessage(String(payload.title || ''), '').slice(0, 80);
      notifyRef.current({
        title: title || 'Service Notice',
        message: base && base !== code ? base : 'The Service sent a notice about this session.',
        source: payload.source || `Session ${sessionId}`,
        level: ['info', 'success', 'warning', 'error'].includes(payload.level) ? payload.level : 'info',
        durationMs: 7000,
      });
    };
    socket.on('notification', handleNotification);
    return () => {
      if (socket.connected) sessionIds.forEach((sessionId) => socket.emit('notification_unsubscribe', { session_id: sessionId }));
      socket.off('connect', subscribe);
      socket.off('notification', handleNotification);
    };
  }, [socket, sessionKey]);

  return null;
}
