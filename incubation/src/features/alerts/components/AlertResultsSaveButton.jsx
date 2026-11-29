import React, { useState, useSyncExternalStore } from 'react';

import StrokeIcon from '../../../shared/icons/StrokeIcon.jsx';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { RESPONSE } from '../lib/alertModel.js';
import { getAlertsSnapshot, subscribeAlerts } from '../lib/alertStore.js';
import { alertIdForWindow, saveAlertResults } from '../lib/alertRuntime.js';
import { useAlertResultsStale } from '../hooks/useAlertResults.js';

// The formal save icon (a floppy disk).
const SAVE_ICON = ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'];

// Save to STR results (an icon), in the toolbar of an STR alert's Graph
// window (beside Redo) and of the Table and Chart windows linked to it (first
// of their tools): the alert's results extracted
// again from the windows as they are now. Only for the assignee, once the
// analysis has run and until the feedback is sent. A dot marks results
// that are out of date (the windows changed since the last extraction).
export default function AlertResultsSaveButton({ windowItem }) {
  const { windows } = useWorkspace();
  const { notify } = useNotifications();
  const alerts = useSyncExternalStore(subscribeAlerts, getAlertsSnapshot);
  const alertId = alertIdForWindow(windowItem, windows);
  const alert = alertId ? alerts.alerts.find((entry) => entry.id === alertId) : null;
  const { draft, stale } = useAlertResultsStale(alertId);
  const [saving, setSaving] = useState(false);
  const analysed = alert && [RESPONSE.ANALYSED, RESPONSE.FAILED].includes(alert.response);
  if (!alert || !alert.mine || !analysed) return null;
  const busy = saving || alerts.busy[alert.id] === 'extracting';
  const fresh = draft?.extractedAt && !stale;
  const tooltip = busy
    ? 'Saving to STR results…'
    : !draft?.extractedAt
      ? `Save to ${alert.reference || 'the alert'}’s results: extract them from these windows`
      : stale
        ? 'These windows changed since the results were saved: save again'
        : 'The results are up to date with these windows';
  const save = async () => {
    setSaving(true);
    const result = await saveAlertResults(alert.id);
    setSaving(false);
    notify({ title: result.ok ? 'STR results saved' : 'STR results not saved', message: result.message, level: result.ok ? 'success' : 'error', source: 'STR alerts' });
  };
  return (
    <button
      type="button"
      className={`graph_window_icon_button alert_results_save linkx_tooltip_anchor${stale ? ' is-stale' : ''}${fresh ? ' is-fresh' : ''}`}
      aria-label={stale ? 'Save to STR results (out of date)' : 'Save to STR results'}
      data-tooltip-placement="bottom"
      data-tooltip={tooltip}
      disabled={busy}
      onClick={save}
    >
      <StrokeIcon d={SAVE_ICON} />
      {stale ? <span className="alert_results_save_dot" aria-hidden="true" /> : null}
    </button>
  );
}
