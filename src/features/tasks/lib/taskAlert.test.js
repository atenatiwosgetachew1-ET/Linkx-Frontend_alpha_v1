// Tasks ▸ Show graph after a reload (alerts-B gap 14, 2026-12-25): a
// Service task is matched to its STR alert by alert_id first, then by the
// external reference, so the run opens as the alert's own graph.
import { afterEach, describe, expect, it } from 'vitest';

import { TASK_ORIGINS, applyServerTask, getTaskByServerId, resetTasks } from './taskRegistry.js';
import { alertIdForTask } from './taskAlert.js';
import { toAlertRecord } from '../../alerts/lib/alertModel.js';

afterEach(() => resetTasks());

// Two invented alerts, as the Service lists them (alert_id differs from the
// STR reference, as in the demo).
const alerts = [
  toAlertRecord({ id: 'r1', alert_id: 'ALERT-1', external_reference_id: 'STR-0001', task_id: 'srv-1' }, { userId: 'u1' }),
  toAlertRecord({ id: 'r2', alert_id: 'ALERT-2', external_reference_id: 'STR-0002', task_id: '' }, { userId: 'u1' }),
];
const serverTask = (fields) => {
  applyServerTask({ task_id: 'srv-x', origin: 'parent', status: 'completed', ...fields });
  return getTaskByServerId(fields.task_id || 'srv-x');
};

describe('alertIdForTask', () => {
  it('a task that carries alert_id: that alert, before the external reference', () => {
    const task = serverTask({ alert_id: 'ALERT-2', external_reference_id: 'STR-0001' });
    expect(task.alertId).toBe('ALERT-2');
    expect(alertIdForTask(task, alerts)).toBe('ALERT-2');
  });

  it('external_reference_id as the alert_id (the H-2 "parent alert id")', () => {
    expect(alertIdForTask(serverTask({ external_reference_id: 'ALERT-2' }), alerts)).toBe('ALERT-2');
  });

  it('external_reference_id as the STR reference: matched to the alert that has it (was a plain run graph)', () => {
    const task = serverTask({ external_reference_id: 'STR-0002' });
    expect(task.alertId).toBe('STR-0002');
    expect(alertIdForTask(task, alerts)).toBe('ALERT-2');
  });

  it("no reference: the alert whose record names the task (task_id)", () => {
    expect(alertIdForTask(serverTask({ task_id: 'srv-1' }), alerts)).toBe('ALERT-1');
  });

  it('none: an unknown reference, a task of another origin, or no alerts held', () => {
    expect(alertIdForTask(serverTask({ external_reference_id: 'STR-9999' }), alerts)).toBe('');
    expect(alertIdForTask({ origin: TASK_ORIGINS.SOURCE, alertId: 'ALERT-1' }, alerts)).toBe('');
    expect(alertIdForTask({ origin: TASK_ORIGINS.PARENT, alertId: 'ALERT-1' }, [])).toBe('');
  });

  it('a run started here (alertId set from the alert) keeps its alert', () => {
    expect(alertIdForTask({ origin: TASK_ORIGINS.PARENT, alertId: 'ALERT-1', serverId: '' }, alerts)).toBe('ALERT-1');
  });
});
