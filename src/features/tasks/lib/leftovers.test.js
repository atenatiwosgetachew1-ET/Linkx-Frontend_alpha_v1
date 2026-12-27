// Three fixes between the Tasks files (2026-12-25): a stop the handler
// says was not confirmed, durations without times, a refused scope.
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TASK_STATUSES, createTask, finishTask, getTask, markTaskRunning, resetTasks, setTaskHandlers, terminateTask } from './taskRegistry.js';
import { taskDuration } from './taskFormat.js';
import { getServerTaskLoad, loadServerTasks } from './serverTasks.js';

afterEach(() => resetTasks());

describe('Tasks leftovers (2026-12-25)', () => {
  it('terminateTask is false when the handler says the stop was not confirmed', async () => {
    const id = createTask({ title: 'Link Analysis' });
    markTaskRunning(id);
    setTaskHandlers(id, { terminate: async () => false });
    expect(await terminateTask(id)).toBe(false);
    setTaskHandlers(id, { terminate: async () => ({ ok: false }) });
    expect(await terminateTask(id)).toBe(false);
    setTaskHandlers(id, { terminate: async () => undefined });
    expect(await terminateTask(id)).toBe(true);
  });

  it('an earlier page’s own run: a stop the Service refuses is not confirmed', async () => {
    const { applyServerTask, attachOwnRuns, getTaskByServerId, setServerTaskOwner } = await import('./taskRegistry.js');
    setServerTaskOwner({ userId: 'u1', username: 'me' });
    applyServerTask({ task_id: 'E1', origin: 'analyst', user_id: 'u1', username: 'me', status: 'running', lifecycle: 'active', source_session_id: '2_9', flags: {} });
    attachOwnRuns(async () => ({ ok: false, message: 'No running stream.' }));
    const id = getTaskByServerId('E1').id;
    expect(await terminateTask(id)).toBe(false);
    expect(getTask(id)).toMatchObject({ status: TASK_STATUSES.RUNNING, message: 'No running stream.' });
  });

  it('no duration without a start time, nor for an ended run without an end time', () => {
    expect(taskDuration({ startedAt: null, status: TASK_STATUSES.RUNNING })).toBe('');
    const id = createTask({ title: 'Link Analysis' });
    markTaskRunning(id);
    finishTask(id, TASK_STATUSES.COMPLETED);
    expect(taskDuration({ ...getTask(id), endedAt: null })).toBe('');
    expect(taskDuration({ ...getTask(id), startedAt: 1000, endedAt: 61000 })).not.toBe('');
  });

  it('a refused scope is not kept, and the refusal carries its status', async () => {
    const ok = vi.fn(async () => ({ results: { tasks: [], count: 0 } }));
    await loadServerTasks(ok, { scope: 'mine' });
    const refused = vi.fn(async () => { throw Object.assign(new Error('no'), { status: 403 }); });
    const result = await loadServerTasks(refused, { scope: 'all' });
    expect(result).toMatchObject({ ok: false, status: 403 });
    expect(getServerTaskLoad().error).toBeTruthy();
  });
});
