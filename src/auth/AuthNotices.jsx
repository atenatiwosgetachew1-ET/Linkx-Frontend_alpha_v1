import { useEffect, useRef } from 'react';

import { useAuth } from './useAuth.js';
import { useNotifications } from '../shared/notifications/useNotifications.js';

// Says what the sign-in itself could not tell (AuthContext sits above the
// notices): a failed auto-login, with Try again (never the sign-in page in
// its place, owner 2026-12-03), and a person's sign-in that could not be
// renewed, before the sign-in page shows (owner, 2026-12-26).
export default function AuthNotices() {
  const { authNotice, clearAuthNotice, retryAutoLogin, isAuthenticated } = useAuth();
  const { notify, dismissNotice } = useNotifications();
  const shownRef = useRef(null);

  useEffect(() => {
    if (!authNotice) return;
    if (shownRef.current) dismissNotice(shownRef.current);
    shownRef.current = notify({
      title: authNotice.title,
      message: authNotice.message,
      level: authNotice.level || 'warning',
      source: 'Auth',
      // A failed auto-login stays until it is tried again or dismissed.
      ...(authNotice.retry ? { durationMs: 0, action: { label: 'Try again', onClick: () => retryAutoLogin?.() } } : {}),
    });
    clearAuthNotice?.();
  }, [authNotice, clearAuthNotice, dismissNotice, notify, retryAutoLogin]);

  // Signed in after all: the failed auto-login's notice goes.
  useEffect(() => {
    if (!isAuthenticated || !shownRef.current) return;
    dismissNotice(shownRef.current);
    shownRef.current = null;
  }, [dismissNotice, isAuthenticated]);

  return null;
}
