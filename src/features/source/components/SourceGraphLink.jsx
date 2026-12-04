import React, { useEffect, useState, useSyncExternalStore } from 'react';

import { useCan } from '../../../auth/useCan.js';
import { SOURCE_PERMISSIONS } from '../../../auth/permissions.js';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { RUN_GRAPH_SETTLING_HINT, isRunGraphAvailable, openLinkedGraphWindow, runGraphLinkWait } from '../../graph/lib/graphLinkFlow.js';
import { getLatestTaskForWindow, getTasksSnapshot, isTaskActive, subscribeTasks } from '../../tasks/lib/taskRegistry.js';
import { SourceModeIcon } from './sourceUi.jsx';

// "Link to Graph Window" on the Source window's Session chip (2026-12-01): it
// was drawn but never wired. It shows the graph of this window's latest run,
// as Tasks ▸ Show graph does: the Graph window already showing it comes to the
// front, or a new one opens linked to the run's session. Until there is a run
// whose graph can be reached it is disabled and says why; accounts that may
// not link or make graphs do not see it (hide what cannot be used). It waits
// a moment after the run starts (runGraphLinkWait).
export default function SourceGraphLink({ windowId }) {
  const can = useCan();
  const workspace = useWorkspace();
  const { apiFetch } = useSession();
  const { notify } = useNotifications();
  useSyncExternalStore(subscribeTasks, getTasksSnapshot);
  const task = getLatestTaskForWindow(windowId);
  // Re-drawn when the settle time has passed.
  const [, setTick] = useState(0);
  const wait = runGraphLinkWait(task, Date.now());
  useEffect(() => {
    if (!wait || wait === Infinity) return undefined;
    const timer = setTimeout(() => setTick((value) => value + 1), wait + 20);
    return () => clearTimeout(timer);
  }, [wait, task?.id, task?.status]);
  if (!can(SOURCE_PERMISSIONS.GRAPH_LINK) || !can(SOURCE_PERMISSIONS.GRAPH_CREATE)) return null;

  const settling = wait > 0;
  const available = Boolean(task) && !settling && isRunGraphAvailable(task, workspace.windows);
  const reason = !task ? 'Run an analysis first to link its graph'
    : settling ? RUN_GRAPH_SETTLING_HINT
      : available ? 'Link to Graph Window' : 'This run’s graph can no longer be linked from here: open it from Tasks';

  const linkGraph = () => {
    if (!available) return;
    const existing = workspace.windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && item.metadata?.taskId === task.id);
    if (existing) {
      workspace.focusWindow(existing.id);
      return;
    }
    const finishedRun = !isTaskActive(task);
    openLinkedGraphWindow({
      workspace,
      apiFetch,
      notify,
      sourceSessionId: task.sourceSessionId,
      title: 'Graph',
      customTitle: `${task.title} #${task.number}`,
      metadata: { taskId: task.id, ...(finishedRun ? { graphFinishedRun: true } : {}) },
      action: task.action,
      finishedRun,
    });
  };

  return (
    <button
      type="button"
      aria-label="Link to Graph Window"
      className="source_window_tooltip_anchor"
      data-tooltip={reason}
      disabled={!available}
      onClick={linkGraph}
    >
      <SourceModeIcon type="link" />
    </button>
  );
}
