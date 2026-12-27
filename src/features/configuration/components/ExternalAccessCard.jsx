// Configuration ▸ System ▸ Services ▸ External access (owner, 2026-12-03;
// B-61): the emergency switch that cuts every outside party off at once.
// Shown only to accounts that may change it (config:write and users:manage);
// each change asks for the reason, which the Service writes to the audit.
import React, { useEffect, useId, useState } from 'react';

import { useSession } from '../../../shared/session/useSession.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { Option, SettingsPopup } from '../../settings/components/SettingsPage.jsx';
import { REASON_MAX, externalAccessSince, loadExternalAccess, setExternalAccess, useExternalAccess } from '../lib/externalAccess.js';

function ReasonPopup({ turnOn, onClose, onDone }) {
  const { apiFetch } = useSession();
  const { notify } = useNotifications();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const reasonId = useId();
  const submit = async () => {
    if (!reason.trim() || busy) return;
    setBusy(true);
    setError('');
    const result = await setExternalAccess(apiFetch, { enabled: turnOn, reason });
    if (!result.ok) {
      setError(result.message);
      setBusy(false);
      return;
    }
    notify({
      title: turnOn ? 'External access is on' : 'External access is off',
      message: turnOn ? 'Service accounts and external parties are accepted again.' : 'Every request from service accounts and external parties is refused. People signed in to Linkx go on working.',
      level: turnOn ? 'success' : 'warning',
      source: 'Configuration',
    });
    onDone();
  };
  return (
    <SettingsPopup
      busy={busy}
      title={turnOn ? 'Turn external access back on?' : 'Turn external access off?'}
      subtitle={turnOn
        ? 'Service accounts and external parties are accepted again, and held feedback is sent.'
        : 'Refuses every request from service accounts and external parties, and holds what Linkx would send out. People signed in to Linkx go on working; running work runs to its end.'}
      hint="The reason is written to the Service’s security audit, with your name and the time."
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="graph_customize_button" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="button" className="graph_customize_button is-primary" disabled={busy || !reason.trim()} title={!busy && !reason.trim() ? 'Give the reason for the change.' : undefined} onClick={submit}>{busy ? 'Saving…' : turnOn ? 'Turn on' : 'Turn off'}</button>
        </>
      )}
    >
      <div className="config_profile_fields is-stacked config_profile_popup">
        <div className="config_profile_field">
          <label htmlFor={`${reasonId}-reason`} className="config_profile_field_label">Reason</label>
          <small id={`${reasonId}-help`} className="config_profile_field_help">Why it is turned {turnOn ? 'back on' : 'off'}. At most {REASON_MAX} characters.</small>
          <textarea id={`${reasonId}-reason`} aria-describedby={`${reasonId}-help`} className="settings_input config_window_textarea" rows={3} maxLength={REASON_MAX} value={reason} onChange={(event) => setReason(event.target.value)} />
        </div>
        {!turnOn ? (
          <p className="settings_hint">This stops traffic; it does not withdraw credentials. If a secret may have been stolen, also deactivate that service account or change its secret before turning access back on.</p>
        ) : null}
        {error ? <div className="settings_error" role="alert">{error}</div> : null}
      </div>
    </SettingsPopup>
  );
}

export default function ExternalAccessCard() {
  const { apiFetch } = useSession();
  const value = useExternalAccess();
  const [loadError, setLoadError] = useState('');
  const [asking, setAsking] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    loadExternalAccess(apiFetch, { signal: controller.signal })
      .then((result) => setLoadError(result.ok ? '' : result.message || ''))
      .catch(() => {});
    return () => controller.abort();
  }, [apiFetch]);

  const enabled = value ? value.enabled : true;
  const since = externalAccessSince(value);
  const description = !value
    ? 'Turn off to refuse every request from service accounts and external parties at once. For emergencies.'
    : enabled
      ? 'Turn off to refuse every request from service accounts and external parties at once. For emergencies.'
      : `Off${since ? ` since ${since}` : ''}${value.reason ? `: ${value.reason}` : ''}. Service accounts and external parties are refused.`;

  return (
    <>
      <Option
        icon="globe"
        title="External access"
        description={description}
        checked={enabled}
        disabled={!value}
        reason={loadError || 'Reading the state of external access…'}
        onChange={(checked) => setAsking(checked ? 'on' : 'off')}
      />
      {loadError ? <div className="settings_error">{loadError}</div> : null}
      {asking ? <ReasonPopup turnOn={asking === 'on'} onClose={() => setAsking(null)} onDone={() => setAsking(null)} /> : null}
    </>
  );
}
