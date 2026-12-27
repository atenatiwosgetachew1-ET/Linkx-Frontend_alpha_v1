// The administrators' banner while external access is off (owner,
// 2026-12-03; B-61), so an emergency switch is not forgotten once the
// incident is over. Shown to accounts that may see the state (users:manage or
// config:write); read again every minute.
import React, { useEffect, useState } from 'react';

import { useCan } from '../../auth/useCan.js';
import { canChangeExternalAccess, canSeeExternalAccess, externalAccessSince, forgetExternalAccess, loadExternalAccess, useExternalAccess } from '../../features/configuration/lib/externalAccess.js';

const EVERY_MS = 60000;

export default function ExternalAccessBanner({ apiFetch, signedIn }) {
  const can = useCan();
  const mayRead = signedIn && canSeeExternalAccess(can);
  const value = useExternalAccess();
  // The last read failed: { at, message }. The state read before is not
  // shown then, since it may be stale; the banner says it could not check
  // (2026-12-26).
  const [failed, setFailed] = useState(null);

  useEffect(() => {
    if (!mayRead || !apiFetch) return undefined;
    const controller = new AbortController();
    // One failed read is not said (a passing network blip); two in a row are.
    let failures = 0;
    const read = () => loadExternalAccess(apiFetch, { signal: controller.signal })
      .then((answer) => {
        if (controller.signal.aborted) return;
        failures = answer.ok ? 0 : failures + 1;
        if (answer.ok) setFailed(null);
        else if (failures >= 2) setFailed({ at: Date.now(), message: answer.message || '' });
      })
      .catch(() => {});
    read();
    const timer = setInterval(read, EVERY_MS);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [apiFetch, mayRead]);

  // Signed out: nothing kept for the next account.
  useEffect(() => {
    if (signedIn) return;
    forgetExternalAccess();
    setFailed(null);
  }, [signedIn]);

  if (!mayRead) return null;
  if (failed) {
    const time = new Date(failed.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    return (
      <div className="workspace_external_access_banner" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM12 8v4m0 4h.01" /></svg>
        <span>
          <strong>External access could not be checked</strong>
          <small>
            {failed.message ? `${failed.message} ` : ''}
            {`Last tried at ${time}; it is tried again every minute.`}
          </small>
        </span>
      </div>
    );
  }
  if (!value || value.enabled) return null;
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
