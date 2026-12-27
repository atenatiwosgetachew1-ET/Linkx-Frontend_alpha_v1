// What an idle sign-out would lose, worded as Sign out now? words it
// (workspace/lib/leaveReasons.js), so the inactivity warning and the lock
// screen can say it before it happens (owner, 2026-12-26).
//
// The same inputs as the workspace frame's own list (WorkspaceFrame
// reasonsToStay); keep the two alike until the frame reads this helper.

import { isConfigDirty } from '../features/configuration/lib/configDirty.js';
import { getGraphStore, hasGraphStore } from '../features/graph/lib/graphStore.js';
import { countUnsentAlertResults } from '../features/alerts/lib/alertRuntime.js';
import { evidenceWindowState } from '../features/reports/lib/evidenceVersions.js';
import { isMyGraphChanged, myGraphOf } from '../features/reports/lib/myGraphs.js';
import { getTasksSnapshot } from '../features/tasks/lib/taskRegistry.js';
import { isAnalystNoteUnsaved } from '../workspace/lib/analystNote.js';
import { leaveReasons } from '../workspace/lib/leaveReasons.js';

const isSavedMyGraph = (windowItem) => Boolean(myGraphOf(windowItem)) && !isMyGraphChanged(windowItem);

// windows: the workspace's windows; can: the permission check (useCan).
export const idleLeaveReasons = ({ windows = [], can = () => false } = {}) => {
  try {
    return leaveReasons({
      tasks: getTasksSnapshot().tasks,
      windows,
      can,
      noteUnsaved: isAnalystNoteUnsaved(),
      evidenceUnsaved: windows.filter((item) => evidenceWindowState(item)?.dirty).length,
      strUnsent: countUnsentAlertResults(),
      configUnsaved: isConfigDirty(),
      graphChanged: (windowId) => {
        if (!hasGraphStore(windowId)) return false;
        const tied = windows.find((item) => item.id === windowId);
        // Service evidence saved as versions: counted on its own above.
        if (tied && evidenceWindowState(tied)) return false;
        // Kept in My graphs and not changed since.
        if (tied && isSavedMyGraph(tied)) return false;
        const { nodes, history } = getGraphStore(windowId).getSnapshot();
        return nodes > 0 && (history.canUndo || tied?.metadata?.graphBlank === true);
      },
    });
  } catch {
    // Nothing can be said: the notice goes without the list.
    return [];
  }
};
