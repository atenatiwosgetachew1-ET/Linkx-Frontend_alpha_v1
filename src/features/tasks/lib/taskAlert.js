// Which STR alert a Tasks entry belongs to (2026-12-25, alerts-B gap 14).
// Alerts are keyed by their alert_id; a Service task (H-2) names its alert
// by external_reference_id ("parent alert id", backend-handoff H-2), which
// may be the alert's alert_id or its STR reference (asked of the Service,
// service-request-source-window-2026-12-24 Q3). So, in order: the alert_id
// (a run started here, or a task that carries alert_id), the external
// reference as an alert_id or as the alert's reference, then the alert whose
// record names this task (task_id). '' when none of the held alerts matches.
import { TASK_ORIGINS } from './taskRegistry.js';

export const alertIdForTask = (task, alerts = []) => {
  if (task?.origin !== TASK_ORIGINS.PARENT || !Array.isArray(alerts) || !alerts.length) return '';
  const real = alerts.filter((alert) => alert?.isAlert !== false && alert?.id);
  const byId = (id) => (id ? real.find((alert) => alert.id === String(id)) : null);
  const reference = String(task.externalReferenceId || '');
  const serverId = String(task.serverId || '');
  const found = byId(task.alertId)
    || byId(reference)
    || (reference ? real.find((alert) => alert.reference === reference) : null)
    || (serverId ? real.find((alert) => alert.taskId === serverId) : null);
  return found ? found.id : '';
};
