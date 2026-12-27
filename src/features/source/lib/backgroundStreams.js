// Streams kept running after their Source window closed ("Keep running in
// background"). The window is gone from the workspace, but its runtime, live
// log subscription, stream job and backend source session stay alive until
// the stream ends; the task then copies the log and `release` frees the rest
// (runtime, log buffer, /close_source_window).
//
// Sign-out and closing the tab still end background streams (they stay in
// activeStreams.js), but the one with a seat (tasks/lib/unattendedSeats.js).

import {
  TASK_STATUSES,
  finishTask,
  freezeWindowTaskLogs,
  getTask,
  isTaskActive,
  updateTask,
  markTaskRunning,
  onTaskEnded,
  rowsFinished,
  setTaskBackground,
  setTaskHandlers,
} from '../../tasks/lib/taskRegistry.js';
import { endStreamRequest } from '../../../services/sourceApi.js';
import { getActiveStream, markStreamEnded } from './activeStreams.js';
import { appendStreamLog, getStreamLogLines, peekStreamLogDropped, peekStreamLogLines, subscribeStreamLog, unplugStreamLog } from './streamLogs.js';

export const STREAM_FINISHED_RE = /Injection finished for action/i;

// Final lines arrive in the next log flush (200 ms); wait for them before
// copying the log into the task.
const RELEASE_DELAY_MS = 400;

// Follows a stream's backend log for its task, whether or not its Source
// window body is mounted (docked mode mounts only the active tab): the first
// backend line marks the task running, "Injection finished" means its rows are
// in (rowsFinished: the Service or the job ends it, else that line does).
// Stops by itself when the task ends.
export const watchStreamTask = (windowId, taskId) => {
  const check = () => {
    if (!isTaskActive(getTask(taskId))) return;
    const backend = getStreamLogLines(windowId).filter((line) => line.source === 'backend');
    if (backend.some((line) => STREAM_FINISHED_RE.test(line.message))) {
      rowsFinished(taskId);
    } else if (backend.length) {
      markTaskRunning(taskId);
    }
  };
  const stopLog = subscribeStreamLog(windowId, check);
  const stopEnd = onTaskEnded((task) => {
    if (task.id !== taskId) return;
    markStreamEnded(windowId);
    stopLog();
    stopEnd();
  });
  return () => { stopLog(); stopEnd(); };
};

export const continueStreamInBackground = ({ windowId, taskId, apiFetch, release, note = 'Source window closed: the stream keeps running in the background.' }) => {
  if (!isTaskActive(getTask(taskId))) return false;
  setTaskBackground(taskId, true);
  appendStreamLog(windowId, note);

  // The window's own log watcher is unmounted: follow the backend lines here.
  const check = () => {
    const backend = getStreamLogLines(windowId).filter((line) => line.source === 'backend');
    if (backend.some((line) => STREAM_FINISHED_RE.test(line.message))) {
      rowsFinished(taskId);
    } else if (backend.length) {
      markTaskRunning(taskId);
    }
  };
  const stopLog = subscribeStreamLog(windowId, check);

  setTaskHandlers(taskId, {
    // Stopped only when the Service confirms the end (2026-12-25), as the
    // Source window's Terminate: otherwise the run may still be going, so it
    // is not marked stopped, its stream and log stay followed, and Terminate
    // stays to try again ("stop not confirmed").
    terminate: async () => {
      appendStreamLog(windowId, 'Terminating the stream…', 'warn');
      const entry = getActiveStream(windowId);
      const result = entry
        ? await endStreamRequest(apiFetch, { sourceSessionId: entry.sourceSessionId, logFile: entry.logFile })
        : null;
      if (result?.ok) {
        markStreamEnded(windowId);
        unplugStreamLog(windowId);
        appendStreamLog(windowId, 'Streaming terminated by user.');
        finishTask(taskId, TASK_STATUSES.TERMINATED);
        return true;
      }
      appendStreamLog(windowId, 'The stream end could not be confirmed.', 'warn');
      updateTask(taskId, {
        message: entry
          ? `Stop not confirmed: ${result?.message ? `${result.message} ` : ''}The run may still be going. Terminate it again, or check it later.`
          : 'Stop not confirmed: no running stream was found for it in this page. The run may still be going on the Service.',
      });
      return false;
    },
  });

  let released = false;
  const stopEnd = onTaskEnded((task) => {
    if (task.id !== taskId || released) return;
    released = true;
    markStreamEnded(windowId);
    stopLog();
    stopEnd();
    setTimeout(() => {
      freezeWindowTaskLogs(windowId, peekStreamLogLines(windowId), peekStreamLogDropped(windowId));
      release(task);
    }, RELEASE_DELAY_MS);
  });

  check();
  return true;
};
