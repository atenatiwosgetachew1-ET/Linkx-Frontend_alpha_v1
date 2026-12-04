// The administrators' banner while external access is off (owner,
// 2026-12-03; B-61), so an emergency switch is not forgotten once the
// incident is over. Shown to accounts that may see the state (users:manage or
// config:write); read again every minute.
import React, { useEffect } from 'react';

import { useCan } from '../../auth/useCan.js';
import { canChangeExternalAccess, canSeeExternalAccess, externalAccessSince, forgetExternalAccess, loadExternalAccess, useExternalAccess } from '../../features/configuration/lib/externalAccess.js';

const EVERY_MS = 60000;

export default function ExternalAccessBanner({ apiFetch, signedIn }) {
  const can = useCan();
  const mayRead = signedIn && canSeeExternalAccess(can);
  const value = useExternalAccess();

  useEffect(() => {
    if (!mayRead || !apiFetch) return undefined;
    const controller = new AbortController();
    const read = () => loadExternalAccess(apiFetch, { signal: controller.signal }).catch(() => {});
    read();
    const timer = setInterval(read, EVERY_MS);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [apiFetch, mayRead]);

  // Signed out: nothing kept for the next account.
  useEffect(() => (signedIn ? undefined : forgetExternalAccess()), [signedIn]);

  if (!mayRead || !value || value.enabled) return null;
  const since = externalAccessSince(value);
  return (
    <div className="workspace_external_access_banner" role="status">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 9l6 6M15 9l-6 6" /></svg>
      <span>
        <strong>External access is off</strong>
        <small>
          {since ? `Since ${since}. ` : ''}
          {value.reason ? `${value.reason} ` : ''}
          {canChangeExternalAccess(can) ? 'Turn it back on in Configuration ▸ System.' : 'Service accounts and external parties are refused.'}
        </small>
      </span>
    </div>
  );
}
