import { useEffect, useReducer, useSyncExternalStore } from 'react';

import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { getGraphStore, hasGraphStore } from '../../graph/lib/graphStore.js';
import { subscribeGraphState } from '../../graph/lib/graphLinkBus.js';
import { getAlertsSnapshot, subscribeAlerts } from '../lib/alertStore.js';
import { alertResultsStale } from '../lib/alertRuntime.js';

// Whether an STR alert's extracted results are out of date: the alert's
// open Graph window, what it draws, or a linked Table / Chart window changed
// since the last save (or since a reopened Graph window first loaded). Re-reads when the workspace's windows, the
// alert's graph or what its Graph window draws change.
// -> { draft, stale }
export function useAlertResultsStale(alertId) {
  const { windows } = useWorkspace();
  const state = useSyncExternalStore(subscribeAlerts, getAlertsSnapshot);
  const draft = alertId ? state.drafts[String(alertId)] || null : null;
  const graphWindow = alertId
    ? windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && String(item.metadata?.alert?.id ?? '') === String(alertId))
    : null;
  const graphId = graphWindow?.id || '';
  const storeReady = graphId ? hasGraphStore(graphId) : false;
  const [, rerender] = useReducer((count) => count + 1, 0);
  useEffect(() => {
    if (!graphId) return undefined;
    const offLink = subscribeGraphState(graphId, rerender);
    const offStore = storeReady ? getGraphStore(graphId).subscribe(rerender) : () => {};
    return () => { offLink(); offStore(); };
  }, [graphId, storeReady]);
  // Only the alert's open windows count: closed ones leave the saved
  // results as they are (alertResultsStale).
  const stale = Boolean(alertId) && alertResultsStale(alertId, windows);
  return { draft, stale };
}
